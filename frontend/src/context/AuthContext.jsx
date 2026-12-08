import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

/**
 * Provides global authentication state (customer, token, role) and
 * login/logout helpers to the entire application.
 */
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  /**
   * Updates authentication state after login.
   * Task 2 will pass the verified user, JWT token, and role from the backend API.
   */
  const login = (customerData, authToken, userRole) => {
    setCustomer(customerData);
    setToken(authToken);
    setRole(userRole);
  };

  /**
   * Clears authentication state and signs the user out.
   */
  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access authentication context safely.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
