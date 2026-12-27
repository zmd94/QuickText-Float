// Opens the options page when requested by the floating panel.
chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "QTF_OPEN_OPTIONS") chrome.runtime.openOptionsPage();
});
