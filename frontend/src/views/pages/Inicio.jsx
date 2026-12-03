import { Link } from 'react-router-dom';
import CapaLivro from '../components/CapaLivro.jsx';
import LivroCard from '../components/LivroCard.jsx';
import useCatalogController from '../../controllers/useCatalogController.js';
import useCategoriesController from '../../controllers/useCategoriesController.js';

function slugify(value = '') {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function Inicio() {
  const { books, loading, error } = useCatalogController();
  const categories = useCategoriesController();
  const bestRated = [...books].sort((a, b) => (Number(b.notaMedia) || 0) - (Number(a.notaMedia) || 0)).slice(0, 5);
  const suggestions = books.slice(0, 5);

  return <section className="us-sugestoes">
    <div className="us-secao__topo"><h2 className="us-titulo">Sugest&otilde;es de leitura</h2><Link className="us-botao us-botao--pequeno" to="/acervo">Ver acervo</Link></div>
    {error && <p className="us-estado us-estado--erro" role="alert">{error}</p>}
    {loading ? <p className="us-estado" role="status">Carregando sugest&otilde;es&#8230;</p> : suggestions.length ? <div className="us-grade-livros">{suggestions.map((book) => <LivroCard key={book.id} livro={book} />)}</div> : <div className="us-vazio"><h2>Seu pr&oacute;ximo livro est&aacute; no acervo</h2><p>Assim que houver livros dispon&iacute;veis, as sugest&otilde;es aparecem aqui.</p><Link className="us-botao" to="/acervo">Explorar o acervo</Link></div>}

    <section className="us-secao" aria-labelledby="home-best-rated">
      <h2 className="us-titulo" id="home-best-rated"><Link to="/melhores-avaliados">Melhores Avaliados <span aria-hidden="true">&#8250;</span></Link></h2>
      {loading ? <p className="us-estado" role="status">Carregando livros&#8230;</p> : bestRated.length ? <ul className="us-prateleira">{bestRated.map((book) => {
        const rating = Math.max(0, Math.min(5, Number(book.notaMedia) || 0));
        return <li className="us-capa-prat" key={book.id}><Link className="us-capa-prat__link" to={`/detalhes/${book.id}`} aria-label={`Ver detalhes de ${book.titulo}`}><CapaLivro livro={book} className="us-capa--prateleira"/></Link><Link className="us-prateleira__avaliacao us-home-review-link" to={`/14-todos-comentarios?livroId=${encodeURIComponent(book.id)}`} aria-label={`Ver avalia&#231;&#227;o e coment&#225;rios de ${book.titulo}`}><span aria-hidden="true">{'\u2605'.repeat(Math.round(rating))}{'\u2606'.repeat(5 - Math.round(rating))}</span><span>({rating || '\u2014'})</span></Link><Link className="us-home-comment-link" to={`/14-todos-comentarios?livroId=${encodeURIComponent(book.id)}`}>Ver coment&#225;rios</Link></li>;
      })}</ul> : <p className="us-estado">Ainda n&atilde;o h&aacute; livros avaliados.</p>}
    </section>

    <section className="us-secao" aria-labelledby="home-categories">
      <h2 className="us-titulo" id="home-categories"><Link to="/acervo">Explore por Categorias <span aria-hidden="true">&#8250;</span></Link></h2>
      {loading ? <p className="us-estado" role="status">Carregando categorias&#8230;</p> : <ul className="us-grade-categorias">{categories.map((category, index) => {
        const count = books.filter((book) => slugify(book.categoriaSlug || book.categoria?.slug || book.categoria?.nome || '') === category.slug || slugify(book.categoria?.nome || '') === category.slug).length;
        return <li key={category.slug}><Link className={`us-categoria us-categoria--${index + 1}`} to={`/acervo?categoria=${encodeURIComponent(category.slug)}`}><span>{category.nome} ({count})</span></Link></li>;
      })}</ul>}
    </section>

    <section className="us-banner"><div className="us-banner__painel"><h2 className="us-banner__titulo">Encontre sua pr&oacute;xima leitura</h2><p>Explore livros por categoria e salve os que quiser ler depois.</p><Link className="us-botao" to="/acervo">Explorar o acervo</Link></div></section>
  </section>;
}
