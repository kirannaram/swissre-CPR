// Lets you switch role live since there's no real login here. Wouldn't
// exist in a real app - role would just come from the session.
(function () {

  const LABELS = { admin: 'Admin', adjuster: 'Adjuster', viewer: 'Viewer' };
  const tplCache = window.preloadTemplate('components/molecules/role-switcher/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Demo role switch');
    return select;
  }

  function RoleSwitcher(props) {
    props = props || {};
    const el = cloneOrFallback();
    el.className = 'role-switcher' + (props.className ? ' ' + props.className : '');

    window.Security.clearEl(el);
    window.RBAC.allRoles().forEach(role => {
      const option = document.createElement('option');
      option.value = role;
      option.textContent = LABELS[role] || role;
      if (role === props.role) option.selected = true;
      el.appendChild(option);
    });

    if (props.onChange) el.addEventListener('change', (e) => props.onChange(e.target.value));

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.RoleSwitcher = RoleSwitcher;
  console.log('[molecules/role-switcher] ready');
})();
