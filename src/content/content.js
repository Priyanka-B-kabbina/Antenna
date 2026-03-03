// Content script - runs in the context of web pages

console.log('Content script loaded');

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Message received in content script:', request);

  if (request.action === 'buttonClicked') {
    console.log('Button was clicked in popup');
    sendResponse({ status: 'Message received by content script' });
  }

  return true;
});

// Example: Interact with the page DOM
// document.body.style.border = '5px solid red';
