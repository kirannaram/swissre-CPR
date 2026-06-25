(function () {

  const SAFE_PROTOCOLS = ['http:', 'https:'];
  const BLOCKED_KEYS = ['__proto__', 'constructor', 'prototype'];

  function safeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const base = (typeof location !== 'undefined') ? location.href : 'http://localhost/';
      const parsed = new URL(value, base);
      return SAFE_PROTOCOLS.includes(parsed.protocol) ? parsed.toString() : '';
    } catch (e) {
      return '';
    }
  }

  function isSameOrigin(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      const base = (typeof location !== 'undefined') ? location.href : 'http://localhost/';
      const parsed = new URL(value, base);
      return parsed.origin === new URL(base).origin;
    } catch (e) {
      return false;
    }
  }

  function safeMerge(target, source) {
    target = target || {};
    if (!source || typeof source !== 'object') return target;
    for (const key of Object.keys(source)) {
      if (BLOCKED_KEYS.includes(key)) continue;
      target[key] = source[key];
    }
    return target;
  }

  function safeText(el, value) {
    if (!el) return;
    el.textContent = value == null ? '' : String(value);
  }

  function clearEl(el) {
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function validateInput(str, opts) {
    opts = opts || {};
    const maxLen = opts.maxLen || 256;
    if (typeof str !== 'string') return '';
    if (str.length > maxLen) return '';
    if (opts.pattern && !opts.pattern.test(str)) return '';
    return str;
  }

  window.Security = {
    safeUrl,
    isSameOrigin,
    safeMerge,
    safeText,
    clearEl,
    validateInput,
  };

  console.log('[security.js] ready');
})();
