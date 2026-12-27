import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getMeRequest, loginRequest, signupRequest } from '../api/authApi.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'socialpost_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const skipNextHydrateRef = useRef(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      if (!token) {
        setAuthLoading(false);
        return;
      }
      if (skipNextHydrateRef.current) {
        skipNextHydrateRef.current = false;
        setAuthLoading(false);
        return;
      }
      try {
        const data = await getMeRequest();
        if (active) setUser(data.user);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    hydrateUser();
    return () => {
      active = false;
    };
  }, [token, clearSession]);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('socialpost:unauthorized', onUnauthorized);
    return () => window.removeEventListener('socialpost:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials);
    skipNextHydrateRef.current = true;
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const data = await signupRequest(payload);
    skipNextHydrateRef.current = true;
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(user && token),
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
