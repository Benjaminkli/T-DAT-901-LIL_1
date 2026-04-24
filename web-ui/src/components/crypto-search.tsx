import { AnimatePresence, motion } from 'framer-motion'
import { Search, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useWebsocket } from '@/hooks/websocket'
import { marketDataService } from '@/services'
import api from '@/services/api'
import type {
  AnalysisWithArticleInfo,
  MarketDataInterval,
  MarketDataResponse
} from '@/types/api'

import { CustomTooltip } from './ui/tooltip'

export type MarketRange = 'TODAY' | 'WEEK' | 'MONTH'

const rangeConfig: Record<
  MarketRange,
  { days: number; interval: MarketDataInterval; label: string }
> = {
  TODAY: {
    days: 1,
    interval: 'FIFTEEN_MINUTES',
    label: 'Today'
  },
  WEEK: {
    days: 7,
    interval: 'HOUR',
    label: 'Last 7 days'
  },
  MONTH: {
    days: 30,
    interval: 'DAY',
    label: 'Last 30 days'
  }
}

export function CryptoSearch() {
  const [cryptos, setCryptos] = useState<string[]>([])
  const [searchInput, setSearchInput] = useState('')
  const [marketData, setMarketData] = useState<MarketDataResponse[] | null>(
    null
  )
  const [lastCandle, setLastCandle] = useState<MarketDataResponse | null>(null)
  const [articles, setArticles] = useState<AnalysisWithArticleInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [range, setRange] = useState<MarketRange>('TODAY')
  const [tooltipData, setTooltipData] = useState<{
    analyses: AnalysisWithArticleInfo[]
    price: number
    timestamp: string
    x: number
    y: number
  } | null>(null)
  const [isTooltipHovered, setIsTooltipHovered] = useState(false)

  const { isConnected, subscribe } = useWebsocket()

  useEffect(() => {
    void fetchCryptos()
  }, [])

  useEffect(() => {
    if (searchInput) {
      void handleSearch(searchInput)
    }
  }, [searchInput, range])

  useEffect(() => {
    if (!isConnected || !searchInput) return

    const subscription = subscribe('/topic/market-data', (message: string) => {
      try {
        const newMarketData = JSON.parse(message) as MarketDataResponse
        console.log('[WebSocket] Market data received:', newMarketData)

        if (newMarketData.symbol === searchInput) {
          console.log(
            '[WebSocket] Market data matches current crypto:',
            searchInput
          )
          setMarketData(prevData => {
            if (!prevData) return prevData

            const now = new Date()
            let startOfPeriod: Date

            if (range === 'TODAY') {
              startOfPeriod = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate(),
                0,
                0,
                0,
                0
              )
            } else if (range === 'WEEK') {
              startOfPeriod = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - 6,
                0,
                0,
                0,
                0
              )
            } else {
              startOfPeriod = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - 29,
                0,
                0,
                0,
                0
              )
            }

            const filteredData = prevData.filter(d => {
              const candleTime = new Date(d.timestamp ?? 0)
              return candleTime >= startOfPeriod
            })

            const lastPoint = filteredData.at(-1) as MarketDataResponse

            if (lastPoint.closePrice == null) {
              filteredData.pop()
            }

            filteredData.push(newMarketData)

            return filteredData
          })

          setLastCandle(newMarketData)
        }
      } catch (err) {
        console.error('Error processing market data update:', err)
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [isConnected, subscribe, searchInput, range])

  useEffect(() => {
    if (!isConnected || !searchInput) return

    const subscription = subscribe('/topic/analysis', (message: string) => {
      try {
        const analysisDoc = JSON.parse(message) as {
          analysisId: string
          articleId: string
          sentiment: unknown
          cryptos: { entities: string[] }
          timestamp: number
        }

        const cryptoEntities = analysisDoc.cryptos.entities
        const matchesCrypto = cryptoEntities.some(
          (entity: string) => entity.toLowerCase() === searchInput.toLowerCase()
        )

        if (matchesCrypto) {
          const now = new Date()
          let startOfPeriod: Date

          if (range === 'TODAY') {
            startOfPeriod = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate(),
              0,
              0,
              0,
              0
            )
          } else if (range === 'WEEK') {
            startOfPeriod = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate() - 6,
              0,
              0,
              0,
              0
            )
          } else {
            startOfPeriod = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate() - 29,
              0,
              0,
              0,
              0
            )
          }

          const analysisTime = new Date(analysisDoc.timestamp * 1000)

          if (analysisTime >= startOfPeriod) {
            const analysisForDisplay: AnalysisWithArticleInfo = {
              analysisId: analysisDoc.analysisId,
              articleId: analysisDoc.articleId,
              timestamp: analysisDoc.timestamp,
              sentiment:
                analysisDoc.sentiment as AnalysisWithArticleInfo['sentiment']
            }

            setArticles(prevArticles => {
              const exists = prevArticles.some(
                a => a.analysisId === analysisDoc.analysisId
              )
              if (exists) return prevArticles

              return [...prevArticles, analysisForDisplay]
            })
          }
        }
      } catch (err) {
        console.error('Error processing analysis update:', err)
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [isConnected, subscribe, searchInput, range])

  const fetchCryptos = async () => {
    try {
      const data = await api.getAllCryptos()
      setCryptos(data.sort())
    } catch {
      setError('Failed to fetch crypto list')
    }
  }

  const handleSearch = async (symbol: string) => {
    if (!symbol) return
    setLoading(true)
    setError(null)
    try {
      const response = await marketDataService.getMarketData(
        symbol,
        rangeConfig[range].days,
        rangeConfig[range].interval
      )

      const now = new Date()
      let startOfPeriod: Date

      if (range === 'TODAY') {
        startOfPeriod = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          0,
          0,
          0,
          0
        )
      } else if (range === 'WEEK') {
        startOfPeriod = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 6,
          0,
          0,
          0,
          0
        )
      } else {
        startOfPeriod = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 29,
          0,
          0,
          0,
          0
        )
      }

      const completeData = fillMissingDataPoints(
        response.marketData,
        range,
        startOfPeriod
      )

      setMarketData(completeData)
      const validCandles = completeData.filter(
        (d: MarketDataResponse) => d.closePrice != null
      )
      setLastCandle(validCandles.at(-1) ?? null)
      setArticles(response.analyses)
    } catch (err) {
      console.error(err)
      setError('Failed to fetch market data')
    } finally {
      setLoading(false)
    }
  }

  const fillMissingDataPoints = (
    data: MarketDataResponse[],
    range: MarketRange,
    startOfPeriod: Date
  ): MarketDataResponse[] => {
    const result: MarketDataResponse[] = []
    let intervalMs: number
    let numPoints: number
    const now = new Date()

    if (range === 'TODAY') {
      intervalMs = 15 * 60 * 1000
      const millisSinceStart = now.getTime() - startOfPeriod.getTime()
      numPoints = Math.ceil(millisSinceStart / intervalMs) + 1
    } else if (range === 'WEEK') {
      intervalMs = 24 * 60 * 60 * 1000
      numPoints = 7
    } else {
      intervalMs = 24 * 60 * 60 * 1000
      numPoints = 30
    }

    const dataMap = new Map<string, MarketDataResponse>()
    data.forEach(candle => {
      if (candle.timestamp) {
        const candleDate = new Date(candle.timestamp)
        let normalizedDate: Date
        if (range === 'TODAY') {
          normalizedDate = new Date(
            Math.floor(candleDate.getTime() / intervalMs) * intervalMs
          )
        } else {
          normalizedDate = new Date(
            candleDate.getFullYear(),
            candleDate.getMonth(),
            candleDate.getDate()
          )
        }
        const key = normalizedDate.toISOString()

        const existing = dataMap.get(key)
        if (!existing) {
          dataMap.set(key, { ...candle, timestamp: key })
        } else {
          dataMap.set(key, {
            timestamp: key,
            symbol: candle.symbol,
            openPrice: existing.openPrice,
            closePrice: candle.closePrice,
            highPrice: Math.max(existing.highPrice ?? 0, candle.highPrice ?? 0),
            lowPrice: Math.min(
              existing.lowPrice ?? Infinity,
              candle.lowPrice ?? Infinity
            ),
            volume: (existing.volume ?? 0) + (candle.volume ?? 0)
          })
        }
      }
    })

    let currentTime = new Date(startOfPeriod)
    for (let i = 0; i < numPoints; i++) {
      let normalizedDate: Date
      if (range === 'TODAY') {
        normalizedDate = new Date(
          Math.floor(currentTime.getTime() / intervalMs) * intervalMs
        )
      } else {
        normalizedDate = new Date(
          currentTime.getFullYear(),
          currentTime.getMonth(),
          currentTime.getDate()
        )
      }
      const key = normalizedDate.toISOString()

      const existing = dataMap.get(key)
      if (existing) {
        result.push(existing)
      } else {
        result.push({
          timestamp: key,
          symbol: data[0]?.symbol ?? '',
          openPrice: null as unknown as number,
          closePrice: null as unknown as number,
          highPrice: null as unknown as number,
          lowPrice: null as unknown as number,
          volume: 0
        })
      }

      currentTime = new Date(currentTime.getTime() + intervalMs)
    }

    return result
  }

  const formatPrice = (price: number | undefined) => {
    if (!price) return '-'
    return price >= 1 ? `$${price.toFixed(2)}` : `$${price.toFixed(6)}`
  }

  const getXAxisTicks = (): string[] => {
    if (!marketData || marketData.length === 0) return []

    const ticks: string[] = []
    const interval = range === 'TODAY' ? 5 : 1

    for (let i = 0; i < marketData.length; i += interval) {
      const timestamp = marketData[i].timestamp
      if (timestamp) {
        ticks.push(String(timestamp))
      }
    }

    const lastTimestamp = marketData.at(-1)?.timestamp
    if (lastTimestamp) {
      const lastTimestampStr = String(lastTimestamp)
      if (!ticks.includes(lastTimestampStr)) {
        ticks.push(lastTimestampStr)
      }
    }

    return ticks
  }

  const formatXAxisTick = (timestamp: string, range: MarketRange): string => {
    if (marketData && marketData.length > 0) {
      const lastTimestamp = marketData.at(-1)?.timestamp

      if (timestamp === lastTimestamp) {
        return range === 'TODAY' ? 'Now' : 'Today'
      }
    }

    const date = new Date(timestamp)

    switch (range) {
      case 'TODAY':
        return date.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        })

      case 'WEEK':
        return date.toLocaleDateString([], {
          weekday: 'short',
          hour: '2-digit'
        })

      case 'MONTH':
        return date.toLocaleDateString([], {
          day: '2-digit',
          month: 'short'
        })

      default:
        return ''
    }
  }

  const getEnrichedMarketData = () => {
    if (!marketData || !articles.length) return marketData || []

    const articlesByTimestamp = new Map<string, AnalysisWithArticleInfo[]>()

    articles.forEach(article => {
      const articleTime = article.timestamp * 1000

      let closestCandle = marketData[0]
      let minDiff = Math.abs(
        new Date(marketData[0].timestamp ?? 0).getTime() - articleTime
      )

      for (const candle of marketData) {
        const candleTime = new Date(candle.timestamp ?? 0).getTime()
        const diff = Math.abs(candleTime - articleTime)

        if (diff < minDiff) {
          minDiff = diff
          closestCandle = candle
        }
      }

      const key = String(closestCandle.timestamp)
      if (!articlesByTimestamp.has(key)) {
        articlesByTimestamp.set(key, [])
      }
      articlesByTimestamp.get(key)?.push(article)
    })

    return marketData.map(candle => ({
      ...candle,
      hasArticle: articlesByTimestamp.has(String(candle.timestamp)),
      analyses: articlesByTimestamp.get(String(candle.timestamp)) || []
    }))
  }

  return (
    <Card className='overflow-hidden'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Search className='w-5 h-5' />
          Crypto Search
        </CardTitle>
        <CardDescription>
          Search for crypto market data and analysis
        </CardDescription>
      </CardHeader>

      <CardContent className='space-y-4 pt-6'>
        <div className='flex flex-col sm:flex-row gap-3'>
          <Select value={searchInput} onValueChange={setSearchInput}>
            <SelectTrigger className='w-full h-10 border-2 rounded-md'>
              <SelectValue placeholder='Select a crypto' />
            </SelectTrigger>
            <SelectContent>
              {cryptos.map(crypto => (
                <SelectItem key={crypto} value={crypto}>
                  {crypto}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <AnimatePresence mode='wait'>
          {loading && !marketData && (
            <motion.div className='py-8 flex justify-center'>
              <div className='animate-spin h-8 w-8 border-b-2 border-primary rounded-full' />
            </motion.div>
          )}

          {error && <div className='text-red-500'>{error}</div>}

          {marketData && (
            <motion.div className='space-y-4 relative'>
              {loading && (
                <div className='absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg'>
                  <div className='animate-spin h-8 w-8 border-b-2 border-primary rounded-full' />
                </div>
              )}

              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <Card>
                  <CardContent>
                    <p>Open Price</p>
                    <p className='font-bold'>
                      {formatPrice(lastCandle?.openPrice)}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent>
                    <p>High Price</p>
                    <p className='font-bold'>
                      {formatPrice(lastCandle?.highPrice)}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent>
                    <p>Low Price</p>
                    <p className='font-bold'>
                      {formatPrice(lastCandle?.lowPrice)}
                    </p>
                  </CardContent>
                </Card>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <Card>
                  <CardContent>
                    <p>Total Analyses</p>
                    <p className='font-bold'>{articles.length}</p>
                  </CardContent>
                </Card>
              </div>

              {marketData.length > 0 && (
                <Card>
                  <CardHeader className='flex items-center justify-between'>
                    <CardTitle className='text-sm'>
                      Price evolution ({rangeConfig[range].label})
                    </CardTitle>
                    <Select
                      value={range}
                      onValueChange={val => {
                        setRange(val as MarketRange)
                      }}
                    >
                      <SelectTrigger className='w-32 h-10 border-2 rounded-md'>
                        <SelectValue placeholder='Days' />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(rangeConfig).map(([key, config]) => (
                          <SelectItem key={key} value={key}>
                            {config.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent className='h-[300px]'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <LineChart data={getEnrichedMarketData()}>
                        <CartesianGrid strokeDasharray='3 3' opacity={0.3} />

                        <XAxis
                          dataKey='timestamp'
                          tickFormatter={(v: string) =>
                            formatXAxisTick(v, range)
                          }
                          ticks={getXAxisTicks()}
                          tick={{ fontSize: 12 }}
                          angle={range === 'TODAY' ? -45 : 0}
                          textAnchor={range === 'TODAY' ? 'end' : 'middle'}
                          height={range === 'TODAY' ? 80 : 60}
                        />

                        <YAxis domain={['auto', 'auto']} />

                        <Line
                          type='monotone'
                          dataKey='closePrice'
                          stroke='#3b82f6'
                          strokeWidth={2}
                          connectNulls={false}
                          dot={(props: unknown) => {
                            const { cx, cy, payload, index } = props as {
                              cx?: number
                              cy?: number
                              index?: number
                              payload?: {
                                hasArticle?: boolean
                                timestamp?: string
                                analyses?: AnalysisWithArticleInfo[]
                                closePrice?: number
                              }
                            }

                            if (!payload?.hasArticle)
                              return <g key={`empty-${String(index ?? 0)}`} />

                            if (cx === undefined || cy === undefined)
                              return <g key={`invalid-${String(index ?? 0)}`} />

                            // Trouver le sentiment le plus fréquent
                            const getMostFrequentSentiment = () => {
                              if (!payload.analyses || payload.analyses.length === 0) return 'NEUTRAL'
                              
                              const sentimentCounts = new Map<string, number>()
                              payload.analyses.forEach(analysis => {
                                const sentiment = analysis.sentiment?.sentiment || 'NEUTRAL'
                                sentimentCounts.set(sentiment, (sentimentCounts.get(sentiment) || 0) + 1)
                              })

                              let maxCount = 0
                              let mostFrequentSentiment = 'NEUTRAL'
                              sentimentCounts.forEach((count, sentiment) => {
                                if (count > maxCount) {
                                  maxCount = count
                                  mostFrequentSentiment = sentiment
                                }
                              })

                              return mostFrequentSentiment
                            }

                            const sentiment = getMostFrequentSentiment()
                            const iconColor = 
                              sentiment === 'POSITIVE' ? '#22c55e' :
                              sentiment === 'NEGATIVE' ? '#ef4444' : '#6b7280'
                            
                            const IconComponent = 
                              sentiment === 'POSITIVE' ? TrendingUp :
                              sentiment === 'NEGATIVE' ? TrendingDown : Minus

                            const handleMouseEnter = (e: React.MouseEvent) => {
                              if (payload?.analyses && payload.timestamp && payload.closePrice !== undefined) {
                                setTooltipData({
                                  analyses: payload.analyses,
                                  price: payload.closePrice,
                                  timestamp: payload.timestamp,
                                  x: e.clientX,
                                  y: e.clientY
                                })
                              }
                            }

                            const handleMouseLeave = () => {
                              setTimeout(() => {
                                if (!isTooltipHovered) {
                                  setTooltipData(null)
                                }
                              }, 100)
                            }

                            return (
                              <g
                                key={`article-${String(payload.timestamp)}-${String(index ?? 0)}`}
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                                style={{ cursor: 'pointer' }}
                              >
                                {/* Cercle de fond avec halo */}
                                <circle cx={cx} cy={cy} r={12} fill={iconColor} opacity={0.2} />
                                <circle cx={cx} cy={cy} r={10} fill="white" stroke={iconColor} strokeWidth={2} />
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
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>

      {tooltipData && (
        <div
          style={{
            position: 'fixed',
            left: tooltipData.x + 15,
            top: tooltipData.y,
            transform: 'translateY(-50%)',
            zIndex: 9999,
            pointerEvents: 'auto'
          }}
          onMouseEnter={() => setIsTooltipHovered(true)}
          onMouseLeave={() => {
            setIsTooltipHovered(false)
            setTooltipData(null)
          }}
        >
          <CustomTooltip
            active={true}
            payload={[
              {
                value: tooltipData.price,
                payload: { analyses: tooltipData.analyses }
              }
            ]}
            label={tooltipData.timestamp}
          />
        </div>
      )}
    </Card>
  )
}
