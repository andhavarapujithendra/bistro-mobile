import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/lib/apiClient';

interface AuthState {
  user: any;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  refreshTokens: () => Promise<void>;
}

// Auth Store
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/login', { email, password });
          set({
            user: response.data.user,
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
          });
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/register', { name, email, password });
          set({
            user: response.data.user,
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
          });
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
        });
      },

      refreshTokens: async () => {
        const { refreshToken } = get();
        if (!refreshToken) throw new Error('No refresh token');

        try {
          const response = await api.post('/auth/refresh', { refreshToken });
          set({
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
          });
        } catch (error) {
          set({ user: null, accessToken: null, refreshToken: null });
          throw error;
        }
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);

// Cart Store
export const useCartStore = create<any>((set, get) => ({
  items: [],
  total: 0,

  addItem: async (menuItemId: string, quantity: number) => {
    const { items } = get();
    // Optimistic update
    const newItems = [
      ...items,
      { menuItemId, quantity, priceAtAddTime: 0, menuItem: { id: menuItemId } },
    ];
    set({ items: newItems });

    try {
      await api.post('/cart/items', { menuItemId, quantity });
      await get().syncCart();
    } catch (error) {
      set({ items });
      throw error;
    }
  },

  removeItem: async (menuItemId: string) => {
    const { items } = get();
    const updated = items.filter((i: any) => i.menuItemId !== menuItemId);
    set({ items: updated });

    try {
      await api.delete(`/cart/items/${menuItemId}`);
      await get().syncCart();
    } catch (error) {
      set({ items });
      throw error;
    }
  },

  syncCart: async () => {
    try {
      const response = await api.get('/cart');
      let total = 0;
      if (response.data && response.data.items) {
        response.data.items.forEach((i: any) => {
          total += i.quantity * i.priceAtAddTime;
        });
        set({
          items: response.data.items,
          total: total,
        });
      }
    } catch (error) {
      console.error('Cart sync failed:', error);
    }
  },
}));
