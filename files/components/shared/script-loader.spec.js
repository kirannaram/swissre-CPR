require('./script-loader.js');
const loadScriptOnce = global.loadScriptOnce;
const loadScriptsInOrder = global.loadScriptsInOrder;

function flushScriptTag(src, fail) {
  const tag = document.head.querySelector('script[src="' + src + '"]');
  if (fail) tag.onerror(new Event('error'));
  else tag.onload(new Event('load'));
}

describe('loadScriptOnce', () => {
  beforeEach(() => { document.head.innerHTML = ''; window.__scriptsLoaded = {}; });

  it('appends a <script> tag and resolves on load', async () => {
    const p = loadScriptOnce('shared/foo.js');
    expect(document.head.querySelector('script[src="shared/foo.js"]')).not.toBeNull();
    flushScriptTag('shared/foo.js');
    await expect(p).resolves.toBeUndefined();
  });

  it('rejects on script load error', async () => {
    const p = loadScriptOnce('shared/bad.js');
    flushScriptTag('shared/bad.js', true);
    await expect(p).rejects.toThrow('Failed to load script: shared/bad.js');
  });

  it('does not append a second <script> tag for the same src once loaded', async () => {
    const p1 = loadScriptOnce('shared/once.js');
    flushScriptTag('shared/once.js');
    await p1;
    await loadScriptOnce('shared/once.js');
    expect(document.head.querySelectorAll('script[src="shared/once.js"]').length).toBe(1);
  });
});

describe('loadScriptsInOrder', () => {
  beforeEach(() => { document.head.innerHTML = ''; window.__scriptsLoaded = {}; });

  it('loads each script sequentially', async () => {
    const promise = loadScriptsInOrder(['shared/a.js', 'shared/b.js']);
    flushScriptTag('shared/a.js');
    await Promise.resolve();
    flushScriptTag('shared/b.js');
    await expect(promise).resolves.toBeUndefined();
  });
});
