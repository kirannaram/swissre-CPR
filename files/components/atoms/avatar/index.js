(function () {

  const tplCache = window.preloadTemplate('components/atoms/avatar/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    return tpl ? tpl.content.firstElementChild.cloneNode(true) : document.createElement('div');
  }

  function initials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.[0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }

  function Avatar(props) {
    props = props || {};
    const size = props.size || 36;

    const el = cloneOrFallback();
    el.className = 'avatar' + (props.className ? ' ' + props.className : '');
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.fontSize = Math.round(size * 0.4) + 'px';
    el.title = props.name || '';
    el.textContent = initials(props.name);

    return el;
  }

  window.Atoms = window.Atoms || {};
  window.Atoms.Avatar = Avatar;
  console.log('[atoms/avatar] ready');
})();
