require('./document-ops.js');
const DocumentOps = global.DocumentOps;

function makeDoc(overrides) {
  return {
    id: 'doc-1',
    name: 'Claim File',
    pageCount: 100,
    sizeLabel: '1000 MB',
    comments: [{ id: 'c1', page: 10, text: 'check this', author: 'A' }, { id: 'c2', page: 90, text: 'late page', author: 'B' }],
    ...overrides,
  };
}

describe('splitDocument', () => {
  it('splits pages and redistributes comments by page', () => {
    const doc = makeDoc();
    const [a, b] = DocumentOps.splitDocument(doc, 50);
    expect(a.pageCount).toBe(50);
    expect(b.pageCount).toBe(50);
    expect(a.comments.map(c => c.id)).toEqual(['c1']);
    expect(b.comments.map(c => c.id)).toEqual(['c2']);
    expect(b.comments[0].page).toBe(40); // 90 - 50
  });

  it('does not mutate the original document', () => {
    const doc = makeDoc();
    const before = JSON.stringify(doc);
    DocumentOps.splitDocument(doc, 50);
    expect(JSON.stringify(doc)).toBe(before);
  });

  it('clamps the split point inside [1, pageCount - 1]', () => {
    const doc = makeDoc({ pageCount: 10 });
    const [a, b] = DocumentOps.splitDocument(doc, 999);
    expect(a.pageCount + b.pageCount).toBe(10);
    expect(a.pageCount).toBe(9);
    expect(b.pageCount).toBe(1);
  });

  it('proportionally splits the size label', () => {
    const doc = makeDoc({ pageCount: 100, sizeLabel: '1000 MB' });
    const [a, b] = DocumentOps.splitDocument(doc, 25);
    expect(a.sizeLabel).toBe('250 MB');
    expect(b.sizeLabel).toBe('750 MB');
  });
});

describe('mergeDocuments', () => {
  it('combines page counts, sizes, and offsets the second doc comments', () => {
    const a = makeDoc({ id: 'a', pageCount: 30, sizeLabel: '300 MB', comments: [{ id: 'c1', page: 5, text: 'x', author: 'A' }] });
    const b = makeDoc({ id: 'b', pageCount: 20, sizeLabel: '200 MB', comments: [{ id: 'c2', page: 2, text: 'y', author: 'B' }] });
    const merged = DocumentOps.mergeDocuments(a, b);
    expect(merged.pageCount).toBe(50);
    expect(merged.sizeLabel).toBe('500 MB');
    expect(merged.comments.find(c => c.id === 'c2').page).toBe(32); // 2 + 30
  });
});

describe('addComment', () => {
  it('appends a comment without mutating the original doc', () => {
    const doc = makeDoc({ comments: [] });
    const updated = DocumentOps.addComment(doc, 5, 'looks good', 'Adjuster');
    expect(doc.comments.length).toBe(0);
    expect(updated.comments.length).toBe(1);
    expect(updated.comments[0]).toEqual(expect.objectContaining({ page: 5, text: 'looks good', author: 'Adjuster' }));
  });
});

describe('deleteDocument', () => {
  it('removes the matching document by id', () => {
    const docs = [makeDoc({ id: 'a' }), makeDoc({ id: 'b' })];
    expect(DocumentOps.deleteDocument(docs, 'a').map(d => d.id)).toEqual(['b']);
  });
});

describe('simulateAsyncOp', () => {
  it('resolves with the function result when failRate is 0', async () => {
    const result = await DocumentOps.simulateAsyncOp(() => 42, { delay: 1, failRate: 0 });
    expect(result).toBe(42);
  });

  it('rejects when failRate is 1', async () => {
    await expect(DocumentOps.simulateAsyncOp(() => 42, { delay: 1, failRate: 1 })).rejects.toThrow('Simulated network failure');
  });
});
