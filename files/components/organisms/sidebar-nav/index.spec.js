function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

const SIDEBAR_HTML = `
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
`;

function setup() {
  jest.resetModules();
  window.localStorage.clear();
  global.loadView = jest.fn();
  mockTemplates({ 'components/organisms/sidebar-nav/index.html': SIDEBAR_HTML });
  require('../../../core/security.js');
  require('../../../core/store.js');
  require('../../../core/memo.js');
  require('../../shared/template-cache.js');
  require('../../atoms/icon/index.js');
  require('../../atoms/avatar/index.js');
  require('./index.js');
  global.AppStore = global.createStore({ currentUser: { name: 'Evano', role: 'admin' } });
  return global.Organisms.SidebarNav;
}

describe('Organisms.SidebarNav', () => {
  let SidebarNav;
  beforeEach(() => { SidebarNav = setup(); });

  it('renders one item per nav entry, with dashboard active by default', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(c.querySelectorAll('.sidebar-item').length).toBe(6);
    expect(c.querySelector('.sidebar-item.active').textContent).toContain('Dashboard');
  });

  it('navigates only for enabled items', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    const items = [...c.querySelectorAll('.sidebar-item')];
    items[0].dispatchEvent(new Event('click')); // Dashboard — enabled
    expect(global.loadView).toHaveBeenCalledWith('dashboard');

    global.loadView.mockClear();
    items[1].dispatchEvent(new Event('click')); // Product — disabled
    expect(global.loadView).not.toHaveBeenCalled();
  });

  it('puts the toggle button next to the brand, not at the bottom', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(c.querySelector('.sidebar-brand .sidebar-toggle')).not.toBeNull();
  });

  it('toggles collapsed state and persists it to localStorage', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(c.querySelector('.sidebar-nav').className).not.toContain('collapsed');

    c.querySelector('.sidebar-toggle').dispatchEvent(new Event('click'));
    expect(c.querySelector('.sidebar-nav').className).toContain('collapsed');
    expect(window.localStorage.getItem('cpr.sidebar.collapsed')).toBe('1');
  });

  it('restores collapsed state from localStorage on mount', async () => {
    window.localStorage.setItem('cpr.sidebar.collapsed', '1');
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(c.querySelector('.sidebar-nav').className).toContain('collapsed');
  });

  it('reflects setActiveView in the rendered DOM', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    nav.setActiveView('dashboard');
    expect(c.querySelector('.sidebar-item.active').textContent).toContain('Dashboard');
  });

  it('renders the upgrade-to-PRO card above the user info', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    const upgrade = c.querySelector('.sidebar-upgrade');
    expect(upgrade).not.toBeNull();
    expect(upgrade.querySelector('.sidebar-upgrade-btn').textContent).toBe('Get Pro Now!');

    const nav_ = c.querySelector('.sidebar-nav');
    const order = [...nav_.children].map(el => el.className);
    expect(order.indexOf('sidebar-upgrade')).toBeLessThan(order.indexOf('sidebar-user'));
  });

  it('hides the upgrade card and user info text via the collapsed class (CSS-driven)', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    c.querySelector('.sidebar-toggle').dispatchEvent(new Event('click'));
    // markup stays present; visibility is delegated to .collapsed CSS rules
    expect(c.querySelector('.sidebar-nav.collapsed .sidebar-upgrade')).not.toBeNull();
    expect(c.querySelector('.sidebar-nav.collapsed .avatar')).not.toBeNull();
  });

  it('renders the current user name/role at the bottom of the sidebar', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(c.querySelector('.sidebar-user-name').textContent).toBe('Evano');
    expect(c.querySelector('.sidebar-user-role').textContent).toBe('Admin');
  });

  it('updates the displayed role when AppStore.currentUser.role changes', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    global.AppStore.setState(s => ({ currentUser: { ...s.currentUser, role: 'viewer' } }));
    expect(c.querySelector('.sidebar-user-role').textContent).toBe('Viewer');
  });

  it('does not duplicate the avatar/chevron across multiple user updates', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    global.AppStore.setState(s => ({ currentUser: { ...s.currentUser, role: 'viewer' } }));
    global.AppStore.setState(s => ({ currentUser: { ...s.currentUser, role: 'admin' } }));
    expect(c.querySelectorAll('.sidebar-user .avatar').length).toBe(1);
    expect(c.querySelectorAll('.sidebar-user-chevron').length).toBe(1);
  });

  it('destroy() unsubscribes from the store without throwing', async () => {
    const nav = new SidebarNav();
    const c = document.createElement('div');
    await nav.mount(c);
    expect(() => nav.destroy()).not.toThrow();
  });
});
