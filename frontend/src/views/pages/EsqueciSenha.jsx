import { useState } from 'react';
import { Link } from 'react-router-dom';
import authModel from '../../models/authModel.js';
import AuthHeader from '../components/AuthHeader.jsx';

const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EsqueciSenha() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!validEmail.test(normalizedEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }

    setError('');
    setSending(true);
    try {
      await authModel.requestPasswordReset(normalizedEmail);
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.response?.data?.erro || 'Não foi possível enviar as instruções agora. Tente novamente.');
    } finally {
      setSending(false);
    }
  }

  return <div className="lg-page">
    <AuthHeader />
    <main className="lg-main" id="conteudo">
      <section className="lg-card lg-card--auth" aria-labelledby="reset-title">
        {!submitted ? <div data-estado="preenchimento">
          <h1 className="lg-card__titulo" id="reset-title">Esqueceu sua senha?</h1>
          <p className="lg-texto">Informe o e-mail cadastrado e enviaremos as instruções para redefinir a sua senha.</p>
          <form className="lg-form" onSubmit={submit} noValidate>
            <div className={`lg-campo ${error ? 'lg-campo--erro' : ''}`}>
              <label className="lg-sr-only" htmlFor="reset-email">E-mail</label>
              <input className="lg-campo__input" id="reset-email" type="email" autoComplete="email" placeholder="Email" value={email} aria-invalid={Boolean(error)} onChange={(event) => { setEmail(event.target.value); if (error) setError(''); }} required />
              <svg className="lg-campo__icone lg-campo__icone--email" viewBox="0 0 22 17" width="22" height="17" aria-hidden="true"><rect x="0.75" y="0.75" width="20.5" height="15.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M1.5 2l9.5 7.5L20.5 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
            </div>
            {error && <p className="lg-erro" role="alert">{error}</p>}
            <button className="lg-botao" type="submit" disabled={sending}>{sending ? 'Enviando…' : 'Continuar'}</button>
            <Link className="lg-link-voltar" to="/login">Voltar para o login</Link>
          </form>
        </div> : <div data-estado="confirmacao">
          <span className="lg-confirmacao-icone" aria-hidden="true">✉</span>
          <h1 className="lg-card__titulo" id="reset-title">Verifique seu e-mail</h1>
          <p className="lg-texto">Se o endereço estiver cadastrado, enviaremos um link para criar uma nova senha. Confira também a caixa de spam.</p>
          <Link className="lg-link-voltar" to="/login">Voltar para o login</Link>
        </div>}
      </section>
    </main>
  </div>;
}
