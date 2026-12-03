import { useEffect, useState } from 'react';
import api from '../../models/apiClient.js';
import authModel from '../../models/authModel.js';

export default function AvaliacaoLivro({ livroId }) {
  const [items, setItems] = useState([]);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const signedIn = authModel.hasSession();

  useEffect(() => {
    let active = true;
    api.get(`/livros/${livroId}/avaliacoes`).then(({ data }) => {
      if (active) setItems(Array.isArray(data) ? data : []);
    }).catch(() => { if (active) setError('Não foi possível carregar os comentários.'); });
    return () => { active = false; };
  }, [livroId]);

  async function submit(event) {
    event.preventDefault();
    if (!signedIn) { setError('Entre na sua conta para avaliar e comentar.'); return; }
    setError(''); setMessage(''); setSaving(true);
    try {
      await api.post(`/livros/${livroId}/avaliacoes`, { nota: Number(nota), comentario });
      const { data } = await api.get(`/livros/${livroId}/avaliacoes`);
      setItems(Array.isArray(data) ? data : []);
      setComentario('');
      setMessage('Sua avaliação foi salva.');
    } catch (requestError) {
      setError(requestError.response?.status === 401 || requestError.response?.status === 403
        ? 'Sua sessão expirou. Entre novamente para enviar a avaliação.'
        : 'Não foi possível salvar sua avaliação. Tente novamente.');
    } finally { setSaving(false); }
  }

  return <div className="us-avaliacoes">
    <h3 className="us-avaliacoes__titulo">Avaliações e comentários</h3>
    {signedIn ? <form className="us-avaliacoes__form" onSubmit={submit}>
      <label htmlFor={`rating-${livroId}`}>Sua nota</label>
      <select id={`rating-${livroId}`} value={nota} onChange={(event) => setNota(event.target.value)}>
        {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} {value === 1 ? 'estrela' : 'estrelas'}</option>)}
      </select>
      <label htmlFor={`comment-${livroId}`}>Comentário</label>
      <textarea id={`comment-${livroId}`} value={comentario} onChange={(event) => setComentario(event.target.value)} maxLength={2000} rows={3} required placeholder="Conte o que achou deste livro" />
      <button className="us-botao" type="submit" disabled={saving || !comentario.trim()}>{saving ? 'Enviando…' : 'Enviar avaliação'}</button>
    </form> : <p className="us-avaliacoes__login">Entre na sua conta para avaliar e comentar.</p>}
    {error && <p className="us-avaliacoes__erro" role="alert">{error}</p>}
    {message && <p className="us-avaliacoes__sucesso" role="status">{message}</p>}
    <ul className="us-avaliacoes__lista">{items.map((item, index) => <li key={`${item.autor}-${index}`}><p><strong>{item.autor}</strong> · <span aria-label={`${item.nota} de 5 estrelas`}>★ {item.nota}/5</span></p><p>{item.comentario}</p></li>)}</ul>
    {!items.length && !error && <p className="us-avaliacoes__vazio">Ainda não há comentários. Seja o primeiro!</p>}
  </div>;
}
