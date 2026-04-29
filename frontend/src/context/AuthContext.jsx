import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("hms_user") || "null");
  } catch {
    localStorage.removeItem("hms_user");
    localStorage.removeItem("hms_token");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(false);

  const persist = ({ user: nextUser, token }) => {
    localStorage.setItem("hms_token", token);
    localStorage.setItem("hms_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (email, password, role) => {
    setLoading(true);
    try {
      const payload = { email, password };
      if (role) payload.role = role;
      const { data } = await api.post("/auth/login", payload);
      persist(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      persist(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("hms_token");
    localStorage.removeItem("hms_user");
    setUser(null);
  };

  useEffect(() => {
    if (!localStorage.getItem("hms_token")) return;
    api.get("/auth/me").then(({ data }) => {
      localStorage.setItem("hms_user", JSON.stringify(data.user));
      setUser(data.user);
    }).catch(logout);
  }, []);

  const value = useMemo(() => ({ user, login, register, logout, loading }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
