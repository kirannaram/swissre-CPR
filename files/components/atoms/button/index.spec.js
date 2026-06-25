function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Atoms.Button — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {})); // never resolves
    require('../../shared/template-cache.js');
    require('./index.js');
  });

  it('falls back to a plain <button> when the template fetch has not resolved yet', () => {
    const Button = global.Atoms.Button;
    const el = Button({}, ['Click me']);
    expect(el.tagName).toBe('BUTTON');
    expect(el.className).toBe('btn btn-primary');
    expect(el.textContent).toBe('Click me');
  });
});

describe('Atoms.Button — template loaded', () => {
  let Button;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate('<button class="btn btn-primary" type="button"></button>');
    require('../../shared/template-cache.js');
    require('./index.js');
    Button = global.Atoms.Button;
    await new Promise(resolve => setTimeout(resolve, 0)); // flush the loadHTMLTemplate().then() microtask
  });

  it('clones the template and applies the default primary variant', () => {
    const el = Button({}, ['Click me']);
    expect(el.tagName).toBe('BUTTON');
    expect(el.className).toBe('btn btn-primary');
    expect(el.textContent).toBe('Click me');
  });

  it('applies a variant and size class', () => {
    const el = Button({ variant: 'danger', size: 'sm' }, ['Delete']);
    expect(el.className).toBe('btn btn-danger btn-sm');
  });

  it('fires onClick when enabled', () => {
    const onClick = jest.fn();
    const el = Button({ onClick }, ['Go']);
    el.dispatchEvent(new Event('click'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not attach a click handler when disabled', () => {
    const onClick = jest.fn();
    const el = Button({ onClick, disabled: true }, ['Go']);
    expect(el.disabled).toBe(true);
    el.dispatchEvent(new Event('click'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('returns a fresh node on every call (no shared state between instances)', () => {
    const a = Button({}, ['A']);
    const b = Button({}, ['B']);
    expect(a).not.toBe(b);
    expect(a.textContent).toBe('A');
    expect(b.textContent).toBe('B');
  });

  it('appends real DOM node children (e.g. an icon element) as-is', () => {
    const icon = document.createElement('span');
    icon.textContent = '★';
    const el = Button({}, [icon]);
    expect(el.firstChild).toBe(icon);
  });
});
