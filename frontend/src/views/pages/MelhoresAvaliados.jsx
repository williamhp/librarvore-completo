import { useState } from 'react';
import { Link } from 'react-router-dom';
import useCatalogController from '../../controllers/useCatalogController.js';
import useCategoriesController from '../../controllers/useCategoriesController.js';
import CapaLivro from '../components/CapaLivro.jsx';
import AvaliacaoLivro from '../components/AvaliacaoLivro.jsx';

export default function MelhoresAvaliados() {
  const [category, setCategory] = useState('');
  const [saveError, setSaveError] = useState('');
  const [reviewBookId, setReviewBookId] = useState(null);
  const categories = useCategoriesController();
  const { books, savedIds, loading, error, toggleSaved } = useCatalogController({ categoria: category, limit: 50, bestRated: true });

  async function saveBook(book) {
    setSaveError('');
    try { await toggleSaved(book); }
    catch { setSaveError('Não foi possível atualizar sua lista. Tente novamente.'); }
  }

  return <section className="us-corpo us-ranking">
    <div className="us-ranking__filtros">
      <p className="us-ranking__filtros-titulo">Explore por categoria</p>
      <ul className="us-chips" aria-label="Filtrar ranking por categoria">
        <li><button className={`us-chip ${!category ? 'us-chip--ativo' : ''}`} type="button" aria-pressed={!category} onClick={() => setCategory('')}>Top 50 Geral</button></li>
        {categories.map((item) => <li key={item.slug}><button className={`us-chip ${category === item.slug ? 'us-chip--ativo' : ''}`} type="button" aria-pressed={category === item.slug} onClick={() => setCategory(item.slug)}>{item.nome}</button></li>)}
      </ul>
    </div>

    <div>
      <div className="us-ranking__resumo">
        <p className="us-contagem">{loading ? 'Carregando ranking...' : `Exibindo ${books.length} ${books.length === 1 ? 'livro' : 'livros'} mais bem avaliados`}</p>
        <span><span aria-hidden="true">★</span> Ordenados pela nota média</span>
      </div>
      {(error || saveError) && <p className="us-estado us-estado--erro" role="alert">{saveError || error}</p>}
      {loading ? <p className="us-estado" role="status">Carregando livros...</p> : books.length ? <ol className="us-grade-livros us-ranking__grade">
        {books.map((book, index) => {
          const rating = Number(book.notaMedia) || 0;
          const filledStars = Math.max(0, Math.min(5, Math.round(rating)));
          const saved = savedIds.has(book.id);
          return <li key={book.id}>
            <article className="us-card-lista us-ranking__card">
              <span className={`us-ranking__posicao ${index < 3 ? `us-ranking__posicao--${index + 1}` : ''}`} aria-label={`Posição ${index + 1} no ranking`}>{index + 1}</span>
              <div className="us-ranking__capa-area">
                <Link to={`/detalhes/${book.id}`} aria-label={`Ver detalhes de ${book.titulo}`}>
                  <CapaLivro livro={book} className="us-ranking__capa" />
                </Link>
              </div>
              <div className="us-ranking__info">
                <h2 className="us-card-lista__titulo"><Link to={`/detalhes/${book.id}`}>{book.titulo}</Link></h2>
                <p className="us-card-lista__autor">por {book.autor}</p>
                <Link className="us-ranking__detalhes" to={`/detalhes/${book.id}`}>Ver detalhes do livro</Link>
              </div>
              <div className="us-ranking__acoes">
                <div className="us-ranking__nota">
                  <span className="us-ranking__estrelas" aria-label={`${rating ? rating.toFixed(1) : 'Sem avaliação'} de 5 estrelas`}>
                    {'★'.repeat(filledStars)}<span>{'★'.repeat(5 - filledStars)}</span>
                  </span>
                  <strong>{rating ? rating.toFixed(1) : '—'}</strong>
                  <span className="us-ranking__nota-legenda">nota média</span>
                </div>
                <button className="us-ranking__salvar" type="button" aria-pressed={saved} onClick={() => saveBook(book)}>
                  {saved ? '♥ Na minha lista' : '♡ Adicionar à lista'}
                </button>
                <button className="us-ranking__review-toggle" type="button" aria-expanded={reviewBookId === book.id} onClick={() => setReviewBookId(reviewBookId === book.id ? null : book.id)}>
                  {reviewBookId === book.id ? 'Fechar avaliações' : 'Avaliar e comentar'}
                </button>
              </div>
              {reviewBookId === book.id && <div className="us-ranking__review-panel"><AvaliacaoLivro livroId={book.id} /></div>}
            </article>
          </li>;
        })}
      </ol> : <div className="us-vazio"><h2 className="us-vazio__titulo">Nenhum livro encontrado</h2><p className="us-vazio__texto">Ainda n&atilde;o h&aacute; livros avaliados nesta categoria.</p><Link className="us-botao" to="/acervo">Explorar o acervo</Link></div>}
    </div>
  </section>;
}
