import { TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import type { MarketSignalDetailed } from '@/types/api'

interface SignalsChartProps {
  signals: MarketSignalDetailed[]
  className?: string
}

const chartConfig = {
  confidence: {
    label: 'Confidence',
    color: 'hsl(var(--chart-1))'
  },
  avgLine: {
    label: 'Average',
    color: 'hsl(var(--chart-2))'
  }
} satisfies ChartConfig

const getSignalColor = (type: string): string => {
  const typeUpper = type.toUpperCase()
  if (typeUpper === 'PRICE_TARGET') return '#22c55e' // green
  if (typeUpper === 'PERCENTAGE_MOVE') return '#3b82f6' // blue
  if (typeUpper === 'VOLUME_SPIKE') return '#f59e0b' // amber
  if (typeUpper === 'ABSOLUTE') return '#8b5cf6' // purple
  return '#6b7280' // gray
}

export function SignalsChart({ signals, className }: SignalsChartProps) {
  const { chartData, bullishCount, bearishCount, avgConfidence } =
    useMemo(() => {
      if (signals.length === 0) {
        return {
          chartData: [],
          bullishCount: 0,
          bearishCount: 0,
          avgConfidence: 0
        }
      }

      // Group signals by type and calculate statistics
      const signalGroups: Record<
        string,
        {
          count: number
          totalConfidence: number
          signals: MarketSignalDetailed[]
        }
      > = {}

      for (const signal of signals) {
        const type = signal.type as string
        if (!(type in signalGroups)) {
          signalGroups[type] = { count: 0, totalConfidence: 0, signals: [] }
        }
        signalGroups[type].count++
        signalGroups[type].totalConfidence += signal.confidence
        signalGroups[type].signals.push(signal)
      }

      const data = Object.entries(signalGroups).map(([type, group]) => ({
        type: type.replaceAll('_', ' '),
        rawType: type,
        count: group.count,
        confidence: (group.totalConfidence / group.count) * 100,
        fill: getSignalColor(type)
      }))

      const bullish = signals.filter(
        s => s.type === 'PRICE_TARGET' || s.type === 'PERCENTAGE_MOVE'
      ).length

      const bearish = signals.filter(s => s.type === 'VOLUME_SPIKE').length

      const totalConfidence = signals.reduce((sum, s) => sum + s.confidence, 0)
      const avg = (totalConfidence / signals.length) * 100

      return {
        chartData: data,
        bullishCount: bullish,
        bearishCount: bearish,
        avgConfidence: avg
      }
    }, [signals])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <span>Market Signals Distribution</span>
          <div className='flex gap-4 text-sm font-normal'>
            {bullishCount > 0 && (
              <span className='flex items-center gap-1 text-green-500'>
                <TrendingUp className='w-4 h-4' />
                {bullishCount}
              </span>
            )}
            {bearishCount > 0 && (
              <span className='flex items-center gap-1 text-amber-500'>
                <TrendingDown className='w-4 h-4' />
                {bearishCount}
              </span>
            )}
          </div>
        </CardTitle>
        <CardDescription>
          {signals.length > 0
            ? `Analysis of ${String(signals.length)} market signal${signals.length > 1 ? 's' : ''} with ${avgConfidence.toFixed(1)}% avg confidence`
            : 'No signals detected'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className='flex items-center justify-center h-64 text-muted-foreground'>
            <div className='text-center'>
              <TrendingUp className='w-12 h-12 mx-auto mb-2 opacity-30' />
              <p>No market signals available</p>
            </div>
          </div>
        ) : (
          <div className='space-y-4'>
            <ChartContainer config={chartConfig} className='h-[250px] w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray='3 3' vertical={false} />
                  <XAxis
                    dataKey='type'
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    fontSize={12}
                    angle={-15}
                    textAnchor='end'
                    height={60}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={12}
                    label={{
                      value: 'Confidence %',
                      angle: -90,
                      position: 'insideLeft',
                      style: { fontSize: 11 }
                    }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null

                      const data = payload[0].payload as {
                        type: string
                        count: number
                        confidence: number
                        fill: string
                      }

                      return (
                        <div className='rounded-lg border bg-background p-2 shadow-sm'>
                          <div className='grid gap-2'>
                            <div className='flex flex-col'>
                              <span className='text-[0.70rem] uppercase text-muted-foreground'>
                                {data.type}
                              </span>
                              <span className='font-bold text-muted-foreground'>
                                {data.count} signal{data.count > 1 ? 's' : ''}
                              </span>
                              <span
                                className='font-bold'
                                style={{ color: data.fill }}
                              >
                                {data.confidence.toFixed(1)}% confidence
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    }}
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }}
                  />
                  <Bar
                    dataKey='confidence'
                    radius={[8, 8, 0, 0]}
                    maxBarSize={60}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${String(index)}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>

            <div className='grid grid-cols-2 gap-4 pt-2 border-t'>
              {chartData.map(item => (
                <div
                  key={`stat-${item.type}`}
                  className='flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors'
                >
                  <div
                    className='w-3 h-3 rounded-full'
                    style={{ backgroundColor: item.fill }}
                  />
                  <div className='flex-1 min-w-0'>
                    <div className='text-xs font-medium text-muted-foreground truncate'>
                      {item.type}
                    </div>
                    <div className='flex items-baseline gap-2'>
                      <div className='text-xl font-bold'>{item.count}</div>
                      <div className='text-xs text-muted-foreground'>
                        {item.confidence.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
