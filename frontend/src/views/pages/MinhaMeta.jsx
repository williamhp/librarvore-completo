import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthContext.js';
import readingProgressController from '../../controllers/readingProgressController.js';

const GOAL_KEY = 'librarvore:meta-leitura';
const DEFAULT_GOAL = { books: 20, pagesPerDay: 15 };

function readGoal() {
  try {
    const stored = JSON.parse(localStorage.getItem(GOAL_KEY) || '{}');
    return {
      books: Number.isInteger(Number(stored.books)) && Number(stored.books) > 0 ? Number(stored.books) : DEFAULT_GOAL.books,
      pagesPerDay: Number.isInteger(Number(stored.pagesPerDay)) && Number(stored.pagesPerDay) > 0 ? Number(stored.pagesPerDay) : DEFAULT_GOAL.pagesPerDay,
    };
  } catch {
    return { ...DEFAULT_GOAL };
  }
}

function getReadingStats() {
  const progress = readingProgressController.getAll();
  const entries = progress && typeof progress === 'object' && !Array.isArray(progress)
    ? Object.values(progress).filter((entry) => entry && typeof entry === 'object')
    : [];
  return {
    completed: entries.filter((entry) => Number(entry.pct) >= 100).length,
    inProgress: entries.filter((entry) => Number(entry.pct) > 0 && Number(entry.pct) < 100).length,
    pages: entries.reduce((total, entry) => total + Math.max(0, Number(entry.page) || 0), 0),
  };
}

export default function MinhaMeta() {
  const { user } = useAuth();
  const [goal, setGoal] = useState(readGoal);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const stats = getReadingStats();
  const progress = Math.min(100, Math.round((stats.completed / goal.books) * 100));
  const name = user?.nome || user?.email?.split('@')[0] || 'Leitor';

  function submit(event) {
    event.preventDefault();
    setStatus('');
    setError('');
    if (!Number.isInteger(goal.books) || goal.books < 1 || goal.books > 365) {
      setError('Escolha uma meta de 1 a 365 livros.');
      return;
    }
    if (!Number.isInteger(goal.pagesPerDay) || goal.pagesPerDay < 1 || goal.pagesPerDay > 2000) {
      setError('Escolha uma meta diária de 1 a 2.000 páginas.');
      return;
    }

    try {
      localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
      setStatus('Sua meta de leitura foi salva neste navegador.');
    } catch {
      setError('Não foi possível salvar sua meta. Verifique o espaço disponível no navegador e tente novamente.');
    }
  }

  return <section className="us-corpo us-meta">
    <section className="us-meta__hero" aria-labelledby="meta-welcome">
      <div className="us-meta__avatar" aria-hidden="true">{name[0]?.toLocaleUpperCase('pt-BR') || 'L'}</div>
      <p className="us-meta__eyebrow">SEU CAMINHO DE LEITURA</p>
      <h2 id="meta-welcome">Olá, {name}</h2>
      <p>Acompanhe seu progresso e defina um objetivo que faça sentido para você.</p>
      <div className="us-meta__stats">
        <div><strong>{stats.completed}</strong><span>Livros concluídos</span></div>
        <div><strong>{stats.inProgress}</strong><span>Em andamento</span></div>
        <div><strong>{stats.pages.toLocaleString('pt-BR')}</strong><span>Páginas registradas</span></div>
      </div>
    </section>

    <nav className="us-meta__abas" aria-label="Seções do seu acervo">
      <Link className="us-meta__aba us-meta__aba--ativa" to="/minha-meta" aria-current="page">Minha meta</Link>
      <Link className="us-meta__aba" to="/continuar-lendo">Lendo agora</Link>
      <Link className="us-meta__aba" to="/minha-lista">Minha lista</Link>
    </nav>

    <div className="us-meta__grade">
      <section className="us-cartao us-meta__cartao" aria-labelledby="meta-progress-title">
        <div className="us-meta__titulo-linha">
          <h2 id="meta-progress-title">Progresso da meta</h2>
          <span className="us-meta__percentual">{progress}%</span>
        </div>
        <p>Você concluiu <strong>{stats.completed} de {goal.books} livros</strong> da sua meta.</p>
        <div className="us-meta__barra" role="progressbar" aria-label="Progresso da meta de livros" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="us-meta__nota">A contagem usa o progresso registrado neste navegador. Um livro é concluído ao chegar a 100%.</p>
        <div className="us-meta__meta-diaria">
          <span aria-hidden="true">✦</span>
          <p>Sua meta diária está definida em <strong>{goal.pagesPerDay} páginas</strong>.</p>
        </div>
      </section>

      <section className="us-cartao us-meta__cartao" aria-labelledby="meta-edit-title">
        <h2 id="meta-edit-title">Ajustar minha meta</h2>
        <p>Defina seus objetivos de leitura. As alterações ficam salvas neste navegador.</p>
        <form className="us-meta__form" onSubmit={submit}>
          <div className="us-meta__campo">
            <label htmlFor="meta-books">Livros que deseja concluir</label>
            <input id="meta-books" type="number" min="1" max="365" step="1" value={goal.books} onChange={(event) => setGoal((current) => ({ ...current, books: Number(event.target.value) }))} required />
          </div>
          <div className="us-meta__campo">
            <label htmlFor="meta-pages">Páginas por dia</label>
            <input id="meta-pages" type="number" min="1" max="2000" step="1" value={goal.pagesPerDay} onChange={(event) => setGoal((current) => ({ ...current, pagesPerDay: Number(event.target.value) }))} required />
          </div>
          {error && <p className="us-meta__erro" role="alert">{error}</p>}
          {status && <p className="us-meta__sucesso" role="status">{status}</p>}
          <button className="us-botao" type="submit">Salvar minha meta</button>
        </form>
      </section>
    </div>

    <section className="us-meta__proximos" aria-labelledby="meta-next-title">
      <div>
        <h2 id="meta-next-title">Continue no seu ritmo</h2>
        <p>Retome um livro em andamento ou escolha sua próxima leitura.</p>
      </div>
      <div>
        <Link className="us-botao us-botao--secundario" to="/continuar-lendo">Ver leituras em andamento</Link>
        <Link className="us-botao" to="/acervo">Explorar o acervo</Link>
      </div>
    </section>
  </section>;
}
