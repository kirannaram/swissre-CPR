function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Molecules.ProgressBar — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('./index.js');
  });

  it('falls back to an equivalent plain structure', () => {
    const el = global.Molecules.ProgressBar({ percent: 42 });
    expect(el.querySelector('.progress-fill').style.width).toBe('42%');
    expect(el.querySelector('.progress-percent').textContent).toBe('42%');
  });
});

describe('Molecules.ProgressBar — template loaded', () => {
  let ProgressBar;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate(`
      <div class="progress-bar">
        <div class="progress-label"></div>
        <div class="progress-track"><div class="progress-fill"></div></div>
        <div class="progress-percent"></div>
      </div>
    `);
    require('../../shared/template-cache.js');
    require('./index.js');
    ProgressBar = global.Molecules.ProgressBar;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders the fill width and percent label', () => {
    const el = ProgressBar({ percent: 42 });
    expect(el.querySelector('.progress-fill').style.width).toBe('42%');
    expect(el.querySelector('.progress-percent').textContent).toBe('42%');
  });

  it('clamps percent to [0, 100]', () => {
    expect(ProgressBar({ percent: 150 }).querySelector('.progress-fill').style.width).toBe('100%');
    expect(ProgressBar({ percent: -10 }).querySelector('.progress-fill').style.width).toBe('0%');
  });

  it('shows a label when provided and hides it otherwise', () => {
    const withLabel = ProgressBar({ percent: 10, label: 'Loading document…' });
    expect(withLabel.querySelector('.progress-label').textContent).toBe('Loading document…');
    expect(withLabel.querySelector('.progress-label').style.display).toBe('');

    const withoutLabel = ProgressBar({ percent: 10 });
    expect(withoutLabel.querySelector('.progress-label').style.display).toBe('none');
  });
});
