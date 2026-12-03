import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import bookModel from '../../models/bookModel.js';
import readingProgressController from '../../controllers/readingProgressController.js';
import CapaLivro from '../components/CapaLivro.jsx';
export default function ContinuarLendo(){
 const [items,setItems]=useState([]);const [loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;bookModel.list().then((books)=>{const saved=readingProgressController.getAll();if(alive)setItems(books.filter(b=>saved[b.id]).map(b=>({...b,...saved[b.id]})));}).catch(()=>{}).finally(()=>alive&&setLoading(false));return()=>{alive=false}},[]);
 return <section className="us-corpo">{loading?<p>Carregando suas leituras…</p>:items.length?<div className="us-continuar-lista">{items.map(book=><article className="us-card-continuar" key={book.id}><Link to={`/leitura/${book.id}`} aria-label={`Continuar a leitura de ${book.titulo}`}><CapaLivro livro={book} /></Link><div className="us-card-continuar__info"><h2 className="us-card-continuar__titulo">{book.titulo}</h2><p className="us-card-continuar__autor">{book.autor}</p><p className="us-card-continuar__pct">{book.pct||1}% concluído</p><div className="us-progresso" role="progressbar" aria-valuenow={book.pct||1} aria-valuemin="0" aria-valuemax="100"><span className="us-progresso__barra" style={{width:`${book.pct||1}%`}}/></div><Link className="us-botao us-botao--pequeno" to={`/leitura/${book.id}`}>Continuar leitura</Link></div></article>)}</div>:<div className="us-vazio"><span className="us-vazio__icone">▣</span><h2 className="us-vazio__titulo">Você ainda não começou a ler</h2><p className="us-vazio__texto">Quando iniciar um livro, ele aparecerá aqui para você continuar de onde parou.</p><Link className="us-botao" to="/acervo">Explorar o acervo</Link></div>}</section>;
}
