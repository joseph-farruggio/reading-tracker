'use client';

import { createContext, useContext } from 'react';
import { User } from './types';

export const mockUser: User = {
  id: 'mock-user-1',
  name: 'Reader',
  email: 'reader@example.com',
  avatar: undefined,
};

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: mockUser,
  isAuthenticated: true,
  login: async () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
