import { Link } from 'react-router-dom';
import CapaLivro from './CapaLivro.jsx';

export default function LivroCard({ livro, salvo = false, onSalvar, mostrarRemover = false }) {
  return <article className="us-card-lista"><div className="us-card-lista__capa-area"><Link to={`/detalhes/${livro.id}`} aria-label={`Ver detalhes de ${livro.titulo}`}>
    <CapaLivro livro={livro} /></Link>
    {onSalvar && !mostrarRemover && <button className="us-card-lista__salvar" type="button" aria-pressed={salvo} onClick={()=>onSalvar(livro)} aria-label={salvo?'Remover da Minha Lista':'Adicionar à Minha Lista'}>{salvo?'♥':'♡'}</button>}</div>
    <div className="us-avaliacao" aria-label={`Avaliação: ${livro.notaMedia ?? 'Sem avaliação'}`}><span aria-hidden="true">★ ★ ★ ★ ★</span></div>
    <h2 className="us-card-lista__titulo"><Link to={`/detalhes/${livro.id}`}>{livro.titulo}</Link></h2><p className="us-card-lista__autor">{livro.autor}</p>
    {mostrarRemover && <button className="us-card-lista__remover" type="button" onClick={()=>onSalvar?.(livro)}>Remover da lista</button>}
    <Link className="us-card-lista__detalhes" to={`/detalhes/${livro.id}`}>Ver detalhes</Link></article>;
}
