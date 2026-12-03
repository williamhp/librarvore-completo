import api from './apiClient.js';

const authModel = {
  hasSession() { return Boolean(localStorage.getItem('token') || sessionStorage.getItem('token')); },
  async login(email, senha, remember = true) {
    const { data } = await api.post('/auth/login', { email, senha });
    const user = { nome: data.nome, email: data.email || email, avatarUrl: data.avatarUrl };
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;
    otherStorage.removeItem('token');
    otherStorage.removeItem('usuario');
    storage.setItem('token', data.token);
    storage.setItem('usuario', JSON.stringify(user));
    return { data, user };
  },
  async syncGuestList() {
    let guestBooks = [];
    try { guestBooks = JSON.parse(localStorage.getItem('librarvore:guest-list') || '[]'); } catch { /* Ignore invalid guest-list data. */ }
    if (Array.isArray(guestBooks) && guestBooks.length) {
      const results = await Promise.allSettled(guestBooks.map((book) => api.post(`/minha-lista/${book.id}`)));
      if (results.every((result) => result.status === 'fulfilled')) {
        localStorage.removeItem('librarvore:guest-list');
      }
    }
  },
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
  },
  register(form) { return api.post('/auth/cadastro', form); },
  requestPasswordReset(email) { return api.post('/auth/esqueci-senha', { email }); },
  resetPassword(token, novaSenha) { return api.post('/auth/redefinir-senha', { token, novaSenha }); },
  changePassword(senhaAtual, novaSenha) { return api.post('/auth/alterar-senha', { senhaAtual, novaSenha }); },
};

export default authModel;
