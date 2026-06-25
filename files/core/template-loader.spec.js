require('./security.js');
require('./template-loader.js');
const loadHTMLTemplate = global.loadHTMLTemplate;

describe('loadHTMLTemplate', () => {
  afterEach(() => { delete global.fetch; });

  it('blocks cross-origin urls', async () => {
    const result = await loadHTMLTemplate('https://evil.example.com/x.html');
    expect(result).toBeNull();
  });

  it('returns null on non-OK response', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    const result = await loadHTMLTemplate('/components/home/home.html');
    expect(result).toBeNull();
  });

  it('parses a <template> element from same-origin HTML', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => '<template id="t"><div class="x"></div></template>',
    });
    const tpl = await loadHTMLTemplate('/components/home/home.html');
    expect(tpl).not.toBeNull();
    expect(tpl.content.querySelector('.x')).not.toBeNull();
  });

  it('returns null when fetch throws', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network down'));
    const result = await loadHTMLTemplate('/components/home/home.html');
    expect(result).toBeNull();
  });
});
