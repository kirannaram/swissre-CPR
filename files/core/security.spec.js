require('./security.js');
const Security = global.Security;

describe('Security.safeUrl', () => {
  it('allows http/https urls', () => {
    expect(Security.safeUrl('https://example.com')).toBe('https://example.com/');
  });
  it('blocks javascript: urls', () => {
    expect(Security.safeUrl('javascript:alert(1)')).toBe('');
  });
  it('blocks data: urls', () => {
    expect(Security.safeUrl('data:text/html,<script>1</script>')).toBe('');
  });
  it('returns empty string for non-string input', () => {
    expect(Security.safeUrl(null)).toBe('');
  });
});

describe('Security.safeMerge', () => {
  it('merges plain keys', () => {
    expect(Security.safeMerge({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 });
  });
  it('blocks __proto__ pollution', () => {
    const result = Security.safeMerge({}, JSON.parse('{"__proto__":{"isAdmin":true}}'));
    expect({}.isAdmin).toBeUndefined();
    expect(result.__proto__).not.toEqual({ isAdmin: true });
  });
  it('blocks constructor/prototype keys', () => {
    const result = Security.safeMerge({}, { constructor: 'x', prototype: 'y', safe: 1 });
    expect(result.constructor).not.toBe('x');
    expect(result.prototype).toBeUndefined();
    expect(result.safe).toBe(1);
  });
});

describe('Security.clearEl', () => {
  it('removes all children', () => {
    const el = document.createElement('div');
    el.appendChild(document.createElement('span'));
    el.appendChild(document.createElement('span'));
    Security.clearEl(el);
    expect(el.childNodes.length).toBe(0);
  });
});

describe('Security.validateInput', () => {
  it('rejects strings over maxLen', () => {
    expect(Security.validateInput('a'.repeat(300), { maxLen: 10 })).toBe('');
  });
  it('accepts strings within maxLen', () => {
    expect(Security.validateInput('hello', { maxLen: 10 })).toBe('hello');
  });
  it('enforces a pattern when provided', () => {
    expect(Security.validateInput('abc123', { pattern: /^[a-z]+$/ })).toBe('');
    expect(Security.validateInput('abc', { pattern: /^[a-z]+$/ })).toBe('abc');
  });
});

describe('Security.isSameOrigin', () => {
  it('returns true for relative paths', () => {
    expect(Security.isSameOrigin('/foo/bar.html')).toBe(true);
  });
  it('returns false for cross-origin urls', () => {
    expect(Security.isSameOrigin('https://evil.example.com/x')).toBe(false);
  });
});
