import React, { useEffect, useState, useContext, createContext } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth, hasFirebase } from '../lib/firebase';

const AuthContext = createContext<{ user: User | null } | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    if (!hasFirebase) return;
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);
  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export async function signOutUser() {
  if (!hasFirebase) return;
  await signOut(auth);
}
