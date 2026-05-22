/**
 * inject_early.js  —  runs at document_start
 *
 * Injects page_injector.js into the PAGE's JS context as early as possible,
 * before Angular bootstraps and fires any XHR/fetch calls.
 * Using document_start means this runs before any page scripts execute.
 */
(function () {
  var s = document.createElement('script');
  s.src = browser.runtime.getURL('page_injector.js');
  s.onload  = function () { s.remove(); };
  s.onerror = function () {
    console.error('[TrendsDemo inject_early] FAILED to load page_injector.js —',
      'check web_accessible_resources in manifest.json');
  };
  // documentElement (<html>) is always available at document_start
  document.documentElement.appendChild(s);
})();
