// Loads a script tag once and caches the promise, so a page can lazy-load
// its own organism files without re-fetching them on every visit.
(function () {

  const _pending = {};

  function loadScriptOnce(src) {
    if (window.__scriptsLoaded && window.__scriptsLoaded[src]) return Promise.resolve();
    window.__scriptsLoaded = window.__scriptsLoaded || {};
    if (_pending[src]) return _pending[src];

    _pending[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => { window.__scriptsLoaded[src] = true; resolve(); };
      s.onerror = () => { reject(new Error('Failed to load script: ' + src)); };
      document.head.appendChild(s);
    });
    return _pending[src];
  }

  async function loadScriptsInOrder(srcs) {
    for (const src of srcs) await loadScriptOnce(src);
  }

  window.loadScriptOnce = loadScriptOnce;
  window.loadScriptsInOrder = loadScriptsInOrder;
  console.log('[script-loader.js] ready');
})();
