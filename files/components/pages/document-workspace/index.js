// Document workspace - opened from a grid row (claims-dashboard sets
// selectedClaimId in AppStore before navigating here). Fakes a chunked
// load with a progress bar, then mounts the viewer + comment panel.
// Split/merge/delete/comment all apply optimistically and roll back with
// a toast if the simulated network call fails.
(function () {

  const TEMPLATE_URL = 'components/pages/document-workspace/index.html';

  class DocumentWorkspaceView {
    async mount(container) {
      this._root = container;

      await window.loadScriptsInOrder([
        'components/shared/document-ops.js',
        'components/organisms/document-viewer/index.js',
        'components/organisms/comment-panel/index.js',
      ]);

      const tpl = await window.loadHTMLTemplate(TEMPLATE_URL);
      if (!tpl) {
        console.warn('[document-workspace] failed to load template:', TEMPLATE_URL);
        return;
      }
      container.appendChild(tpl.content.cloneNode(true));

      const claimId = window.AppStore.getState().selectedClaimId || 'CLM-DEMO';
      container.querySelector('.page-title').textContent = 'Documents — ' + claimId;

      this._backBtn = container.querySelector('.back-link');
      this._onBack = () => window.loadView('dashboard');
      this._backBtn.addEventListener('click', this._onBack);

      this._toastSlot = container.querySelector('.toast-slot');
      this._progressMount = container.querySelector('.progress-mount');
      this._workspaceMount = container.querySelector('.workspace-mount');

      this._docs = this._mockDocs(claimId);
      this._activeDocId = this._docs[0].id;
      this._activePage = 1;

      this._unsubRole = window.Memo.store(window.AppStore, s => (s.currentUser || {}).role)(
        (role) => { this._viewer && this._viewer.update({ role }); this._panel && this._panel.update({ role }); },
      );

      this._simulateLoad();
    }

    _mockDocs(claimId) {
      return [
        { id: claimId + '-doc-1', name: 'Police Report.pdf', pageCount: 42, sizeLabel: '850 MB', comments: [] },
        { id: claimId + '-doc-2', name: 'Repair Estimate.pdf', pageCount: 18, sizeLabel: '620 MB', comments: [] },
        { id: claimId + '-doc-3', name: 'Medical Records.pdf', pageCount: 96, sizeLabel: '1.10 GB', comments: [] },
      ];
    }

    _simulateLoad() {
      let percent = 0;
      const renderProgress = () => {
        window.Security.clearEl(this._progressMount);
        this._progressMount.appendChild(window.Molecules.ProgressBar({ percent, label: 'Streaming claim documents…' }));
      };
      renderProgress();
      this._loadTimer = setInterval(() => {
        percent = Math.min(100, percent + 20 + Math.random() * 15);
        renderProgress();
        if (percent >= 100) {
          clearInterval(this._loadTimer);
          this._loadTimer = null;
          this._progressMount.style.display = 'none';
          this._workspaceMount.style.display = '';
          this._mountWorkspace();
        }
      }, 220);
    }

    async _mountWorkspace() {
      const role = (window.AppStore.getState().currentUser || {}).role;
      const viewerMount = this._workspaceMount.querySelector('.workspace-viewer-mount');
      const panelMount = this._workspaceMount.querySelector('.workspace-panel-mount');

      this._viewer = new window.Organisms.DocumentViewer();
      await this._viewer.mount(viewerMount, {
        docs: this._docs,
        activeDocId: this._activeDocId,
        role,
        onSelectDoc: (doc) => this._onSelectDoc(doc),
        onDelete: (doc) => this._onDeleteDoc(doc),
        onSplit: (doc, atPage) => this._onSplit(doc, atPage),
        onMerge: (doc) => this._onMerge(doc),
        onPageChange: (page) => this._refreshPanelForPage(page),
      });

      this._panel = new window.Organisms.CommentPanel();
      await this._panel.mount(panelMount, {
        comments: this._activeDoc().comments,
        activePage: this._activePage,
        role,
        onAddComment: (text) => this._onAddComment(text),
      });
    }

    _activeDoc() {
      return this._docs.find(d => d.id === this._activeDocId) || this._docs[0];
    }

    _onSelectDoc(doc) {
      this._activeDocId = doc.id;
      this._viewer.update({ docs: this._docs, activeDocId: doc.id });
    }

    _refreshPanelForPage(page) {
      this._activePage = page;
      this._panel.update({ comments: this._activeDoc().comments, activePage: page });
    }

    _onDeleteDoc(doc) {
      const prevDocs = this._docs;
      const prevActiveDocId = this._activeDocId;
      this._docs = window.DocumentOps.deleteDocument(this._docs, doc.id);
      if (this._activeDocId === doc.id) this._activeDocId = (this._docs[0] || {}).id;
      this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
      this._toast('info', 'Deleting ' + doc.name + '…');

      window.DocumentOps.simulateAsyncOp(() => true, { failRate: 0.25, delay: 500 }).then(() => {
        this._toast('success', doc.name + ' deleted.');
      }).catch(() => {
        this._docs = prevDocs;
        this._activeDocId = prevActiveDocId;
        this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
        this._toast('danger', 'Failed to delete ' + doc.name + ' — restored.');
      });
    }

    _onSplit(doc, atPage) {
      const prevDocs = this._docs;
      const prevActiveDocId = this._activeDocId;
      const [partA, partB] = window.DocumentOps.splitDocument(doc, atPage);
      this._docs = window.DocumentOps.deleteDocument(this._docs, doc.id).concat([partA, partB]);
      this._activeDocId = partA.id;
      this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
      this._toast('info', 'Splitting ' + doc.name + '…');

      window.DocumentOps.simulateAsyncOp(() => true, { failRate: 0.3, delay: 600 }).then(() => {
        this._toast('success', 'Split into 2 documents.');
      }).catch(() => {
        this._docs = prevDocs;
        this._activeDocId = prevActiveDocId;
        this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
        this._toast('danger', 'Split failed — reverted to the original document.');
      });
    }

    _onMerge(doc) {
      const other = this._docs.find(d => d.id !== doc.id);
      if (!other) return;
      const prevDocs = this._docs;
      const prevActiveDocId = this._activeDocId;
      const merged = window.DocumentOps.mergeDocuments(doc, other);
      this._docs = window.DocumentOps.deleteDocument(window.DocumentOps.deleteDocument(this._docs, doc.id), other.id).concat([merged]);
      this._activeDocId = merged.id;
      this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
      this._toast('info', 'Merging documents…');

      window.DocumentOps.simulateAsyncOp(() => true, { failRate: 0.3, delay: 600 }).then(() => {
        this._toast('success', 'Merged into ' + merged.name + '.');
      }).catch(() => {
        this._docs = prevDocs;
        this._activeDocId = prevActiveDocId;
        this._viewer.update({ docs: this._docs, activeDocId: this._activeDocId });
        this._toast('danger', 'Merge failed — reverted.');
      });
    }

    _onAddComment(text) {
      const doc = this._activeDoc();
      const prevDocs = this._docs;
      const author = (window.AppStore.getState().currentUser || {}).name;
      const updatedDoc = window.DocumentOps.addComment(doc, this._activePage, text, author);
      this._docs = this._docs.map(d => (d.id === doc.id ? updatedDoc : d));
      this._refreshPanelForPage(this._activePage);
      this._viewer.update({ docs: this._docs });

      window.DocumentOps.simulateAsyncOp(() => true, { failRate: 0.2, delay: 500 }).catch(() => {
        this._docs = prevDocs;
        this._refreshPanelForPage(this._activePage);
        this._viewer.update({ docs: this._docs });
        this._toast('danger', 'Comment failed to save — removed.');
      });
    }

    _toast(tone, message) {
      window.Security.clearEl(this._toastSlot);
      this._toastSlot.appendChild(window.Molecules.Toast({ tone, message }));
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => window.Security.clearEl(this._toastSlot), 3000);
    }

    destroy() {
      if (this._loadTimer) clearInterval(this._loadTimer);
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._unsubRole && this._unsubRole();
      this._viewer && this._viewer.destroy();
      this._panel && this._panel.destroy();
      if (this._backBtn && this._onBack) this._backBtn.removeEventListener('click', this._onBack);
    }
  }

  window.__views = window.__views || {};
  window.__views['claim-documents'] = DocumentWorkspaceView;
  console.log('[pages/document-workspace] registered');
})();
