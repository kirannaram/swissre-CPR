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
    'components/organisms/app-header/index.html': '<header class="app-header"><div class="app-header-greet"></div><div class="app-header-actions"></div></header>',
    'components/molecules/search-input/index.html': '<div class="search-input"><input type="text" class="search-input-field" /></div>',
    'components/molecules/role-switcher/index.html': '<select class="role-switcher" aria-label="Demo role switch"></select>',
    'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
  });
  require('../../../core/security.js');
  require('../../../core/store.js');
  require('../../../core/vdom.js');
  require('../../shared/template-cache.js');
  require('../../atoms/icon/index.js');
  require('../../shared/rbac.js');
  require('../../molecules/search-input/index.js');
  require('../../molecules/role-switcher/index.js');
  require('./index.js');
  return global.Organisms.AppHeader;
}

describe('Organisms.AppHeader', () => {
  let AppHeader;
  beforeEach(() => {
    AppHeader = setup();
    global.AppStore = global.createStore({ currentUser: { name: 'Evano', role: 'admin' }, searchQuery: '' });
  });

  it('greets the current user from the store', async () => {
    const header = new AppHeader();
    const c = document.createElement('div');
    await header.mount(c);
    expect(c.querySelector('.app-header-greet').textContent).toContain('Evano');
  });

  it('does not render the user avatar — that lives in SidebarNav now', async () => {
    const header = new AppHeader();
    const c = document.createElement('div');
    await header.mount(c);
    expect(c.querySelector('.avatar')).toBeNull();
  });

  it('writes typed search text into AppStore.searchQuery', async () => {
    const header = new AppHeader();
    const c = document.createElement('div');
    await header.mount(c);
    const input = c.querySelector('input');
    input.value = 'jane cooper';
    input.dispatchEvent(new Event('input'));
    expect(global.AppStore.getState().searchQuery).toBe('jane cooper');
  });

  it('writes the selected role into AppStore.currentUser.role without losing the name', async () => {
    const header = new AppHeader();
    const c = document.createElement('div');
    await header.mount(c);
    const select = c.querySelector('select');
    select.value = 'viewer';
    select.dispatchEvent(new Event('change'));
    expect(global.AppStore.getState().currentUser).toEqual({ name: 'Evano', role: 'viewer' });
  });
});
