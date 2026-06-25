require('./security.js');
require('./store.js');
require('./memo.js');
const Memo = global.Memo;
const createStore = global.createStore;

describe('Memo.fn', () => {
  it('caches result when key is unchanged', () => {
    const render = jest.fn(item => ({ id: item.id }));
    const memoFn = Memo.fn(render, item => item.id + ':' + item.v);
    const a = memoFn({ id: 1, v: 1 });
    const b = memoFn({ id: 1, v: 1 });
    expect(a).toBe(b);
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('recomputes when key changes', () => {
    const render = jest.fn(item => ({ id: item.id }));
    const memoFn = Memo.fn(render, item => item.id + ':' + item.v);
    memoFn({ id: 1, v: 1 });
    memoFn({ id: 1, v: 2 });
    expect(render).toHaveBeenCalledTimes(2);
  });
});

describe('Memo.derived', () => {
  it('recalculates only when deps reference changes', () => {
    let cart = [{ price: 10 }];
    const compute = jest.fn(c => c.reduce((s, i) => s + i.price, 0));
    const total = Memo.derived(() => cart, compute);
    expect(total.get()).toBe(10);
    expect(total.get()).toBe(10);
    expect(compute).toHaveBeenCalledTimes(1);
    cart = [{ price: 20 }];
    expect(total.get()).toBe(20);
    expect(compute).toHaveBeenCalledTimes(2);
  });

  it('invalidate forces recomputation', () => {
    const cart = [{ price: 5 }];
    const compute = jest.fn(c => c.reduce((s, i) => s + i.price, 0));
    const total = Memo.derived(() => cart, compute);
    total.get();
    total.invalidate();
    total.get();
    expect(compute).toHaveBeenCalledTimes(2);
  });
});

describe('Memo.store', () => {
  it('only fires callback when selected slice changes', () => {
    const store = createStore({ cart: [], other: 0 });
    const cb = jest.fn();
    Memo.store(store, s => s.cart)(cb);
    store.setState(s => ({ other: s.other + 1 }));
    expect(cb).not.toHaveBeenCalled();
    store.setState(s => ({ cart: [...s.cart, 1] }));
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('Memo.component', () => {
  it('skips _update when shouldUpdate returns false', () => {
    class Base {
      constructor(state) { this.state = state; this._updateCalls = 0; }
      _update() { this._updateCalls += 1; }
    }
    const Wrapped = Memo.component(Base, (prev, next) => prev.count !== next.count);
    const inst = new Wrapped({ count: 0, other: 'a' });
    inst.setState(s => ({ other: 'b' }));
    expect(inst._updateCalls).toBe(0);
    inst.setState(s => ({ count: 1 }));
    expect(inst._updateCalls).toBe(1);
  });
});
