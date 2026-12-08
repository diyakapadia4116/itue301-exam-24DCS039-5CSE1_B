import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Provides { user, token, role, login, logout } across the entire React app
export function AuthProvider({ children }) {
  const [user, set_user] = useState(() => {
    const saved_user = localStorage.getItem('medislot_user');
    return saved_user ? JSON.parse(saved_user) : null;
  });

  const [token, set_token] = useState(() => {
    return localStorage.getItem('medislot_token') || null;
  });

  const role = user ? user.role : null;

  function login(user_data, jwt_token) {
    set_user(user_data);
    set_token(jwt_token);
    localStorage.setItem('medislot_user', JSON.stringify(user_data));
    localStorage.setItem('medislot_token', jwt_token);
  }

  function logout() {
    set_user(null);
    set_token(null);
    localStorage.removeItem('medislot_user');
    localStorage.removeItem('medislot_token');
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
