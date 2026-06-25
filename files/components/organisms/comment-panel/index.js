// Comments for whatever page is active. Doesn't hold doc state itself,
// just calls onAddComment and lets the page decide what to do with it.
// The textarea is only built once in mount() and never recreated on
// update(), otherwise you'd lose whatever you were typing on a re-render.
(function () {

  const tplCache = window.preloadTemplate('components/organisms/comment-panel/index.html');

  function clone(selector, fallbackTag) {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.querySelector(selector).cloneNode(true);
    const el = document.createElement(fallbackTag || 'div');
    el.className = selector.replace('.', '');
    return el;
  }

  class CommentPanel {
    async mount(container, props) {
      this._root = container;
      this._props = props || {};
      this._draft = '';
      await tplCache.ready;

      const el = clone('.comment-panel');
      this._titleEl = el.querySelector('.comment-panel-title');
      this._listEl = el.querySelector('.comment-list');

      const form = el.querySelector('.comment-form');
      this._textarea = form.querySelector('.comment-input');
      this._textarea.addEventListener('input', (e) => { this._draft = e.target.value; });
      this._submitBtn = window.Atoms.Button({ variant: 'primary', size: 'sm', onClick: () => this._submit() }, ['Add comment']);
      form.appendChild(this._submitBtn);

      this._root.appendChild(el);
      this._el = el;
      this._render();
    }

    update(props) {
      this._props = { ...this._props, ...props };
      this._render();
    }

    _submit() {
      const text = this._draft.trim();
      if (!text) return;
      this._props.onAddComment && this._props.onAddComment(text);
      this._draft = '';
      this._textarea.value = '';
    }

    _render() {
      const can = window.RBAC.can;
      const canComment = can(this._props.role, 'docs.comment');
      const comments = (this._props.comments || []).filter(c => c.page === this._props.activePage);

      this._titleEl.textContent = 'Comments · page ' + (this._props.activePage || 1);

      window.Security.clearEl(this._listEl);
      if (comments.length) {
        comments.forEach(c => {
          const item = clone('.comment-item');
          item.querySelector('.comment-author').textContent = c.author;
          item.querySelector('.comment-text').textContent = c.text;
          this._listEl.appendChild(item);
        });
      } else {
        this._listEl.appendChild(clone('.comment-empty'));
      }

      this._textarea.placeholder = canComment ? 'Add a comment…' : 'You do not have permission to comment';
      this._textarea.disabled = !canComment;
      this._submitBtn.disabled = !canComment;
    }

    destroy() {}
  }

  window.Organisms = window.Organisms || {};
  window.Organisms.CommentPanel = CommentPanel;
  console.log('[organisms/comment-panel] ready');
})();
