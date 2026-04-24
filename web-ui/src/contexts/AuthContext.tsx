import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { authService, type LoginRequest, type RegisterRequest } from '@/services/auth'
import type { User } from '@/types/api'

interface AuthContextType {
  user: User | undefined
  isAuthenticated: boolean
  login: (body: LoginRequest) => Promise<string>
  register: (body: RegisterRequest) => Promise<string>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    authService.currentUser()
      .then((currentUser) => {
        setUser(currentUser)
      })
      .catch(() => { 
        setUser(undefined)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const login = async (body: LoginRequest) => {
    await authService.login(body);
    // Récupérer l'utilisateur après le login
    const currentUser = await authService.currentUser();
    setUser(currentUser);
    return 'success';
  }

  const register = async (body: RegisterRequest) => {
    await authService.register(body);
    try {
      const currentUser = await authService.currentUser();
      setUser(currentUser);
    } catch (error) {
      setUser(undefined);
    }
    return 'success';
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(undefined)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}
