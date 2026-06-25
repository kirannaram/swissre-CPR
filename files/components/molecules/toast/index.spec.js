function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

describe('Molecules.Toast — templates not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
  });

  it('falls back to an equivalent plain structure', () => {
    const el = global.Molecules.Toast({ message: 'ok' });
    expect(el.getAttribute('role')).toBe('status');
    expect(el.querySelector('.toast-message').textContent).toBe('ok');
  });
});

describe('Molecules.Toast — templates loaded', () => {
  let Toast;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplates({
      'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
      'components/molecules/toast/index.html': '<div class="toast toast-info" role="status"><span class="toast-message"></span></div>',
    });
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
    Toast = global.Molecules.Toast;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders the message with the requested tone', () => {
    const el = Toast({ tone: 'danger', message: 'Split failed' });
    expect(el.className).toBe('toast toast-danger');
    expect(el.querySelector('.toast-message').textContent).toBe('Split failed');
  });

  it('omits the dismiss button when no onDismiss is given', () => {
    const el = Toast({ message: 'ok' });
    expect(el.querySelector('.toast-dismiss')).toBeNull();
  });

  it('calls onDismiss when the dismiss button is clicked', () => {
    const onDismiss = jest.fn();
    const el = Toast({ message: 'ok', onDismiss });
    el.querySelector('.toast-dismiss').dispatchEvent(new Event('click'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
