import api from './apiClient.js';

const rowsOf = (data) => Array.isArray(data) ? data : data?.content || [];
const GUEST_LIST_KEY = 'librarvore:guest-list';

function readGuestList() {
  try {
    const books = JSON.parse(localStorage.getItem(GUEST_LIST_KEY) || '[]');
    return Array.isArray(books) ? books : [];
  } catch {
    return [];
  }
}

function writeGuestList(books) {
  localStorage.setItem(GUEST_LIST_KEY, JSON.stringify(books));
}

const bookModel = {
  async list(params = {}) { return rowsOf((await api.get('/livros', { params })).data); },
  async listBestRated(params = {}) { return rowsOf((await api.get('/livros/melhores', { params })).data); },
  async getById(id) { return (await api.get(`/livros/${id}`)).data; },
  async listMine() { return rowsOf((await api.get('/minha-lista')).data); },
  addToList(id) { return api.post(`/minha-lista/${id}`); },
  removeFromList(id) { return api.delete(`/minha-lista/${id}`); },
  listGuest() { return readGuestList(); },
  addGuest(book) {
    const books = readGuestList();
    if (!books.some((saved) => String(saved.id) === String(book.id))) writeGuestList([...books, book]);
  },
  removeGuest(id) {
    writeGuestList(readGuestList().filter((book) => String(book.id) !== String(id)));
  },
  clearGuest() { localStorage.removeItem(GUEST_LIST_KEY); },
};

export { rowsOf };
export default bookModel;
