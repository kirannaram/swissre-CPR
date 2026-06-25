// Virtualized grid - went with this instead of pagination since it keeps
// scanning through a sorted list continuous (no page-boundary jumps), and
// instead of infinite scroll since you can still jump around / keep your
// scroll position after sorting. Only ~30-50 rows are ever real DOM nodes
// regardless of how many rows there are (see shared/virtual-list.js).
// In a real backend version you'd push sort/filter server-side with
// cursor paging but keep the same windowing idea client-side.
//
// Note this is the one place still using h()/patch from vdom.js instead
// of the clone-a-template pattern everything else uses - re-cloning ~50
// row templates every scroll tick would be slower than just patching
// attributes on existing nodes.
(function () {

  const STATUS_TONE = {
    New: 'info', 'In Review': 'warning', 'Pending Info': 'warning',
    Approved: 'success', Denied: 'danger', Closed: 'neutral',
  };

  const COLUMN_LABELS = { claimant: 'Customer Name', company: 'Company', country: 'Country', status: 'Status' };

  // toolbar dropdown - clicking a column header overrides this
  const SORT_PRESETS = [
    { value: 'newest', label: 'Newest', dir: 'desc' },
    { value: 'oldest', label: 'Oldest', dir: 'asc' },
  ];

  const tplCache = window.preloadTemplate('components/organisms/data-grid/index.html');

  function cloneShellOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const div = document.createElement('div');
    div.className = 'data-grid';
    return div;
  }

  class DataGrid {
    constructor() {
      this._root = null;
      this._rowsVnode = null;
      this._data = [];
      this._rows = [];
      this._sortKey = 'dateSubmitted';
      this._sortDir = 'desc'; // defaults to "Sort by: Newest"
      this._query = '';
      this._scrollTop = 0;
      this._rowHeight = 44;
      this._viewportHeight = 480;
      this._overscan = 8;
      this._actions = {};
    }

    async mount(container, props) {
      props = props || {};
      this._root = container;
      this._data = props.data || [];
      this._rowHeight = props.rowHeight || 44;
      this._viewportHeight = props.viewportHeight || 480;
      this._actions = props.actions || {};
      this._recompute();

      await tplCache.ready;
      this._build();
      this._bindScroll();
      this._renderRowsWindow();
    }

    setData(data) { this._data = data; this._recompute(); this._refreshAfterChange(); }

    setQuery(query) { this._query = query || ''; this._scrollTop = 0; this._recompute(); this._refreshAfterChange(); }

    _sort(key) {
      if (this._sortKey === key) this._sortDir = this._sortDir === 'asc' ? 'desc' : 'asc';
      else { this._sortKey = key; this._sortDir = 'asc'; }
      this._recompute();
      this._refreshAfterChange();
    }

    _setSortPreset(value) {
      const preset = SORT_PRESETS.find(p => p.value === value) || SORT_PRESETS[0];
      this._sortKey = 'dateSubmitted';
      this._sortDir = preset.dir;
      this._recompute();
      this._refreshAfterChange();
    }

    _activeSortPreset() {
      if (this._sortKey !== 'dateSubmitted') return SORT_PRESETS[0].value;
      const match = SORT_PRESETS.find(p => p.dir === this._sortDir);
      return match ? match.value : SORT_PRESETS[0].value;
    }

    _recompute() {
      let rows = window.ClaimsData.filterClaims(this._data, { query: this._query });
      if (this._sortKey) rows = window.ClaimsData.sortClaims(rows, this._sortKey, this._sortDir);
      this._rows = rows;
    }

    _refreshAfterChange() {
      this._el.querySelector('.grid-row-count').textContent = this._rows.length.toLocaleString() + ' claims';
      this._el.querySelector('.grid-search input').value = this._query;
      this._el.querySelector('.grid-sort-by-select').value = this._activeSortPreset();
      this._el.querySelectorAll('.grid-header-slot').forEach(slot => this._renderHeaderSlot(slot));
      this._renderRowsWindow();
    }

    _bindScroll() {
      this._onScroll = () => {
        const el = this._el.querySelector('.grid-scroll');
        if (!el) return;
        this._scrollTop = el.scrollTop;
        this._renderRowsWindow();
      };
      this._el.addEventListener('scroll', this._onScroll, true);
    }

    _visibleRange() {
      return window.VirtualList.computeVisibleRange({
        scrollTop: this._scrollTop,
        rowHeight: this._rowHeight,
        viewportHeight: this._viewportHeight,
        totalRows: this._rows.length,
        overscan: this._overscan,
      });
    }

    _rowVnode(claim, top) {
      const h = window.h;
      return h('div', { className: 'grid-row', style: { transform: 'translateY(' + top + 'px)' }, onclick: () => this._actions.onOpen && this._actions.onOpen(claim) },
        h('div', { className: 'grid-cell grid-cell-claimant' }, claim.claimant),
        h('div', { className: 'grid-cell' }, claim.company),
        h('div', { className: 'grid-cell' }, claim.phone),
        h('div', { className: 'grid-cell grid-cell-email' }, claim.email),
        h('div', { className: 'grid-cell' }, claim.country),
        h('div', { className: 'grid-cell grid-cell-status' },
          h('span', { className: 'badge badge-' + (STATUS_TONE[claim.status] || 'neutral') }, claim.status)),
      );
    }

    _rowsContainerVnode() {
      const h = window.h;
      const { start, end } = this._visibleRange();
      const totalHeight = window.VirtualList.totalHeight(this._rows.length, this._rowHeight);
      const slice = this._rows.slice(start, end);
      return h('div', { className: 'grid-spacer', style: { height: totalHeight + 'px' } },
        ...slice.map((claim, i) => this._rowVnode(claim, (start + i) * this._rowHeight)),
      );
    }

    _renderRowsWindow() {
      const next = this._rowsContainerVnode();
      const mount = this._el.querySelector('.grid-rows-mount');
      if (!mount) return;
      if (this._rowsVnode) window.patch(mount, next, this._rowsVnode);
      else mount.appendChild(window.renderNode(next));
      this._rowsVnode = next;
    }

    _renderHeaderSlot(slot) {
      const key = slot.getAttribute('data-sort-key');
      const next = window.Molecules.SortableHeader({
        label: COLUMN_LABELS[key], sortKey: key,
        activeKey: this._sortKey, direction: this._sortDir,
        onSort: (k) => this._sort(k),
      });
      window.Security.clearEl(slot);
      slot.appendChild(next);
    }

    _build() {
      const el = cloneShellOrFallback();
      this._root.appendChild(el);
      this._el = el;

      el.querySelector('.grid-row-count').textContent = this._rows.length.toLocaleString() + ' claims';

      el.querySelector('.grid-search-slot').appendChild(window.Molecules.SearchInput({
        className: 'grid-search',
        value: this._query,
        placeholder: 'Search name, company, phone, or email…',
        onInput: (value) => this.setQuery(value),
      }));

      const sortSelect = el.querySelector('.grid-sort-by-select');
      SORT_PRESETS.forEach(p => {
        const option = document.createElement('option');
        option.value = p.value; option.textContent = p.label;
        sortSelect.appendChild(option);
      });
      sortSelect.value = this._activeSortPreset();
      sortSelect.addEventListener('change', (e) => this._setSortPreset(e.target.value));

      el.querySelectorAll('.grid-header-slot').forEach(slot => this._renderHeaderSlot(slot));

      el.querySelector('.grid-scroll').style.height = this._viewportHeight + 'px';
    }

    destroy() {
      if (this._onScroll) this._el.removeEventListener('scroll', this._onScroll, true);
    }
  }

  window.Organisms = window.Organisms || {};
  window.Organisms.DataGrid = DataGrid;
  console.log('[organisms/data-grid] ready');
})();
