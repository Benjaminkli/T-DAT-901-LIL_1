import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { ExternalLink, TrendingDown, TrendingUp } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import type { Analysis, Article } from '@/types/api'

interface ArticleCardProps {
  article: Article
  analysis?: Analysis
  onViewAnalysis?: () => void
  index?: number
}

export function ArticleCard({
  article,
  analysis,
  onViewAnalysis,
  index = 0
}: ArticleCardProps) {
  const publishedDate = format(
    new Date(article.publishedAt * 1000),
    'dd MMM yyyy HH:mm'
  )

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'POSITIVE':
        return 'text-green-600 bg-green-100 dark:bg-green-950 dark:text-green-400'
      case 'NEGATIVE':
        return 'text-red-600 bg-red-100 dark:bg-red-950 dark:text-red-400'
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-400'
    }
  }

  const getRiskColor = (urgency: string) => {
    switch (urgency) {
      case 'CRITICAL':
        return 'text-red-700 bg-red-200 dark:bg-red-950 dark:text-red-300'
      case 'HIGH':
        return 'text-orange-700 bg-orange-200 dark:bg-orange-950 dark:text-orange-300'
      case 'MEDIUM':
        return 'text-yellow-700 bg-yellow-200 dark:bg-yellow-950 dark:text-yellow-300'
      case 'LOW':
        return 'text-green-700 bg-green-200 dark:bg-green-950 dark:text-green-300'
      default:
        return 'text-gray-700 bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className='hover:shadow-lg transition-all duration-300 hover:border-blue-500/50 overflow-hidden'>
        <CardHeader>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex-1 space-y-2'>
              <div className='flex items-center gap-2 flex-wrap'>
                <Badge
                  variant='outline'
                  className='border-blue-500/30 bg-blue-500/10'
                >
                  {article.source}
                </Badge>
                <span className='text-xs text-muted-foreground'>
                  {publishedDate}
                </span>
              </div>
              <CardTitle className='text-lg line-clamp-2'>
                <a
                  href={article.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='hover:text-blue-500 transition-colors flex items-center gap-2 group'
                >
                  {article.title}
                  <ExternalLink className='w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform' />
                </a>
              </CardTitle>
              <CardDescription className='line-clamp-3'>
                {article.summary}
              </CardDescription>
            </div>
            {article.images[0] && (
              <motion.img
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.2 }}
                src={article.images[0]}
                alt={article.title}
                className='w-24 h-24 object-cover rounded-md'
              />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            {article.tags.length > 0 && (
              <div className='flex items-center gap-2 flex-wrap'>
                {article.tags.slice(0, 5).map((tag, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + idx * 0.02 }}
                  >
                    <Badge variant='secondary' className='text-xs'>
                      {tag}
                    </Badge>
                  </motion.div>
                ))}
                {article.tags.length > 5 && (
                  <span className='text-xs text-muted-foreground'>
                    +{article.tags.length - 5} more
                  </span>
                )}
              </div>
            )}

            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className='flex items-center gap-3 pt-2 border-t flex-wrap'
              >
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-medium'>Sentiment:</span>
                  <Badge
                    className={getSentimentColor(analysis.sentiment.sentiment)}
                  >
                    {analysis.sentiment.overallSentiment > 0 ? (
                      <TrendingUp className='w-3 h-3 mr-1' />
                    ) : (
                      <TrendingDown className='w-3 h-3 mr-1' />
                    )}
                    {analysis.sentiment.sentiment}{' '}
                    {(analysis.sentiment.overallSentiment * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-medium'>Risk:</span>
                  <Badge className={getRiskColor(analysis.risk.urgencyLevel)}>
                    {analysis.risk.urgencyLevel}
                  </Badge>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={onViewAnalysis}
                  className='ml-auto hover:bg-blue-500/10 hover:border-blue-500/50 transition-colors'
                >
                  View Analysis
                </Button>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
