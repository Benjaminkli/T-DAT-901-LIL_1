import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthContext } from '@/contexts/AuthContext'
import { UserMenu } from '@/components/user-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { adminService } from '@/services'
import type { User } from '@/types/api'
import { Role } from '@/types/api'
import { useEffect, useState } from 'react'
import { Pencil, Trash2, UserPlus, ChevronLeft, ChevronRight } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export const Route = createFileRoute('/admin/users')({
  component: AdminUsersPage,
})

function AdminUsersPage() {
  const { user: currentUser, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const [formData, setFormData] = useState<{
    pseudonym: string
    email: string
    password: string
    role: Role
    active: boolean
  }>({
    pseudonym: '',
    email: '',
    password: '',
    role: Role.USER,
    active: true,
  })

  const isAdmin = currentUser?.role === Role.ADMIN

  useEffect(() => {
    if (!isAuthenticated) {
      void navigate({ to: '/login' })
      return
    }
    if (isAuthenticated && currentUser && !isAdmin) {
      void navigate({ to: '/' })
    }
  }, [isAuthenticated, isAdmin, currentUser, navigate])

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      void fetchUsers()
    }
  }, [page, isAuthenticated, isAdmin])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await adminService.getUsers({
        page,
        size: 10,
        sort: ['createdAt,desc'],
      })
      setUsers(response._embedded.userBoList)
      setTotalPages(response.page.totalPages)
      setTotalElements(response.page.totalElements)
    } catch (error) {
      console.error('Error loading users:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les utilisateurs',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      await adminService.createUser(formData)
      toast({
        title: 'Succès',
        description: 'Utilisateur créé avec succès',
      })
      setIsCreateDialogOpen(false)
      resetForm()
      void fetchUsers()
    } catch (error) {
      console.error('Error creating user:', error)
      toast({
        title: 'Erreur',
        description: "Impossible de créer l'utilisateur",
        variant: 'destructive',
      })
    }
  }

  const handleUpdateUser = async () => {
    if (!selectedUser) return

    try {
      await adminService.updateUser(selectedUser.id, {
        pseudonym: formData.pseudonym,
        email: formData.email,
        role: formData.role,
        active: formData.active,
      })
      toast({
        title: 'Succès',
        description: 'Utilisateur mis à jour avec succès',
      })
      setIsEditDialogOpen(false)
      resetForm()
      void fetchUsers()
    } catch (error) {
      console.error('Error updating user:', error)
      toast({
        title: 'Erreur',
        description: "Impossible de mettre à jour l'utilisateur",
        variant: 'destructive',
      })
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser) return

    try {
      await adminService.deleteUser(selectedUser.id)
      toast({
        title: 'Succès',
        description: 'Utilisateur supprimé avec succès',
      })
      setIsDeleteDialogOpen(false)
      setSelectedUser(null)
      void fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      toast({
        title: 'Erreur',
        description: "Impossible de supprimer l'utilisateur",
        variant: 'destructive',
      })
    }
  }

  const openEditDialog = (user: User) => {
    setSelectedUser(user)
    setFormData({
      pseudonym: user.pseudonym,
      email: user.email,
      password: '',
      role: user.role,
      active: user.active,
    })
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (user: User) => {
    setSelectedUser(user)
    setIsDeleteDialogOpen(true)
  }

  const resetForm = () => {
    setFormData({
      pseudonym: '',
      email: '',
      password: '',
      role: Role.USER,
      active: true,
    })
    setSelectedUser(null)
  }

  const setRole = (role: Role) => {
    setFormData((prev) => ({
      ...prev,
      role,
    }))
  }

  if (!isAuthenticated) {
    return null
  }

  if (currentUser && !isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4">
        <UserMenu />

        <div className="py-8">
          {/* Header with back button */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => void navigate({ to: '/admin' })}
              className="mb-4 hover:bg-primary/10"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                  Gestion des Utilisateurs
                </h1>
                <p className="text-muted-foreground text-lg">
                  {totalElements} utilisateur{totalElements > 1 ? 's' : ''} au total
                </p>
              </div>

              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="gap-2">
                    <UserPlus className="h-5 w-5" />
                    Créer un utilisateur
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer un utilisateur</DialogTitle>
                    <DialogDescription>
                      Remplissez les informations pour créer un nouvel utilisateur
                    </DialogDescription>
                  </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="pseudonym">Pseudonyme</Label>
                    <Input
                      id="pseudonym"
                      value={formData.pseudonym}
                      onChange={(e) => {
                        setFormData({ ...formData, pseudonym: e.target.value })
                      }}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value })
                      }}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Mot de passe</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value })
                      }}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Rôle</Label>
                    <div className="flex gap-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="role-user"
                          checked={formData.role === Role.USER}
                          onChange={() => {
                            setRole(Role.USER)
                          }}
                        />
                        <label htmlFor="role-user">USER</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="role-admin"
                          checked={formData.role === Role.ADMIN}
                          onChange={() => {
                            setRole(Role.ADMIN)
                          }}
                        />
                        <label htmlFor="role-admin">ADMIN</label>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="active"
                      checked={formData.active}
                      onCheckedChange={(checked: boolean | 'indeterminate') => {
                        setFormData({ ...formData, active: checked === true })
                      }}
                    />
                    <label htmlFor="active">Compte actif</label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => {
                    setIsCreateDialogOpen(false)
                  }}>
                    Annuler
                  </Button>
                  <Button onClick={() => void handleCreateUser()}>Créer</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            </div>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle>Liste des utilisateurs</CardTitle>
              <CardDescription>Gérez les utilisateurs de la plateforme</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">Chargement...</div>
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pseudonyme</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Rôle</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Date de création</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.pseudonym}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.active ? 'default' : 'destructive'}>
                              {user.active ? 'Actif' : 'Inactif'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  openEditDialog(user)
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  openDeleteDialog(user)
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Page {page + 1} sur {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setPage((p) => Math.max(0, p - 1))
                        }}
                        disabled={page === 0}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Précédent
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setPage((p) => Math.min(totalPages - 1, p + 1))
                        }}
                        disabled={page >= totalPages - 1}
                      >
                        Suivant
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier l&apos;utilisateur</DialogTitle>
                <DialogDescription>
                  Modifiez les informations de l&apos;utilisateur
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-pseudonym">Pseudonyme</Label>
                  <Input
                    id="edit-pseudonym"
                    value={formData.pseudonym}
                    onChange={(e) => {
                      setFormData({ ...formData, pseudonym: e.target.value })
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value })
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Rôle</Label>
                  <div className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="edit-role-user"
                        checked={formData.role === Role.USER}
                        onChange={() => {
                          setRole(Role.USER)
                        }}
                      />
                      <label htmlFor="edit-role-user">USER</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="edit-role-admin"
                        checked={formData.role === Role.ADMIN}
                        onChange={() => {
                          setRole(Role.ADMIN)
                        }}
                      />
                      <label htmlFor="edit-role-admin">ADMIN</label>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-active"
                    checked={formData.active}
                    onCheckedChange={(checked: boolean | 'indeterminate') => {
                      setFormData({ ...formData, active: checked === true })
                    }}
                  />
                  <label htmlFor="edit-active">Compte actif</label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsEditDialogOpen(false)
                }}>
                  Annuler
                </Button>
                <Button onClick={() => void handleUpdateUser()}>Enregistrer</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Dialog */}
          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Supprimer l&apos;utilisateur</DialogTitle>
                <DialogDescription>
                  Êtes-vous sûr de vouloir supprimer l&apos;utilisateur{' '}
                  <strong>{selectedUser?.pseudonym}</strong> ? Cette action est irréversible.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsDeleteDialogOpen(false)
                }}>
                  Annuler
                </Button>
                <Button variant="destructive" onClick={() => void handleDeleteUser()}>
                  Supprimer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  )
}
