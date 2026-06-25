(function () {

  // ── Generic store factory ────────────────────────────────────────────────
  function createStore(initialState) {
    return {
      state: Object.assign({}, initialState),
      _listeners: [],

      getState() { return this.state; },

      setState(updaterFn) {
        const patch = updaterFn(this.state);
        this.state = window.Security.safeMerge(Object.assign({}, this.state), patch);
        this._listeners.forEach(fn => fn(this.state));
      },

      subscribe(fn) {
        this._listeners.push(fn);
        return () => { this._listeners = this._listeners.filter(l => l !== fn); };
      },
    };
  }

  window.createStore = createStore;
  window.AppStore    = {};

  console.log('[store.js] ready');
})();
