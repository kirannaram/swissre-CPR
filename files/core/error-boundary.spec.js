require('./error-boundary.js');
const ErrorBoundary = global.ErrorBoundary;

describe('ErrorBoundary — construction', () => {
  it('applies sensible defaults', () => {
    const b = new ErrorBoundary();
    expect(b.fallbackTitle).toBe('Something went wrong');
    expect(b.showRetry).toBe(true);
    expect(b.showDetails).toBe(false);
  });
});

describe('ErrorBoundary.wrap', () => {
  it('returns the mountFn result on success', async () => {
    const b = new ErrorBoundary();
    const container = document.createElement('div');
    const result = await b.wrap(async () => 'ok', container);
    expect(result).toBe('ok');
  });

  it('renders fallback and calls onError when mountFn throws', async () => {
    const onError = jest.fn();
    const b = new ErrorBoundary({ onError });
    const container = document.createElement('div');
    const result = await b.wrap(async () => { throw new Error('boom'); }, container);
    expect(result).toBeNull();
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 'mount');
    expect(container.querySelector('.cpr-error-boundary')).not.toBeNull();
  });
});

describe('ErrorBoundary.wrapComponent', () => {
  it('mounts a working component', async () => {
    class Good { async mount(c) { c.textContent = 'hi'; } }
    const b = new ErrorBoundary();
    const container = document.createElement('div');
    const inst = await b.wrapComponent(Good, container);
    expect(inst).toBeInstanceOf(Good);
    expect(container.textContent).toBe('hi');
  });

  it('catches a component that throws during mount', async () => {
    class Bad { async mount() { throw new Error('mount failed'); } }
    const b = new ErrorBoundary({ showDetails: true });
    const container = document.createElement('div');
    const inst = await b.wrapComponent(Bad, container);
    expect(inst).toBeNull();
    expect(container.querySelector('.cpr-error-detail').textContent).toBe('mount failed');
  });
});

describe('ErrorBoundary.renderFallback', () => {
  it('never writes via innerHTML — only safe DOM APIs', () => {
    const b = new ErrorBoundary({ showDetails: true, showRetry: true });
    const container = document.createElement('div');
    b.renderFallback(container, new Error('<img src=x onerror=alert(1)>'));
    const detail = container.querySelector('.cpr-error-detail');
    expect(detail.innerHTML).not.toContain('<img');
    expect(detail.textContent).toContain('<img');
  });

  it('omits retry button when showRetry is false', () => {
    const b = new ErrorBoundary({ showRetry: false });
    const container = document.createElement('div');
    b.renderFallback(container, new Error('x'));
    expect(container.querySelector('.cpr-error-retry')).toBeNull();
  });
});

describe('ErrorBoundary.wrapEventHandler', () => {
  it('swallows errors thrown by the handler', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const handler = ErrorBoundary.wrapEventHandler(() => { throw new Error('x'); });
    expect(() => handler()).not.toThrow();
    spy.mockRestore();
  });

  it('passes through return value when no error occurs', () => {
    const handler = ErrorBoundary.wrapEventHandler(() => 42);
    expect(handler()).toBe(42);
  });
});
