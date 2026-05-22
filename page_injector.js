/**
 * page_injector.js  —  runs in the PAGE's JS context
 *
 * Patches XMLHttpRequest and fetch to intercept Google Trends geo API calls.
 * Logs every XHR URL so you can see exactly what's being requested.
 * Sends captured state data to the content script via window.postMessage.
 */

(function () {
  'use strict';

  var TAG = '[TrendsInjector]';

  // We want to catch any URL that looks like the geo widget data endpoint.
  // Log all trends API URLs so we can confirm the right pattern.
  var GEO_PATTERN = /widgetdata\/comparedgeo/i;
  var TRENDS_API_PATTERN = /trends\.google\.com\/trends\/api\//i;

  console.log(TAG, 'page_injector loaded and patching XHR + fetch');

  // ── Strip Google's XSSI prefix ─────────────────────────────────────────────
  function stripXSSI(text) {
    // Google prepends  )]}',\n  to JSON responses (comma before newline)
    if (text.startsWith(")]}',\n")) return text.slice(6);
    if (text.startsWith(")]}'\n"))  return text.slice(5);
    if (text.startsWith(")]}'"))    return text.slice(4);
    return text;
  }

  // ── Parse the geo response and postMessage to content script ───────────────
  function handleGeoResponse(rawText, sourceUrl) {
    console.log(TAG, 'handleGeoResponse called, text length:', rawText.length,
      'url:', sourceUrl);

    // Dump first 30 chars as char-codes so we can see the exact prefix bytes
    var prefixCodes = [];
    for (var i = 0; i < Math.min(30, rawText.length); i++) {
      prefixCodes.push(rawText.charCodeAt(i));
    }
    console.log(TAG, 'raw prefix chars:', JSON.stringify(rawText.slice(0, 30)));
    console.log(TAG, 'raw prefix char-codes:', prefixCodes.join(','));

    try {
      var json = JSON.parse(stripXSSI(rawText));

      // The geo data can live under slightly different keys depending on widget type
      var rows =
        (json.default && json.default.geoMapData) ||
        (json.default && json.default.geoMetricData) ||
        [];

      console.log(TAG, 'parsed JSON, geoMapData rows:', rows.length);

      if (!rows.length) {
        console.warn(TAG, 'no geoMapData rows — full response keys:',
          JSON.stringify(Object.keys(json)));
        return;
      }

      var stateInterest = {};
      rows.forEach(function (row) {
        var code = row.geoCode;
        if (!code || !code.startsWith('US-')) return;
        var val = Array.isArray(row.value) ? row.value[0] : row.value;
        if (val != null && val !== '') {
          stateInterest[code] = Number(val);
        }
      });

      var count = Object.keys(stateInterest).length;
      console.log(TAG, 'extracted', count, 'US state values:', stateInterest);

      if (count === 0) {
        console.warn(TAG, 'zero US states found in rows — sample row:',
          JSON.stringify(rows[0]));
        return;
      }

      window.postMessage(
        { __trendsDemo: true, type: 'GEO_DATA', stateInterest: stateInterest },
        '*'
      );
      console.log(TAG, 'postMessage GEO_DATA sent');

    } catch (e) {
      console.error(TAG, 'parse error:', e, 'raw prefix:', rawText.slice(0, 60));
    }
  }

  // ── XHR intercept ──────────────────────────────────────────────────────────
  var origOpen = XMLHttpRequest.prototype.open;
  var origSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url) {
    this.__tdp_url = (typeof url === 'string') ? url : String(url);

    // Log every Trends API call so we can see what URLs exist
    if (TRENDS_API_PATTERN.test(this.__tdp_url)) {
      console.log(TAG, 'XHR intercepted:', this.__tdp_url.split('?')[0]);
    }

    return origOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function (body) {
    if (this.__tdp_url && GEO_PATTERN.test(this.__tdp_url)) {
      console.log(TAG, 'XHR matched GEO_PATTERN, attaching load listener');
      var capturedUrl = this.__tdp_url;
      this.addEventListener('load', function () {
        handleGeoResponse(this.responseText, capturedUrl);
      });
    }
    return origSend.apply(this, arguments);
  };

  // ── Fetch intercept ────────────────────────────────────────────────────────
  var origFetch = window.fetch;

  window.fetch = function () {
    var req    = arguments[0];
    var urlStr = (req instanceof Request) ? req.url : String(req);

    // Log every Trends API call
    if (TRENDS_API_PATTERN.test(urlStr)) {
      console.log(TAG, 'fetch intercepted:', urlStr.split('?')[0]);
    }

    var promise = origFetch.apply(this, arguments);

    if (GEO_PATTERN.test(urlStr)) {
      console.log(TAG, 'fetch matched GEO_PATTERN');
      var capturedUrl = urlStr;
      promise.then(function (response) {
        var clone = response.clone();
        clone.text().then(function (text) {
          handleGeoResponse(text, capturedUrl);
        });
      }).catch(function (err) {
        console.warn(TAG, 'fetch .then error:', err);
      });
    }

    return promise;
  };

  console.log(TAG, 'XHR and fetch patched successfully');
})();
