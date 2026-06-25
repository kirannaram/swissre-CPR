// Top header bar - search + role switcher. Writes into AppStore but never
// reads back from it after mount, so it won't fight with itself while
// typing. Other components pick up the search/role changes via Memo.store.
(function () {

  const tplCache = window.preloadTemplate('components/organisms/app-header/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const header = document.createElement('header');
    header.appendChild(Object.assign(document.createElement('div'), { className: 'app-header-greet' }));
    header.appendChild(Object.assign(document.createElement('div'), { className: 'app-header-actions' }));
    return header;
  }

  class AppHeader {
    async mount(container) {
      this._root = container;
      await tplCache.ready;

      const state = window.AppStore.getState();
      const user = state.currentUser || {};

      const el = cloneOrFallback();
      el.className = 'app-header';
      el.querySelector('.app-header-greet').textContent = 'Hello ' + (user.name || 'there') + ' \u{1F44B}';

      const actions = el.querySelector('.app-header-actions');
      actions.appendChild(window.Molecules.SearchInput({
        value: state.searchQuery,
        placeholder: 'Search claims…',
        onInput: (value) => window.AppStore.setState(() => ({ searchQuery: value })),
      }));
      actions.appendChild(window.Molecules.RoleSwitcher({
        role: user.role,
        onChange: (role) => window.AppStore.setState(s => ({ currentUser: { ...s.currentUser, role } })),
      }));

      this._root.appendChild(el);
      this._el = el;
    }

    destroy() {}
  }

  window.Organisms = window.Organisms || {};
  window.Organisms.AppHeader = AppHeader;
  console.log('[organisms/app-header] ready');
})();
