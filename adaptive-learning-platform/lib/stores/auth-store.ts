'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  name: string
  learning_preferences?: {
    learning_style: 'socratic' | 'guided' | 'direct'
    level: 'beginner' | 'intermediate' | 'advanced'
  }
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  error: string | null
  login: (credentials: { email: string; password: string }) => Promise<void>
  register: (data: {
    name: string
    email: string
    password: string
    learning_preferences: {
      learning_style: 'socratic' | 'guided' | 'direct'
      level: 'beginner' | 'intermediate' | 'advanced'
    }
  }) => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          // TODO: Replace with actual API call
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 500))
          
          const mockUser: User = {
            id: '1',
            email: credentials.email,
            name: credentials.email.split('@')[0],
          }
          const mockToken = 'mock-jwt-token-' + Date.now()
          
          set({ user: mockUser, token: mockToken, isLoading: false })
        } catch (error) {
          set({ error: 'Invalid email or password', isLoading: false })
          throw error
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null })
        try {
          // TODO: Replace with actual API call
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 500))
          
          const mockUser: User = {
            id: '1',
            email: data.email,
            name: data.name,
            learning_preferences: data.learning_preferences,
          }
          const mockToken = 'mock-jwt-token-' + Date.now()
          
          set({ user: mockUser, token: mockToken, isLoading: false })
        } catch (error) {
          set({ error: 'Registration failed. Please try again.', isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({ user: null, token: null })
      },

      clearError: () => {
        set({ error: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)
