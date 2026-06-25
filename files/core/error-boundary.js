(function () {

  class ErrorBoundary {
    constructor(opts) {
      opts = opts || {};
      this.fallbackTitle   = opts.fallbackTitle   || 'Something went wrong';
      this.fallbackMessage = opts.fallbackMessage || 'An unexpected error occurred.';
      this.onError         = opts.onError         || function () {};
      this.showRetry        = opts.showRetry !== false;
      this.showDetails      = !!opts.showDetails;
    }

    async wrap(mountFn, container) {
      try {
        return await mountFn();
      } catch (err) {
        this.onError(err, 'mount');
        this.renderFallback(container, err);
        return null;
      }
    }

    async wrapComponent(ViewClass, container) {
      let inst;
      try {
        inst = new ViewClass();
        await inst.mount(container);
        return inst;
      } catch (err) {
        this.onError(err, 'mount');
        this.renderFallback(container, err);
        return null;
      }
    }

    renderFallback(container, err) {
      while (container.firstChild) container.removeChild(container.firstChild);

      const card = document.createElement('div');
      card.setAttribute('class', 'cpr-error-boundary');

      const icon = document.createElement('div');
      icon.setAttribute('class', 'cpr-error-icon');
      icon.textContent = '⚠';

      const title = document.createElement('h2');
      title.setAttribute('class', 'cpr-error-title');
      title.textContent = this.fallbackTitle;

      const msg = document.createElement('p');
      msg.setAttribute('class', 'cpr-error-message');
      msg.textContent = this.fallbackMessage;

      card.appendChild(icon);
      card.appendChild(title);
      card.appendChild(msg);

      if (this.showDetails && err && err.message) {
        const detail = document.createElement('pre');
        detail.setAttribute('class', 'cpr-error-detail');
        detail.textContent = err.message;
        card.appendChild(detail);
      }

      if (this.showRetry) {
        const btn = document.createElement('button');
        btn.setAttribute('class', 'cpr-error-retry');
        btn.textContent = 'Retry';
        btn.addEventListener('click', () => window.location.reload());
        card.appendChild(btn);
      }

      container.appendChild(card);
    }

    static wrapEventHandler(fn) {
      return function (...args) {
        try {
          return fn.apply(this, args);
        } catch (err) {
          console.error('[ErrorBoundary] event handler error:', err);
        }
      };
    }
  }

  window.ErrorBoundary = ErrorBoundary;
  console.log('[error-boundary.js] ready');
})();
