'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  name: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
}

interface AuthState {
  user: User | null
  isLoading: boolean
  error: string | null
  register: (data: {
    name: string
    learning_preferences?: {
      learning_style?: string
      pace?: string
      preferred_difficulty?: string
    }
  }) => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      error: null,

      register: async (data) => {
        set({ isLoading: true, error: null })
        try {
          // PROTOTYPE MODE: No backend auth, just store user locally
          await new Promise(resolve => setTimeout(resolve, 500)) // Simulate network delay
          
          const demoUser: User = {
            id: 'demo-user',
            name: data.name,
            learning_preferences: data.learning_preferences
          }
          
          set({ 
            user: demoUser,
            isLoading: false,
            error: null
          })
        } catch (error: any) {
          const errorMessage = error.message || 'Registration failed. Please try again.'
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({ user: null })
      },

      clearError: () => {
        set({ error: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
)

