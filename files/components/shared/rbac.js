// Simple role-based permission lookup.
// Note: this is UI-only, not a security boundary - backend has to
// re-check every mutating request regardless of what the client sends.
(function () {

  const ROLES = {
    ADMIN: 'admin',
    ADJUSTER: 'adjuster',
    VIEWER: 'viewer',
  };

  const PERMISSIONS = {
    'docs.split':    [ROLES.ADMIN],
    'docs.merge':    [ROLES.ADMIN],
    'docs.delete':   [ROLES.ADMIN],
    'docs.comment':  [ROLES.ADMIN, ROLES.ADJUSTER],
    'docs.edit':     [ROLES.ADMIN, ROLES.ADJUSTER],
  };

  function can(role, action) {
    const allowed = PERMISSIONS[action];
    if (!allowed) return false;
    return allowed.indexOf(role) !== -1;
  }

  function allRoles() {
    return Object.values(ROLES);
  }

  window.RBAC = { ROLES, PERMISSIONS, can, allRoles };
  console.log('[rbac.js] ready');
})();
