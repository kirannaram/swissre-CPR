function mockTemplates(map) {
  global.loadHTMLTemplate = jest.fn((url) => {
    const html = map[url];
    if (!html) return Promise.resolve(null);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return Promise.resolve(tpl);
  });
}

function setup() {
  jest.resetModules();
  mockTemplates({
    'components/atoms/icon/index.html': '<span class="icon" aria-hidden="true"></span>',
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
  });
  require('../../../core/security.js');
  require('../../shared/template-cache.js');
  require('../../atoms/icon/index.js');
  require('../../atoms/button/index.js');
  require('../../shared/rbac.js');
  require('./index.js');
  return global.Organisms.DocumentViewer;
}

function makeDocs() {
  return [
    { id: 'd1', name: 'Police Report.pdf', pageCount: 4, sizeLabel: '900 MB', comments: [] },
    { id: 'd2', name: 'Repair Estimate.pdf', pageCount: 2, sizeLabel: '850 MB', comments: [] },
  ];
}

describe('Organisms.DocumentViewer', () => {
  let DocumentViewer;
  beforeEach(() => { DocumentViewer = setup(); });

  it('renders one card per document and the active document page strip', async () => {
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin' });
    expect(c.querySelectorAll('.doc-card').length).toBe(2);
    expect(c.querySelectorAll('.doc-page-thumb').length).toBe(4);
    expect(c.querySelector('.doc-toolbar-title').textContent).toBe('Police Report.pdf');
  });

  it('calls onSelectDoc when a document card is clicked', async () => {
    const onSelectDoc = jest.fn();
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin', onSelectDoc });
    c.querySelectorAll('.doc-card')[1].dispatchEvent(new Event('click', { bubbles: true }));
    expect(onSelectDoc).toHaveBeenCalledWith(expect.objectContaining({ id: 'd2' }));
  });

  it('updates the active page and canvas label on thumbnail click', async () => {
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin' });
    c.querySelectorAll('.doc-page-thumb')[2].dispatchEvent(new Event('click'));
    expect(c.querySelector('.doc-page-canvas').textContent).toContain('Page 3');
  });

  it('disables split/merge/delete for a viewer role', async () => {
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'viewer' });
    expect(c.querySelector('.doc-toolbar-actions .btn').disabled).toBe(true);
    expect(c.querySelector('.doc-card .btn').disabled).toBe(true);
  });

  it('calls onSplit with the active page when Split is clicked', async () => {
    const onSplit = jest.fn();
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin', onSplit });
    c.querySelectorAll('.doc-page-thumb')[1].dispatchEvent(new Event('click'));
    c.querySelector('.doc-toolbar-actions .btn').dispatchEvent(new Event('click'));
    expect(onSplit).toHaveBeenCalledWith(expect.objectContaining({ id: 'd1' }), 2);
  });

  it('renders an empty state when there are no documents', async () => {
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: [], role: 'admin' });
    expect(c.querySelector('.doc-empty')).not.toBeNull();
  });

  it('resets the active page and calls onPageChange when activeDocId changes via update()', async () => {
    const onPageChange = jest.fn();
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin', onPageChange });
    c.querySelectorAll('.doc-page-thumb')[2].dispatchEvent(new Event('click')); // page 3
    onPageChange.mockClear();
    viewer.update({ activeDocId: 'd2' });
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(c.querySelector('.doc-page-canvas').textContent).toContain('Page 1');
  });

  it('calls onPageChange when a page thumbnail is clicked', async () => {
    const onPageChange = jest.fn();
    const viewer = new DocumentViewer();
    const c = document.createElement('div');
    await viewer.mount(c, { docs: makeDocs(), activeDocId: 'd1', role: 'admin', onPageChange });
    c.querySelectorAll('.doc-page-thumb')[1].dispatchEvent(new Event('click'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
