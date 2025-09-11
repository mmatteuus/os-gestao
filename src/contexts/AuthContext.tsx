import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { apiFetch } from '@/lib/api'

export type UserRole = 'master' | 'gerente' | 'colaborador'

export interface User {
  id: string
  name: string
  cpf: string
  email: string
  role: UserRole
  avatar?: string
}

interface AuthContextType {
  user: User | null
  login: (cpf: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  hasPermission: (permission: string) => boolean
  switchRole: (role: UserRole) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock users data
const mockUsers: User[] = [
  {
    id: '1',
    name: 'Master Admin',
    cpf: '000.000.000-00',
    email: 'master@sistema.com',
    role: 'master'
  },
  {
    id: '2', 
    name: 'Gerente Silva',
    cpf: '111.111.111-11',
    email: 'gerente@sistema.com',
    role: 'gerente'
  },
  {
    id: '3',
    name: 'Colaborador José',
    cpf: '222.222.222-22',
    email: 'colaborador@sistema.com',
    role: 'colaborador'
  }
]

const rolePermissions = {
  master: ['*'], // All permissions
  gerente: ['view_all', 'edit_clients', 'manage_orders', 'view_reports', 'approve_changes'],
  colaborador: ['view_products', 'view_services', 'view_clients', 'add_clients', 'view_orders', 'update_order_status']
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
      setIsAuthenticated(true)
    }
  }, [])

  const login = async (cpf: string, password: string): Promise<boolean> => {
    try {
      const res = await apiFetch('auth-login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ cpf, password }),
      })
      if (res.ok) {
        const json = await res.json()
        const u: User = {
          id: json?.user?.id || '1',
          name: json?.user?.name || 'Usuário',
          cpf,
          email: '',
          role: (json?.user?.role || 'colaborador') as UserRole,
        }
        setUser(u)
        setIsAuthenticated(true)
        localStorage.setItem('currentUser', JSON.stringify(u))
        return true
      }
    } catch (e) { if (import.meta.env.DEV) console.warn('auth-login fallback', e) }
    // fallback mock (somente em desenvolvimento)
    if (import.meta.env.DEV) {
      const foundUser = mockUsers.find(u => u.cpf === cpf)
      if (foundUser && (password === '123456' || password === 'master123')) {
        setUser(foundUser)
        setIsAuthenticated(true)
        localStorage.setItem('currentUser', JSON.stringify(foundUser))
        return true
      }
    }
    return false
  }

  const logout = () => {
    try { apiFetch('auth-logout', { method: 'POST' } as any) } catch (e) { if (import.meta.env.DEV) console.warn('auth-logout error', e) }
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('currentUser')
  }

  const hasPermission = (permission: string): boolean => {
    if (!user) return false
    
    const userPermissions = rolePermissions[user.role]
    return userPermissions.includes('*') || userPermissions.includes(permission)
  }

  const switchRole = (role: UserRole) => {
    if (user && user.role === 'master') {
      const newUser = { ...user, role }
      setUser(newUser)
      localStorage.setItem('currentUser', JSON.stringify(newUser))
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated,
      hasPermission,
      switchRole
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
