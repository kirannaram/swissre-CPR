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
  'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
  'components/atoms/avatar/index.html': '<div class="avatar"></div>',
  'components/molecules/search-input/index.html': '<div class="search-input"><input type="text" class="search-input-field" /></div>',
  'components/molecules/role-switcher/index.html': '<select class="role-switcher" aria-label="Demo role switch"></select>',
  'components/organisms/sidebar-nav/index.html': `
    <nav class="sidebar-nav">
      <div class="sidebar-brand">
        <span class="sidebar-brand-mark">◆</span>
        <span class="sidebar-brand-text">ClaimsOS</span>
        <button class="sidebar-toggle" type="button" aria-label="Collapse navigation"></button>
      </div>
      <div class="sidebar-items"></div>
      <div class="sidebar-upgrade">
        <p class="sidebar-upgrade-text">Upgrade to PRO to get access all Features!</p>
        <button class="sidebar-upgrade-btn" type="button">Get Pro Now!</button>
      </div>
      <div class="sidebar-user">
        <div class="sidebar-user-info">
          <div class="sidebar-user-name"></div>
          <div class="sidebar-user-role"></div>
        </div>
      </div>
    </nav>
    <button class="sidebar-item" type="button">
      <span class="sidebar-item-icon-slot"></span>
      <span class="sidebar-item-label"></span>
    </button>
  `,
  'components/organisms/app-header/index.html': '<header class="app-header"><div class="app-header-greet"></div><div class="app-header-actions"></div></header>',
});

require('../../core/security.js');
require('../../core/store.js');
require('../../core/memo.js');
require('../../core/vdom.js');
require('../shared/template-cache.js');
require('../shared/rbac.js');
require('../atoms/icon/index.js');
require('../atoms/avatar/index.js');
require('../molecules/search-input/index.js');
require('../molecules/role-switcher/index.js');
require('../organisms/sidebar-nav/index.js');
require('../organisms/app-header/index.js');
require('./nav.js');
const AppNav = global.AppNav;

describe('AppNav.mount (app shell)', () => {
  beforeEach(() => {
    document.body.innerHTML = '<aside id="sidebar-root"></aside><header id="header-root"></header>';
    delete global.AppStore;
    global.AppStore = {};
    global.localStorage.clear();
  });

  it('initializes window.AppStore with a default admin user when not already a store', async () => {
    await AppNav.mount(global.AppManifest);
    expect(global.AppStore.getState().currentUser).toEqual({ name: 'Evano', role: 'admin' });
  });

  it('does not reinitialize an already-created store', async () => {
    global.AppStore = global.createStore({ currentUser: { name: 'Custom', role: 'viewer' } });
    await AppNav.mount(global.AppManifest);
    expect(global.AppStore.getState().currentUser).toEqual({ name: 'Custom', role: 'viewer' });
  });

  it('mounts the sidebar into #sidebar-root', async () => {
    await AppNav.mount(global.AppManifest);
    expect(document.querySelectorAll('#sidebar-root .sidebar-item').length).toBe(6);
  });

  it('mounts the header into #header-root', async () => {
    await AppNav.mount(global.AppManifest);
    expect(document.querySelector('#header-root .app-header-greet')).not.toBeNull();
  });
});
