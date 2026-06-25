(function () {

  window.loadHTMLTemplate = async function (url) {
    try {
      if (window.Security && !window.Security.isSameOrigin(url)) {
        console.warn('[loadHTMLTemplate] blocked cross-origin template:', url);
        return null;
      }
      const res = await fetch(url);
      if (!res.ok) { console.warn('[loadHTMLTemplate] HTTP', res.status, url); return null; }
      const text   = await res.text();
      const parser = new DOMParser();
      const doc    = parser.parseFromString(text, 'text/html');
      return doc.querySelector('template') || null;
    } catch (e) {
      console.warn('[loadHTMLTemplate]', url, e.message);
      return null;
    }
  };

  console.log('[template-loader.js] ready');
})();
