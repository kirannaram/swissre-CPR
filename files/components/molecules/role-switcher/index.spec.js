function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Molecules.RoleSwitcher — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../../core/security.js');
    require('../../shared/template-cache.js');
    require('../../shared/rbac.js');
    require('./index.js');
  });

  it('falls back to a plain <select> with one option per role', () => {
    const el = global.Molecules.RoleSwitcher({ role: 'admin' });
    expect(el.tagName).toBe('SELECT');
    expect(el.querySelectorAll('option').length).toBe(3);
  });
});

describe('Molecules.RoleSwitcher — template loaded', () => {
  let RoleSwitcher;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate('<select class="role-switcher" aria-label="Demo role switch"></select>');
    require('../../../core/security.js');
    require('../../shared/template-cache.js');
    require('../../shared/rbac.js');
    require('./index.js');
    RoleSwitcher = global.Molecules.RoleSwitcher;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders one option per role', () => {
    const el = RoleSwitcher({ role: 'admin' });
    expect(el.querySelectorAll('option').length).toBe(3);
  });

  it('marks the current role as selected', () => {
    const el = RoleSwitcher({ role: 'adjuster' });
    const selected = [...el.querySelectorAll('option')].find(o => o.selected);
    expect(selected.value).toBe('adjuster');
  });

  it('calls onChange with the new role', () => {
    const onChange = jest.fn();
    const el = RoleSwitcher({ role: 'admin', onChange });
    el.value = 'viewer';
    el.dispatchEvent(new Event('change'));
    expect(onChange).toHaveBeenCalledWith('viewer');
  });
});
