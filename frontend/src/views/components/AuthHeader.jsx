import { Link } from 'react-router-dom';

export default function AuthHeader() {
  return <header className="lg-header">
    <Link className="lg-logo" to="/inicio" aria-label="Librárvore, página inicial">
      <img src="/assets/img/logo-librarvore-branca.png" alt="Librárvore — Livraria e Biblioteca" width="230" height="75" />
    </Link>
    <input type="checkbox" id="lg-menu-toggle" className="lg-menu-toggle" />
    <label htmlFor="lg-menu-toggle" className="lg-hamburger">
      <span className="lg-sr-only">Abrir ou fechar o menu</span>
      <span className="lg-hamburger__barras" aria-hidden="true" />
    </label>
    <nav className="lg-nav" aria-label="Menu principal">
      <ul className="lg-nav__lista">
        <li><Link className="lg-nav__link" to="/inicio">Início</Link></li>
        <li><Link className="lg-nav__link" to="/acervo">Acervo</Link></li>
        <li><a className="lg-nav__link" href="#sobre">Sobre</a></li>
        <li><a className="lg-nav__link" href="#contato">Contato</a></li>
      </ul>
      <Link className="lg-nav__login" to="/login">Login</Link>
    </nav>
  </header>;
}
