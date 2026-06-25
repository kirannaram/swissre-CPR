// Collapsible left nav + the user card at the bottom. Only Dashboard is
// wired up, rest are disabled placeholders for now. Collapsed state goes
// in localStorage since it's just a UI preference, not anything sensitive.
//
// Mounted once and never torn down, so instead of re-rendering on every
// state change we just mutate the DOM directly (toggle a class, swap an
// icon, etc).
(function () {

  const ITEMS = [
    { view: 'dashboard', label: 'Dashboard', icon: 'dashboard', enabled: true },
    { view: 'product',   label: 'Product',   icon: 'product',   enabled: false },
    { view: 'customers', label: 'Customers', icon: 'customers', enabled: false },
    { view: 'income',    label: 'Income',    icon: 'income',    enabled: false },
    { view: 'promote',   label: 'Promote',   icon: 'promote',   enabled: false },
    { view: 'help',      label: 'Help',      icon: 'help',      enabled: false },
  ];

  const ROLE_LABELS = { admin: 'Admin', adjuster: 'Adjuster', viewer: 'Viewer' };
  const STORAGE_KEY = 'cpr.sidebar.collapsed';

  const tplCache = window.preloadTemplate('components/organisms/sidebar-nav/index.html');

  function cloneShellOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.querySelector('.sidebar-nav').cloneNode(true);
    const nav = document.createElement('nav');
    const items = document.createElement('div'); items.className = 'sidebar-items';
    const user = document.createElement('div'); user.className = 'sidebar-user';
    const info = document.createElement('div'); info.className = 'sidebar-user-info';
    info.appendChild(Object.assign(document.createElement('div'), { className: 'sidebar-user-name' }));
    info.appendChild(Object.assign(document.createElement('div'), { className: 'sidebar-user-role' }));
    user.appendChild(info);
    nav.appendChild(items); nav.appendChild(user);
    return nav;
  }

  function cloneItemOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.querySelector('.sidebar-item').cloneNode(true);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sidebar-item';
    btn.appendChild(Object.assign(document.createElement('span'), { className: 'sidebar-item-icon-slot' }));
    btn.appendChild(Object.assign(document.createElement('span'), { className: 'sidebar-item-label' }));
    return btn;
  }

  class SidebarNav {
    constructor() {
      this._root = null;
      this._el = null;
      this._collapsed = false;
      this._activeView = 'dashboard';
    }

    async mount(container, opts) {
      opts = opts || {};
      this._root = container;
      this._activeView = opts.activeView || 'dashboard';
      try { this._collapsed = window.localStorage.getItem(STORAGE_KEY) === '1'; }
      catch (e) { this._collapsed = false; }

      await tplCache.ready;
      this._build();

      if (window.AppStore && window.Memo) {
        this._unsubUser = window.Memo.store(window.AppStore, s => s.currentUser)(
          () => this._renderUser(),
        );
      }
    }

    setActiveView(view) {
      this._activeView = view;
      this._el?.querySelectorAll('.sidebar-item').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-view') === view);
      });
    }

    _toggle() {
      this._collapsed = !this._collapsed;
      try { window.localStorage.setItem(STORAGE_KEY, this._collapsed ? '1' : '0'); }
      catch (e) { /* localStorage unavailable — collapse state just won't persist */ }
      this._el.classList.toggle('collapsed', this._collapsed);
      this._renderToggleIcon();
    }

    _renderToggleIcon() {
      const slot = this._el.querySelector('.sidebar-toggle');
      window.Security.clearEl(slot);
      slot.setAttribute('aria-label', this._collapsed ? 'Expand navigation' : 'Collapse navigation');
      slot.appendChild(window.Atoms.Icon({ name: this._collapsed ? 'chevronRight' : 'chevronLeft', size: 14 }));
    }

    _renderUser() {
      const user = (window.AppStore && window.AppStore.getState().currentUser) || {};
      const avatarSlot = this._el.querySelector('.sidebar-user');
      const existingAvatar = avatarSlot.querySelector('.avatar');
      const avatar = window.Atoms.Avatar({ name: user.name, size: 36 });
      if (existingAvatar) existingAvatar.replaceWith(avatar);
      else avatarSlot.insertBefore(avatar, avatarSlot.firstChild);

      this._el.querySelector('.sidebar-user-name').textContent = user.name || '';
      this._el.querySelector('.sidebar-user-role').textContent = ROLE_LABELS[user.role] || user.role || '';

      const chevronSlot = this._el.querySelector('.sidebar-user');
      const existingChevron = chevronSlot.querySelector('.sidebar-user-chevron');
      if (!existingChevron) {
        chevronSlot.appendChild(window.Atoms.Icon({ name: 'chevronDown', size: 12, className: 'sidebar-user-chevron' }));
      }
    }

    _build() {
      const el = cloneShellOrFallback();
      el.classList.toggle('collapsed', this._collapsed);

      const itemsMount = el.querySelector('.sidebar-items');
      ITEMS.forEach(item => {
        const btn = cloneItemOrFallback();
        btn.setAttribute('data-view', item.view);
        btn.classList.toggle('active', item.view === this._activeView);
        btn.classList.toggle('disabled', !item.enabled);
        btn.title = item.label;
        btn.querySelector('.sidebar-item-icon-slot').appendChild(window.Atoms.Icon({ name: item.icon, size: 16 }));
        btn.querySelector('.sidebar-item-label').textContent = item.label;
        btn.addEventListener('click', () => { if (item.enabled) window.loadView(item.view); });
        itemsMount.appendChild(btn);
      });

      el.querySelector('.sidebar-toggle').addEventListener('click', () => this._toggle());

      this._root.appendChild(el);
      this._el = el;
      this._renderToggleIcon();
      this._renderUser();
    }

    destroy() {
      if (this._unsubUser) this._unsubUser();
    }
  }

  window.Organisms = window.Organisms || {};
  window.Organisms.SidebarNav = SidebarNav;
  console.log('[organisms/sidebar-nav] ready');
})();
