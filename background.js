// Silo's CLI finishes login by redirecting the browser to a local callback server.
const SILO_CALLBACK = /^http:\/\/localhost:18765\/callback\?/;

// Zoom closes its meeting-join tab on a "success" URL. Parse the URL instead of using a regex like
// /https:\/\/(?:.+\.)*?zoom\.us\/.+?success/, whose nested quantifier backtracks exponentially on
// any https URL with many dots (long OAuth/SSO URLs) and pins the whole extensions process.
function isZoomSuccessUrl(href) {
  let u;
  try {
    u = new URL(href);
  } catch (_) {
    return false;
  }
  if (u.protocol !== 'https:') return false;
  if (u.hostname !== 'zoom.us' && !u.hostname.endsWith('.zoom.us')) return false;
  // Needs at least one character between "zoom.us/" and "success", as the old regex required.
  const rest = u.href.slice(u.origin.length + 1);
  return rest.indexOf('success') > 0;
}

function closeZoomTabOnSuccessListener(tabId, changeInfo, tab) {
  if (!tab.url) return;
  if (isZoomSuccessUrl(tab.url)) {
    setTimeout(() => {
      chrome.tabs.remove(tabId, _ => chrome.runtime.lastError);
    }, 5000) // give the Zoom client time to pick up the join
  }
  if (tab.url.match(/https:\/\/tele\.astronomer\.cloud\/.+?success/) || tab.url.match(/https:\/\/tele\.gcp0001\.us\-east4\.astronomer\.io\/.+?success/) || tab.url.match(/https:\/\/auth\.astronomer\.io\/device\/.+?success/) || tab.url.match(/https:\/\/auth\.astronomer\.io\/device\/success/)) {
    setTimeout(() => {
      chrome.tabs.remove(tabId, _ => chrome.runtime.lastError);
    }, 500) // half-second timeout
  }
  // Wait for the page to finish loading so the CLI has received the callback before the tab closes.
  if (changeInfo.status === 'complete' && SILO_CALLBACK.test(tab.url)) {
    setTimeout(() => {
      chrome.tabs.remove(tabId, _ => chrome.runtime.lastError);
    }, 500)
  }
}

chrome.tabs.onUpdated.addListener(closeZoomTabOnSuccessListener);
