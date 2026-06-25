// Fetches a component's <template> once and caches it so it can be cloned
// cheaply afterwards. Kicks off the fetch as soon as the script loads;
// components that need a guaranteed clone (organisms) await `ready` once
// in their mount(), small atoms just fall back to a plain element if
// called before the fetch resolves.
(function () {

  function preloadTemplate(url) {
    const state = { tpl: null };
    const ready = window.loadHTMLTemplate(url).then(tpl => { state.tpl = tpl; return tpl; });
    return {
      get() { return state.tpl; },
      ready,
    };
  }

  window.preloadTemplate = preloadTemplate;
  console.log('[template-cache.js] ready');
})();
