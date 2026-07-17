import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("cardio_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("cardio_user", JSON.stringify(userData));
    // Sync preferred language from user profile if present
    if (userData?.preferredLanguage) {
      localStorage.setItem("cardio_language", userData.preferredLanguage);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("cardio_user");
  };

  const getToken = () => user?.token || null;

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
