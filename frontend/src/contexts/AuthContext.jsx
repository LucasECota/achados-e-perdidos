import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenStorage } from '../api/client.js';
import { authApi } from '../api/services.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Restaura a sessão ao abrir a página
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi.me().then((res) => setUser(res.user)).catch(logout).finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('auth:unauthorized', logout);
    return () => window.removeEventListener('auth:unauthorized', logout);
  }, [logout]);

  const handleAuth = ({ user: loggedUser, token }) => {
    tokenStorage.set(token);
    setUser(loggedUser);
  };

  const value = {
    user,
    loading,
    login: async (data) => handleAuth(await authApi.login(data)),
    register: async (data) => handleAuth(await authApi.register(data)),
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
