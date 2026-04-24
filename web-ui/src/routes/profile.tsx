import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthContext } from '@/contexts/AuthContext'
import { TradingBackground } from '@/components/trading-background'
import { UserMenu } from '@/components/user-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { authService } from '@/services/auth'
import { Pencil, X, Check, Lock } from 'lucide-react'

function Profile() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthContext()
  const [isEditing, setIsEditing] = useState(false)
  const [pseudonym, setPseudonym] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/login' })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (user) {
      setPseudonym(user.pseudonym)
      setEmail(user.email)
    }
  }, [user])

  const handleSave = async () => {
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      await authService.updateProfile({ pseudonym, email })
      setSuccess(true)
      setIsEditing(false)
      window.location.reload()
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('Cet email est déjà utilisé')
      } else {
        setError('Erreur lors de la mise à jour du profil')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (user) {
      setPseudonym(user.pseudonym)
      setEmail(user.email)
    }
    setError('')
    setIsEditing(false)
  }

  const handlePasswordChange = async () => {
    setPasswordError('')
    setPasswordSuccess(false)

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError('Tous les champs sont requis')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas')
      return
    }

    if (newPassword.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    setPasswordLoading(true)

    try {
      await authService.updatePassword({ oldPassword, newPassword })
      setPasswordSuccess(true)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setIsChangingPassword(false)
    } catch (err: any) {
      if (err.response?.status === 401) {
        setPasswordError('Mot de passe actuel incorrect')
      } else {
        setPasswordError('Erreur lors du changement de mot de passe')
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleCancelPasswordChange = () => {
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError('')
    setIsChangingPassword(false)
  }

  if (!user) return null

  return (
    <>
      <TradingBackground />
      <div className="container mx-auto py-4 space-y-6 relative">
        <UserMenu />

        <div className="max-w-2xl mx-auto">
          <Card className="backdrop-blur-sm bg-background/95">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Profil Utilisateur</CardTitle>
                  <CardDescription>
                    Vos informations personnelles
                  </CardDescription>
                </div>
                {!isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Modifier
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-md">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 text-sm text-green-500 bg-green-50 dark:bg-green-950 rounded-md">
                  Profil mis à jour avec succès !
                </div>
              )}

              <div className="space-y-3">
                <Label htmlFor="pseudonym">Pseudonyme</Label>
                {isEditing ? (
                  <Input
                    id="pseudonym"
                    value={pseudonym}
                    onChange={(e) => setPseudonym(e.target.value)}
                    disabled={loading}
                    className="h-11"
                  />
                ) : (
                  <div className="text-lg font-medium text-primary">{user.pseudonym}</div>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="email">Email</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="h-11"
                  />
                ) : (
                  <div className="text-lg font-medium text-primary">{user.email}</div>
                )}
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    {loading ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Annuler
                  </Button>
                </div>
              )}
            </CardContent>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <Label>
                    Modifier votre mot de passe
                  </Label>
                </div>
                {!isChangingPassword && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsChangingPassword(true)}
                  >
                    <Lock className="h-4 w-4 mr-2" />
                    Changer le mot de passe
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {passwordError && (
                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-md">
                  {passwordError}
                </div>
              )}
              {passwordSuccess && (
                <div className="p-3 text-sm text-green-500 bg-green-50 dark:bg-green-950 rounded-md">
                  Mot de passe modifié avec succès !
                </div>
              )}

              {isChangingPassword ? (
                <>
                  <div>
                    <Label htmlFor="oldPassword">Mot de passe actuel</Label>
                    <Input
                      id="oldPassword"
                      type="password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      disabled={passwordLoading}
                      className="h-11 mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={passwordLoading}
                      className="h-11 mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={passwordLoading}
                      className="h-11 mt-2"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handlePasswordChange}
                      disabled={passwordLoading}
                      className="flex-1"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      {passwordLoading ? 'Enregistrement...' : 'Enregistrer'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleCancelPasswordChange}
                      disabled={passwordLoading}
                      className="flex-1"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-muted-foreground">
                  Cliquez sur "Changer le mot de passe" pour modifier votre mot de passe
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

export const Route = createFileRoute('/profile')({
  component: Profile
})
