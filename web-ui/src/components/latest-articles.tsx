import { formatInTimeZone } from 'date-fns-tz'
import { ExternalLink, FileText } from 'lucide-react'
import { memo, useCallback, useEffect, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { useWebsocket } from '@/hooks/websocket'
import type { Article, ArticleBo } from '@/types/api'

const PARIS_TZ = 'Europe/Paris'
const MAX_ARTICLES = 3
const MAX_VISIBLE_TICKERS = 3

const transformArticle = (data: ArticleBo): Article => ({
  ...data
})

const ArticleItem = memo(({ article }: { article: Article }) => {
  const hasMoreTickers = article.tickers.length > MAX_VISIBLE_TICKERS
  const visibleTickers = article.tickers.slice(0, MAX_VISIBLE_TICKERS)
  const remainingCount = article.tickers.length - MAX_VISIBLE_TICKERS

  return (
    <div className='group p-4 rounded-lg border border-border/50 hover:border-blue-500/50 transition-all hover:bg-blue-950/10 space-y-2'>
      <div className='flex items-start justify-between gap-2'>
        <h4 className='font-semibold text-sm line-clamp-2 group-hover:text-blue-400 transition-colors'>
          {article.title}
        </h4>
        <a
          href={article.url}
          target='_blank'
          rel='noopener noreferrer'
          className='shrink-0 text-muted-foreground hover:text-blue-400 transition-colors'
          aria-label='Open article in new tab'
        >
          <ExternalLink className='w-4 h-4' />
        </a>
      </div>

      <p className='text-xs text-muted-foreground line-clamp-2'>
        {article.summary}
      </p>

      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-1 flex-wrap'>
          {visibleTickers.map(ticker => (
            <Badge
              key={ticker}
              variant='outline'
              className='text-xs border-blue-500/30 text-blue-400'
            >
              {ticker}
            </Badge>
          ))}
          {hasMoreTickers && (
            <Badge variant='outline' className='text-xs'>
              +{remainingCount}
            </Badge>
          )}
        </div>

        <span className='text-xs text-muted-foreground whitespace-nowrap'>
          {formatInTimeZone(
            new Date(article.publishedAt * 1000),
            PARIS_TZ,
            'dd/MM HH:mm'
          )}
        </span>
      </div>
    </div>
  )
})

ArticleItem.displayName = 'ArticleItem'

const LoadingSkeleton = () => (
  <div className='space-y-3'>
    {Array.from({ length: MAX_ARTICLES }).map((_, idx) => (
      <div key={idx} className='p-4 rounded-lg border space-y-2'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-3 w-3/4' />
        <Skeleton className='h-3 w-1/2' />
      </div>
    ))}
  </div>
)

const EmptyState = () => (
  <div className='text-center py-8 text-muted-foreground'>
    <FileText className='w-12 h-12 mx-auto mb-2 opacity-50' />
    <p className='text-sm'>No articles available</p>
  </div>
)

export function LatestArticles({ className }: { className?: string }) {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const { isConnected, subscribe } = useWebsocket()

  useEffect(() => {
    const loadInitialArticles = async () => {
      try {
        setLoading(true)
        const { api } = await import('@/services/api')
        const initialArticles = await api.getLatestArticles(MAX_ARTICLES)
        const sortedArticles = initialArticles.sort(
          (a, b) => b.publishedAt - a.publishedAt
        )
        setArticles(sortedArticles)
      } catch (error) {
        console.error('Failed to load initial articles:', error)
      } finally {
        setLoading(false)
      }
    }

    void loadInitialArticles()
  }, [])

  const handleNewArticle = useCallback((message: string) => {
    try {
      const data = JSON.parse(message) as ArticleBo
      const newArticle = transformArticle(data)

      setArticles(prev => [newArticle, ...prev.slice(0, MAX_ARTICLES - 1)])
      console.log('Received new article:', data)
    } catch (error) {
      console.error('Error parsing article:', error)
    }
  }, [])

  useEffect(() => {
    if (!isConnected) return

    console.log('WebSocket connected, subscribing to new articles...')
    const subscription = subscribe('/topic/new-article', handleNewArticle)

    return () => {
      subscription?.unsubscribe()
    }
  }, [isConnected, subscribe, handleNewArticle])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-lg'>
          <FileText className='w-5 h-5 text-blue-400' />
          Latest Articles
          {isConnected && (
            <Badge
              variant='outline'
              className='ml-auto border-green-500/30 text-green-400'
            >
              <span className='w-2 h-2 bg-green-400 rounded-full animate-pulse mr-1' />
              Live
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && <LoadingSkeleton />}

        {!loading && articles.length === 0 && <EmptyState />}

        {!loading && articles.length > 0 && (
          <ScrollArea className='h-[400px] lg:pr-4'>
            <div className='space-y-3'>
              {articles.map(article => (
                <ArticleItem key={article.articleId} article={article} />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
