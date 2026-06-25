(function () {

  const TONES = ['success', 'danger', 'warning', 'neutral', 'info'];
  const tplCache = window.preloadTemplate('components/atoms/badge/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    return tpl ? tpl.content.firstElementChild.cloneNode(true) : document.createElement('span');
  }

  function Badge(props, children) {
    props = props || {};
    const tone = TONES.includes(props.tone) ? props.tone : 'neutral';

    const el = cloneOrFallback();
    el.className = 'badge badge-' + tone + (props.className ? ' ' + props.className : '');

    (children || []).forEach(c => {
      el.appendChild(typeof c === 'object' && c !== null ? c : document.createTextNode(String(c ?? '')));
    });

    return el;
  }

  window.Atoms = window.Atoms || {};
  window.Atoms.Badge = Badge;
  console.log('[atoms/badge] ready');
})();
