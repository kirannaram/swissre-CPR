function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

mockTemplates({
  'components/pages/claims-dashboard/index.html': `
    <div class="view-root dashboard-view">
      <h1 class="page-title">Claims</h1>
      <p class="page-sub">20,000+ claims, virtualized for instant scroll, sort, and filter.</p>
      <div class="stats-card"></div>
      <div class="grid-mount"></div>
    </div>
  `,
  'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
  'components/atoms/avatar/index.html': '<div class="avatar"></div>',
  'components/molecules/stat-item/index.html': `
    <div class="stat-item">
      <div class="stat-item-icon"></div>
      <div class="stat-item-body">
        <div class="stat-item-label"></div>
        <div class="stat-item-value"></div>
        <div class="stat-item-delta"></div>
        <div class="stat-item-avatars"></div>
      </div>
    </div>
  `,
  'components/molecules/search-input/index.html': '<div class="search-input"><input type="text" class="search-input-field" /></div>',
  'components/molecules/sortable-header/index.html': `
    <button class="sortable-header" type="button">
      <span class="sortable-header-label"></span>
      <span class="sort-dir"></span>
    </button>
  `,
  'components/organisms/data-grid/index.html': `
    <div class="data-grid">
      <div class="grid-toolbar">
        <span class="grid-row-count"></span>
        <div class="grid-toolbar-filters">
          <div class="grid-search-slot"></div>
          <label class="grid-sort-by">
            <span class="grid-sort-by-label">Sort by:</span>
            <select class="grid-sort-by-select" aria-label="Sort by"></select>
          </label>
        </div>
      </div>
      <div class="grid-header">
        <div class="grid-cell grid-cell-claimant grid-header-slot" data-sort-key="claimant"></div>
        <div class="grid-cell grid-header-slot" data-sort-key="company"></div>
        <div class="grid-cell">Phone Number</div>
        <div class="grid-cell grid-cell-email">Email</div>
        <div class="grid-cell grid-header-slot" data-sort-key="country"></div>
        <div class="grid-cell grid-cell-status grid-header-slot" data-sort-key="status"></div>
      </div>
      <div class="grid-scroll">
        <div class="grid-rows-mount"></div>
      </div>
    </div>
  `,
});

require('../../../core/error-boundary.js');
require('../../../core/security.js');
require('../../../core/store.js');
require('../../../core/memo.js');
require('../../../core/vdom.js');
require('../../shared/template-cache.js');
require('../../shared/claims-data.js');
require('../../shared/virtual-list.js');
require('../../atoms/icon/index.js');
require('../../atoms/badge/index.js');
require('../../atoms/avatar/index.js');
require('../../molecules/sortable-header/index.js');
require('../../molecules/search-input/index.js');
require('../../molecules/stat-item/index.js');
require('../../organisms/data-grid/index.js');
require('./index.js');
const ClaimsDashboardView = global.__views['dashboard'];

function setupStore() {
  global.AppStore = global.createStore({
    currentUser: { name: 'Evano', role: 'admin' },
    searchQuery: '',
    selectedClaimId: null,
  });
}

describe('ClaimsDashboardView — registration', () => {
  it('registers on window.__views["dashboard"]', () => {
    expect(ClaimsDashboardView).toBeDefined();
  });
});

describe('ClaimsDashboardView — mount()', () => {
  beforeEach(() => {
    setupStore();
    global.loadScriptsInOrder = jest.fn().mockResolvedValue(undefined);
    global.AppNav = { setActiveView: jest.fn() };
    global.loadView = jest.fn();
  });

  it('generates 20000 claims and mounts a virtualized grid', async () => {
    const view = new ClaimsDashboardView();
    const c = document.createElement('div');
    await view.mount(c);
    expect(view._data.length).toBe(20000);
    expect(c.querySelectorAll('.grid-row').length).toBeGreaterThan(0);
    expect(c.querySelectorAll('.grid-row').length).toBeLessThan(60);
  });

  it('renders the Total Customers / Members / Active Now summary card', async () => {
    const view = new ClaimsDashboardView();
    const c = document.createElement('div');
    await view.mount(c);
    const items = c.querySelectorAll('.stats-card .stat-item');
    expect(items.length).toBe(3);
    expect(items[0].querySelector('.stat-item-label').textContent).toBe('Total Customers');
    expect(items[0].querySelector('.stat-item-value').textContent).toBe('20,000');
    expect(items[1].querySelector('.stat-item-label').textContent).toBe('Members');
    expect(items[2].querySelector('.stat-item-label').textContent).toBe('Active Now');
    expect(items[2].querySelectorAll('.stat-item-avatar').length).toBe(4);
  });

  it('forwards AppStore.searchQuery changes into the grid', async () => {
    const view = new ClaimsDashboardView();
    const c = document.createElement('div');
    await view.mount(c);
    global.AppStore.setState(() => ({ searchQuery: 'Claimant 1' }));
    const expectedCount = global.ClaimsData.filterClaims(view._data, { query: 'Claimant 1' }).length;
    expect(c.querySelector('.grid-row-count').textContent).toBe(expectedCount.toLocaleString() + ' claims');
  });

  it('stores the selected claim and navigates to claim-documents when a row is clicked', async () => {
    const view = new ClaimsDashboardView();
    const c = document.createElement('div');
    await view.mount(c);
    const firstId = view._data.find(claim => claim.claimant === c.querySelector('.grid-row .grid-cell-claimant').textContent).id;
    c.querySelector('.grid-row').dispatchEvent(new Event('click', { bubbles: true }));
    expect(global.AppStore.getState().selectedClaimId).toBe(firstId);
    expect(global.loadView).toHaveBeenCalledWith('claim-documents');
  });

  it('destroy() unsubscribes from the store and the grid without throwing', async () => {
    const view = new ClaimsDashboardView();
    const c = document.createElement('div');
    await view.mount(c);
    expect(() => view.destroy()).not.toThrow();
  });
});
