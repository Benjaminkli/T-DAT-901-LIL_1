 import { useNavigate } from '@tanstack/react-router'
import { LogIn, LogOut, UserPlus, User, UserCircle, Shield } from 'lucide-react'
import { useAuthContext } from '@/contexts/AuthContext'
import { Role } from '@/types/api'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ModeToggle } from './mode-toggle'

export function UserMenu() {
  const { user, isAuthenticated, logout } = useAuthContext()
  const navigate = useNavigate()

  const handleLogin = () => {
    void navigate({ to: '/login' })
  }

  const handleRegister = () => {
    void navigate({ to: '/register' })
  }

  const handleLogout = async () => {
    await logout()
    void navigate({ to: '/' })
  }

  const handleProfile = () => {
    void navigate({ to: '/profile' })
  }

  const handleAdmin = () => {
    void navigate({ to: '/admin' })
  }

  const isAdmin = user?.role === Role.ADMIN

  return (
    <div className="flex items-center justify-between w-full py-4">
      <button 
        type="button"
        className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity bg-transparent border-0 p-0"
        onClick={() => void navigate({ to: '/' })}
      >
        <img src="/favicon.svg" alt="CryptoViz Logo" className="h-10 w-10" />
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            CryptoViz Analytics
          </h1>
          <p className="text-sm text-muted-foreground hidden sm:block">
            Real-time cryptocurrency market sentiment analysis
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2">
        <ModeToggle />
        
        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {user?.pseudonym || user?.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleProfile}>
                <UserCircle className="mr-2 h-4 w-4" />
                Profil
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem onClick={handleAdmin}>
                  <Shield className="mr-2 h-4 w-4" />
                  Administration
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => void handleLogout()}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <>
            {/* Desktop: afficher les deux boutons */}
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogin}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Connexion
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handleRegister}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Inscription
              </Button>
            </div>

            {/* Mobile: menu déroulant */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="sm:hidden">
                <Button variant="outline" size="icon">
                  <UserPlus className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogin}>
                  <LogIn className="mr-2 h-4 w-4" />
                  Connexion
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleRegister}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Inscription
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </div>
  )
}
