import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthContext } from '@/contexts/AuthContext'
import { TradingBackground } from '@/components/trading-background'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'

export function Register() {
  const navigate = useNavigate()
  const { register, isAuthenticated } = useAuthContext()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: '/' })
    }
  }, [isAuthenticated, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }

    setLoading(true)

    try {
      await register({ pseudonym: username, email, password, confirmPassword })
      setSuccess(true)
      setTimeout(() => {
        navigate({ to: '/login' })
      }, 2000)
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('Cet email est déjà utilisé')
      } else {
        setError('Une erreur est survenue lors de l\'inscription')
      }
      console.error('Register error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <TradingBackground />
      <div className="min-h-screen flex flex-col">
        {/* Header avec nom du site */}
        <div className="container mx-auto py-6 px-4">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity w-fit"
            onClick={() => navigate({ to: '/' })}
          >
            <img src="/favicon.svg" alt="CryptoViz Logo" className="h-8 w-8" />
            <h1 className="text-xl font-bold tracking-tight">
              CryptoViz Analytics
            </h1>
          </div>
        </div>

        {/* Formulaire centré */}
        <div className="flex-1 flex items-center justify-center px-4 pb-8">
          <Card className="w-full max-w-md backdrop-blur-sm bg-background/95">
        <CardHeader className="space-y-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-fit"
            onClick={() => navigate({ to: '/' })}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <CardTitle className="text-2xl font-bold text-center">Inscription</CardTitle>
          <CardDescription className="text-center">
            Créez un compte pour accéder à la plateforme
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-md">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 text-sm text-green-600 bg-green-50 dark:bg-green-950 rounded-md">
                Compte créé avec succès ! Redirection vers la page de connexion...
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="username" className="text-sm font-medium">Nom d'utilisateur</Label>
              <Input
                id="username"
                type="text"
                placeholder="john_doe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-sm font-medium">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirmer le mot de passe</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
                className="h-11"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-5 pt-6">
            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? 'Inscription...' : 'S\'inscrire'}
            </Button>
            <div className="text-sm text-center text-muted-foreground pt-2">
              Déjà un compte ?{' '}
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto font-normal"
                onClick={() => navigate({ to: '/login' })}
              >
                Se connecter
              </Button>
            </div>
          </CardFooter>
        </form>
          </Card>
        </div>
      </div>
    </>
  )
}

export const Route = createFileRoute('/register')({
  component: Register
})
