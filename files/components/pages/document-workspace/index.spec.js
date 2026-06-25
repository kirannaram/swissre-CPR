function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

mockTemplates({
  'components/pages/document-workspace/index.html': `
    <div class="view-root document-workspace-view">
      <button class="back-link" type="button">← Back to claims</button>
      <h1 class="page-title"></h1>
      <div class="toast-slot"></div>
      <div class="progress-mount"></div>
      <div class="workspace-mount" style="display:none">
        <div class="workspace-viewer-mount"></div>
        <div class="workspace-panel-mount"></div>
      </div>
    </div>
  `,
  'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
  'components/atoms/button/index.html': '<button class="btn btn-primary" type="button"></button>',
  'components/molecules/progress-bar/index.html': `
    <div class="progress-bar">
      <div class="progress-label"></div>
      <div class="progress-track"><div class="progress-fill"></div></div>
      <div class="progress-percent"></div>
    </div>
  `,
  'components/molecules/toast/index.html': '<div class="toast toast-info" role="status"><span class="toast-message"></span></div>',
  'components/organisms/document-viewer/index.html': `
    <div class="document-viewer">
      <div class="doc-list"></div>
      <div class="doc-viewport"></div>
    </div>
    <div class="doc-card">
      <div class="doc-card-icon"></div>
      <div class="doc-card-info">
        <div class="doc-card-name"></div>
        <div class="doc-card-meta"></div>
      </div>
      <div class="doc-card-actions"></div>
    </div>
    <div class="doc-toolbar">
      <div class="doc-toolbar-title"></div>
      <div class="doc-toolbar-actions"></div>
    </div>
    <button class="doc-page-thumb" type="button"></button>
    <div class="doc-empty">No documents</div>
  `,
  'components/organisms/comment-panel/index.html': `
    <div class="comment-panel">
      <div class="comment-panel-title"></div>
      <div class="comment-list"></div>
      <div class="comment-form">
        <textarea class="comment-input"></textarea>
      </div>
    </div>
    <div class="comment-item">
      <div class="comment-author"></div>
      <div class="comment-text"></div>
    </div>
    <div class="comment-empty">No comments on this page yet.</div>
  `,
});

require('../../../core/error-boundary.js');
require('../../../core/security.js');
require('../../../core/store.js');
require('../../../core/memo.js');
require('../../../core/vdom.js');
require('../../shared/template-cache.js');
require('../../shared/rbac.js');
require('../../shared/document-ops.js');
require('../../atoms/icon/index.js');
require('../../atoms/button/index.js');
require('../../molecules/progress-bar/index.js');
require('../../molecules/toast/index.js');
require('../../organisms/document-viewer/index.js');
require('../../organisms/comment-panel/index.js');
require('./index.js');
const DocumentWorkspaceView = global.__views['claim-documents'];

function setupStore(role) {
  global.AppStore = global.createStore({
    currentUser: { name: 'Evano', role: role || 'admin' },
    searchQuery: '',
    selectedClaimId: 'CLM-100042',
  });
}

function flushMicrotasks() {
  return Promise.resolve().then(() => {}).then(() => {}).then(() => {});
}

async function mountAndFinishLoading(view, c, randomValue) {
  const spy = jest.spyOn(Math, 'random').mockReturnValue(randomValue != null ? randomValue : 0.99);
  await view.mount(c);
  jest.advanceTimersByTime(2000);
  await flushMicrotasks();
  spy.mockRestore();
}

describe('DocumentWorkspaceView — registration', () => {
  it('registers on window.__views["claim-documents"]', () => {
    expect(DocumentWorkspaceView).toBeDefined();
  });
});

describe('DocumentWorkspaceView — mount() and simulated load', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    setupStore('admin');
    global.loadScriptsInOrder = jest.fn().mockResolvedValue(undefined);
    global.loadView = jest.fn();
  });
  afterEach(() => jest.useRealTimers());

  it('shows a progress bar before the workspace appears', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await view.mount(c);
    expect(c.querySelector('.progress-bar')).not.toBeNull();
    expect(c.querySelector('.workspace-mount').style.display).toBe('none');
  });

  it('reveals 3 mock documents once loading completes', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c);
    expect(c.querySelectorAll('.doc-card').length).toBe(3);
    expect(c.querySelector('.workspace-mount').style.display).toBe('');
  });

  it('navigates back to the dashboard when the back link is clicked', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await view.mount(c);
    c.querySelector('.back-link').dispatchEvent(new Event('click'));
    expect(global.loadView).toHaveBeenCalledWith('dashboard');
  });

  it('gates split/merge/delete by role', async () => {
    setupStore('viewer');
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c);
    expect(c.querySelector('.doc-toolbar-actions .btn').disabled).toBe(true);
  });
});

describe('DocumentWorkspaceView — document operations (optimistic + reliable)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    setupStore('admin');
    global.loadScriptsInOrder = jest.fn().mockResolvedValue(undefined);
    global.loadView = jest.fn();
  });
  afterEach(() => jest.useRealTimers());

  it('splits a document optimistically and keeps it split when the simulated confirm succeeds', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c, 0.99); // force success on the load-only random calls (no doc ops yet)

    const splitSpy = jest.spyOn(Math, 'random').mockReturnValue(0.99); // > failRate(0.3) => simulateAsyncOp resolves
    c.querySelector('.doc-toolbar-actions .btn').dispatchEvent(new Event('click'));
    expect(view._docs.length).toBe(4); // original removed, 2 parts added, 2 other docs remain
    jest.advanceTimersByTime(1000);
    await flushMicrotasks();
    expect(view._docs.length).toBe(4);
    expect(c.querySelector('.toast').textContent).toContain('Split into 2');
    splitSpy.mockRestore();
  });

  it('rolls back a split when the simulated confirm fails', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c, 0.99);
    const originalDocId = view._docs[0].id;

    const splitSpy = jest.spyOn(Math, 'random').mockReturnValue(0); // < failRate => simulateAsyncOp rejects
    c.querySelector('.doc-toolbar-actions .btn').dispatchEvent(new Event('click'));
    expect(view._docs.find(d => d.id === originalDocId)).toBeUndefined(); // optimistically removed

    jest.advanceTimersByTime(1000);
    await flushMicrotasks();
    expect(view._docs.find(d => d.id === originalDocId)).toBeDefined(); // rolled back
    expect(c.querySelector('.toast').textContent).toContain('reverted');
    splitSpy.mockRestore();
  });

  it('adds a comment optimistically and rolls it back on simulated failure', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c, 0.99);

    const commentSpy = jest.spyOn(Math, 'random').mockReturnValue(0); // forces failure (failRate 0.2)
    const textarea = c.querySelector('.comment-input');
    textarea.value = 'looks off';
    textarea.dispatchEvent(new Event('input'));
    c.querySelector('.comment-form .btn').dispatchEvent(new Event('click'));

    expect(view._activeDoc().comments.length).toBe(1); // optimistic
    jest.advanceTimersByTime(1000);
    await flushMicrotasks();
    expect(view._activeDoc().comments.length).toBe(0); // rolled back
    expect(c.querySelector('.toast').textContent).toContain('removed');
    commentSpy.mockRestore();
  });

  it('switches the active document and resets the visible page', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c);
    c.querySelectorAll('.doc-page-thumb')[2].dispatchEvent(new Event('click')); // page 3 on doc 1
    c.querySelectorAll('.doc-card')[1].dispatchEvent(new Event('click', { bubbles: true })); // select doc 2
    expect(c.querySelector('.doc-page-canvas').textContent).toContain('Page 1');
  });

  it('destroy() clears timers and unsubscribes without throwing', async () => {
    const view = new DocumentWorkspaceView();
    const c = document.createElement('div');
    await mountAndFinishLoading(view, c);
    expect(() => view.destroy()).not.toThrow();
  });
});
