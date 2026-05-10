import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/auth.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "traveloop_auth";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      setIsBootstrapping(false);
      return;
    }

    try {
      const parsed = JSON.parse(stored);
      setToken(parsed.token);
      setUser(parsed.user);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  const persistSession = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: nextToken,
        user: nextUser
      })
    );
  };

  const clearSession = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const login = async (payload) => {
    const response = await authApi.login(payload);
    persistSession(response.token, response.user);
    return response;
  };

  const register = async (payload) => {
    const response = await authApi.register(payload);
    persistSession(response.token, response.user);
    return response;
  };

  const refreshProfile = async () => {
    if (!token) {
      return null;
    }

    const profile = await authApi.getMe(token);
    setUser(profile);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token,
        user: profile
      })
    );
    return profile;
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isBootstrapping,
      login,
      register,
      logout: clearSession,
      refreshProfile
    }),
    [token, user, isBootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

