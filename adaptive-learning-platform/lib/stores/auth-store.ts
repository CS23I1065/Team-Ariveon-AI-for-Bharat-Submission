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
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
          const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          })
          
          if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.error || 'Registration failed')
          }
          
          const result = await response.json()
          set({ 
            user: result.user,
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

