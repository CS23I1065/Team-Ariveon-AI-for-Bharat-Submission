'use client'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // Prototype mode: No authentication required, always allow access
  return <>{children}</>
}
