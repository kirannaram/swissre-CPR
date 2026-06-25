function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

describe('Molecules.SearchInput — templates not yet loaded', () => {
  beforeEach(() => {
    jest.resetModules();
    global.loadHTMLTemplate = jest.fn(() => new Promise(() => {}));
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
  });

  it('falls back to a plain input wrapper', () => {
    const el = global.Molecules.SearchInput({ placeholder: 'Search claims' });
    expect(el.querySelector('input').placeholder).toBe('Search claims');
  });
});

describe('Molecules.SearchInput — templates loaded', () => {
  let SearchInput;

  beforeEach(async () => {
    jest.resetModules();
    mockTemplates({
      'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
      'components/molecules/search-input/index.html': '<div class="search-input"><input type="text" class="search-input-field" /></div>',
    });
    require('../../shared/template-cache.js');
    require('../../atoms/icon/index.js');
    require('./index.js');
    SearchInput = global.Molecules.SearchInput;
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  it('renders an input with the given placeholder and value, preceded by a search icon', () => {
    const el = SearchInput({ placeholder: 'Search claims', value: 'jane' });
    const input = el.querySelector('input');
    expect(input.placeholder).toBe('Search claims');
    expect(input.value).toBe('jane');
    expect(el.firstChild.className).toContain('search-input-icon');
  });

  it('calls onInput with the new value', () => {
    const onInput = jest.fn();
    const el = SearchInput({ onInput });
    const input = el.querySelector('input');
    input.value = 'floyd';
    input.dispatchEvent(new Event('input'));
    expect(onInput).toHaveBeenCalledWith('floyd');
  });
});
