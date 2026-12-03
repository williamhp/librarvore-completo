import { useSearchParams } from 'react-router-dom';
import LivroCard from '../components/LivroCard.jsx';
import useCatalogController from '../../controllers/useCatalogController.js';
import useCategoriesController from '../../controllers/useCategoriesController.js';

export default function Acervo() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('categoria') || '';
  const categories = useCategoriesController();
  const { books, savedIds, loading, error, toggleSaved } = useCatalogController({ q: query, categoria: category });
  function chooseCategory(slug) {
    const next = new URLSearchParams(params);
    if (slug) next.set('categoria', slug);
    else next.delete('categoria');
    setParams(next);
  }

  return <section className="us-corpo">
    <div className="us-chips" aria-label="Filtrar por categoria">
      <button className={`us-chip ${!category ? 'us-chip--ativo' : ''}`} aria-pressed={!category} onClick={() => chooseCategory('')}>Todos</button>
      {categories.map(({ slug, nome }) => <button key={slug} className={`us-chip ${category === slug ? 'us-chip--ativo' : ''}`} aria-pressed={category === slug} onClick={() => chooseCategory(slug)}>{nome}</button>)}
    </div>
    {error && <p className="us-estado us-estado--erro" role="alert">{error}</p>}
    {loading ? <p className="us-estado" role="status">Carregando livros…</p> : <>
      <p className="us-contagem">{books.length} {books.length === 1 ? 'livro encontrado' : 'livros encontrados'}</p>
      {books.length ? <div className="us-grade-livros">{books.map((book) => <LivroCard key={book.id} livro={book} salvo={savedIds.has(book.id)} onSalvar={toggleSaved} />)}</div> : <div className="us-vazio"><h2>Nenhum livro encontrado</h2><p>Tente outra busca ou escolha uma categoria diferente.</p></div>}
    </>}
  </section>;
}
