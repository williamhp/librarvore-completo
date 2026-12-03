const KEY = 'librarvore:progresso';

function readAll() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
  catch { return {}; }
}

const readingProgressController = {
  getAll() { return readAll(); },
  get(bookId) { return readAll()[bookId] || null; },
  save(bookId, page, total) {
    const progress = readAll();
    progress[bookId] = { page, pct: Math.round((page / total) * 100) };
    localStorage.setItem(KEY, JSON.stringify(progress));
    return progress[bookId];
  },
};

export default readingProgressController;
