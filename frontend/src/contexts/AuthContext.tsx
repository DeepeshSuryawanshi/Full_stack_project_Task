import React, { createContext, useEffect, useState, type ReactNode, useCallback } from 'react';
import { getTokenFromCookies, isTokenExpired, removeTokenFromCookies } from '@/utils';

interface User {
  id: number;
  email: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Export the context for use in custom hooks
export { AuthContext };

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    removeTokenFromCookies();
    localStorage.removeItem('User');
    localStorage.removeItem('UserLoggedIn');
  }, []);

  const refreshAuth = useCallback(() => {
    const token = getTokenFromCookies();
    const userLoggedIn = localStorage.getItem('UserLoggedIn');
    const userDataString = localStorage.getItem('User');

    if (token && userLoggedIn === 'true' && userDataString && !isTokenExpired(token)) {
      try {
        const userData = JSON.parse(userDataString);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        logout();
      }
    } else {
      // Clear invalid auth data
      logout();
    }
    setIsLoading(false);
  }, [logout]);

  const login = (userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('User', JSON.stringify(userData));
    localStorage.setItem('UserLoggedIn', 'true');
    // Token is handled by saveTokenToCookies in the login component
    console.log('User logged in:', userData.username);
  };

  useEffect(() => {
    refreshAuth();

    // Listen for storage changes (useful for logout from another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'UserLoggedIn' || e.key === 'User') {
        refreshAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshAuth]);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};