import { create } from 'zustand';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST';
  phone?: string;
  doctorId?: string | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  checkAuth: () => Promise<void>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Setup axios default settings to send credentials/cookies
axios.defaults.withCredentials = true;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  login: (user, accessToken) => {
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
    // Set global authorization header for future axios queries
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  },

  logout: async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
      delete axios.defaults.headers.common['Authorization'];
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      // Call refresh token endpoint on mount to verify session
      const response = await axios.post(`${API_URL}/auth/refresh`);
      const { accessToken } = response.data.data;
      
      // Fetch user profile using access token
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      // Decode JWT token payload manually to avoid heavy jwt-decode dependency
      const payloadBase64 = accessToken.split('.')[1];
      const payloadDecoded = JSON.parse(atob(payloadBase64));
      
      // Mock fetch details or use payload details
      // In our design, we can extract details directly from payload
      set({
        user: {
          id: payloadDecoded.userId,
          email: payloadDecoded.email,
          name: payloadDecoded.name || 'Staff User',
          role: payloadDecoded.role,
          doctorId: payloadDecoded.doctorId || null,
        },
        accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      // session expired or refresh cookie doesn't exist
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
      delete axios.defaults.headers.common['Authorization'];
    }
  },
}));
