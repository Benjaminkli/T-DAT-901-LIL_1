import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthContext } from '@/contexts/AuthContext'
import { UserMenu } from '@/components/user-menu'
import { Role } from '@/types/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, FileText, ChevronRight } from 'lucide-react'
import { useEffect } from 'react'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboard,
})

function AdminDashboard() {
  const { user, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()

  const isAdmin = user?.role === Role.ADMIN

  useEffect(() => {
    if (!isAuthenticated) {
      void navigate({ to: '/login' })
      return
    }
    if (!isAdmin) {
      void navigate({ to: '/' })
    }
  }, [isAuthenticated, isAdmin, navigate])

  if (!isAuthenticated || !user) {
    return null
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4">
        <UserMenu />

        <div className="py-12 max-w-6xl mx-auto">

          {/* Admin Sections */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Users Management Card */}
            <Card 
              className="group hover:shadow-lg transition-all duration-200 cursor-pointer border"
              onClick={() => void navigate({ to: '/admin/users' })}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 bg-blue-50 dark:bg-blue-950 rounded-md">
                    <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                </div>
                <CardTitle className="text-lg">Utilisateurs</CardTitle>
                <CardDescription className="text-sm">
                  Gérer les comptes et les permissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Créer et modifier des utilisateurs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Gérer les rôles (Admin/User)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Activer ou désactiver les comptes</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Articles Management Card */}
            <Card 
              className="group hover:shadow-lg transition-all duration-200 cursor-pointer border"
              onClick={() => void navigate({ to: '/admin/articles' })}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950 rounded-md">
                    <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                </div>
                <CardTitle className="text-lg">Articles</CardTitle>
                <CardDescription className="text-sm">
                  Relancer les analyses de contenu
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Relancer l&apos;analyse des articles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Analyser en masse ou individuellement</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                    <span>Filtrer par source</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info Banner */}
          <div className="mt-8">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border">
              <svg className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium mb-0.5">Accès restreint</p>
                <p className="text-xs text-muted-foreground">
                  Ces fonctionnalités sont réservées aux administrateurs. Toutes les actions sont enregistrées.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
