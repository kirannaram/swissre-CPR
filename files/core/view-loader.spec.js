require('./error-boundary.js');

beforeEach(() => {
  jest.resetModules();
  document.body.innerHTML = `
    <div id="loader-bar"></div>
    <div id="nav-status-text"></div>
    <div id="container"></div>`;
  global.__views = {};
  global.AppManifest = {
    nav: [{ view: 'home', label: 'Home' }],
    views: { home: 'components/home/home.js' },
  };
  require('./view-loader.js');
});

describe('loadView', () => {
  let appendSpy;

  beforeEach(() => {
    // jsdom does not execute external <script src> by default — simulate
    // the load succeeding (or failing) synchronously instead of hanging.
    appendSpy = jest.spyOn(document.head, 'appendChild').mockImplementation((el) => {
      if (el.tagName === 'SCRIPT') el.onload && el.onload();
      return el;
    });
  });

  afterEach(() => { appendSpy.mockRestore(); });

  it('mounts a registered view into #container', async () => {
    global.__views['home'] = class {
      async mount(c) { c.textContent = 'home-content'; }
      destroy() {}
    };

    await global.loadView('home', { skipUrl: true });
    expect(document.getElementById('container').textContent).toBe('home-content');
  });

  it('shows an error message when the view never registers', async () => {
    await global.loadView('missing-view', { skipUrl: true });
    const container = document.getElementById('container');
    expect(container.textContent).toMatch(/not registered/);
  }, 10000);
});
