import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import authModel from '../../models/authModel.js';
import AuthHeader from '../components/AuthHeader.jsx';

export default function NovaSenha() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!token) {
      setError('Este link de redefinição é inválido. Solicite outro e-mail.');
      return;
    }
    if (password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (password !== confirmation) {
      setError('As senhas não coincidem.');
      return;
    }

    setSaving(true);
    try {
      await authModel.resetPassword(token, password);
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.response?.data?.erro || 'Este link expirou ou já foi usado. Solicite uma nova redefinição.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="lg-page">
    <AuthHeader />
    <main className="lg-main" id="conteudo">
      <section className="lg-card lg-card--auth" aria-labelledby="new-password-title">
        {!token ? <div data-estado="link-invalido">
          <h1 className="lg-card__titulo" id="new-password-title">Link inválido ou expirado</h1>
          <p className="lg-texto">Solicite uma nova redefinição para receber um link válido no seu e-mail.</p>
          <Link className="lg-botao" to="/esqueci-senha">Solicitar novo link</Link>
          <Link className="lg-link-voltar" to="/login">Voltar para o login</Link>
        </div> : !success ? <div data-estado="nova-senha">
          <h1 className="lg-card__titulo" id="new-password-title">Crie uma nova senha</h1>
          <p className="lg-texto">Escolha uma senha nova para acessar a sua conta.</p>
          <form className="lg-form" onSubmit={submit}>
            <div className="lg-campo">
              <label className="lg-sr-only" htmlFor="new-password">Nova senha</label>
              <input className="lg-campo__input" id="new-password" type="password" autoComplete="new-password" placeholder="Nova senha" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
              <svg className="lg-campo__icone lg-campo__icone--senha" viewBox="0 0 22 30" width="22" height="30" aria-hidden="true"><path d="M5.5 13V9a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="currentColor" strokeWidth="1.5"/><rect x="2.75" y="13" width="16.5" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="11" cy="19" r="1.6" fill="currentColor"/></svg>
            </div>
            <div className="lg-campo">
              <label className="lg-sr-only" htmlFor="confirm-password">Confirmar nova senha</label>
              <input className="lg-campo__input" id="confirm-password" type="password" autoComplete="new-password" placeholder="Confirmar nova senha" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={8} required />
              <svg className="lg-campo__icone lg-campo__icone--senha" viewBox="0 0 22 30" width="22" height="30" aria-hidden="true"><path d="M5.5 13V9a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="currentColor" strokeWidth="1.5"/><rect x="2.75" y="13" width="16.5" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="11" cy="19" r="1.6" fill="currentColor"/></svg>
            </div>
            {error && <p className="lg-erro" role="alert">{error}</p>}
            <button className="lg-botao" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Redefinir senha'}</button>
            <Link className="lg-link-voltar" to="/login">Voltar para o login</Link>
          </form>
        </div> : <div data-estado="confirmacao">
          <span className="lg-confirmacao-icone" aria-hidden="true">✓</span>
          <h1 className="lg-card__titulo" id="new-password-title">Senha redefinida</h1>
          <p className="lg-texto">Sua nova senha foi salva. Agora você já pode entrar na sua conta.</p>
          <button className="lg-botao" type="button" onClick={() => navigate('/login', { replace: true })}>Ir para o login</button>
        </div>}
      </section>
    </main>
  </div>;
}
