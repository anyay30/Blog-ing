import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        if (res.data.success) setIsAdmin(true);
        else { setIsAdmin(false); localStorage.removeItem('adminToken'); }
      }).catch(() => {
        setIsAdmin(false);
        localStorage.removeItem('adminToken');
      }).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token) => {
    localStorage.setItem('adminToken', token);
    setIsAdmin(true);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
