(function () {

  const tplCache = window.preloadTemplate('components/molecules/sortable-header/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const btn = document.createElement('button');
    btn.type = 'button';
    const label = document.createElement('span'); label.className = 'sortable-header-label';
    const dir = document.createElement('span'); dir.className = 'sort-dir';
    btn.appendChild(label); btn.appendChild(dir);
    return btn;
  }

  function SortableHeader(props) {
    props = props || {};
    const isActive = props.activeKey === props.sortKey;

    const el = cloneOrFallback();
    el.className = 'sortable-header' + (isActive ? ' active' : '');
    el.querySelector('.sortable-header-label').textContent = props.label;

    const dirSlot = el.querySelector('.sort-dir');
    window.Security.clearEl(dirSlot);
    if (isActive) {
      dirSlot.className = 'sort-dir';
      dirSlot.textContent = props.direction === 'desc' ? '↓' : '↑';
    } else {
      dirSlot.className = '';
      dirSlot.appendChild(window.Atoms.Icon({ name: 'sort', size: 12, className: 'sort-idle' }));
    }

    if (props.onSort) el.addEventListener('click', () => props.onSort(props.sortKey));

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.SortableHeader = SortableHeader;
  console.log('[molecules/sortable-header] ready');
})();
