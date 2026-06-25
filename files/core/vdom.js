(function () {

  const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'data', 'poster', 'cite', 'background']);

  function createElement(tag, props, ...children) {
    return {
      tag,
      props: props || {},
      children: children.flat().map(c =>
        (c !== null && c !== undefined && typeof c === 'object')
          ? c : createTextNode(String(c ?? ''))
      ),
    };
  }

  function createTextNode(text) {
    return { tag: 'TEXT', props: {}, children: [], text };
  }

  function applyAttr(el, k, v) {
    if (URL_ATTRS.has(k)) {
      const safe = window.Security ? window.Security.safeUrl(v) : v;
      if (safe) el.setAttribute(k, safe);
      return;
    }
    el.setAttribute(k, v);
  }

  function renderNode(vnode) {
    if (!vnode) return document.createTextNode('');
    if (vnode.tag === 'TEXT') return document.createTextNode(vnode.text);
    const el = document.createElement(vnode.tag);
    for (const [k, v] of Object.entries(vnode.props)) {
      if (v == null) continue;
      if (k === 'className') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else applyAttr(el, k, v);
    }
    vnode.children.forEach(c => el.appendChild(renderNode(c)));
    return el;
  }

  function patchProps(el, newP, oldP) {
    for (const [k, v] of Object.entries(oldP)) {
      if (k.startsWith('on') && typeof v === 'function') el.removeEventListener(k.slice(2).toLowerCase(), v);
      else if (!(k in newP)) el.removeAttribute(k);
    }
    for (const [k, v] of Object.entries(newP)) {
      if (v == null) continue;
      if (k === 'className')                            { if (el.className !== v) el.className = v; }
      else if (k === 'style' && typeof v === 'object')   Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (el.getAttribute(k) !== String(v))         applyAttr(el, k, v);
    }
  }

  function patch(parent, newV, oldV, i) {
    i = i || 0;
    const el = parent.childNodes[i];
    if (!oldV) { parent.appendChild(renderNode(newV)); return; }
    if (!newV) { if (el) parent.removeChild(el); return; }
    if (newV.tag === 'TEXT' && oldV.tag === 'TEXT' && newV.text !== oldV.text) {
      if (el) parent.replaceChild(renderNode(newV), el); return;
    }
    if (newV.tag !== oldV.tag) { if (el) parent.replaceChild(renderNode(newV), el); return; }
    if (el) patchProps(el, newV.props, oldV.props);
    const max = Math.max(newV.children.length, oldV.children.length);
    for (let j = max - 1; j >= 0; j--) patch(el || parent, newV.children[j], oldV.children[j], j);
  }

  class Component {
    constructor(state) { this.state = state; this._vdom = null; this._root = null; }
    setState(fn)  {
      const patch = fn(this.state);
      this.state = window.Security ? window.Security.safeMerge({ ...this.state }, patch) : { ...this.state, ...patch };
      this._update();
    }
    _update()     { const n = this.render(); patch(this._root, n, this._vdom); this._vdom = n; }
    mount(container) {
      this._root = container;
      this._vdom = this.render();
      container.appendChild(renderNode(this._vdom));
    }
    render() { return null; }
  }

  window.h          = createElement;
  window.renderNode = renderNode;
  window.patch      = patch;
  window.Component  = Component;
  window.__views      = {};
  window.__components = {};

  console.log('[vdom.js] engine ready');
})();
