import { useEffect, useState } from 'react';
import bookModel from '../models/bookModel.js';
import authModel from '../models/authModel.js';
import { useAuth } from './AuthContext.js';

export default function useCatalogController({ q = '', categoria = '', limit = Infinity, bestRated = false } = {}) {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (bestRated ? bookModel.listBestRated({ categoria }) : bookModel.list({ q, categoria }))
      .then((rows) => {
        if (!active) return;
        const filtered = categoria ? rows.filter((book) => (book.categoriaSlug || book.categoria?.slug) === categoria) : rows;
        setBooks(filtered.slice(0, limit));
      })
      .catch(() => active && setError('Não foi possível carregar os livros. Confira se o servidor está ativo.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [q, categoria, limit, bestRated]);

  useEffect(() => {
    let active = true;
    if (!user || !authModel.hasSession()) {
      setSavedIds(new Set(bookModel.listGuest().map((book) => book.id)));
      return () => { active = false; };
    }
    bookModel.listMine().then((rows) => active && setSavedIds(new Set(rows.map((book) => book.id)))).catch(() => {});
    return () => { active = false; };
  }, [user]);

  async function toggleSaved(book) {
    const alreadySaved = savedIds.has(book.id);
    try {
      if (!user || !authModel.hasSession()) {
        if (alreadySaved) bookModel.removeGuest(book.id);
        else bookModel.addGuest(book);
      } else if (alreadySaved) await bookModel.removeFromList(book.id);
      else await bookModel.addToList(book.id);
      setSavedIds((current) => {
        const next = new Set(current);
        if (alreadySaved) next.delete(book.id);
        else next.add(book.id);
        return next;
      });
    } catch (requestError) {
      const status = requestError.response?.status;
      setError(status === 401
        ? 'Sua sessão expirou. Entre novamente para atualizar sua lista.'
        : status === 403
          ? 'Você não tem permissão para atualizar sua lista.'
          : 'Não foi possível atualizar sua lista. Tente novamente.');
    }
  }

  return { books, savedIds, loading, error, toggleSaved };
}
