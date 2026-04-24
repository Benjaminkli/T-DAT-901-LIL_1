import { TrendingUp } from 'lucide-react'
import { Label, Pie, PieChart } from 'recharts'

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

interface SentimentDistributionProps {
  metrics: MetricsBo
}

const chartConfig = {
  articles: {
    label: 'Articles'
  },
  positive: {
    label: 'Positive',
    color: 'hsl(142 76% 36%)'
  },
  negative: {
    label: 'Negative',
    color: 'hsl(0 84% 60%)'
  },
  neutral: {
    label: 'Neutral',
    color: 'hsl(215 20% 65%)'
  }
} satisfies ChartConfig

export function SentimentDistribution({ metrics }: SentimentDistributionProps) {
  const sentimentData = [
    {
      sentiment: 'positive',
      articles: metrics.totalPositiveArticles,
      fill: 'var(--color-positive)'
    },
    {
      sentiment: 'negative',
      articles: metrics.totalNegativeArticles,
      fill: 'var(--color-negative)'
    },
    {
      sentiment: 'neutral',
      articles: metrics.totalNeutralArticles,
      fill: 'var(--color-neutral)'
    }
  ]

  const total = sentimentData.reduce((sum, item) => sum + item.articles, 0)

  return (
    <Card className='flex flex-col'>
      <CardHeader className='items-center pb-0'>
        <CardTitle>Sentiment Distribution</CardTitle>
        <CardDescription>Breakdown of article sentiments</CardDescription>
      </CardHeader>
      <CardContent className='flex-1 pb-0'>
        <ChartContainer
          config={chartConfig}
          className='mx-auto aspect-square max-h-[300px]'
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={sentimentData}
              dataKey='articles'
              nameKey='sentiment'
              innerRadius={60}
              strokeWidth={5}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor='middle'
                        dominantBaseline='middle'
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className='fill-foreground text-3xl font-bold'
                        >
                          {total.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className='fill-muted-foreground'
                        >
                          Analysis
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className='flex-col gap-2 text-sm'>
        <div className='grid grid-cols-3 gap-4 w-full'>
          {sentimentData.map(item => {
            const percentage = ((item.articles / total) * 100).toFixed(1)
            return (
              <div key={item.sentiment} className='text-center space-y-1'>
                <div className='text-2xl font-bold'>
                  {item.articles.toLocaleString()}
                </div>
                <div className='text-xs text-muted-foreground capitalize'>
                  {item.sentiment}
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
