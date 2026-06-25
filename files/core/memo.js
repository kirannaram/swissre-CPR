(function () {

  function fn(renderFn, keyFn) {
    let lastKey, lastResult;
    return function (item) {
      const key = keyFn(item);
      if (key === lastKey) return lastResult;
      lastKey = key;
      lastResult = renderFn(item);
      return lastResult;
    };
  }

  function derived(depsFn, computeFn) {
    let lastDeps, lastResult, hasResult = false;
    return {
      get() {
        const deps = depsFn();
        if (!hasResult || deps !== lastDeps) {
          lastDeps = deps;
          lastResult = computeFn(deps);
          hasResult = true;
        }
        return lastResult;
      },
      invalidate() { hasResult = false; },
    };
  }

  function store(storeInst, selector) {
    return function (cb) {
      let lastSlice = selector(storeInst.getState());
      return storeInst.subscribe(state => {
        const slice = selector(state);
        if (slice !== lastSlice) {
          lastSlice = slice;
          cb(slice);
        }
      });
    };
  }

  function component(Class, shouldUpdate) {
    return class extends Class {
      setState(updaterFn) {
        const prev = this.state;
        const next = { ...prev, ...updaterFn(prev) };
        if (shouldUpdate(prev, next)) {
          this.state = next;
          this._update();
        } else {
          this.state = next;
        }
      }
    };
  }

  window.Memo = { fn, derived, store, component };

  console.log('[memo.js] ready');
})();
