import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    authService.saveSession(data);
    setUser({
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    });
    return data;
  };

  const register = async (fullName, email, password, role) => {
    const data = await authService.register(fullName, email, password, role);
    authService.saveSession(data);
    setUser({
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    });
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
