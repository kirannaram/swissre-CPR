// Math for virtualized scrolling - given scroll position + row height,
// figure out which row indices actually need to be in the DOM.
(function () {

  function computeVisibleRange(opts) {
    opts = opts || {};
    const scrollTop = Math.max(0, opts.scrollTop || 0);
    const rowHeight = opts.rowHeight || 1;
    const viewportHeight = opts.viewportHeight || 0;
    const totalRows = Math.max(0, opts.totalRows || 0);
    const overscan = opts.overscan || 0;

    if (totalRows === 0) return { start: 0, end: 0 };

    const firstVisible = Math.floor(scrollTop / rowHeight);
    const visibleCount = Math.ceil(viewportHeight / rowHeight);

    const start = Math.max(0, firstVisible - overscan);
    const end = Math.min(totalRows, firstVisible + visibleCount + overscan);

    return { start, end: Math.max(start, end) };
  }

  function totalHeight(totalRows, rowHeight) {
    return Math.max(0, totalRows) * rowHeight;
  }

  function offsetY(start, rowHeight) {
    return start * rowHeight;
  }

  window.VirtualList = { computeVisibleRange, totalHeight, offsetY };
  console.log('[virtual-list.js] ready');
})();
