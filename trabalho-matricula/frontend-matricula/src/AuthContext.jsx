import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  useEffect(() => {
    window.addEventListener('logout', logout);
    return () => window.removeEventListener('logout', logout);
  }, []);

  const login = async (email, senha) => {
    const { access_token } = await api('/auth/login', { method: 'POST', body: { email, senha } });
    localStorage.setItem('token', access_token);
    setToken(access_token);
  };

  const register = async (nome, email, senha) => {
    await api('/auth/register', { method: 'POST', body: { nome, email, senha } });
    await login(email, senha);
  };

  return <AuthContext.Provider value={{ token, login, register, logout }}>{children}</AuthContext.Provider>;
}
