import * as React from 'react'
import * as RechartsPrimitive from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

import { cn } from '@/lib/utils'

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: '', dark: '.dark' } as const

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />')
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >['children']
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot='chart'
        data-chart={chartId}
        className={cn(
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme || config.color
  )

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ||
      itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .join('\n')}
}
`
          )
          .join('\n')
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<'div'> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: 'line' | 'dot' | 'dashed'
    nameKey?: string
    labelKey?: string
  }) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey || item?.dataKey || item?.name || 'value'}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === 'string'
        ? config[label as keyof typeof config]?.label || label
        : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cn('font-medium', labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return <div className={cn('font-medium', labelClassName)}>{value}</div>
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey
  ])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== 'dot'

  return (
    <div
      className={cn(
        'border-border/50 bg-background grid min-w-32 items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl',
        className
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className='grid gap-1.5'>
        {payload
          .filter(item => item.type !== 'none')
          .map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || 'value'}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color || item.payload.fill || item.color

            return (
              <div
                key={item.dataKey}
                className={cn(
                  '[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5',
                  indicator === 'dot' && 'items-center'
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn(
                            'shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)',
                            {
                              'h-2.5 w-2.5': indicator === 'dot',
                              'w-1': indicator === 'line',
                              'w-0 border-[1.5px] border-dashed bg-transparent':
                                indicator === 'dashed',
                              'my-0.5': nestLabel && indicator === 'dashed'
                            }
                          )}
                          style={
                            {
                              '--color-bg': indicatorColor,
                              '--color-border': indicatorColor
                            } as React.CSSProperties
                          }
                        />
                      )
                    )}
                    <div
                      className={cn(
                        'flex flex-1 justify-between leading-none',
                        nestLabel ? 'items-end' : 'items-center'
                      )}
                    >
                      <div className='grid gap-1.5'>
                        {nestLabel ? tooltipLabel : null}
                        <span className='text-muted-foreground'>
                          {itemConfig?.label || item.name}
                        </span>
                      </div>
                      {item.value && (
                        <span className='text-foreground font-mono font-medium tabular-nums'>
                          {item.value.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

const ChartLegend = RechartsPrimitive.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey
}: React.ComponentProps<'div'> &
  Pick<RechartsPrimitive.LegendProps, 'payload' | 'verticalAlign'> & {
    hideIcon?: boolean
    nameKey?: string
  }) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-4',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        className
      )}
    >
      {payload
        .filter(item => item.type !== 'none')
        .map(item => {
          const key = `${nameKey || item.dataKey || 'value'}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              key={item.value}
              className={cn(
                '[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3'
              )}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className='h-2 w-2 shrink-0 rounded-[2px]'
                  style={{
                    backgroundColor: item.color
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  if (typeof payload !== 'object' || payload === null) {
    return undefined
  }

  const payloadPayload =
    'payload' in payload &&
    typeof payload.payload === 'object' &&
    payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === 'string'
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string
  }

  return configLabelKey in config
    ? config[configLabelKey]
    : config[key as keyof typeof config]
}

interface HourlyPrice {
  timestamp: number
  price: number
}

interface AnalysisPoint {
  timestamp: number
  analysisId: string
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  article?: any  // Pour stocker l'article complet
}

interface IndexLineChartProps {
  hourlyPrices: HourlyPrice[]
  currentPrice?: number
  analyses?: AnalysisPoint[]
  startOfDay?: number
  endOfDay?: number
  onAnalysisClick?: (analysisId: string) => void
}

export default function IndexLineChart({ 
  hourlyPrices, 
  currentPrice,
  analyses = [],
  startOfDay,
  endOfDay,
  onAnalysisClick
}: IndexLineChartProps) {
  const findClosestPrice = (timestamp: number): number => {
    if (!hourlyPrices.length) return 0
    
    const closest = hourlyPrices.reduce((prev, curr) => {
      return Math.abs(curr.timestamp - timestamp) < Math.abs(prev.timestamp - timestamp) ? curr : prev
    })
    return closest.price
  }
  
  const chartData = (() => {
    if (!analyses.length || !startOfDay || !endOfDay) {
      return hourlyPrices.map(item => ({
        time: new Date(item.timestamp * 1000).toLocaleTimeString('fr-FR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        price: item.price,
        hasAnalysis: false,
        analysis: undefined,
        fullDate: new Date(item.timestamp * 1000).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'short'
        }),
        timestamp: item.timestamp
      }))
    }
    
    const now = Math.floor(Date.now() / 1000)
    const lastTimestamp = Math.min(endOfDay, now)
    
    const hoursElapsed = Math.floor((lastTimestamp - startOfDay) / 3600)
    
    const hourlyTimestamps: number[] = []
    for (let hour = 0; hour <= hoursElapsed; hour++) {
      hourlyTimestamps.push(startOfDay + (hour * 3600))
    }
    
    const validAnalyses = analyses.filter(a => a.timestamp <= lastTimestamp)
    const allTimestamps = [
      ...hourlyTimestamps,
      ...validAnalyses.map(a => a.timestamp)
    ].sort((a, b) => a - b)
    
    const uniqueTimestamps = Array.from(new Set(allTimestamps))
    
    return uniqueTimestamps.map((timestamp) => {
      const analysis = validAnalyses.find(a => a.timestamp === timestamp)
      
      return {
        time: new Date(timestamp * 1000).toLocaleTimeString('fr-FR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        price: findClosestPrice(timestamp),
        hasAnalysis: !!analysis,
        analysis: analysis,
        fullDate: new Date(timestamp * 1000).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'short'
        }),
        timestamp: timestamp
      }
    })
  })()

  // Déterminer la couleur en fonction de la variation
  const priceColor = (currentPrice && hourlyPrices.length > 0)
    ? (currentPrice >= hourlyPrices[0].price ? "#22c55e" : "#ef4444")
    : "#8884d8"

  return (
    <ChartContainer
      config={{
        price: {
          label: "Prix de vente médians",
          color: priceColor,
        },
      }}
      className="h-[200px] w-full"
    >
      <RechartsPrimitive.AreaChart data={chartData}>
        <defs>
          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={priceColor} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={priceColor} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" opacity={0.1} />
        <RechartsPrimitive.XAxis 
          dataKey="time"
          tick={{ fontSize: 10 }}
          interval="preserveStartEnd"
        />
        <RechartsPrimitive.YAxis 
          tick={{ fontSize: 10 }}
          tickFormatter={(value) => `${value.toFixed(2)}€`}
          domain={['auto', 'auto']}
        />
        <ChartTooltip 
          content={(props) => {
            const { active, payload } = props
            if (!active || !payload || !payload[0]) return null
            
            const data = payload[0].payload
            const analysis = data.analysis
            
            if (analysis) {
              const sentimentColor = 
                analysis.sentiment === 'POSITIVE' ? '#22c55e' :
                analysis.sentiment === 'NEGATIVE' ? '#ef4444' : '#6b7280'
              
              const SentimentIcon = 
                analysis.sentiment === 'POSITIVE' ? TrendingUp :
                analysis.sentiment === 'NEGATIVE' ? TrendingDown : Minus
              
              return (
                <div className="bg-background border border-border rounded-lg shadow-lg p-3 max-w-xs">
                  <div className="flex items-center gap-2 mb-2">
                    <SentimentIcon 
                      size={18} 
                      style={{ color: sentimentColor }}
                      strokeWidth={2.5}
                    />
                    <span 
                      className="font-semibold text-sm"
                      style={{ color: sentimentColor }}
                    >
                      {analysis.sentiment}
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="text-muted-foreground">
                      {data.fullDate} - {data.time}
                    </div>
                    <div className="font-mono font-bold">
                      {Number(data.price).toLocaleString('fr-FR', { 
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2 
                      })}€
                    </div>
                    <div className="pt-2 border-t border-border">
                      <div className="font-medium text-foreground">Analysis ID:</div>
                      <div className="text-muted-foreground font-mono text-[10px]">
                        {analysis.analysisId}
                      </div>
                    </div>
                  </div>
                </div>
              )
            }
            
            return (
              <div className="bg-background border border-border rounded-lg shadow-lg p-2">
                <div className="text-xs text-muted-foreground mb-1">
                  {data.fullDate} - {data.time}
                </div>
                <div className="font-mono font-bold text-sm">
                  {Number(data.price).toLocaleString('fr-FR', { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2 
                  })}€
                </div>
              </div>
            )
          }}
        />
        <RechartsPrimitive.Area
          type="monotone"
          dataKey="price"
          stroke={priceColor}
          strokeWidth={2}
          fill="url(#colorPrice)"
          animationDuration={1000}
          dot={(props: any) => {
            const { cx, cy, payload } = props
            
            if (payload?.hasAnalysis && payload?.analysis) {
              const sentiment = payload.analysis.sentiment
              const iconColor = 
                sentiment === 'POSITIVE' ? '#22c55e' :
                sentiment === 'NEGATIVE' ? '#ef4444' : '#6b7280'
              
              let IconComponent
              if (sentiment === 'POSITIVE') {
                IconComponent = TrendingUp
              } else if (sentiment === 'NEGATIVE') {
                IconComponent = TrendingDown
              } else {
                IconComponent = Minus
              }
              
              const handleClick = () => {
                console.log('Bubble clicked!', payload.analysis.analysisId)
                if (onAnalysisClick) {
                  onAnalysisClick(payload.analysis.analysisId)
                }
              }

              return (
                <g 
                  key={`analysis-${cx}-${cy}`}
                  style={{ cursor: onAnalysisClick ? 'pointer' : 'default' }}
                  className="hover:opacity-80 transition-opacity"
                >
                  {/* Cercle de fond avec halo */}
                  <circle cx={cx} cy={cy} r={12} fill={iconColor} opacity={0.2} />
                  <circle cx={cx} cy={cy} r={10} fill="white" stroke={iconColor} strokeWidth={2} />
                  {/* Cercle invisible cliquable par-dessus */}
                  <circle 
                    cx={cx} 
                    cy={cy} 
                    r={15} 
                    fill="transparent" 
                    style={{ cursor: onAnalysisClick ? 'pointer' : 'default' }}
                    onClick={handleClick}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                  {/* Icône centrée */}
                  <foreignObject x={cx - 8} y={cy - 8} width={16} height={16} style={{ pointerEvents: 'none' }}>
                    <IconComponent 
                      size={16} 
                      color={iconColor}
                      style={{ display: 'block' }}
                    />
                  </foreignObject>
                </g>
              )
            }
            
            return <circle cx={cx} cy={cy} r={0} fill="transparent" />
          }}
          activeDot={(props: any) => {
            const { cx, cy, payload } = props
            if (payload?.hasAnalysis) {
              return <circle cx={cx} cy={cy} r={0} fill="transparent" />
            }
            return (
              <circle 
                cx={cx} 
                cy={cy} 
                r={6} 
                fill={priceColor}
                stroke="#fff"
                strokeWidth={2}
              />
            )
          }}
        />
      </RechartsPrimitive.AreaChart>
    </ChartContainer>
  );
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle
}
