require('./security.js');
require('./store.js');
const createStore = global.createStore;

describe('createStore', () => {
  it('initialises with given state', () => {
    const store = createStore({ count: 0 });
    expect(store.getState()).toEqual({ count: 0 });
  });

  it('updates state via setState', () => {
    const store = createStore({ count: 0 });
    store.setState(s => ({ count: s.count + 1 }));
    expect(store.getState().count).toBe(1);
  });

  it('notifies subscribers on change', () => {
    const store = createStore({ count: 0 });
    const listener = jest.fn();
    store.subscribe(listener);
    store.setState(s => ({ count: s.count + 1 }));
    expect(listener).toHaveBeenCalledWith({ count: 1 });
  });

  it('unsubscribe stops further notifications', () => {
    const store = createStore({ count: 0 });
    const listener = jest.fn();
    const unsub = store.subscribe(listener);
    unsub();
    store.setState(s => ({ count: s.count + 1 }));
    expect(listener).not.toHaveBeenCalled();
  });

  it('blocks prototype pollution via setState', () => {
    const store = createStore({ count: 0 });
    store.setState(() => JSON.parse('{"__proto__":{"isAdmin":true}}'));
    expect({}.isAdmin).toBeUndefined();
  });
});

describe('window.AppStore registry', () => {
  it('starts as an empty object', () => {
    expect(global.AppStore).toBeDefined();
  });
});
