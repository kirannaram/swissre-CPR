function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Atoms.Badge — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('./index.js');
  });

  it('falls back to a plain <span> when the template fetch has not resolved yet', () => {
    const el = global.Atoms.Badge({}, ['New']);
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('badge badge-neutral');
    expect(el.textContent).toBe('New');
  });
});

describe('Atoms.Badge — template loaded', () => {
  let Badge;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate('<span class="badge badge-neutral"></span>');
    require('../../shared/template-cache.js');
    require('./index.js');
    Badge = global.Atoms.Badge;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('defaults to the neutral tone', () => {
    const el = Badge({}, ['New']);
    expect(el.className).toBe('badge badge-neutral');
    expect(el.textContent).toBe('New');
  });

  it('applies a known tone', () => {
    expect(Badge({ tone: 'success' }, ['Active']).className).toBe('badge badge-success');
  });

  it('falls back to neutral for an unknown tone', () => {
    expect(Badge({ tone: 'rainbow' }, ['x']).className).toBe('badge badge-neutral');
  });

  it('returns a fresh node on every call', () => {
    const a = Badge({}, ['A']);
    const b = Badge({}, ['B']);
    expect(a).not.toBe(b);
  });
});
