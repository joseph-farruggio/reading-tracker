'use client';

import { createContext, useContext } from 'react';
import { User } from './types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  ready: boolean;
  identityAvailable: boolean;
  googleEnabled: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  loginWithGoogle: () => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  ready: false,
  identityAvailable: false,
  googleEnabled: false,
  login: async () => {},
  signup: async () => {},
  loginWithGoogle: () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function toAppUser(user: {
  id: string;
  email?: string;
  name?: string;
  pictureUrl?: string;
}): User {
  return {
    id: user.id,
    email: user.email || '',
    name: user.name || user.email?.split('@')[0] || 'Reader',
    avatar: user.pictureUrl,
  };
}
