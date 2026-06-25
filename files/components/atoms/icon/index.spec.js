function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Atoms.Icon — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('./index.js');
  });

  it('falls back to a plain <span> when the template fetch has not resolved yet', () => {
    const el = global.Atoms.Icon({ name: 'search' });
    expect(el.tagName).toBe('SPAN');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toBe('search');
  });
});

describe('Atoms.Icon — template loaded', () => {
  let Icon;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate('<span class="icon material-icons" aria-hidden="true"></span>');
    require('../../shared/template-cache.js');
    require('./index.js');
    Icon = global.Atoms.Icon;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders the Material Icons ligature name for a known icon name', () => {
    expect(Icon({ name: 'search' }).textContent).toBe('search');
  });

  it('includes the material-icons class so the Google Fonts ligature renders', () => {
    expect(Icon({ name: 'search' }).className).toBe('icon material-icons');
  });

  it('falls back to a placeholder ligature for an unknown name', () => {
    expect(Icon({ name: 'does-not-exist' }).textContent).toBe('help_outline');
  });

  it('applies the requested font size', () => {
    expect(Icon({ name: 'menu', size: 24 }).style.fontSize).toBe('24px');
  });

  it('exposes the full list of supported icon names', () => {
    expect(global.Atoms.ICON_NAMES).toContain('dashboard');
  });
});
