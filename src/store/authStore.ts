import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

interface Admin {
  id: string;
  name: string;
}

interface AuthState {
  admin: Admin | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (name: string, password: string) => Promise<void>;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,

      login: async (name: string, password: string) => {
        try {
          const response = await api.post('/auth/login', { name, password });
          
          if (response.data.success) {
            const { token, admin } = response.data.data;
            
            // Store token in localStorage for axios interceptor
            localStorage.setItem('auth-token', token);
            
            set({
              admin,
              token,
              isAuthenticated: true,
            });
          } else {
            throw new Error(response.data.error || 'Login failed');
          }
        } catch (error: any) {
          throw new Error(
            error.response?.data?.error || 'Invalid credentials'
          );
        }
      },

      logout: () => {
        localStorage.removeItem('auth-token');
        set({
          admin: null,
          token: null,
          isAuthenticated: false,
        });
      },

      initialize: () => {
        const token = localStorage.getItem('auth-token');
        if (token) {
          set({ token, isAuthenticated: true });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
