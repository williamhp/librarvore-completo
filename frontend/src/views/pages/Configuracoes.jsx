import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authModel from '../../models/authModel.js';

export default function Configuracoes() {
  const navigate = useNavigate();
  const [notify, setNotify] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNotify(localStorage.getItem('librarvore:notificacoes') === 'true');
    if (!authModel.hasSession()) navigate('/login', { replace: true });
  }, [navigate]);

  async function changePassword(event) {
    event.preventDefault();
    setError('');
    setStatus('');
    if (newPassword.length < 8) {
      setError('A nova senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmation) {
      setError('As senhas novas não coincidem.');
      return;
    }

    setSaving(true);
    try {
      await authModel.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmation('');
      setStatus('Senha alterada com sucesso.');
    } catch (requestError) {
      setError(requestError.response?.data?.erro || 'Não foi possível alterar a senha. Entre novamente e tente outra vez.');
    } finally {
      setSaving(false);
    }
  }

  return <section className="us-corpo">
    <section className="us-cartao">
      <h2>Notificações</h2>
      <div className="us-opcao-switch">
        <div>
          <p className="us-opcao-switch__titulo">Novidades no acervo</p>
          <p className="us-opcao-switch__descricao">Receba avisos quando novos livros forem adicionados.</p>
        </div>
        <label className="us-switch">
          <input type="checkbox" role="switch" checked={notify} onChange={(event) => {
            setNotify(event.target.checked);
            localStorage.setItem('librarvore:notificacoes', String(event.target.checked));
          }} />
          <span className="us-switch__trilho" />
        </label>
      </div>
    </section>

    <section className="us-cartao">
      <h2>Preferências</h2>
      <p>Personalize a aparência e o tamanho do texto para sua leitura.</p>
      <a className="us-botao" href="/preferencias-leitura">Preferências de leitura</a>
    </section>

    <section className="us-cartao">
      <h2>Alterar senha</h2>
      <p>Por segurança, informe sua senha atual para criar uma nova.</p>
      <form className="us-form-grade" onSubmit={changePassword}>
        <div className="us-campo-form">
          <label htmlFor="current-password">Senha atual</label>
          <input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
        </div>
        <div className="us-campo-form">
          <label htmlFor="new-password">Nova senha</label>
          <input id="new-password" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
        </div>
        <div className="us-campo-form">
          <label htmlFor="confirm-new-password">Confirmar nova senha</label>
          <input id="confirm-new-password" type="password" autoComplete="new-password" minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
        </div>
        <div className="us-form-acoes">
          <button className="us-botao" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar nova senha'}</button>
        </div>
      </form>
      {error && <p className="us-status" role="alert">{error}</p>}
      {status && <p className="us-status" role="status">{status}</p>}
    </section>
  </section>;
}
