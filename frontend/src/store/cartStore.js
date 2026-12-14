import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Корзина хранится только в браузере (localStorage). На сервер уходит лишь список id при покупке.
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      add: (game) => {
        if (get().items.some((item) => item.id === game.id)) return
        const item = { id: game.id, title: game.title, price: game.price, cover_url: game.cover_url }
        set({ items: [...get().items, item] })
      },

      remove: (id) => set({ items: get().items.filter((item) => item.id !== id) }),

      clear: () => set({ items: [] }),
    }),
    { name: 'gameshelf-cart' },
  ),
)
