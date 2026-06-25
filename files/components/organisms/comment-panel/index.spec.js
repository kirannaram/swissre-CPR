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
    'components/atoms/button/index.html': '<button class="btn btn-primary" type="button"></button>',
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
  require('../../../core/security.js');
  require('../../shared/template-cache.js');
  require('../../atoms/button/index.js');
  require('../../shared/rbac.js');
  require('./index.js');
  return global.Organisms.CommentPanel;
}

const COMMENTS = [
  { id: 'c1', page: 1, text: 'Looks fine', author: 'Admin' },
  { id: 'c2', page: 2, text: 'Check the date', author: 'Adjuster' },
];

describe('Organisms.CommentPanel', () => {
  let CommentPanel;
  beforeEach(() => { CommentPanel = setup(); });

  it('shows only comments for the active page', async () => {
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: COMMENTS, activePage: 1, role: 'admin' });
    expect(c.querySelectorAll('.comment-item').length).toBe(1);
    expect(c.querySelector('.comment-text').textContent).toBe('Looks fine');
  });

  it('shows an empty state when there are no comments on the page', async () => {
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: COMMENTS, activePage: 5, role: 'admin' });
    expect(c.querySelector('.comment-empty')).not.toBeNull();
  });

  it('disables the comment form for a viewer', async () => {
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: [], activePage: 1, role: 'viewer' });
    expect(c.querySelector('.comment-input').disabled).toBe(true);
    expect(c.querySelector('.btn').disabled).toBe(true);
  });

  it('calls onAddComment with the typed text and clears the textarea', async () => {
    const onAddComment = jest.fn();
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: [], activePage: 1, role: 'admin', onAddComment });
    const textarea = c.querySelector('.comment-input');
    textarea.value = 'new comment';
    textarea.dispatchEvent(new Event('input'));
    c.querySelector('.btn').dispatchEvent(new Event('click'));
    expect(onAddComment).toHaveBeenCalledWith('new comment');
    expect(c.querySelector('.comment-input').value).toBe('');
  });

  it('ignores submitting an empty/whitespace comment', async () => {
    const onAddComment = jest.fn();
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: [], activePage: 1, role: 'admin', onAddComment });
    const textarea = c.querySelector('.comment-input');
    textarea.value = '   ';
    textarea.dispatchEvent(new Event('input'));
    c.querySelector('.btn').dispatchEvent(new Event('click'));
    expect(onAddComment).not.toHaveBeenCalled();
  });

  it('preserves an in-progress draft across an unrelated update() call', async () => {
    const panel = new CommentPanel();
    const c = document.createElement('div');
    await panel.mount(c, { comments: [], activePage: 1, role: 'admin' });
    const textarea = c.querySelector('.comment-input');
    textarea.value = 'still typing…';
    textarea.dispatchEvent(new Event('input'));

    panel.update({ role: 'admin', activePage: 1, comments: [] });

    expect(c.querySelector('.comment-input')).toBe(textarea); // same node, not recreated
    expect(c.querySelector('.comment-input').value).toBe('still typing…');
  });
});
