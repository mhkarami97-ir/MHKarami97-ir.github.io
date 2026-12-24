/*!
 * MHKarami floating app banner loader.
 * Add once per site:
 * <script src="https://mhkarami97.ir/widgets/app-banner.js" defer></script>
 *
 * The loader reads the current build version (cache-busted) and loads the
 * matching self-contained widget file, so publishing a new widget build updates
 * every website automatically without editing those websites.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__mhkaramiAppBannerLoaderStarted) return;
  window.__mhkaramiAppBannerLoaderStarted = true;

  var currentScript = document.currentScript;
  var scriptSrc =
    (currentScript && currentScript.src) ||
    'https://mhkarami97.ir/widgets/app-banner.js';
  var cleanSrc = scriptSrc.split('#')[0].split('?')[0];
  var baseUrl = cleanSrc.replace(/[^/]*$/, '');
  if (!/\/$/.test(baseUrl)) baseUrl += '/';

  var callbackName = '__mhkaramiAppBannerVersion';
  var widgetRequested = false;
  var versionScript = null;
  var timeoutId = 0;

  function cleanup() {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutId = 0;
    }
    if (versionScript) {
      versionScript.onerror = null;
      versionScript.onload = null;
    }
    if (window[callbackName] === handleVersion) {
      try {
        delete window[callbackName];
      } catch (error) {
        window[callbackName] = undefined;
      }
    }
  }

  function loadWidget(version) {
    if (widgetRequested || window.__mhkaramiAppBannerWidgetLoaded) return;
    widgetRequested = true;
    cleanup();

    if (document.querySelector('script[data-mhkarami-app-banner="widget"]')) {
      return;
    }

    var widgetScript = document.createElement('script');
    widgetScript.src =
      baseUrl +
      'app-banner.widget.js?v=' +
      encodeURIComponent(String(version || Date.now()));
    widgetScript.async = true;
    widgetScript.setAttribute('data-mhkarami-app-banner', 'widget');
    (document.head || document.documentElement).appendChild(widgetScript);
  }

  function handleVersion(version) {
    loadWidget(version);
  }

  window[callbackName] = handleVersion;

  timeoutId = window.setTimeout(function () {
    loadWidget('');
  }, 1600);

  versionScript = document.createElement('script');
  versionScript.src = baseUrl + 'app-banner.version.js?t=' + Date.now();
  versionScript.async = true;
  versionScript.onerror = function () {
    loadWidget('');
  };
  (document.head || document.documentElement).appendChild(versionScript);
})();
