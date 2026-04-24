import { TrendingDown, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'
import type { MetricsBo } from '@/types/api'

interface PolarityChartProps {
  metrics: MetricsBo
}

const chartConfig = {
  score: {
    label: 'Score'
  },
  positive: {
    label: 'Positive',
    color: 'hsl(142 76% 36%)'
  },
  negative: {
    label: 'Negative',
    color: 'hsl(0 84% 60%)'
  }
} satisfies ChartConfig

export function PolarityChart({ metrics }: PolarityChartProps) {
  const polarityData = [
    {
      polarity: 'positive',
      score: Math.abs(metrics.polarityPositiveScore * 100),
      displayValue: metrics.polarityPositiveScore,
      fill: 'var(--color-positive)'
    },
    {
      polarity: 'negative',
      score: Math.abs(metrics.polarityNegativeScore * 100),
      displayValue: metrics.polarityNegativeScore,
      fill: 'var(--color-negative)'
    }
  ]

  const netPolarity =
    metrics.polarityPositiveScore + metrics.polarityNegativeScore
  const isPositive = netPolarity > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          {isPositive ? (
            <TrendingUp className='w-5 h-5 text-green-600' />
          ) : (
            <TrendingDown className='w-5 h-5 text-red-600' />
          )}
          Market Polarity Analysis
        </CardTitle>
        <CardDescription>
          Overall sentiment polarity across analyzed articles
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-6'>
          {/* Net Polarity Score */}
          <div className='text-center p-4 bg-muted rounded-lg'>
            <div className='text-sm font-medium text-muted-foreground mb-1'>
              Net Polarity Score
            </div>
            <div
              className={`text-3xl font-bold ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {netPolarity > 0 ? '+' : ''}
              {(netPolarity * 100).toFixed(2)}%
            </div>
            <div className='text-xs text-muted-foreground mt-1'>
              {isPositive ? 'Bullish Market' : 'Bearish Market'}
            </div>
          </div>

          {/* Bar Chart */}
          <ChartContainer config={chartConfig}>
            <BarChart accessibilityLayer data={polarityData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='polarity'
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={value => {
                  const key = value as keyof typeof chartConfig
                  return String(chartConfig[key].label || value)
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(_value, _name, item: unknown) => {
                      const payload = item as {
                        payload: { displayValue: number }
                      }
                      return `${(payload.payload.displayValue * 100).toFixed(2)}%`
                    }}
                  />
                }
              />
              <Bar dataKey='score' strokeWidth={2} radius={8} />
            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
      <CardFooter className='flex-col gap-2 text-sm'>
        <div className='grid grid-cols-2 gap-4 w-full'>
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='text-sm font-medium text-green-600'>
                Positive
              </span>
              <TrendingUp className='w-4 h-4 text-green-600' />
            </div>
            <div className='text-2xl font-bold'>
              {(Math.abs(metrics.polarityPositiveScore) * 100).toFixed(2)}%
            </div>
            <div className='text-xs text-muted-foreground'>
              {metrics.totalPositiveArticles.toLocaleString()} articles
            </div>
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='text-sm font-medium text-red-600'>Negative</span>
              <TrendingDown className='w-4 h-4 text-red-600' />
            </div>
            <div className='text-2xl font-bold'>
              {(Math.abs(metrics.polarityNegativeScore) * 100).toFixed(2)}%
            </div>
            <div className='text-xs text-muted-foreground'>
              {metrics.totalNegativeArticles.toLocaleString()} articles
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
