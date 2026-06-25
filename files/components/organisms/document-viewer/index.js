// Document list + page strip + split/merge controls for the active doc.
// Obviously a real 1GB file wouldn't get loaded into the browser like
// this - production would stream pages on demand instead. Doc/page lists
// here are small enough that we just clear and rebuild on every render.
(function () {

  const tplCache = window.preloadTemplate('components/organisms/document-viewer/index.html');

  function clone(selector, fallbackTag) {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.querySelector(selector).cloneNode(true);
    const el = document.createElement(fallbackTag || 'div');
    el.className = selector.replace('.', '');
    return el;
  }

  class DocumentViewer {
    async mount(container, props) {
      this._root = container;
      this._props = props || {};
      this._activePage = 1;
      await tplCache.ready;

      const shell = clone('.document-viewer');
      this._root.appendChild(shell);
      this._el = shell;
      this._docList = shell.querySelector('.doc-list');
      this._viewport = shell.querySelector('.doc-viewport');

      this._render();
    }

    update(props) {
      props = props || {};
      const prevActiveDocId = this._props.activeDocId;
      this._props = { ...this._props, ...props };
      if (props.activeDocId !== undefined && props.activeDocId !== prevActiveDocId) {
        this._activePage = 1;
        this._props.onPageChange && this._props.onPageChange(1);
      }
      this._render();
    }

    setActivePage(page) {
      this._activePage = page;
      this._props.onPageChange && this._props.onPageChange(page);
      this._render();
    }

    _buildDocCard(doc) {
      const can = window.RBAC.can;
      const role = this._props.role;
      const isActive = this._props.activeDocId === doc.id;

      const card = clone('.doc-card');
      card.className = 'doc-card' + (isActive ? ' active' : '');
      card.querySelector('.doc-card-icon').appendChild(window.Atoms.Icon({ name: 'split', size: 18 }));
      card.querySelector('.doc-card-name').textContent = doc.name;
      card.querySelector('.doc-card-meta').textContent = doc.pageCount + ' pages · ' + doc.sizeLabel;
      card.querySelector('.doc-card-actions').appendChild(window.Atoms.Button({
        variant: 'ghost', size: 'sm', title: 'Delete document',
        disabled: !can(role, 'docs.delete'),
        onClick: (e) => { e.stopPropagation(); this._props.onDelete && this._props.onDelete(doc); },
      }, [window.Atoms.Icon({ name: 'delete', size: 12 })]));
      card.addEventListener('click', () => this._props.onSelectDoc && this._props.onSelectDoc(doc));

      return card;
    }

    _buildPageStrip(doc) {
      const strip = document.createElement('div');
      strip.className = 'doc-page-strip';
      for (let p = 1; p <= doc.pageCount; p++) {
        const thumb = clone('.doc-page-thumb', 'button');
        thumb.className = 'doc-page-thumb' + (p === this._activePage ? ' active' : '');
        thumb.textContent = 'p.' + p;
        thumb.addEventListener('click', () => this.setActivePage(p));
        strip.appendChild(thumb);
      }
      return strip;
    }

    _buildToolbar(doc) {
      const can = window.RBAC.can;
      const role = this._props.role;

      const toolbar = clone('.doc-toolbar');
      toolbar.querySelector('.doc-toolbar-title').textContent = doc.name;
      const actions = toolbar.querySelector('.doc-toolbar-actions');
      actions.appendChild(window.Atoms.Button({
        variant: 'secondary', size: 'sm',
        disabled: !can(role, 'docs.split'),
        onClick: () => this._props.onSplit && this._props.onSplit(doc, this._activePage),
      }, ['Split at p.' + this._activePage]));
      actions.appendChild(window.Atoms.Button({
        variant: 'secondary', size: 'sm',
        disabled: !can(role, 'docs.merge') || (this._props.docs || []).length < 2,
        onClick: () => this._props.onMerge && this._props.onMerge(doc),
      }, ['Merge with…']));

      return toolbar;
    }

    _render() {
      const docs = this._props.docs || [];
      const activeDoc = docs.find(d => d.id === this._props.activeDocId) || docs[0];

      window.Security.clearEl(this._docList);
      docs.forEach(d => this._docList.appendChild(this._buildDocCard(d)));

      window.Security.clearEl(this._viewport);
      if (activeDoc) {
        const canvas = document.createElement('div');
        canvas.className = 'doc-page-canvas';
        canvas.textContent = 'Page ' + this._activePage + ' of ' + activeDoc.name;
        this._viewport.appendChild(this._buildToolbar(activeDoc));
        this._viewport.appendChild(this._buildPageStrip(activeDoc));
        this._viewport.appendChild(canvas);
      } else {
        this._viewport.appendChild(clone('.doc-empty'));
      }
    }

    destroy() {}
  }

  window.Organisms = window.Organisms || {};
  window.Organisms.DocumentViewer = DocumentViewer;
  console.log('[organisms/document-viewer] ready');
})();
