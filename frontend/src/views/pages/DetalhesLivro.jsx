import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import bookModel from '../../models/bookModel.js';
import authModel from '../../models/authModel.js';
import CapaLivro from '../components/CapaLivro.jsx';

export default function DetalhesLivro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    bookModel.getById(id)
      .then((data) => active && setBook(data))
      .catch(() => bookModel.list().then((all) => {
        if (active) setBook(all.find((item) => String(item.id) === id) || null);
      }).catch(() => active && setError('N\u00e3o foi poss\u00edvel carregar os detalhes do livro.')));
    if (authModel.hasSession()) {
      bookModel.listMine().then((all) => active && setSaved(all.some((item) => String(item.id) === id))).catch(() => {});
    } else setSaved(bookModel.listGuest().some((item) => String(item.id) === id));
    return () => { active = false; };
  }, [id]);

  async function toggleSaved() {
    try {
      if (!authModel.hasSession()) {
        if (saved) bookModel.removeGuest(id);
        else bookModel.addGuest(book);
      } else if (saved) await bookModel.removeFromList(id);
      else await bookModel.addToList(id);
      setSaved(!saved);
    } catch { setError('Entre na sua conta para salvar este livro.'); }
  }

  if (error && !book) return <section className="us-corpo"><p role="alert">{error}</p><Link className="us-voltar" to="/acervo">Voltar ao acervo</Link></section>;
  if (!book) return <section className="us-corpo"><p>Carregando livro&#8230;</p></section>;

  return <section className="us-corpo">
    <Link className="us-voltar" to="/acervo">&#8592; Voltar ao acervo</Link>
    <article className="us-detalhe"><CapaLivro livro={book} />
      <div className="us-detalhe__info"><h2 className="us-detalhe__titulo">{book.titulo}</h2><p className="us-detalhe__autor">{book.autor}</p><p className="us-detalhe__sinopse">{book.sinopse || 'Conhe\u00e7a esta obra dispon\u00edvel no acervo da Libr\u00e1rvore.'}</p>
        <dl className="us-detalhe__dados">
          <div><dt>Editora</dt><dd>{book.editora || '\u2014'}</dd></div>
          <div><dt>Ano</dt><dd>{book.ano ?? '\u2014'}</dd></div>
          <div><dt>P&aacute;ginas</dt><dd>{book.paginas ?? '\u2014'}</dd></div>
          <div><dt>ISBN</dt><dd>{book.isbn || '\u2014'}</dd></div>
          <div><dt>Categoria</dt><dd>{book.categoria?.nome || 'Literatura'}</dd></div>
          <div><dt>Avalia&ccedil;&atilde;o</dt><dd>{book.notaMedia ?? '\u2014'}</dd></div>
        </dl>
        {error && <p role="status">{error}</p>}
        <div className="us-detalhe__acoes"><button className="us-botao" onClick={() => navigate(`/leitura/${id}`)}>Come&ccedil;ar leitura</button><button className="us-botao us-botao--secundario" onClick={toggleSaved}>{saved ? 'Remover da Minha Lista' : 'Adicionar \u00e0 Minha Lista'}</button></div>
      </div>
    </article>
  </section>;
}
