import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthContext.js';
import AuthHeader from '../components/AuthHeader.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrar, setLembrar] = useState(true);
  const [erro, setErro] = useState('');
  const [sessaoExpirada, setSessaoExpirada] = useState(Boolean(location.state?.sessionExpired));
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErro('');
    setSessaoExpirada(false);
    setEnviando(true);
    try {
      await login(email.trim(), senha, lembrar);
      navigate('/inicio', { replace: true });
    } catch (error) {
      setErro(error.response?.data?.erro || 'Não foi possível entrar. Confira seu e-mail e sua senha.');
    } finally {
      setEnviando(false);
    }
  }

  return <div className="lg-page">
    <AuthHeader />

    <main className="lg-main" id="conteudo">
      <section className="lg-card" aria-labelledby="lg-titulo">
        <h1 className="lg-card__titulo" id="lg-titulo">Login</h1>
        {sessaoExpirada && <p className="lg-texto" role="status">Sua sessão expirou. Entre novamente para acessar sua lista.</p>}
        {erro && <p className="lg-erro" role="alert">{erro}</p>}
        <form className="lg-form" onSubmit={handleSubmit}>
          <div className="lg-campo">
            <label className="lg-sr-only" htmlFor="lg-email">Email</label>
            <input className="lg-campo__input" type="email" id="lg-email" name="email" placeholder="Email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <svg className="lg-campo__icone lg-campo__icone--email" viewBox="0 0 22 17" width="22" height="17" aria-hidden="true" focusable="false"><rect x="0.75" y="0.75" width="20.5" height="15.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M1.5 2l9.5 7.5L20.5 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
          </div>
          <div className="lg-campo">
            <label className="lg-sr-only" htmlFor="lg-senha">Senha</label>
            <input className="lg-campo__input" type="password" id="lg-senha" name="senha" placeholder="Senha" autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} required />
            <svg className="lg-campo__icone lg-campo__icone--senha" viewBox="0 0 22 30" width="22" height="30" aria-hidden="true" focusable="false"><path d="M5.5 13V9a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="currentColor" strokeWidth="1.5"/><rect x="2.75" y="13" width="16.5" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="11" cy="19" r="1.6" fill="currentColor"/></svg>
          </div>
          <div className="lg-opcoes">
            <label className="lg-lembrar"><input className="lg-lembrar__input" type="checkbox" name="lembrar" checked={lembrar} onChange={(event) => setLembrar(event.target.checked)} /><span className="lg-lembrar__texto">Lembrar de mim</span></label>
            <Link className="lg-link-esqueceu" to="/esqueci-senha">Esqueceu a senha?</Link>
          </div>
          <button className="lg-botao" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
          <p className="lg-cadastro">Não tem uma conta? <Link className="lg-cadastro__link" to="/cadastro">Cadastre-se</Link></p>
        </form>
      </section>
    </main>
  </div>;
}
