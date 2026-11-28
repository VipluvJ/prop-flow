import { createContext, useContext, useEffect, useState } from "react";

import { loginUser, refreshSession, logoutUser } from "../services/auth.api";

import { setAccessToken, clearAccessToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the user's session when the app loads.
  useEffect(() => {
    async function restoreSession() {
      try {
        const result = await refreshSession();

        setAccessToken(result.accessToken);
        setUser(result.user);
      } catch (error) {
        clearAccessToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  // Log in a user.
  async function login(credentials) {
    const result = await loginUser(credentials);

    setAccessToken(result.accessToken);
    setUser(result.user);

    return result.user;
  }

  // Log out the current user.
  async function logout() {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to access authentication context.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
