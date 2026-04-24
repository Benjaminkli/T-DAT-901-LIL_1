import { Activity, TrendingUp } from 'lucide-react'

import { AnimatedNumber } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import type { MetricsBo } from '@/types/api'

interface RealTimeMetricsProps {
  readonly metrics: MetricsBo
  readonly connected: boolean
}

export function RealTimeMetrics({ metrics, connected }: RealTimeMetricsProps) {
  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle className='flex items-center gap-2'>
            <Activity className='w-5 h-5' />
            Pipeline Activity
          </CardTitle>
          <Badge
            variant='outline'
            className='ml-auto border-green-500/30 text-green-400'
          >
            <span className='w-2 h-2 bg-green-400 rounded-full animate-pulse mr-1' />
            {connected ? 'Live' : 'Disconnected'}
          </Badge>
        </div>
        <CardDescription>Real-time analysis pipeline metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          <div className='space-y-2'>
            <span className='text-sm font-medium text-muted-foreground'>
              Total Articles
            </span>
            <div className='text-3xl font-bold'>
              <AnimatedNumber value={metrics.totalArticles} />
            </div>
            <div className='text-xs text-muted-foreground'>in the pipeline</div>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium text-muted-foreground'>
              Analysis Progress
            </span>
            <div className='text-3xl font-bold'>
              <AnimatedNumber
                value={
                  metrics.totalArticles > 0
                    ? Math.min(
                        (metrics.nbOfArticlesAnalysed / metrics.totalArticles) *
                          100,
                        100
                      )
                    : 0
                }
                decimals={1}
                suffix='%'
              />
            </div>
            <div className='text-xs text-muted-foreground'>
              <AnimatedNumber value={metrics.nbOfArticlesAnalysed} />{' '}
              {metrics.nbOfArticlesAnalysed > metrics.totalArticles
                ? 'analyses'
                : `of ${String(metrics.totalArticles)}`}
            </div>
          </div>

          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <Activity className='w-4 h-4 text-muted-foreground' />
              <span className='text-sm font-medium text-muted-foreground'>
                Last Hour
              </span>
            </div>
            <div className='text-3xl font-bold'>
              <AnimatedNumber value={metrics.articlesLastHour} />
            </div>
            <div className='text-xs text-muted-foreground flex items-center gap-1'>
              {metrics.articlesLastHour > 0 && (
                <>
                  <TrendingUp className='w-3 h-3 text-green-600' />
                  <span className='text-green-600'>
                    +<AnimatedNumber value={metrics.articlesLastHour} /> new
                    articles
                  </span>
                </>
              )}
              {metrics.articlesLastHour === 0 && <span>No new articles</span>}
            </div>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium text-muted-foreground'>
              Total Cryptos
            </span>
            <div className='text-3xl font-bold'>
              <AnimatedNumber value={metrics.totalCryptos} />
            </div>
            <div className='text-xs text-muted-foreground'>
              cryptocurrencies tracked
            </div>
          </div>
        </div>

        {metrics.topCryptos.length > 0 && (
          <div className='mt-6 pt-6 border-t'>
            <h4 className='text-sm font-medium mb-3'>
              Trending Cryptocurrencies
            </h4>
            <div className='flex flex-wrap gap-2'>
              {metrics.topCryptos.slice(0, 10).map((crypto, index) => (
                <Badge key={index} variant='outline' className='font-mono'>
                  {crypto}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
