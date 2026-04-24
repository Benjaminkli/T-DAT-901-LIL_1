import { createFileRoute } from '@tanstack/react-router'
import {
  Activity,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText
} from 'lucide-react'
import { useEffect, useState } from 'react'

import { AnalysisDetails } from '@/components/analysis-details'
import { ArticleCard } from '@/components/article-card'
import { CryptoSearch } from '@/components/crypto-search'
import { LatestArticles } from '@/components/latest-articles'
import { NewArticleToast } from '@/components/new-article-toast'
import { PolarityChart } from '@/components/polarity-chart'
import { RealTimeMetrics } from '@/components/real-time-metrics'
import { RiskLevelsChart } from '@/components/risk-levels-chart'
import { SentimentDistribution } from '@/components/sentiment-distribution'
import { TradingBackground } from '@/components/trading-background'
import { UserMenu } from '@/components/user-menu'
import { PreviewDashboard } from '@/components/preview-dashboard'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWebsocket } from '@/hooks/websocket'
import { useDataFetching } from '@/hooks/useDataFetching'
import { metricsService } from '@/services'
import type { Analysis, Article, MetricsBo } from '@/types/api'
import { ARTICLE_SOURCES } from '@/utils/sourceUtils.ts'
import { DefaultLayout } from '@/components/layouts/default'

export const Route = createFileRoute('/')({
  component: Index
})

interface ArticleWithAnalysis {
  article: Article
  analysis?: Analysis
}

function Index() {
  const { isAuthenticated } = useDataFetching()

  // Si non authentifié, afficher le PreviewDashboard
  if (!isAuthenticated) {
    return <PreviewDashboard />
  }

  // Sinon, afficher le dashboard complet
  return <AuthenticatedDashboard />
}

function AuthenticatedDashboard() {
  const { getArticles, getAnalysis } = useDataFetching()
  const [articles, setArticles] = useState<ArticleWithAnalysis[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalArticles, setTotalArticles] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(
    null
  )
  const [activeTab, setActiveTab] = useState('realtime')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sentimentFilter, setSentimentFilter] = useState<string>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [newArticleToast, setNewArticleToast] = useState<Article | null>(null)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(0)
    }, 100)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const { isConnected, subscribe } = useWebsocket()

  const [metrics, setMetrics] = useState<MetricsBo | null>(null)
  const [metricsLoading, setMetricsLoading] = useState(true)

  // Load metrics on mount
  useEffect(() => {
    const loadMetrics = async () => {
      try {
        setMetricsLoading(true)
        const data = await metricsService.getMetrics()
        setMetrics(data)
      } catch (error) {
        console.error('Failed to load metrics:', error)
      } finally {
        setMetricsLoading(false)
      }
    }
    void loadMetrics()
  }, [])

  useEffect(() => {
    if (!isConnected) return

    const subscription = subscribe('/topic/metrics', message => {
      try {
        const data = JSON.parse(message) as MetricsBo
        setMetrics(data)
      } catch (error) {
        console.error('[Dashboard] Error parsing metrics:', error)
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [isConnected, subscribe])

  useEffect(() => {
    void loadArticles()
  }, [currentPage, pageSize, sourceFilter, debouncedSearch])

  useEffect(() => {
    if (!isConnected) return

    const articleSubscription = subscribe('/topic/new-article', message => {
      try {
        const newArticle = JSON.parse(message) as Article

        setNewArticleToast(newArticle)

        setArticles(prev => {
          const exists = prev.some(
            ({ article }) => article.articleId === newArticle.articleId
          )
          if (exists) return prev

          const updated = [
            { article: newArticle, analysis: undefined },
            ...prev
          ]

          return updated.slice(0, pageSize)
        })

        setTotalArticles(prev => prev + 1)
      } catch (error) {
        console.error('[Dashboard] Error parsing new article:', error)
      }
    })

    return () => {
      articleSubscription?.unsubscribe()
    }
  }, [isConnected, subscribe, pageSize])

  const loadArticles = async () => {
    try {
      setLoading(true)
      const response = await getArticles(
        currentPage,
        pageSize,
        ['publishedAt,desc'],
        sourceFilter === 'all' ? undefined : sourceFilter,
        debouncedSearch || undefined
      )
      setTotalPages(response.page.totalPages)
      setTotalArticles(response.page.totalElements)

      const articlesWithAnalysis = await Promise.all(
        response._embedded.articleBoList.map(async (article: Article) => {
          try {
            const analysisResponse = await getAnalysis(article.articleId, 0, 1)
            const latestAnalysis =
              analysisResponse._embedded.analysisBoList[0] || null
            return { article, analysis: latestAnalysis }
          } catch {
            return { article, analysis: undefined }
          }
        })
      )

      setArticles(articlesWithAnalysis)
    } catch (error) {
      console.error('Failed to load articles:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewAnalysis = async (article: Article) => {
    console.log('handleViewAnalysis called with article:', article)
    setSelectedArticle(article)
    console.log('selectedArticle state updated')
    setActiveTab('articles')
    console.log('Switched to articles tab')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    try {
      console.log('Fetching analysis for articleId:', article.articleId)
      const response = await getAnalysis(article.articleId, 0, 1)
      console.log('Analysis response:', response)
      const analysis = response._embedded.analysisBoList[0]
      console.log('Setting selectedAnalysis:', analysis)
      setSelectedAnalysis(analysis)
      console.log('selectedAnalysis state updated')
    } catch (error) {
      console.error('Failed to load analysis:', error)
    }
  }

  const filteredArticles = articles.filter(({ article, analysis }) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesSentiment =
      sentimentFilter === 'all' ||
      analysis?.sentiment.sentiment === sentimentFilter

    return matchesSearch && matchesSentiment
  })

  return (
    <DefaultLayout>
      <TradingBackground />
      <div className='container mx-auto py-4 space-y-6 relative'>
        <UserMenu />

        <Tabs value={activeTab} onValueChange={setActiveTab} className='space-y-4'>
          <TabsList className='grid w-full grid-cols-2'>
            <TabsTrigger value='realtime' className='flex items-center gap-2'>
              <Activity className='w-4 h-4' />
              Real-Time Dashboard
            </TabsTrigger>
            <TabsTrigger value='articles' className='flex items-center gap-2'>
              <FileText className='w-4 h-4' />
              Articles
            </TabsTrigger>
          </TabsList>

          <TabsContent value='realtime' className='space-y-4'>
            {metricsLoading || !metrics ? (
              <div className='grid grid-cols-1 gap-4'>
                <Card>
                  <CardContent className='flex items-center justify-center py-10'>
                    <div className='text-center space-y-2'>
                      <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto' />
                      <p className='text-muted-foreground'>
                        Loading metrics...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <>
                <RealTimeMetrics metrics={metrics} connected={isConnected} />

                {/* TODO */ }
                {/* <CryptoSearch onViewAnalysis={handleViewAnalysis} /> */}
                <CryptoSearch />

                <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                  <PolarityChart metrics={metrics} />
                  <SentimentDistribution metrics={metrics} />
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-6 gap-4'>
                  <RiskLevelsChart
                    metrics={metrics}
                    className='lg:col-span-2'
                  />
                  <LatestArticles className='lg:col-span-4' />
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value='articles' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='flex flex-col md:flex-row gap-4'>
                  <Input
                    placeholder='Search articles...'
                    value={searchQuery}
                    onChange={e => {
                      setSearchQuery(e.target.value)
                    }}
                    className='flex-1'
                  />
                  <Select
                    value={sourceFilter}
                    onValueChange={value => {
                      setSourceFilter(value)
                      setCurrentPage(0)
                    }}
                  >
                    <SelectTrigger className='w-full md:w-48'>
                      <SelectValue placeholder='Source' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All Sources</SelectItem>
                      {Object.keys(ARTICLE_SOURCES)
                        .sort()
                        .map(key => (
                          <SelectItem
                            key={key}
                            value={
                              ARTICLE_SOURCES[
                                key as keyof typeof ARTICLE_SOURCES
                              ]
                            }
                          >
                            {
                              ARTICLE_SOURCES[
                                key as keyof typeof ARTICLE_SOURCES
                              ]
                            }
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={String(pageSize)}
                    onValueChange={value => {
                      setPageSize(Number(value))
                      setCurrentPage(0)
                    }}
                  >
                    <Select
                      value={sentimentFilter}
                      onValueChange={setSentimentFilter}
                    >
                      <SelectTrigger className='w-full md:w-48'>
                        <SelectValue placeholder='Sentiment' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='all'>All Sentiments</SelectItem>
                        <SelectItem value='POSITIVE'>Positive</SelectItem>
                        <SelectItem value='NEGATIVE'>Negative</SelectItem>
                        <SelectItem value='NEUTRAL'>Neutral</SelectItem>
                      </SelectContent>
                    </Select>
                    <SelectTrigger className='w-full md:w-32'>
                      <SelectValue placeholder='Page size' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='5'>5 per page</SelectItem>
                      <SelectItem value='10'>10 per page</SelectItem>
                      <SelectItem value='20'>20 per page</SelectItem>
                      <SelectItem value='50'>50 per page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {loading ? (
              <div className='space-y-4'>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      <Skeleton className='h-6 w-3/4' />
                      <Skeleton className='h-4 w-full' />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className='h-20 w-full' />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : selectedArticle && selectedAnalysis ? (
              <Card>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <CardTitle>Analysis Details</CardTitle>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => {
                        setSelectedArticle(null)
                        setSelectedAnalysis(null)
                      }}
                    >
                      <ChevronLeft className='w-4 h-4 mr-2' />
                      Back to Articles
                    </Button>
                  </div>
                  <CardDescription>{selectedArticle.title}</CardDescription>
                </CardHeader>
                <CardContent>
                  <AnalysisDetails analysis={selectedAnalysis} article={selectedArticle} />
                </CardContent>
              </Card>
            ) : (
              <div className='space-y-4'>
                {filteredArticles.length === 0 ? (
                  <Card>
                    <CardContent className='flex items-center justify-center py-10'>
                      <div className='text-center space-y-2'>
                        <AlertCircle className='w-12 h-12 mx-auto text-muted-foreground' />
                        <p className='text-muted-foreground'>
                          No articles found
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {filteredArticles.map(({ article, analysis }, idx) => (
                      <ArticleCard
                        key={article.articleId}
                        article={article}
                        analysis={analysis}
                        index={idx}
                        onViewAnalysis={() => {
                          void handleViewAnalysis(article)
                        }}
                      />
                    ))}

                    <Card>
                      <CardContent className='py-4'>
                        {/* Desktop: Layout complet */}
                        <div className='hidden sm:flex items-center justify-between gap-4'>
                          {/* Info sur le total d'articles */}
                          <div className='text-sm text-muted-foreground'>
                            {totalArticles} total article{totalArticles > 1 ? 's' : ''}
                          </div>

                          {/* Pagination au centre */}
                          <div className='flex items-center gap-1'>
                            {/* Première page */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => setCurrentPage(0)}
                              disabled={currentPage === 0}
                              title="Première page"
                            >
                              <ChevronsLeft className='w-4 h-4' />
                            </Button>

                            {/* Page précédente */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => {
                                setCurrentPage(Math.max(0, currentPage - 1))
                              }}
                              disabled={currentPage === 0}
                              title="Page précédente"
                            >
                              <ChevronLeft className='w-4 h-4' />
                            </Button>

                            {/* Numéros de pages */}
                            <div className='flex items-center gap-1 mx-2'>
                              {(() => {
                                const pages = []
                                const maxVisible = 5
                                let startPage = Math.max(0, currentPage - Math.floor(maxVisible / 2))
                                let endPage = Math.min(totalPages - 1, startPage + maxVisible - 1)
                                
                                if (endPage - startPage < maxVisible - 1) {
                                  startPage = Math.max(0, endPage - maxVisible + 1)
                                }

                                if (startPage > 0) {
                                  pages.push(
                                    <Button
                                      key={0}
                                      variant={0 === currentPage ? 'default' : 'outline'}
                                      size='icon'
                                      onClick={() => setCurrentPage(0)}
                                      className='w-10'
                                    >
                                      1
                                    </Button>
                                  )
                                  if (startPage > 1) {
                                    pages.push(
                                      <span key='dots-start' className='px-2 text-muted-foreground'>
                                        ...
                                      </span>
                                    )
                                  }
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                  pages.push(
                                    <Button
                                      key={i}
                                      variant={i === currentPage ? 'default' : 'outline'}
                                      size='icon'
                                      onClick={() => setCurrentPage(i)}
                                      className='w-10'
                                    >
                                      {i + 1}
                                    </Button>
                                  )
                                }

                                if (endPage < totalPages - 1) {
                                  if (endPage < totalPages - 2) {
                                    pages.push(
                                      <span key='dots-end' className='px-2 text-muted-foreground'>
                                        ...
                                      </span>
                                    )
                                  }
                                  pages.push(
                                    <Button
                                      key={totalPages - 1}
                                      variant={totalPages - 1 === currentPage ? 'default' : 'outline'}
                                      size='icon'
                                      onClick={() => setCurrentPage(totalPages - 1)}
                                      className='w-10'
                                    >
                                      {totalPages}
                                    </Button>
                                  )
                                }

                                return pages
                              })()}
                            </div>

                            {/* Page suivante */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => {
                                setCurrentPage(
                                  Math.min(totalPages - 1, currentPage + 1)
                                )
                              }}
                              disabled={currentPage >= totalPages - 1}
                              title="Page suivante"
                            >
                              <ChevronRight className='w-4 h-4' />
                            </Button>

                            {/* Dernière page */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => setCurrentPage(totalPages - 1)}
                              disabled={currentPage >= totalPages - 1}
                              title="Dernière page"
                            >
                              <ChevronsRight className='w-4 h-4' />
                            </Button>
                          </div>

                          {/* Info page actuelle */}
                          <div className='text-sm text-muted-foreground min-w-[120px] text-right'>
                            Page {currentPage + 1} / {totalPages}
                          </div>
                        </div>

                        {/* Mobile: Layout simplifié */}
                        <div className='flex sm:hidden flex-col gap-3'>
                          {/* Info page actuelle en haut */}
                          <div className='text-sm text-muted-foreground text-center'>
                            Page {currentPage + 1} / {totalPages} • {totalArticles} article{totalArticles > 1 ? 's' : ''}
                          </div>

                          {/* Navigation compacte */}
                          <div className='flex items-center justify-center gap-2'>
                            {/* Première page */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => setCurrentPage(0)}
                              disabled={currentPage === 0}
                              className='h-9 w-9'
                            >
                              <ChevronsLeft className='w-4 h-4' />
                            </Button>

                            {/* Page précédente */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => {
                                setCurrentPage(Math.max(0, currentPage - 1))
                              }}
                              disabled={currentPage === 0}
                              className='h-9 w-9'
                            >
                              <ChevronLeft className='w-4 h-4' />
                            </Button>

                            {/* Numéros de pages compacts (max 3 sur mobile) */}
                            <div className='flex items-center gap-1'>
                              {(() => {
                                const pages = []
                                const maxVisible = 3
                                let startPage = Math.max(0, currentPage - 1)
                                let endPage = Math.min(totalPages - 1, startPage + maxVisible - 1)
                                
                                if (endPage - startPage < maxVisible - 1) {
                                  startPage = Math.max(0, endPage - maxVisible + 1)
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                  pages.push(
                                    <Button
                                      key={i}
                                      variant={i === currentPage ? 'default' : 'outline'}
                                      size='icon'
                                      onClick={() => setCurrentPage(i)}
                                      className='h-9 w-9 text-sm'
                                    >
                                      {i + 1}
                                    </Button>
                                  )
                                }

                                return pages
                              })()}
                            </div>

                            {/* Page suivante */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => {
                                setCurrentPage(
                                  Math.min(totalPages - 1, currentPage + 1)
                                )
                              }}
                              disabled={currentPage >= totalPages - 1}
                              className='h-9 w-9'
                            >
                              <ChevronRight className='w-4 h-4' />
                            </Button>

                            {/* Dernière page */}
                            <Button
                              variant='outline'
                              size='icon'
                              onClick={() => setCurrentPage(totalPages - 1)}
                              disabled={currentPage >= totalPages - 1}
                              className='h-9 w-9'
                            >
                              <ChevronsRight className='w-4 h-4' />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <NewArticleToast
        article={newArticleToast}
        onDismiss={() => {
          setNewArticleToast(null)
        }}
      />
    </DefaultLayout>
  )
}
