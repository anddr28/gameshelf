import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Сессия пользователя. persist сохраняет её в localStorage, чтобы вход не терялся после перезагрузки.
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'gameshelf-auth' },
  ),
)
