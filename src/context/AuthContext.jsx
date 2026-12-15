import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { queryClient } from '@/config/queryClient'
import api, { BASE_URL, setToken } from '@/utils/token'

const AuthContext = createContext(null)

const PREVIEW_USER = {
  id: 'preview-user',
  name: 'Workspace Admin',
  email: 'admin@sajivan.in',
  roles: [{ name: 'Admin' }],
  permissions: [],
}

function normalizeUser(data) {
  const user = data?.user ?? data
  if (!user) return null
  const role = data?.role ?? user.role ?? null
  return {
    ...user,
    name: user.name ?? user.username ?? user.email,
    roles: role ? (Array.isArray(role) ? role : [role]) : [],
    permissions: data?.permissions ?? role?.permissions ?? [],
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    BASE_URL
      ? { user: null, status: 'checking' }
      : { user: PREVIEW_USER, status: 'authenticated' }
  )

  const fetchProfile = useCallback(async () => {
    if (!BASE_URL) {
      setSession({ user: PREVIEW_USER, status: 'authenticated' })
      return PREVIEW_USER
    }
    try {
      const { data } = await api.get('/auth/me')
      const user = normalizeUser(data)
      setSession({ user, status: user ? 'authenticated' : 'unauthenticated' })
      return user
    } catch (error) {
      setSession({ user: null, status: error?.response ? 'unauthenticated' : 'unavailable' })
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setToken(null)
      queryClient.clear()
      setSession({ user: null, status: 'unauthenticated' })
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      setToken(null)
      queryClient.clear()
      setSession({ user: null, status: 'unauthenticated' })
    }
    window.addEventListener('auth:session-expired', handleExpired)
    fetchProfile().catch(() => {})
    return () => window.removeEventListener('auth:session-expired', handleExpired)
  }, [fetchProfile])

  // `all` implies every action for that resource (mirrors backend authorize()).
  const hasPermission = useCallback((resource, action) => {
    const permission = session.user?.permissions?.find((item) => item.resource === resource)
    return Boolean(permission?.actions?.includes('all') || permission?.actions?.includes(action))
  }, [session.user])

  return (
    <AuthContext.Provider value={{
      user: session.user,
      status: session.status,
      loading: session.status === 'checking',
      isAuthenticated: session.status === 'authenticated',
      hasPermission,
      fetchProfile,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
