import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api, { registerAdminSessionHandlers } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("nexus_admin_token") || "");
  const [admin, setAdmin] = useState(() => {
    const raw = localStorage.getItem("nexus_admin_profile");
    return raw ? JSON.parse(raw) : null;
  });

  const login = async (email, password) => {
    const { data } = await api.post("/admin/login", { email, password });
    setToken(data.accessToken);
    setAdmin(data.admin);
    localStorage.setItem("nexus_admin_token", data.accessToken);
    localStorage.setItem("nexus_admin_refresh_token", data.refreshToken);
    localStorage.setItem("nexus_admin_profile", JSON.stringify(data.admin));
  };

  const logout = () => {
    setToken("");
    setAdmin(null);
    localStorage.removeItem("nexus_admin_token");
    localStorage.removeItem("nexus_admin_refresh_token");
    localStorage.removeItem("nexus_admin_profile");
  };

  useEffect(() => {
    registerAdminSessionHandlers({ onLogout: logout });
  }, []);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem("nexus_admin_token");
    }
  }, [token]);

  const access = useMemo(
    () => ({
      canViewOperator: Boolean(token),
      canViewControl: Boolean(token),
      role: admin?.role || "admin"
    }),
    [token, admin]
  );

  return (
    <AuthContext.Provider value={{ token, admin, login, logout, access }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
