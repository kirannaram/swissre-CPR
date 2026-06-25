(function () {

  let _curName = null;
  let _curInst = null;
  const _loaded = {};

  const getLoaderBar  = () => document.getElementById('loader-bar');
  const getStatusText = () => document.getElementById('nav-status-text');

  function setLoader(cls) {
    const el = getLoaderBar(); if (!el) return;
    el.className = cls;
    if (cls === 'done') setTimeout(() => { el.className = ''; }, 600);
  }

  function setStatus(text) { const el = getStatusText(); if (el) el.textContent = text; }

  function waitForView(name, ms) {
    ms = ms || 5000;
    return new Promise((resolve, reject) => {
      if (window.__views[name]) { resolve(window.__views[name]); return; }
      const t0 = Date.now();
      const id = setInterval(() => {
        if (window.__views[name]) { clearInterval(id); resolve(window.__views[name]); }
        else if (Date.now() - t0 > ms) { clearInterval(id); reject(new Error("'" + name + "' not registered after " + ms + "ms")); }
      }, 50);
    });
  }

  function clearEl(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function resolveViewFromPath(pathname) {
    const name = pathname.replace(/^\/+/, '');
    const views = window.AppManifest?.views || {};
    if (name && views[name]) return name;
    return (window.AppManifest?.nav && window.AppManifest.nav[0]?.view) || 'home';
  }

  async function loadView(name, opts) {
    opts = opts || {};
    if (name === _curName) return;
    if (_curInst && _curInst.destroy) _curInst.destroy();
    _curInst = null;

    document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));
    document.querySelector('.nav-link[data-view="' + name + '"]')?.classList.add('active');

    const container = document.getElementById('container');
    clearEl(container);

    const skel = document.createElement('div');
    skel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:1rem 0';
    [[48,'100%'],[24,'60%'],[80,'100%'],[80,'100%']].forEach(([h,w]) => {
      const s = document.createElement('div'); s.setAttribute('class','skeleton');
      s.style.height = h + 'px'; s.style.width = w; skel.appendChild(s);
    });
    container.appendChild(skel);

    const file = (window.AppManifest?.views?.[name]) || (name + '.js');
    setLoader('loading');
    setStatus('Loading ' + file + '…');

    if (!_loaded[name]) {
      await new Promise(resolve => {
        const s = document.createElement('script'); s.src = file;
        s.onload  = () => { _loaded[name] = true; resolve(); };
        s.onerror = () => { _loaded[name] = 'fb'; _fallback(name); resolve(); };
        document.head.appendChild(s);
      });
    }

    let ViewClass;
    try { ViewClass = await waitForView(name); }
    catch (e) {
      clearEl(container);
      const errP = document.createElement('p');
      errP.setAttribute('style', 'color:var(--danger);font-family:monospace;font-size:.82rem;padding:2rem 0');
      errP.textContent = e.message;
      container.appendChild(errP);
      setLoader('done'); return;
    }

    clearEl(container);

    const boundary = new window.ErrorBoundary({ showDetails: true });
    const inst = await boundary.wrapComponent(ViewClass, container);

    _curInst = inst; _curName = name;

    if (!opts.skipUrl) {
      const path = '/' + name;
      if (opts.replace) history.replaceState({ view: name }, '', path);
      else history.pushState({ view: name }, '', path);
    }

    setLoader('done');
    setStatus(file + ' active');
  }

  function _fallback(name) {
    if (!window.__views[name]) {
      window.__views[name] = class {
        mount(c) {
          const tag = document.createElement('div'); tag.setAttribute('class','hero-tag');
          tag.textContent = '⚠ fallback';
          const title = document.createElement('h1'); title.setAttribute('class','hero-title');
          title.setAttribute('style','font-size:1.4rem'); title.textContent = name + '.js could not be loaded';
          const sub = document.createElement('p'); sub.setAttribute('class','hero-sub');
          sub.textContent = 'Start a local server (node server.js) so files can be fetched.';
          const hero = document.createElement('div'); hero.setAttribute('class','hero');
          hero.appendChild(tag); hero.appendChild(title); hero.appendChild(sub);
          const root = document.createElement('div'); root.setAttribute('class','view-root');
          root.appendChild(hero); c.appendChild(root);
        }
      };
    }
  }

  window.addEventListener('popstate', () => {
    const name = resolveViewFromPath(window.location.pathname);
    loadView(name, { skipUrl: true });
  });

  window.loadView = loadView;
  console.log('[view-loader.js] ready');
})();
