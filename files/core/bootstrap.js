(async function () {
  const manifest = window.AppManifest || {};

  // 1. Inject component CSS from manifest — reject anything not a relative path
  (manifest.styles || []).forEach(href => {
    if (/^(https?:)?\/\//i.test(href) || /^javascript:/i.test(href)) {
      console.warn('[bootstrap.js] blocked unsafe stylesheet path:', href);
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href;
    document.head.appendChild(link);
  });

  // 2. Mount navigation component
  await window.AppNav.mount(manifest);

  // 3. Trigger first view — resolve from current URL, fallback to first nav entry
  const pathName = window.location.pathname.replace(/^\/+/, '');
  const knownViews = manifest.views || {};
  const defaultView = (knownViews[pathName] && pathName)
    || (manifest.nav && manifest.nav[0]?.view)
    || 'home';
  window.loadView(defaultView, { replace: true });

  console.log('[bootstrap.js] startup complete');
})();
