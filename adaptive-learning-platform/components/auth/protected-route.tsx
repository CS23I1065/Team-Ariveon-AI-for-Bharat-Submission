'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth-store'
import { Loader2 } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, token, isLoading, loadUser } = useAuthStore()
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      // Check if we have a token in localStorage
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
      
      if (!storedToken && !token) {
        // No token at all, redirect to login
        router.push('/login')
        setIsChecking(false)
        return
      }

      if (storedToken && !user) {
        // Have token but no user, load user from backend
        try {
          await loadUser()
        } catch (error) {
          // Failed to load user, redirect to login
          router.push('/login')
        }
      }
      
      setIsChecking(false)
    }

    checkAuth()
  }, [user, token, router, loadUser])

  if (isLoading || isChecking) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}
