// src/store/authStore.ts
import { create } from 'zustand'

type AuthState = {
  accessToken: string | null
  isAuthenticated: boolean
  setAuth: (accessToken: string ) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (accessToken ) =>
        set({
          accessToken,
          isAuthenticated: true,
        }),

      clearAuth: () =>
        set({
          accessToken: null,
          isAuthenticated: false,
        }),
    }),
)
