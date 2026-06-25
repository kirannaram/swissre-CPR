require('./security.js');
require('./vdom.js');
const h = global.h;
const renderNode = global.renderNode;
const patch = global.patch;
const Component = global.Component;

describe('h / renderNode', () => {
  it('builds a DOM element with attributes and text', () => {
    const vnode = h('div', { className: 'foo' }, 'hello');
    const el = renderNode(vnode);
    expect(el.tagName).toBe('DIV');
    expect(el.className).toBe('foo');
    expect(el.textContent).toBe('hello');
  });

  it('attaches event listeners from "on*" props', () => {
    const onClick = jest.fn();
    const el = renderNode(h('button', { onclick: onClick }, 'go'));
    el.dispatchEvent(new Event('click'));
    expect(onClick).toHaveBeenCalled();
  });

  it('sanitises javascript: urls on href', () => {
    const el = renderNode(h('a', { href: 'javascript:alert(1)' }, 'x'));
    expect(el.getAttribute('href')).toBeNull();
  });

  it('allows safe http urls on href', () => {
    const el = renderNode(h('a', { href: 'https://example.com' }, 'x'));
    expect(el.getAttribute('href')).toBe('https://example.com/');
  });
});

describe('patch', () => {
  it('appends a new node when there is no old node', () => {
    const parent = document.createElement('div');
    patch(parent, h('span', {}, 'a'), null, 0);
    expect(parent.children.length).toBe(1);
  });

  it('removes a node when newV is null', () => {
    const parent = document.createElement('div');
    parent.appendChild(document.createElement('span'));
    patch(parent, null, h('span', {}, 'a'), 0);
    expect(parent.children.length).toBe(0);
  });

  it('updates text content in place', () => {
    const parent = document.createElement('div');
    parent.appendChild(document.createTextNode('old'));
    patch(parent, { tag: 'TEXT', props: {}, children: [], text: 'new' },
                   { tag: 'TEXT', props: {}, children: [], text: 'old' }, 0);
    expect(parent.textContent).toBe('new');
  });
});

describe('Component', () => {
  it('mounts and renders initial vdom', () => {
    class MyComp extends Component {
      render() { return h('div', {}, 'v:' + this.state.count); }
    }
    const c = new MyComp({ count: 0 });
    const container = document.createElement('div');
    c.mount(container);
    expect(container.textContent).toBe('v:0');
  });

  it('re-renders on setState and blocks proto-pollution merges', () => {
    class MyComp extends Component {
      render() { return h('div', {}, 'v:' + this.state.count); }
    }
    const c = new MyComp({ count: 0 });
    const container = document.createElement('div');
    c.mount(container);
    c.setState(() => ({ count: 1 }));
    expect(container.textContent).toBe('v:1');
    c.setState(() => JSON.parse('{"__proto__":{"isAdmin":true}}'));
    expect({}.isAdmin).toBeUndefined();
  });
});
