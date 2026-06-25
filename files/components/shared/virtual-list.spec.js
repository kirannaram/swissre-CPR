require('./virtual-list.js');
const VirtualList = global.VirtualList;

describe('computeVisibleRange', () => {
  it('returns the top window when scrolled to the top', () => {
    const range = VirtualList.computeVisibleRange({
      scrollTop: 0, rowHeight: 40, viewportHeight: 400, totalRows: 20000, overscan: 5,
    });
    expect(range.start).toBe(0);
    expect(range.end).toBe(15); // 10 visible + 5 overscan, clamped at start
  });

  it('windows around the middle of the dataset', () => {
    const range = VirtualList.computeVisibleRange({
      scrollTop: 40000, rowHeight: 40, viewportHeight: 400, totalRows: 20000, overscan: 5,
    });
    // firstVisible = 1000, visibleCount = 10
    expect(range.start).toBe(995);
    expect(range.end).toBe(1015);
  });

  it('clamps the end to totalRows near the bottom', () => {
    const range = VirtualList.computeVisibleRange({
      scrollTop: 799600, rowHeight: 40, viewportHeight: 400, totalRows: 20000, overscan: 5,
    });
    expect(range.end).toBe(20000);
    expect(range.start).toBeLessThan(20000);
  });

  it('returns an empty range for an empty dataset', () => {
    expect(VirtualList.computeVisibleRange({ totalRows: 0 })).toEqual({ start: 0, end: 0 });
  });

  it('never returns end < start', () => {
    const range = VirtualList.computeVisibleRange({
      scrollTop: 0, rowHeight: 40, viewportHeight: 0, totalRows: 10, overscan: 0,
    });
    expect(range.end).toBeGreaterThanOrEqual(range.start);
  });
});

describe('totalHeight / offsetY', () => {
  it('computes total scroll height', () => {
    expect(VirtualList.totalHeight(20000, 40)).toBe(800000);
  });

  it('computes the pixel offset of the window start', () => {
    expect(VirtualList.offsetY(995, 40)).toBe(39800);
  });
});
