require('./template-cache.js');
const preloadTemplate = global.preloadTemplate;

describe('preloadTemplate', () => {
  it('starts loading immediately and exposes the resolved template via get() once ready', async () => {
    const tpl = document.createElement('template');
    tpl.innerHTML = '<button class="btn"></button>';
    global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);

    const cache = preloadTemplate('components/atoms/button/index.html');
    expect(global.loadHTMLTemplate).toHaveBeenCalledWith('components/atoms/button/index.html');
    expect(cache.get()).toBeNull();

    await cache.ready;
    expect(cache.get()).toBe(tpl);
  });

  it('get() stays null if the template fails to load', async () => {
    global.loadHTMLTemplate = jest.fn().mockResolvedValue(null);
    const cache = preloadTemplate('components/atoms/missing/index.html');
    await cache.ready;
    expect(cache.get()).toBeNull();
  });

  it('ready resolves with the template', async () => {
    const tpl = document.createElement('template');
    global.loadHTMLTemplate = jest.fn().mockResolvedValue(tpl);
    const cache = preloadTemplate('x.html');
    await expect(cache.ready).resolves.toBe(tpl);
  });
});
