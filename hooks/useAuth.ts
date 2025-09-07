import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
// FIX: Changed Firebase imports to v9 compat syntax.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth, googleProvider } from '../firebase/config';

interface AuthContextType {
  // FIX: Use firebase.User type from the v8 SDK.
  user: firebase.User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // FIX: Use firebase.User type from the v8 SDK.
  const [user, setUser] = useState<firebase.User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FIX: Use v8 syntax for onAuthStateChanged.
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      // FIX: Use v8 syntax for signInWithPopup.
      await auth.signInWithPopup(googleProvider);
    } catch (error) {
      console.error("Authentication error:", error);
    }
  };

  const signOut = async () => {
    try {
      // FIX: Use v8 syntax for signOut.
      await auth.signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const value = { user, loading, signInWithGoogle, signOut };

  // FIX: Replaced JSX with React.createElement to resolve "Unexpected token '>'" syntax error
  // that occurs when JSX is used in a .ts file instead of a .tsx file.
  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};