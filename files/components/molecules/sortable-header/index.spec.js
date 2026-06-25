function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

describe('Molecules.SortableHeader — templates not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../../core/security.js');
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
  });

  it('falls back to an equivalent plain structure', () => {
    const el = global.Molecules.SortableHeader({ label: 'Amount', sortKey: 'amount' });
    expect(el.tagName).toBe('BUTTON');
    expect(el.querySelector('.sortable-header-label').textContent).toBe('Amount');
  });
});

describe('Molecules.SortableHeader — templates loaded', () => {
  let SortableHeader;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplates({
      'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
      'components/molecules/sortable-header/index.html': `
        <button class="sortable-header" type="button">
          <span class="sortable-header-label"></span>
          <span class="sort-dir"></span>
        </button>
      `,
    });
    require('../../../core/security.js');
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
    SortableHeader = global.Molecules.SortableHeader;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('shows an idle sort icon when not the active column', () => {
    const el = SortableHeader({ label: 'Amount', sortKey: 'amount', activeKey: 'status' });
    expect(el.className).toBe('sortable-header');
    expect(el.querySelector('.sort-idle')).not.toBeNull();
  });

  it('shows the direction arrow when active', () => {
    const el = SortableHeader({ label: 'Amount', sortKey: 'amount', activeKey: 'amount', direction: 'desc' });
    expect(el.className).toBe('sortable-header active');
    expect(el.querySelector('.sort-dir').textContent).toBe('↓');
  });

  it('calls onSort with its sortKey when clicked', () => {
    const onSort = jest.fn();
    const el = SortableHeader({ label: 'Amount', sortKey: 'amount', onSort });
    el.dispatchEvent(new Event('click'));
    expect(onSort).toHaveBeenCalledWith('amount');
  });
});
