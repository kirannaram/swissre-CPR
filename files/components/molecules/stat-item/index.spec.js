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
    'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
    'components/atoms/avatar/index.html': '<div class="avatar"></div>',
    'components/molecules/stat-item/index.html': `
      <div class="stat-item">
        <div class="stat-item-icon"></div>
        <div class="stat-item-body">
          <div class="stat-item-label"></div>
          <div class="stat-item-value"></div>
          <div class="stat-item-delta"></div>
          <div class="stat-item-avatars"></div>
        </div>
      </div>
    `,
  });
  require('../../../core/security.js');
  require('../../shared/template-cache.js');
  require('../../atoms/icon/index.js');
  require('../../atoms/avatar/index.js');
  require('./index.js');
  return global.Molecules.StatItem;
}

describe('Molecules.StatItem', () => {
  let StatItem;
  beforeEach(() => { StatItem = setup(); });

  it('renders the label and value', () => {
    const el = StatItem({ icon: 'customers', label: 'Total Customers', value: '5,423' });
    expect(el.querySelector('.stat-item-label').textContent).toBe('Total Customers');
    expect(el.querySelector('.stat-item-value').textContent).toBe('5,423');
  });

  it('shows an upward delta in green and hides the avatar slot', () => {
    const el = StatItem({ icon: 'customers', label: 'Total Customers', value: '5,423', delta: { direction: 'up', value: '16%', suffix: 'this month' } });
    expect(el.querySelector('.stat-item-delta').className).toContain('stat-item-delta-up');
    expect(el.querySelector('.stat-item-delta strong').textContent).toBe('16%');
    expect(el.querySelector('.stat-item-delta').textContent).toContain('this month');
    expect(el.querySelector('.stat-item-avatars').style.display).toBe('none');
  });

  it('shows a downward delta', () => {
    const el = StatItem({ icon: 'members', label: 'Members', value: '1,893', delta: { direction: 'down', value: '1%', suffix: 'this month' } });
    expect(el.querySelector('.stat-item-delta').className).toContain('stat-item-delta-down');
  });

  it('renders an avatar stack instead of a delta when avatars are given', () => {
    const el = StatItem({ icon: 'monitor', label: 'Active Now', value: '189', avatars: ['Jane Cooper', 'Floyd Miles', 'Ronald Richards'] });
    expect(el.querySelectorAll('.stat-item-avatar').length).toBe(3);
    expect(el.querySelector('.stat-item-delta').style.display).toBe('none');
  });

  it('hides both delta and avatars when neither is given', () => {
    const el = StatItem({ icon: 'customers', label: 'Plain', value: '1' });
    expect(el.querySelector('.stat-item-delta').style.display).toBe('none');
    expect(el.querySelector('.stat-item-avatars').style.display).toBe('none');
  });
});
