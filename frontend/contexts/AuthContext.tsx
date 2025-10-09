/**
 * Firebase Authentication context and hooks.
 * Provides the current `user` and an `isLoading` flag.
 */
import { User, onAuthStateChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { auth } from '../config/firebaseConfig';

/**
 * Authentication context value exposed by the provider.
 */
type AuthContextType = {
  user: User | null;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, isLoading: true });

type AuthProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Context provider that subscribes to Firebase auth state changes.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ user, isLoading }), [user, isLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * @returns `{ user, isLoading }` from the nearest `AuthProvider`.
 */
export const useAuth = () => useContext(AuthContext);
