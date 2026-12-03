import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import bookModel from '../../models/bookModel.js';
import authModel from '../../models/authModel.js';
import { useAuth } from '../../controllers/AuthContext.js';
import LivroCard from '../components/LivroCard.jsx';

export default function MinhaLista() {
  const { user } = useAuth();
  const authenticated = Boolean(user && authModel.hasSession());
  const [books, setBooks] = useState(() => authenticated ? [] : bookModel.listGuest());
  const [loading, setLoading] = useState(authenticated);
  const [error, setError] = useState('');

  const loadList = useCallback(async () => {
    if (!authenticated) { setBooks(bookModel.listGuest()); setLoading(false); return; }
    setLoading(true);
    setError('');
    try { setBooks(await bookModel.listMine()); }
    catch { setError('Não foi possível carregar sua lista. Entre novamente e tente de novo.'); }
    finally { setLoading(false); }
  }, [authenticated]);

  useEffect(() => { loadList(); }, [loadList]);

  async function removeBook(book) {
    try {
      if (authenticated) await bookModel.removeFromList(book.id);
      else bookModel.removeGuest(book.id);
      setBooks((current) => current.filter((item) => item.id !== book.id));
    } catch { setError('Não foi possível remover este livro. Tente novamente.'); }
  }

  return <section className="us-corpo">
    <div className="us-lista-acoes"><p className="us-contagem">{books.length} {books.length === 1 ? 'livro salvo' : 'livros salvos'}</p><Link className="us-botao us-botao--contorno" to="/acervo">Explorar o Acervo</Link></div>
    {!authenticated && books.length > 0 && <p className="us-estado" role="status">Entre na sua conta para sincronizar estes livros e acess&aacute;-los em outros dispositivos.</p>}
    {error && <p className="us-aviso us-aviso--erro" role="alert">{error}</p>}
    {loading ? <p className="us-estado" role="status">Carregando sua lista{'\u2026'}</p> : books.length ? <div className="us-grade-livros us-grade-livros--salvos">{books.map((book) => <LivroCard key={book.id} livro={book} mostrarRemover onSalvar={removeBook} />)}</div> : <div className="us-vazio"><h2 className="us-vazio__titulo">Sua lista ainda est&aacute; vazia</h2><p className="us-vazio__texto">Salve os livros que chamarem sua aten&ccedil;&atilde;o e eles aparecer&atilde;o aqui.</p><Link className="us-botao" to="/acervo">Explorar o Acervo</Link></div>}
  </section>;
}
