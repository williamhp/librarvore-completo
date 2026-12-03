import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authModel from '../models/authModel.js';
import { AuthContext } from './AuthContext.js';

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario') || sessionStorage.getItem('usuario') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    function expireSession() {
      setUser(null);
      navigate('/login', { replace: true, state: { sessionExpired: true } });
    }
    window.addEventListener('librarvore:session-expired', expireSession);
    return () => window.removeEventListener('librarvore:session-expired', expireSession);
  }, [navigate]);

  async function login(email, senha, remember = true) {
    const { data, user: authenticatedUser } = await authModel.login(email, senha, remember);
    setUser(authenticatedUser);
    void authModel.syncGuestList().catch((error) => {
      console.error('Não foi possível sincronizar a lista local de livros.', error);
    });
    return data;
  }

  function logout() {
    authModel.logout();
    setUser(null);
  }

  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
