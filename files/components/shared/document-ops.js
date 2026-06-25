// Pure helpers for split/merge/comment/delete on a document, plus
// simulateAsyncOp which fakes a network round trip (with a configurable
// fail rate) so the workspace page can do optimistic updates + rollback.
(function () {

  function splitDocument(doc, atPage) {
    const cut = Math.max(1, Math.min(doc.pageCount - 1, atPage));
    const partA = {
      ...doc,
      id: doc.id + '-A-' + Date.now(),
      name: doc.name + ' (Part 1)',
      pageCount: cut,
      sizeLabel: scaleSizeLabel(doc.sizeLabel, cut / doc.pageCount),
      comments: doc.comments.filter(c => c.page <= cut),
    };
    const partB = {
      ...doc,
      id: doc.id + '-B-' + Date.now(),
      name: doc.name + ' (Part 2)',
      pageCount: doc.pageCount - cut,
      sizeLabel: scaleSizeLabel(doc.sizeLabel, (doc.pageCount - cut) / doc.pageCount),
      comments: doc.comments.filter(c => c.page > cut).map(c => ({ ...c, page: c.page - cut })),
    };
    return [partA, partB];
  }

  function mergeDocuments(docA, docB) {
    const offset = docA.pageCount;
    return {
      id: docA.id + '-MERGED-' + Date.now(),
      name: docA.name + ' + ' + docB.name,
      pageCount: docA.pageCount + docB.pageCount,
      sizeLabel: addSizeLabels(docA.sizeLabel, docB.sizeLabel),
      comments: [
        ...docA.comments,
        ...docB.comments.map(c => ({ ...c, page: c.page + offset })),
      ],
    };
  }

  function addComment(doc, page, text, author) {
    const comment = {
      id: doc.id + '-c' + (doc.comments.length + 1) + '-' + Date.now(),
      page,
      text,
      author: author || 'You',
    };
    return { ...doc, comments: [...doc.comments, comment] };
  }

  function deleteDocument(docs, id) {
    return docs.filter(d => d.id !== id);
  }

  function simulateAsyncOp(fn, opts) {
    opts = opts || {};
    const delay = opts.delay != null ? opts.delay : 600;
    const failRate = opts.failRate != null ? opts.failRate : 0;
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < failRate) reject(new Error('Simulated network failure'));
        else resolve(fn());
      }, delay);
    });
  }

  // helpers below just split/add "850 MB" style labels proportionally
  function parseSizeMB(label) {
    const m = /([\d.]+)\s*(MB|GB)/i.exec(label || '');
    if (!m) return 0;
    const n = parseFloat(m[1]);
    return /GB/i.test(m[2]) ? n * 1024 : n;
  }

  function formatSizeMB(mb) {
    return mb >= 1024 ? (mb / 1024).toFixed(2) + ' GB' : Math.round(mb) + ' MB';
  }

  function scaleSizeLabel(label, ratio) {
    return formatSizeMB(parseSizeMB(label) * ratio);
  }

  function addSizeLabels(a, b) {
    return formatSizeMB(parseSizeMB(a) + parseSizeMB(b));
  }

  window.DocumentOps = { splitDocument, mergeDocuments, addComment, deleteDocument, simulateAsyncOp };
  console.log('[document-ops.js] ready');
})();
