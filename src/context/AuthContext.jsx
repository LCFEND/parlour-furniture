import { createContext, useContext, useMemo, useState } from 'react';
import * as api from '../api/auth.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(api.currentUser);

  const value = useMemo(() => ({
    user,
    isAdmin: user?.role === 'admin',
    signIn: async (details) => setUser(await api.signIn(details)),
    register: async (details) => setUser(await api.register(details)),
    signOut: () => {
      api.signOut();
      setUser(null);
    },
  }), [user]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
