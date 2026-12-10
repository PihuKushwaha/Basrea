import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { onAuth } from './api'

const AuthCtx = createContext({ user: null, loading: true })

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true })
  useEffect(() => onAuth((user) => setState({ user, loading: false })), [])
  return <AuthCtx.Provider value={state}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

// Wrap a page: <RequireAuth roles={['admin']}>...</RequireAuth>
export function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="container-x py-24 text-center text-ink/50">Loading…</div>
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />
  if (user.disabled) return <div className="container-x py-24 text-center">This account has been disabled. Please contact support.</div>
  if (roles && !roles.includes(user.role)) return <div className="container-x py-24 text-center">You don't have access to this page.</div>
  return children
}
