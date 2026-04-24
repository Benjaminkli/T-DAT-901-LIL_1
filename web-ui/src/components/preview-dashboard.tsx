import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TradingBackground } from '@/components/trading-background'
import { UserMenu } from '@/components/user-menu'
import { Button } from '@/components/ui/button'
import { useNavigate } from '@tanstack/react-router'
import { articlesService, analysisService, alertsService } from '@/services'
import type { Article, Analysis, AlertBo } from '@/types/api'
import { Lock, AlertTriangle, Sparkles } from 'lucide-react'

interface ArticleWithAnalysis {
  article: Article
  analysis: Analysis | null
}

export function PreviewDashboard() {
  const navigate = useNavigate()
  const [articles, setArticles] = useState<ArticleWithAnalysis[]>([])
  const [alerts, setAlerts] = useState<AlertBo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPreviewData = async () => {
      try {
        setLoading(true)
        // Charger les 3 derniers articles
        const previewArticles = await articlesService.getPreviewArticles()
        
        // Charger les analyses pour chaque article
        const articlesWithAnalysis = await Promise.all(
          previewArticles.map(async (article) => {
            try {
              const analysisData = await analysisService.getPreviewAnalysis(article.articleId)
              return {
                article,
                analysis: analysisData[0] || null
              }
            } catch {
              return { article, analysis: null }
            }
          })
        )
        
        setArticles(articlesWithAnalysis)
        
        // Charger les alertes du premier article s'il existe
        if (previewArticles[0]) {
          const alertsData = await alertsService.getPreviewAlerts(previewArticles[0].articleId)
          setAlerts(alertsData)
        }
      } catch (error) {
        console.error('Failed to load preview data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    void loadPreviewData()
  }, [])

  return (
    <>
      <TradingBackground />
      <div className='container mx-auto py-4 space-y-6 relative'>
        <UserMenu />

        {/* Message d'invitation */}
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Aperçu limité
                </CardTitle>
                <CardDescription className="mt-2">
                  Connectez-vous pour accéder à toutes les fonctionnalités : analyses complètes, 
                  métriques en temps réel, alertes personnalisées et historique complet des articles.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Grid pour Articles et Analyses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Derniers articles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📰 Derniers articles
                <Badge variant="outline" className="ml-auto">Aperçu</Badge>
              </CardTitle>
              <CardDescription>
                Les 3 derniers articles publiés
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Chargement...
                </div>
              ) : articles.length > 0 ? (
                <div className="space-y-3">
                  {articles.map(({ article }) => (
                    <div
                      key={article.articleId}
                      className="p-3 border rounded-lg hover:border-primary/50 transition-colors cursor-pointer relative group"
                      onClick={() => navigate({ to: '/register' })}
                    >
                      <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-lg" />
                      <div className="relative space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-sm line-clamp-2 flex-1">
                            {article.title}
                          </h3>
                          <Badge variant="outline" className="text-xs shrink-0">
                            {article.source}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {article.summary}
                        </p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{new Date(article.publishedAt * 1000).toLocaleDateString('fr-FR')}</span>
                          <span className="text-primary font-medium">Voir plus →</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Aucun article disponible
                </div>
              )}
            </CardContent>
          </Card>

          {/* Analyses avec flou */}
          <Card className="relative overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Analyses IA
                <Badge variant="outline" className="ml-auto">Premium</Badge>
              </CardTitle>
              <CardDescription>
                Analyses de sentiment en temps réel
              </CardDescription>
            </CardHeader>
            <CardContent className="relative">
              <div className="space-y-3">
                {articles.slice(0, 3).map(({ article, analysis }) => (
                  <div
                    key={article.articleId}
                    className="p-3 border rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant={
                        analysis?.sentiment.sentiment === 'POSITIVE' ? 'default' :
                        analysis?.sentiment.sentiment === 'NEGATIVE' ? 'destructive' : 'secondary'
                      }>
                        {analysis?.sentiment.sentiment || 'N/A'}
                      </Badge>
                      <span className="text-xs font-mono">
                        Confiance: {analysis ? (analysis.sentiment.confidence * 100).toFixed(0) : '0'}%
                      </span>
                    </div>
                    <div className="text-sm font-medium line-clamp-1">
                      {article.title}
                    </div>
                    {analysis && (
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-xs">
                          📊 Sentiment: {analysis.sentiment.overallSentiment.toFixed(2)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          🔑 {analysis.sentiment.keyPhrases.length} phrases-clés
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Overlay de flou */}
              <div className="absolute inset-0 backdrop-blur-sm bg-background/80 flex items-center justify-center">
                <div className="text-center space-y-3 p-6">
                  <Lock className="h-12 w-12 mx-auto text-primary" />
                  <h3 className="font-bold text-lg">Analyses complètes verrouillées</h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Connectez-vous pour accéder aux analyses détaillées, 
                    signaux de trading et insights IA
                  </p>
                  <Button onClick={() => navigate({ to: '/register' })} size="sm">
                    Débloquer maintenant
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alertes tronquées */}
        {alerts.length > 0 && (
          <Card className="relative overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Alertes de marché
                <Badge variant="outline" className="ml-auto">Aperçu</Badge>
              </CardTitle>
              <CardDescription>
                Détection automatique de signaux importants
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.slice(0, 2).map((alert, index) => (
                  <div
                    key={`${alert.sourceAnalysisId}-${index}`}
                    className="p-4 border rounded-lg space-y-3 hover:border-primary/50 transition-colors"
                  >
                    {/* Header de l'alerte */}
                    <div className="flex items-center justify-between pb-2 border-b">
                      <Badge variant={
                        alert.sentiment === 'POSITIVE' ? 'default' :
                        alert.sentiment === 'NEGATIVE' ? 'destructive' : 'secondary'
                      } className="font-semibold">
                        {alert.sentiment === 'POSITIVE' ? '📈' : alert.sentiment === 'NEGATIVE' ? '📉' : '➡️'} {alert.sentiment}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {new Date(alert.timestamp).toLocaleString('fr-FR', { 
                          day: '2-digit', 
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    {/* Message structuré */}
                    <div className="space-y-2">
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {alert.message.length > 150 
                          ? `${alert.message.substring(0, 150)}...` 
                          : alert.message}
                      </p>
                    </div>

                    {/* Cryptos concernés */}
                    {alert.cryptos.length > 0 && (
                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground">Cryptos:</span>
                          <div className="flex gap-1.5 flex-wrap">
                            {alert.cryptos.slice(0, 3).map((crypto) => (
                              <Badge key={crypto} variant="outline" className="text-xs font-mono">
                                {crypto}
                              </Badge>
                            ))}
                            {alert.cryptos.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{alert.cryptos.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                
                {/* Message pour voir plus */}
                <div className="text-center py-4 border rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground mb-2">
                    <Lock className="h-4 w-4 inline mr-1" />
                    {alerts.length - 2} autres alertes disponibles
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate({ to: '/register' })}
                  >
                    Voir toutes les alertes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Call to action */}
        <Card className="text-center">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold mb-2">
              Débloquez toutes les fonctionnalités
            </h3>
            <p className="text-muted-foreground mb-4">
              Créez un compte gratuit pour accéder aux analyses avancées, 
              métriques en temps réel et bien plus encore.
            </p>
            <Button size="lg" onClick={() => navigate({ to: '/register' })}>
              Créer un compte gratuitement
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
