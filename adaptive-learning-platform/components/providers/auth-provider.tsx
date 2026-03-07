'use client'

import * as React from 'react'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: string
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (email: string, password: string, name: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Prototype mode: Always use demo user, no authentication required
  const [user] = useState<User>({
    id: 'demo-user',
    email: 'demo@example.com',
    name: 'Demo User',
  })
  const [isLoading] = useState(false)

  const login = async (email: string, password: string) => {
    // No-op in prototype mode
    console.log('Prototype mode: Login bypassed')
  }

  const logout = () => {
    // No-op in prototype mode
    console.log('Prototype mode: Logout bypassed')
  }

  const register = async (email: string, password: string, name: string) => {
    // No-op in prototype mode
    console.log('Prototype mode: Registration bypassed')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}
