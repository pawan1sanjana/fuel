import { createContext, useContext, useState, ReactNode } from 'react';

export type Role = 'Admin' | 'User';

interface User {
  username: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem('fm_user');
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const navigate = (to: string) => {
    if (typeof window !== 'undefined') {
      window.location.href = to;
    }
  };

  const login = async (username: string, password: string) => {
    // Mock login with role-based logic
    if (username === 'admin' && password === 'admin123') {
      const next = { username: 'Admin User', role: 'Admin' as const };
      setUser(next);
      window.localStorage.setItem('fm_user', JSON.stringify(next));
      return true;
    } else if (username === 'user' && password === 'user123') {
      const next = { username: 'Regular User', role: 'User' as const };
      setUser(next);
      window.localStorage.setItem('fm_user', JSON.stringify(next));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('fm_user');
    }
    // Force navigation to login page
    navigate('/login');
  };

  const isAdmin = user?.role === 'Admin';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
