import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../models/apiClient.js';
import CapaLivro from '../components/CapaLivro.jsx';

const starOptions = [5, 4, 3, 2, 1];

function dateValue(value) {
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatDate(value) {
  const timestamp = dateValue(value);
  return timestamp ? new Date(timestamp).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }) : 'Data não informada';
}

export default function MuralComentarios() {
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [livro, setLivro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [starFilter, setStarFilter] = useState(null);
  const [sort, setSort] = useState('recentes');
  const [onlyWithText, setOnlyWithText] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [params] = useSearchParams();
  const livroId = params.get('livroId');

  useEffect(() => {
    let active = true;

    async function carregar() {
      setLoading(true);
      setError('');
      setAvaliacoes([]);
      setLivro(null);

      try {
        if (livroId) {
          const [reviewsResponse, bookResponse] = await Promise.all([
            api.get(`/livros/${encodeURIComponent(livroId)}/avaliacoes`),
            api.get(`/livros/${encodeURIComponent(livroId)}`).catch(() => ({ data: null })),
          ]);
          const items = Array.isArray(reviewsResponse.data) ? reviewsResponse.data : [];
          if (active) {
            setLivro(bookResponse.data);
            setAvaliacoes(items.map((item, index) => ({
              ...item,
              id: item.id || `${livroId}-${index}`,
              livro: bookResponse.data || item.livro || {},
            })));
          }
        } else {
          const { data } = await api.get('/avaliacoes');
          if (active) setAvaliacoes(Array.isArray(data) ? data : []);
        }
      } catch {
        if (active) setError('Não foi possível carregar as avaliações. Confira a conexão com o servidor.');
      } finally {
        if (active) setLoading(false);
      }
    }

    carregar();
    return () => { active = false; };
  }, [livroId]);

  const average = useMemo(() => {
    if (!avaliacoes.length) return 0;
    return avaliacoes.reduce((sum, item) => sum + (Number(item.nota) || 0), 0) / avaliacoes.length;
  }, [avaliacoes]);

  const countsByStar = useMemo(() => starOptions.reduce((counts, star) => {
    counts[star] = avaliacoes.filter((item) => Number(item.nota) === star).length;
    return counts;
  }, {}), [avaliacoes]);

  const visiveis = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR');
    return avaliacoes
      .filter((item) => starFilter === null || Number(item.nota) === starFilter)
      .filter((item) => !onlyWithText || Boolean(item.comentario?.trim()))
      .filter((item) => {
        if (!query) return true;
        const livroComentado = item.livro || livro || {};
        return [item.comentario, item.autor, livroComentado.titulo, livroComentado.autor]
          .some((value) => String(value || '').toLocaleLowerCase('pt-BR').includes(query));
      })
      .sort((a, b) => {
        if (sort === 'antigas') return dateValue(a.criadaEm) - dateValue(b.criadaEm);
        if (sort === 'maiores-notas') return Number(b.nota) - Number(a.nota) || dateValue(b.criadaEm) - dateValue(a.criadaEm);
        if (sort === 'menores-notas') return Number(a.nota) - Number(b.nota) || dateValue(b.criadaEm) - dateValue(a.criadaEm);
        return dateValue(b.criadaEm) - dateValue(a.criadaEm);
      });
  }, [avaliacoes, livro, onlyWithText, search, sort, starFilter]);

  function limparFiltros() {
    setSearch('');
    setStarFilter(null);
    setSort('recentes');
    setOnlyWithText(false);
  }

  return <section className={`us-corpo us-mural ${livroId ? 'us-mural--livro' : ''}`}>
    <div className="us-mural__topo">
      <p>{livro ? `Avaliações de ${livro.titulo}` : 'Opiniões e notas compartilhadas por leitores.'}</p>
      <Link className="us-botao us-botao--secundario us-botao--pequeno" to={livroId ? '/14-todos-comentarios' : '/melhores-avaliados'}>
        {livroId ? 'Ver todas as avaliações' : 'Voltar ao ranking'}
      </Link>
    </div>

    {loading && <p className="us-estado" role="status">Carregando avaliações...</p>}
    {error && <p className="us-estado us-estado--erro" role="alert">{error}</p>}

    {!loading && !error && <div className="us-mural__layout">
      {livroId && <aside className="us-mural__livro" aria-label="Livro avaliado">
        {livro && <>
          <Link className="us-mural__capa-link" to={`/detalhes/${livro.id}`} aria-label={`Ver detalhes de ${livro.titulo}`}>
            <CapaLivro livro={livro} className="us-mural__capa" />
          </Link>
          <h2>{livro.titulo}</h2>
          <p>{livro.autor}</p>
          <p className="us-mural__nota-livro"><span aria-hidden="true">★</span> {Number(livro.notaMedia) ? Number(livro.notaMedia).toFixed(1) : '—'} <span>nota média</span></p>
          <Link className="us-mural__link-livro" to={`/detalhes/${livro.id}`}>Ver página do livro</Link>
        </>}
        {!livro && <p>As avaliações deste livro estão abaixo.</p>}
      </aside>}

      <div className="us-mural__conteudo">
        <section className="us-mural__resumo" aria-labelledby="mural-summary-title">
          <h2 id="mural-summary-title">{livroId ? 'Avaliações da comunidade' : 'Avaliações e comentários'}</h2>
          <div className="us-mural__media">
            <span className="us-mural__estrelas" aria-label={`${average.toFixed(1)} de 5 estrelas`}>
              {'★'.repeat(Math.round(average))}{'☆'.repeat(5 - Math.round(average))}
            </span>
            <strong>{average ? average.toFixed(1) : '—'}</strong>
            <span>{avaliacoes.length} {avaliacoes.length === 1 ? 'avaliação' : 'avaliações'}</span>
          </div>
          <div className="us-mural__distribuicao" aria-label="Filtrar avaliações por nota">
            {starOptions.map((star) => {
              const count = countsByStar[star];
              const percent = avaliacoes.length ? (count / avaliacoes.length) * 100 : 0;
              return <button
                className={`us-mural__faixa ${starFilter === star ? 'us-mural__faixa--ativa' : ''}`}
                type="button"
                key={star}
                aria-pressed={starFilter === star}
                onClick={() => setStarFilter(starFilter === star ? null : star)}
              >
                <span className="us-mural__faixa-label">{star} {star === 1 ? 'estrela' : 'estrelas'}</span>
                <span className="us-mural__barra" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
                <span className="us-mural__faixa-count">{count} <span>({Math.round(percent)}%)</span></span>
              </button>;
            })}
          </div>
        </section>

        <div className="us-mural__ferramentas">
          <label className="us-mural__busca">
            <span aria-hidden="true">⌕</span>
            <span className="us-sr-only">Buscar texto nas avaliações</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar texto nas avaliações" />
          </label>
          <button className={`us-mural__filtros-botao ${filtersOpen ? 'is-aberto' : ''}`} type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
            <span aria-hidden="true">☷</span> Filtros
          </button>
        </div>

        {filtersOpen && <div className="us-mural__painel-filtros">
          <label className="us-mural__ordenacao">Ordenar por
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="antigas">Mais antigas</option>
              <option value="maiores-notas">Maior nota</option>
              <option value="menores-notas">Menor nota</option>
            </select>
          </label>
          <label className="us-mural__checkbox"><input type="checkbox" checked={onlyWithText} onChange={(event) => setOnlyWithText(event.target.checked)} /> Somente avaliações com comentário</label>
          <button type="button" className="us-mural__limpar" onClick={limparFiltros}>Limpar filtros</button>
        </div>}

        <p className="us-mural__contagem" aria-live="polite">
          Exibindo {visiveis.length} de {avaliacoes.length} {avaliacoes.length === 1 ? 'avaliação' : 'avaliações'}
          {starFilter !== null ? ` com ${starFilter} ${starFilter === 1 ? 'estrela' : 'estrelas'}` : ''}
        </p>

        {!visiveis.length ? <div className="us-mural__vazio">
          <h3>{avaliacoes.length ? 'Nenhuma avaliação corresponde aos filtros' : 'Ainda não há avaliações'}</h3>
          <p>{avaliacoes.length
            ? 'Tente outra busca ou limpe os filtros para ver mais resultados.'
            : livroId
              ? 'Quando leitores avaliarem este livro, os comentários aparecerão aqui.'
              : 'Quando leitores publicarem avaliações, elas aparecerão aqui.'}</p>
          {avaliacoes.length > 0 && <button className="us-mural__limpar" type="button" onClick={limparFiltros}>Limpar filtros</button>}
        </div> : <div className="us-feed">
          {visiveis.map((avaliacao) => {
            const livroAvaliado = avaliacao.livro || livro || {};
            const nome = avaliacao.autor || 'Leitor';
            const nota = Math.max(0, Math.min(5, Number(avaliacao.nota) || 0));
            return <article className="us-card-avaliacao" key={avaliacao.id}>
              <div className="us-card-avaliacao__usuario">
                <div className="us-card-avaliacao__avatar" aria-hidden="true">{nome[0]?.toLocaleUpperCase('pt-BR') || 'L'}</div>
                <div className="us-card-avaliacao__nome">{nome}</div>
              </div>
              <div className="us-card-avaliacao__conteudo">
                <div className="us-card-avaliacao__cabecalho">
                  <span className="us-card-avaliacao__estrelas" aria-label={`${nota} de 5 estrelas`}>
                    {'★'.repeat(nota)}<span>{'★'.repeat(5 - nota)}</span>
                  </span>
                  <time className="us-card-avaliacao__data" dateTime={avaliacao.criadaEm || undefined}>{formatDate(avaliacao.criadaEm)}</time>
                </div>
                <p className="us-card-avaliacao__texto">{avaliacao.comentario || 'O leitor não deixou um comentário.'}</p>
                {!livroId && livroAvaliado.id && <Link to={`/14-todos-comentarios?livroId=${encodeURIComponent(livroAvaliado.id)}`} className="us-card-avaliacao__livro">
                  <CapaLivro livro={livroAvaliado} className="us-card-avaliacao__book-cover" />
                  <span className="us-card-avaliacao__book-info">
                    <span>Livro avaliado</span>
                    <strong>{livroAvaliado.titulo || 'Ver livro'}</strong>
                    {livroAvaliado.autor && <span>por {livroAvaliado.autor}</span>}
                  </span>
                </Link>}
              </div>
            </article>;
          })}
        </div>}
      </div>
    </div>}
  </section>;
}
