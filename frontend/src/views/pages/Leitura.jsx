import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import bookModel from '../../models/bookModel.js';
import preferencesModel from '../../models/preferencesModel.js';
import readingProgressController from '../../controllers/readingProgressController.js';

const TOTAL_PAGES = 220;
const TOTAL_CHAPTERS = 12;
const FIRST_SAMPLE_PAGE = 12;
const chapterTitles = ['Um começo de exemplo', 'Outras páginas', 'Novos caminhos', 'Uma nova etapa'];

function initialPreferences() {
  const saved = preferencesModel.read();
  return localStorage.getItem('librarvore:preferencias') ? saved : { ...saved, tamanho: 'grande' };
}

export default function Leitura() {
  const { id } = useParams();
  const [book, setBook] = useState({ titulo: 'Livro', autor: 'Autor' });
  const [page, setPage] = useState(FIRST_SAMPLE_PAGE);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [downloadNotice, setDownloadNotice] = useState('');
  const percent = Math.round((page / TOTAL_PAGES) * 100);
  const chapter = Math.min(TOTAL_CHAPTERS, Math.ceil(page / (TOTAL_PAGES / TOTAL_CHAPTERS)));
  const chapterTitle = chapterTitles[(chapter - 1) % chapterTitles.length];

  useEffect(() => {
    let active = true;
    bookModel.getById(id).then((data) => active && setBook(data)).catch(() => {});
    const progress = readingProgressController.get(id);
    if (progress?.page >= FIRST_SAMPLE_PAGE) setPage(Math.min(TOTAL_PAGES, progress.page));
    return () => { active = false; };
  }, [id]);

  useEffect(() => { preferencesModel.save(preferences); }, [preferences]);
  useEffect(() => { readingProgressController.save(id, page, TOTAL_PAGES); }, [id, page]);

  const move = useCallback((delta) => {
    setPage((current) => Math.max(FIRST_SAMPLE_PAGE, Math.min(TOTAL_PAGES, current + delta)));
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.target.matches?.('input, textarea, select, button')) return;
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [move]);

  function updatePreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  function downloadBook() {
    const content = [
      book.titulo,
      book.autor,
      '',
      'CAPÍTULO 1',
      chapterTitle,
      'Este é um texto de exemplo, usado apenas para demonstrar a área de leitura da Librárvore. Quando o conteúdo real do livro estiver disponível, ele ocupará este espaço mantendo o mesmo ritmo de linhas, margens e parágrafos.',
      '',
      'A leitura prolongada pede conforto. Por isso o texto usa uma fonte com serifa, entrelinhas generosas e uma largura de coluna moderada.',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(book.titulo || 'livro').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    setDownloadNotice('Download iniciado.');
    window.setTimeout(() => setDownloadNotice(''), 2500);
  }

  return <div className="us-page us-leitura-page">
    <header className="us-leitura-topo">
      <div className="us-leitura-topo__esq">
        <Link className="us-leitura-voltar" to={`/detalhes/${id}`}><span aria-hidden="true">‹</span> Voltar aos detalhes</Link>
        <span className="us-leitura-topo__divisor" aria-hidden="true" />
        <Link className="us-leitura-logo" to="/inicio" aria-label="Librárvore, página inicial">
          <img className="us-logo--claro" src="/assets/img/logo-librarvore-colorida.png" alt="Librárvore" height="37" />
          <img className="us-logo--escuro" src="/assets/img/logo-librarvore-branca.png" alt="Librárvore" height="38" />
        </Link>
      </div>
      <div className="us-leitura-topo__dir">
        <div className="us-seg" role="group" aria-label="Tamanho do texto">
          {[
            ['pequeno', '13px', 'Texto pequeno'], ['medio', '16px', 'Texto médio'], ['grande', '20px', 'Texto grande'],
          ].map(([value, size, label]) => <button key={value} className="us-seg__opcao" type="button" aria-label={label} aria-pressed={preferences.tamanho === value} onClick={() => updatePreference('tamanho', value)}><span className="us-seg__a" style={{ fontSize: size }}>A</span></button>)}
        </div>
        <div className="us-seg" role="group" aria-label="Tema de leitura">
          <button className="us-seg__opcao" type="button" aria-pressed={preferences.tema === 'claro'} onClick={() => updatePreference('tema', 'claro')}><span aria-hidden="true">☼</span> Claro</button>
          <button className="us-seg__opcao" type="button" aria-pressed={preferences.tema === 'escuro'} onClick={() => updatePreference('tema', 'escuro')}><span aria-hidden="true">☾</span> Escuro</button>
        </div>
        <button className="us-botao-download" type="button" onClick={downloadBook}><span aria-hidden="true">⇩</span> Baixar livro (.txt)</button>
      </div>
    </header>

    <main className="us-leitura-corpo">
      <div className="us-leitura-coluna">
        <article className="us-folha us-folha--leitor" aria-live="polite">
          <section className="us-pagina-livro">
            <p className="us-folha__etiqueta">CAPÍTULO {chapter}</p>
            <h2>{chapterTitle}</h2>
            <p>Este é um texto de exemplo, usado apenas para demonstrar a área de leitura do Librárvore. Quando o conteúdo real do livro estiver disponível, ele ocupará este espaço mantendo o mesmo ritmo de linhas, margens e parágrafos.</p>
            <p>A leitura prolongada pede conforto. Por isso o texto usa uma fonte com serifa, entrelinhas generosas e uma largura de coluna moderada, em um fundo suave que cansa menos os olhos tanto no tema claro quanto no escuro.</p>
            <p>Você pode alterar o tamanho das letras e o tema a qualquer momento nos controles do topo da página. As escolhas valem para todo o site e ficam salvas nas suas preferências de leitura.</p>
            <p>Use os botões na parte inferior para avançar ou voltar entre as páginas. A barra de progresso mostra o quanto do livro já foi lido, sem tirar a atenção do texto.</p>
          </section>
        </article>
      </div>
    </main>

    <footer className="us-leitura-rodape">
      <button className="us-botao-nav us-botao-nav--anterior" type="button" disabled={page <= FIRST_SAMPLE_PAGE} onClick={() => move(-1)}><span aria-hidden="true">‹</span> Anterior</button>
      <div className="us-leitura-progresso">
        <div className="us-leitura-progresso__barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent} aria-label="Progresso de leitura"><span className="us-leitura-progresso__preenchimento" style={{ width: `${percent}%` }} /></div>
        <p className="us-leitura-progresso__texto">Capítulo {chapter} de {TOTAL_CHAPTERS} · Página {page} de {TOTAL_PAGES} · {percent}% lido</p>
      </div>
      <button className="us-botao-nav us-botao-nav--proximo" type="button" disabled={page >= TOTAL_PAGES} onClick={() => move(1)}>Próximo <span aria-hidden="true">›</span></button>
    </footer>
    {downloadNotice && <div className="us-aviso-download is-visivel" role="status">{downloadNotice}</div>}
  </div>;
}
