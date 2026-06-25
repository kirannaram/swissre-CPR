function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

function setup() {
  jest.resetModules();
  mockTemplates({
    'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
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
  require('../../../core/security.js');
  require('../../../core/vdom.js');
  require('../../shared/template-cache.js');
  require('../../atoms/icon/index.js');
  require('../../shared/claims-data.js');
  require('../../shared/virtual-list.js');
  require('../../molecules/sortable-header/index.js');
  require('../../molecules/search-input/index.js');
  require('./index.js');
  return { DataGrid: global.Organisms.DataGrid, ClaimsData: global.ClaimsData };
}

async function mountGrid(DataGrid, props) {
  const grid = new DataGrid();
  const c = document.createElement('div');
  await grid.mount(c, props);
  return { grid, c };
}

describe('Organisms.DataGrid — virtualization', () => {
  it('renders far fewer row DOM nodes than total claims', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(5000);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 400 });
    const rows = c.querySelectorAll('.grid-row');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(60);
  });

  it('shows the correct total claim count in the toolbar', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(123);
    const { c } = await mountGrid(DataGrid, { data });
    expect(c.querySelector('.grid-row-count').textContent).toBe('123 claims');
  });

  it('re-windows rows (without duplicating) when scrolled', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(5000);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 400 });
    const firstRowTextBefore = c.querySelector('.grid-row .grid-cell-claimant').textContent;

    const scrollEl = c.querySelector('.grid-scroll');
    scrollEl.scrollTop = 40000;
    scrollEl.dispatchEvent(new Event('scroll', { bubbles: false }));

    const rowsAfter = c.querySelectorAll('.grid-row');
    const firstRowTextAfter = rowsAfter[0].querySelector('.grid-cell-claimant').textContent;
    expect(firstRowTextAfter).not.toBe(firstRowTextBefore);
    expect(rowsAfter.length).toBeLessThan(60);
  });
});

describe('Organisms.DataGrid — columns', () => {
  it('renders Customer Name, Company, Phone Number, Email, Country, and Status — no Actions column', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(5);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const headerLabels = c.querySelector('.grid-header').textContent;
    expect(headerLabels).toContain('Customer Name');
    expect(headerLabels).toContain('Company');
    expect(headerLabels).toContain('Phone Number');
    expect(headerLabels).toContain('Email');
    expect(headerLabels).toContain('Country');
    expect(headerLabels).toContain('Status');
    expect(headerLabels).not.toContain('Actions');

    const row = c.querySelector('.grid-row');
    expect(row.querySelectorAll('.grid-cell').length).toBe(6);
    expect(row.querySelector('.btn')).toBeNull();

    const shownNames = data.map(d => d.claimant);
    expect(shownNames).toContain(row.querySelector('.grid-cell-claimant').textContent);
    expect(row.querySelector('.grid-cell-status .badge')).not.toBeNull();
  });

  it('renders the status badge with the bordered tone class', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = [{ ...ClaimsData.generateClaims(1)[0], status: 'Approved' }];
    const { c } = await mountGrid(DataGrid, { data });
    expect(c.querySelector('.grid-cell-status .badge').className).toBe('badge badge-success');
  });
});

describe('Organisms.DataGrid — sort and filter', () => {
  it('sorts by Company ascending when its header is clicked', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const companyHeader = [...c.querySelectorAll('.sortable-header')].find(b => b.textContent.includes('Company'));

    companyHeader.dispatchEvent(new Event('click'));
    const companies = [...c.querySelectorAll('.grid-row .grid-cell')].filter((_, i) => i % 6 === 1).map(el => el.textContent);
    expect(companies).toEqual([...companies].sort());
  });

  it('sorts by Country when its header is clicked', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const countryHeader = [...c.querySelectorAll('.sortable-header')].find(b => b.textContent.includes('Country'));

    countryHeader.dispatchEvent(new Event('click'));
    const countries = [...c.querySelectorAll('.grid-row .grid-cell')].filter((_, i) => i % 6 === 4).map(el => el.textContent);
    expect(countries).toEqual([...countries].sort());
  });

  it('defaults to "Sort by: Newest" (most recently submitted first)', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    expect(c.querySelector('.grid-sort-by-select').value).toBe('newest');
    // the most-recently-generated claimant ("Claimant 50") is dated latest, so it should lead
    expect(c.querySelector('.grid-row .grid-cell-claimant').textContent).toBe('Claimant 50');
  });

  it('switches to oldest-first via the Sort by dropdown', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const select = c.querySelector('.grid-sort-by-select');
    select.value = 'oldest';
    select.dispatchEvent(new Event('change'));
    expect(c.querySelector('.grid-row .grid-cell-claimant').textContent).toBe('Claimant 1');
  });

  it('falls back to the Newest preset value when sorted by a different column', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const companyHeader = [...c.querySelectorAll('.sortable-header')].find(b => b.textContent.includes('Company'));
    companyHeader.dispatchEvent(new Event('click'));
    expect(c.querySelector('.grid-sort-by-select').value).toBe('newest');
  });

  it('filters by free-text query', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { grid, c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    grid.setQuery('Claimant 1');
    const count = c.querySelector('.grid-row-count').textContent;
    expect(count).toBe(ClaimsData.filterClaims(data, { query: 'Claimant 1' }).length.toLocaleString() + ' claims');
  });

  it('renders its own search field in the toolbar and filters rows when typed into', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    const searchInput = c.querySelector('.grid-search input');
    expect(searchInput).not.toBeNull();

    searchInput.value = 'Claimant 2';
    searchInput.dispatchEvent(new Event('input'));

    const expectedCount = ClaimsData.filterClaims(data, { query: 'Claimant 2' }).length;
    expect(c.querySelector('.grid-row-count').textContent).toBe(expectedCount.toLocaleString() + ' claims');
    expect([...c.querySelectorAll('.grid-row .grid-cell-claimant')].every(el => el.textContent.includes('Claimant 2'))).toBe(true);
  });

  it('keeps the toolbar search field in sync when setQuery is called externally', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(50);
    const { grid, c } = await mountGrid(DataGrid, { data, rowHeight: 40, viewportHeight: 4000 });
    grid.setQuery('Claimant 5');
    expect(c.querySelector('.grid-search input').value).toBe('Claimant 5');
  });
});

describe('Organisms.DataGrid — row navigation', () => {
  it('invokes onOpen when a row is clicked', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(3);
    const onOpen = jest.fn();
    const grid = new DataGrid();
    const c = document.createElement('div');
    await grid.mount(c, { data, rowHeight: 40, viewportHeight: 4000, actions: { onOpen } });
    const firstRowName = c.querySelector('.grid-row .grid-cell-claimant').textContent;
    c.querySelector('.grid-row').dispatchEvent(new Event('click', { bubbles: true }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ claimant: firstRowName }));
  });
});

describe('Organisms.DataGrid — destroy', () => {
  it('removes the scroll listener without throwing', async () => {
    const { DataGrid, ClaimsData } = setup();
    const data = ClaimsData.generateClaims(10);
    const { grid } = await mountGrid(DataGrid, { data });
    expect(() => grid.destroy()).not.toThrow();
  });
});
