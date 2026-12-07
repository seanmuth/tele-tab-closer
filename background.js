// Silo's CLI finishes login by redirecting the browser to a local callback server.
const SILO_CALLBACK = /^http:\/\/localhost:18765\/callback\?/;

function closeZoomTabOnSuccessListener(tabId, changeInfo, tab) {
  if (!tab.url) return;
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
