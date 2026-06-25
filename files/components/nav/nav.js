// Kept the name/path as AppNav since bootstrap.js already calls
// window.AppNav.mount() - it's grown into mounting the whole shell
// (sidebar + header) rather than just a nav bar though.
(function () {

  class AppNav {
    static async mount() {
      AppNav._ensureStore();

      const sidebarRoot = document.getElementById('sidebar-root');
      if (sidebarRoot) {
        AppNav._sidebar = new window.Organisms.SidebarNav();
        await AppNav._sidebar.mount(sidebarRoot, { activeView: 'dashboard' });
      }

      const headerRoot = document.getElementById('header-root');
      if (headerRoot) {
        AppNav._header = new window.Organisms.AppHeader();
        await AppNav._header.mount(headerRoot);
      }
    }

    static _ensureStore() {
      if (window.AppStore && typeof window.AppStore.getState === 'function') return;
      window.AppStore = window.createStore({
        currentUser: { name: 'Evano', role: window.RBAC.ROLES.ADMIN },
        searchQuery: '',
        selectedClaimId: null,
      });
    }

    static setActiveView(view) {
      if (AppNav._sidebar) AppNav._sidebar.setActiveView(view);
    }
  }

  window.AppNav = AppNav;
  console.log('[nav.js] AppNav (shell) ready');
})();
