import { AlertCircle, TrendingUp } from 'lucide-react'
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

interface RiskLevelsChartProps {
  metrics: MetricsBo
  className?: string
}

const chartConfig = {
  articles: {
    label: 'Articles'
  },
  high: {
    label: 'High/Critical',
    color: 'hsl(0 84% 60%)'
  },
  medium: {
    label: 'Medium',
    color: 'hsl(36 100% 50%)'
  },
  low: {
    label: 'Low',
    color: 'hsl(142 76% 36%)'
  }
} satisfies ChartConfig

export function RiskLevelsChart({ metrics, className }: RiskLevelsChartProps) {
  const riskData = [
    {
      level: 'high',
      articles: metrics.totalHighUrgencyArticles,
      fill: 'var(--color-high)'
    },
    {
      level: 'medium',
      articles: metrics.totalMediumUrgencyArticles,
      fill: 'var(--color-medium)'
    },
    {
      level: 'low',
      articles: metrics.totalLowUrgencyArticles,
      fill: 'var(--color-low)'
    }
  ]

  const total = riskData.reduce((sum, item) => sum + item.articles, 0)

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <AlertCircle className='w-5 h-5' />
          Risk Level Distribution
        </CardTitle>
        <CardDescription>
          Risk assessment across {total.toLocaleString()} analyzed articles
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          <div className='text-center p-4 bg-muted rounded-lg'>
            <div className='text-sm font-medium text-muted-foreground mb-1'>
              Average Risk Score
            </div>
            <div className='text-3xl font-bold'>
              {metrics.avgRiskScore.toFixed(2)}%
            </div>
          </div>

          <ChartContainer config={chartConfig}>
            <BarChart accessibilityLayer data={riskData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='level'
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
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey='articles' strokeWidth={2} radius={8} />
            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
      <CardFooter className='flex-col gap-2 text-sm'>
        <div className='grid grid-cols-3 gap-4 w-full'>
          {riskData.map(item => {
            const percentage = ((item.articles / total) * 100).toFixed(1)
            const config = chartConfig[item.level as keyof typeof chartConfig]
            return (
              <div key={item.level} className='text-center space-y-1'>
                <div className='text-2xl font-bold'>
                  {item.articles.toLocaleString()}
                </div>
                <div className='text-xs text-muted-foreground'>
                  {config.label}
                </div>
                <div className='text-xs font-medium flex items-center justify-center gap-1'>
                  <TrendingUp className='w-3 h-3' />
                  {percentage}%
                </div>
              </div>
            )
          })}
        </div>
      </CardFooter>
    </Card>
  )
}
