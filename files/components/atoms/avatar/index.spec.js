function mockTemplate(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
  return tpl;
}

describe('Atoms.Avatar — template not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('./index.js');
  });

  it('falls back to a plain <div> when the template fetch has not resolved yet', () => {
    const el = global.Atoms.Avatar({ name: 'Jane Cooper' });
    expect(el.tagName).toBe('DIV');
    expect(el.className).toBe('avatar');
    expect(el.textContent).toBe('JC');
  });
});

describe('Atoms.Avatar — template loaded', () => {
  let Avatar;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplate('<div class="avatar"></div>');
    require('../../shared/template-cache.js');
    require('./index.js');
    Avatar = global.Atoms.Avatar;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders initials from first and last name', () => {
    expect(Avatar({ name: 'Jane Cooper' }).textContent).toBe('JC');
  });

  it('renders a single initial for a one-word name', () => {
    expect(Avatar({ name: 'Evano' }).textContent).toBe('E');
  });

  it('falls back to "?" when no name is given', () => {
    expect(Avatar({}).textContent).toBe('?');
  });

  it('sizes the avatar from the size prop', () => {
    const el = Avatar({ name: 'Jane Cooper', size: 48 });
    expect(el.style.width).toBe('48px');
    expect(el.style.height).toBe('48px');
  });
});
