import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthContext.js';

const pages = {
  '/inicio': ['Início', 'Descubra sua próxima leitura.'], '/acervo': ['Acervo', 'Explore os livros disponíveis na Librárvore.'],
  '/melhores-avaliados': ['Melhores Avaliados', 'Os livros favoritos da comunidade, ordenados por nota.'], '/14-todos-comentarios': ['Mural de Avaliações', 'Veja as notas e comentários da comunidade.'], '/minha-lista': ['Minha Lista', 'Os livros que você salvou para ler depois.'], '/continuar-lendo': ['Continuar lendo', 'Retome a leitura de onde você parou.'],
  '/minha-meta': ['Minha Meta', 'Defina objetivos e acompanhe seu progresso de leitura.'],
  '/meu-perfil': ['Meu perfil', 'Seus dados da conta.'], '/configuracoes': ['Configurações', 'Gerencie suas preferências e senha.'], '/preferencias-leitura': ['Preferências de leitura', 'Personalize o tamanho do texto e o tema.'],
};

function PerfilIcon({ type }) {
  const paths = {
    profile: 'M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4',
    books: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Zm0 0V20',
    logout: 'M10 17l5-5-5-5m5 5H3m9-9h8v18h-8',
  };
  return <svg className="us-perfil-item__icone" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[type]} /></svg>;
}

export default function LayoutInterno() {
  const { user, logout } = useAuth(); const location = useLocation(); const navigate = useNavigate();
  const [open, setOpen] = useState(false); const [search, setSearch] = useState(new URLSearchParams(location.search).get('q') || '');
  const [menu, setMenu] = useState(false);
const [title, description] = pages[location.pathname] || ['Librárvore', ''];
  const hideSearch = ['/minha-meta', '/14-todos-comentarios'].includes(location.pathname);
  const highlightClass = location.pathname === '/melhores-avaliados'
    ? 'us-destaque--ranking'
    : location.pathname === '/14-todos-comentarios'
      ? 'us-destaque--mural'
      : '';
  const profile = user || (() => { try { return JSON.parse(localStorage.getItem('usuario') || sessionStorage.getItem('usuario') || 'null'); } catch { return null; } })();
  const nav = [['/inicio','⌂','Início'],['/acervo','▤','Acervo'],['/minha-lista','♡','Minha Lista'],['/continuar-lendo','▣','Continuar lendo'],['/minha-meta','☆','Minha Meta']];
  const [discoverExpanded, setDiscoverExpanded] = useState(true);
  const [collectionExpanded, setCollectionExpanded] = useState(true);
  function submit(e){e.preventDefault(); navigate(search.trim()?`/acervo?q=${encodeURIComponent(search.trim())}`:'/acervo');}
  function signOut(){logout(); navigate('/login');}
  return <div className="us-page"><input id="us-menu-toggle" className="us-menu-toggle" type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)} />
    <a className="us-pular" href="#us-main">Ir para o conteúdo</a><div className="us-layout">
      <aside className="us-sidebar"><Link className="us-sidebar__logo" to="/inicio" aria-label="Librárvore, início"><img className="us-logo--claro" src="/assets/img/logo-librarvore-colorida.png" alt="Librárvore"/><img className="us-logo--escuro" src="/assets/img/logo-librarvore-branca.png" alt=""/></Link>
        <nav className="us-menu" aria-label="Menu principal">
          <div className="us-menu__grupo">
            <button className="us-menu__titulo" type="button" aria-expanded={discoverExpanded} aria-controls="discover-links" onClick={() => setDiscoverExpanded(value => !value)}>Descubra seu Livro<span className="us-menu__seta" aria-hidden="true">{'\u2304'}</span></button>
            {discoverExpanded && <ul className="us-menu__lista" id="discover-links">{nav.slice(0,2).map(([to,icon,label])=><li key={to}><Link className={`us-menu__item ${location.pathname===to?'us-menu__item--ativo':''}`} to={to}><span aria-hidden="true">{icon}</span>{label}</Link></li>)}<li><Link className={`us-menu__item ${location.pathname==='/melhores-avaliados'?'us-menu__item--ativo':''}`} to="/melhores-avaliados"><span aria-hidden="true">{'\u2605'}</span>Melhores Avaliados</Link></li><li><Link className={`us-menu__item ${location.pathname==='/14-todos-comentarios'?'us-menu__item--ativo':''}`} to="/14-todos-comentarios"><span aria-hidden="true">{'\u2606'}</span>Mural de Avaliações</Link></li></ul>}
          </div>
          <hr className="us-menu__divisor"/>
          <div className="us-menu__grupo">
            <button className="us-menu__titulo" type="button" aria-expanded={collectionExpanded} aria-controls="collection-links" onClick={() => setCollectionExpanded(value => !value)}>Seu Acervo<span className="us-menu__seta" aria-hidden="true">{'\u2304'}</span></button>
            {collectionExpanded && <ul className="us-menu__lista" id="collection-links">{nav.slice(2).map(([to,icon,label])=><li key={to}><Link className={`us-menu__item ${location.pathname===to?'us-menu__item--ativo':''}`} to={to}><span aria-hidden="true">{icon}</span>{label}</Link></li>)}<li><Link className="us-menu__item" to="/inicio#us-t-sugestoes"><span aria-hidden="true">{'\u2606'}</span>Sugest{ '\u00e3' }o de Leitura</Link></li></ul>}
          </div>
        </nav>
      </aside><label htmlFor="us-menu-toggle" className="us-fundo-menu" aria-hidden="true" />
      <div className="us-conteudo"><main id="us-main"><section className={`us-destaque ${highlightClass}`}><header className="us-cabecalho"><p className="us-cabecalho__breadcrumb">{location.pathname === '/melhores-avaliados' ? <Link to="/inicio">← Voltar</Link> : <><Link to="/inicio">In&iacute;cio</Link>{location.pathname !== '/inicio' && ` › ${title}`}</>}</p><div className="us-cabecalho__linha"><label htmlFor="us-menu-toggle" className="us-hamburger" aria-label="Abrir menu">☰</label>
        {!hideSearch && <form className="us-busca" role="search" onSubmit={submit}><label className="us-sr-only" htmlFor="site-search">Buscar livro</label><span aria-hidden="true">⌕</span><input className="us-busca__campo" id="site-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por título ou autor" /></form>}
        <div className={`us-perfil-menu ${menu?'is-aberto':''}`}><button className="us-perfil" type="button" aria-expanded={menu} onClick={()=>setMenu(!menu)}><span className="us-perfil__avatar">{(profile?.email || profile?.nome || 'U')[0].toUpperCase()}</span><span className="us-perfil__nome">{profile?.email || profile?.nome || 'Minha conta'}</span><span className="us-icone--seta" aria-hidden="true">⌄</span></button>{menu&&<div className="us-perfil-painel"><ul><li><Link className="us-perfil-item" to="/meu-perfil"><PerfilIcon type="profile"/>Meu perfil</Link></li><li><Link className="us-perfil-item" to="/configuracoes"><PerfilIcon type="settings"/>Configurações</Link></li><li><Link className="us-perfil-item" to="/preferencias-leitura"><PerfilIcon type="books"/>Preferências de leitura</Link></li><li><button className="us-perfil-item" onClick={signOut}><PerfilIcon type="logout"/>Sair da conta</button></li></ul></div>}</div>
      </div></header><div className="us-pagina-titulo">{location.pathname === '/melhores-avaliados' && <p className="us-ranking__kicker">RANKING DA COMUNIDADE</p>}<h1>{title}</h1>{description&&<p>{description}</p>}</div></section><Outlet /></main><footer className={`us-rodape ${location.pathname === '/melhores-avaliados' ? 'us-rodape--ranking' : ''}`}><div className="us-rodape__linha"><Link to="/inicio"><img className="us-rodape__logo" src="/assets/img/logo-librarvore-branca.png" alt="Librárvore"/></Link>{location.pathname !== '/melhores-avaliados' && <nav><ul className="us-rodape__links"><li><Link to="/inicio">Início</Link></li><li><Link to="/acervo">Acervo</Link></li><li><Link to="/preferencias-leitura">Preferências</Link></li></ul></nav>}</div><hr className="us-rodape__divisor"/><p className="us-rodape__copy">© 2026 Librárvore. Todos os direitos reservados.</p></footer></div>
    </div></div>;
}
