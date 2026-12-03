import { useState } from 'react';
import api from '../../models/apiClient.js';

export default function ResumoAvaliacoes({ livroId }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function toggle() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (!nextOpen) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/livros/${livroId}/avaliacoes`);
      setItems(Array.isArray(data) ? data : []);
    } catch { setError('N\u00e3o foi poss\u00edvel carregar os coment\u00e1rios.'); }
    finally { setLoading(false); }
  }

  return <div className="us-home-reviews">
    <button className="us-home-reviews__toggle" type="button" aria-expanded={open} onClick={toggle}>
      {open ? 'Ocultar coment\u00e1rios' : 'Ver coment\u00e1rios'}
    </button>
    {open && <div className="us-home-reviews__panel">
      {loading ? <p role="status">Carregando coment\u00e1rios...</p> : error ? <p role="alert">{error}</p> : items.length ? <ul>
        {items.slice(0, 2).map((item, index) => <li key={`${item.autor}-${index}`}><p><strong>{item.autor}</strong> \u00b7 &#9733; {item.nota}/5</p><p>{item.comentario}</p></li>)}
      </ul> : <p>Ainda n\u00e3o h\u00e1 coment\u00e1rios para este livro.</p>}
    </div>}
  </div>;
}
