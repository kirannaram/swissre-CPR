(function () {

  const tplCache = window.preloadTemplate('components/molecules/search-input/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const div = document.createElement('div');
    div.appendChild(document.createElement('input')).className = 'search-input-field';
    return div;
  }

  function SearchInput(props) {
    props = props || {};
    const el = cloneOrFallback();
    el.className = 'search-input' + (props.className ? ' ' + props.className : '');

    const icon = window.Atoms.Icon({ name: 'search', size: 14, className: 'search-input-icon' });
    el.insertBefore(icon, el.firstChild);

    const input = el.querySelector('.search-input-field');
    input.placeholder = props.placeholder || 'Search';
    input.value = props.value || '';
    if (props.onInput) input.addEventListener('input', (e) => props.onInput(e.target.value));

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.SearchInput = SearchInput;
  console.log('[molecules/search-input] ready');
})();
