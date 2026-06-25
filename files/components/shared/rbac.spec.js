require('./rbac.js');
const RBAC = global.RBAC;

describe('RBAC.can', () => {
  it('allows admin to perform every defined action', () => {
    Object.keys(RBAC.PERMISSIONS).forEach(action => {
      expect(RBAC.can(RBAC.ROLES.ADMIN, action)).toBe(true);
    });
  });

  it('allows adjuster to comment/edit docs but not delete or split/merge', () => {
    expect(RBAC.can(RBAC.ROLES.ADJUSTER, 'docs.comment')).toBe(true);
    expect(RBAC.can(RBAC.ROLES.ADJUSTER, 'docs.edit')).toBe(true);
    expect(RBAC.can(RBAC.ROLES.ADJUSTER, 'docs.delete')).toBe(false);
    expect(RBAC.can(RBAC.ROLES.ADJUSTER, 'docs.split')).toBe(false);
    expect(RBAC.can(RBAC.ROLES.ADJUSTER, 'docs.merge')).toBe(false);
  });

  it('denies viewer every mutating action', () => {
    Object.keys(RBAC.PERMISSIONS).forEach(action => {
      expect(RBAC.can(RBAC.ROLES.VIEWER, action)).toBe(false);
    });
  });

  it('returns false for an unknown action', () => {
    expect(RBAC.can(RBAC.ROLES.ADMIN, 'docs.launch-rocket')).toBe(false);
  });

  it('returns false for an unknown role', () => {
    expect(RBAC.can('superuser', 'docs.comment')).toBe(false);
  });
});

describe('RBAC.allRoles', () => {
  it('lists all three roles', () => {
    expect(RBAC.allRoles().sort()).toEqual(['adjuster', 'admin', 'viewer'].sort());
  });
});
