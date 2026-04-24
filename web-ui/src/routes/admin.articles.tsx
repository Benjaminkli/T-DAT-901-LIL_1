import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthContext } from '@/contexts/AuthContext'
import { UserMenu } from '@/components/user-menu'
import { Role } from '@/types/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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
} from '@/components/ui/dialog'
import { adminService } from '@/services'
import api from '@/services/api'
import type { Article } from '@/types/api'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, PlayCircle, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export const Route = createFileRoute('/admin/articles')({
  component: AdminArticlesPage,
})

function AdminArticlesPage() {
  const { user: currentUser, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [selectedArticles, setSelectedArticles] = useState<Set<string>>(new Set())
  const [isAnalysisDialogOpen, setIsAnalysisDialogOpen] = useState(false)
  const [forceAnalysis, setForceAnalysis] = useState(false)
  const [sourceFilter, setSourceFilter] = useState('all')

  const isAdmin = currentUser?.role === Role.ADMIN

  useEffect(() => {
    if (!isAuthenticated) {
      void navigate({ to: '/login' })
    } else if (!isAdmin) {
      void navigate({ to: '/' })
    }
  }, [isAuthenticated, isAdmin, navigate])

  useEffect(() => {
    void fetchArticles()
  }, [page, sourceFilter])

  const fetchArticles = async () => {
    try {
      setLoading(true)
      const response = await api.getArticles(
        page,
        20,
        ['publishedAt,desc'],
        sourceFilter
      )
      setArticles(response._embedded.articleBoList)
      setTotalPages(response.page.totalPages)
      setTotalElements(response.page.totalElements)
    } catch (error) {
      console.error('Error loading articles:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les articles',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedArticles(new Set(articles.map((a) => a.articleId)))
    } else {
      setSelectedArticles(new Set())
    }
  }

  const handleSelectArticle = (articleId: string, checked: boolean | 'indeterminate') => {
    const newSelected = new Set(selectedArticles)
    if (checked === true) {
      newSelected.add(articleId)
    } else {
      newSelected.delete(articleId)
    }
    setSelectedArticles(newSelected)
  }

  const handleInitiateAnalysis = async () => {
    if (selectedArticles.size === 0) {
      toast({
        title: 'Attention',
        description: 'Veuillez sélectionner au moins un article',
        variant: 'destructive',
      })
      return
    }

    try {
      const articleIds = Array.from(selectedArticles)

      await adminService.initiateAnalysis(articleIds, forceAnalysis)
      
      toast({
        title: 'Succès',
        description: `Analyse ${forceAnalysis ? 'forcée' : 'initiée'} pour ${String(articleIds.length)} article${articleIds.length > 1 ? 's' : ''}`,
      })
      
      setIsAnalysisDialogOpen(false)
      setSelectedArticles(new Set())
      setForceAnalysis(false)
    } catch (error) {
      console.error('Error initiating analysis:', error)
      toast({
        title: 'Erreur',
        description: "Impossible d'initier l'analyse",
        variant: 'destructive',
      })
    }
  }

  if (!isAuthenticated || !isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4">
        <UserMenu />

        <div className="py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Button
                variant="ghost"
                onClick={() => void navigate({ to: '/admin' })}
                className="mb-4"
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
              <h1 className="text-4xl font-bold mb-2">Gestion des articles</h1>
              <p className="text-muted-foreground">
                {totalElements} article{totalElements > 1 ? 's' : ''} • {selectedArticles.size} sélectionné
                {selectedArticles.size > 1 ? 's' : ''}
              </p>
            </div>

            <Button
              onClick={() => {
                setIsAnalysisDialogOpen(true)
              }}
              disabled={selectedArticles.size === 0}
            >
              <PlayCircle className="mr-2 h-4 w-4" />
              Lancer l&apos;analyse ({selectedArticles.size})
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Liste des articles</CardTitle>
              <CardDescription>
                Sélectionnez les articles pour lesquels vous souhaitez relancer l&apos;analyse
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex gap-2 items-center">
                <Label htmlFor="source-filter">Filtrer par source</Label>
                <select
                  id="source-filter"
                  className="w-full md:w-64 mt-2 px-3 py-2 border rounded-md"
                  value={sourceFilter}
                  onChange={(e) => {
                    setSourceFilter(e.target.value)
                    setPage(0)
                  }}
                >
                  <option value="all">Toutes les sources</option>
                  <option value="CoinTelegraph">CoinTelegraph</option>
                  <option value="CoinDesk">CoinDesk</option>
                  <option value="BitcoinMagazine">BitcoinMagazine</option>
                  <option value="CryptoSlate">CryptoSlate</option>
                  <option value="TheBlock">TheBlock</option>
                  <option value="NewsBTC">NewsBTC</option>
                  <option value="Decrypt">Decrypt</option>
                </select>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">Chargement...</div>
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={
                              selectedArticles.size === articles.length &&
                              articles.length > 0
                            }
                            onCheckedChange={(checked: boolean | 'indeterminate') => {
                              handleSelectAll(checked === true)
                            }}
                          />
                        </TableHead>
                        <TableHead>Titre</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Auteurs</TableHead>
                        <TableHead>Date de publication</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {articles.map((article) => (
                        <TableRow key={article.articleId}>
                          <TableCell>
                            <Checkbox
                              checked={selectedArticles.has(article.articleId)}
                              onCheckedChange={(checked: boolean | 'indeterminate') => {
                                handleSelectArticle(article.articleId, checked === true)
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="max-w-md">
                              <p className="font-medium line-clamp-2">{article.title}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                                {article.summary}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{article.source}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs">
                              {article.authors.length > 0 ? (
                                <p className="text-sm truncate">
                                  {article.authors.join(', ')}
                                </p>
                              ) : (
                                <p className="text-sm text-muted-foreground">Aucun auteur</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {new Date(article.publishedAt * 1000).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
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

          {/* Analysis Dialog */}
          <Dialog open={isAnalysisDialogOpen} onOpenChange={setIsAnalysisDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Lancer l&apos;analyse</DialogTitle>
                <DialogDescription>
                  Vous êtes sur le point de lancer l&apos;analyse pour {selectedArticles.size}{' '}
                  article{selectedArticles.size > 1 ? 's' : ''}.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <div className="flex items-start space-x-3 rounded-md border p-4">
                  <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <p className="text-sm font-medium">Options d&apos;analyse</p>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="force-analysis"
                        checked={forceAnalysis}
                        onCheckedChange={(checked: boolean | 'indeterminate') => {
                          setForceAnalysis(checked === true)
                        }}
                      />
                      <label htmlFor="force-analysis" className="text-sm cursor-pointer">
                        Forcer l&apos;analyse (même si déjà analysé)
                      </label>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {forceAnalysis
                        ? 'Les articles seront réanalysés même s\'ils ont déjà une analyse.'
                        : 'Seuls les articles sans analyse seront traités.'}
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAnalysisDialogOpen(false)
                    setForceAnalysis(false)
                  }}
                >
                  Annuler
                </Button>
                <Button onClick={() => void handleInitiateAnalysis()}>
                  Lancer l&apos;analyse
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  )
}
