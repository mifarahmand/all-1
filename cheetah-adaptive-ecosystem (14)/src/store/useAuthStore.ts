import { create } from 'zustand';

export type UserRole = 'superadmin' | 'advisor' | 'student' | null;

interface User {
  username: string;
  role: UserRole;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, role: UserRole, name: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  login: (username, role, name) => set({ user: { username, role, name }, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
