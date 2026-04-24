import { formatInTimeZone } from 'date-fns-tz'
import {
  type ComponentProps,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'

import { Card } from '@/components/ui/card'
import { useWebsocket } from '@/hooks/websocket'
import { cn } from '@/lib/utils'
import type { AlertBo } from '@/types/api'

type AlertType =
  | 'SECURITY_RISK'
  | 'BREAKING_NEWS'
  | 'BULLISH_SIGNAL'
  | 'BEARISH_SIGNAL'
  | 'MARKET_UPDATE'

interface Alert {
  type: AlertType
  sourceAnalysisId: string
  sourceArticleId: string
  cryptos: string[]
  message: string
  sentiment: string
  timestamp: number
}

interface ParsedMessage {
  level: string
  risk: string
  sentiment: string
  keyPhrase: string
}

const typeIcon: Record<AlertType, string> = {
  BREAKING_NEWS: '📰',
  SECURITY_RISK: '⚠️',
  BULLISH_SIGNAL: '📈',
  BEARISH_SIGNAL: '📉',
  MARKET_UPDATE: '💹'
}

const PARIS_TZ = 'Europe/Paris'
const MAX_ALERTS = 1

const sentimentToType = (sentiment: string): AlertType => {
  const sentimentUpper = sentiment.toUpperCase()
  if (sentimentUpper.includes('BULLISH') || sentimentUpper === 'POSITIVE')
    return 'BULLISH_SIGNAL'
  if (sentimentUpper.includes('BEARISH') || sentimentUpper === 'NEGATIVE')
    return 'BEARISH_SIGNAL'
  if (sentimentUpper.includes('RISK') || sentimentUpper.includes('CRITICAL'))
    return 'SECURITY_RISK'
  return 'MARKET_UPDATE'
}

const parseAlertMessage = (message: string): ParsedMessage => {
  const levelMatch = message.match(/^(\w+)\s+alert:/i)
  const riskMatch = message.match(/Risk:\s*([\d.]+)/)
  const sentimentMatch = message.match(/Sentiment:\s*(\w+)/)
  const keyPhraseMatch = message.match(/Key phrases detected:\s*([\s\S]+)/i)
  const keyPhrases = keyPhraseMatch?.[1]
    ? keyPhraseMatch[1]
        .split(/,|;/)
        .map(s => s.trim())
        .filter(Boolean)
    : []

  return {
    level: levelMatch?.[1] || 'INFO',
    risk: riskMatch?.[1] || '0',
    sentiment: sentimentMatch?.[1] || 'NEUTRAL',
    keyPhrase: keyPhrases.length ? keyPhrases.join(' ') : 'N/A'
  }
}

const transformAlert = (alert: AlertBo): Alert => ({
  type: sentimentToType((alert.sentiment as string | undefined) ?? 'NEUTRAL'),
  sourceAnalysisId: (alert.sourceAnalysisId as string | undefined) ?? '',
  sourceArticleId: (alert.sourceArticleId as string | undefined) ?? '',
  cryptos: (alert.cryptos as string[] | undefined) ?? [],
  message: (alert.message as string | undefined) ?? '',
  sentiment: (alert.sentiment as string | undefined) ?? 'NEUTRAL',
  timestamp: ((alert.timestamp as number | undefined) ?? 0) * 1000
})

export function AlertBanner({
  className,
  ...props
}: ComponentProps<typeof Card>) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const { isConnected, subscribe } = useWebsocket()

  useEffect(() => {
    const loadInitialAlerts = async () => {
      try {
        const { api } = await import('@/services/api')
        const initialAlerts = await api.getLatestAlerts(MAX_ALERTS)
        setAlerts(initialAlerts.map(transformAlert))
      } catch (error) {
        console.error('Failed to load initial alerts:', error)
      }
    }

    void loadInitialAlerts()
  }, [])

  const handleNewAlert = useCallback((message: string) => {
    try {
      const data = JSON.parse(message) as AlertBo
      setAlerts(prev => [
        transformAlert(data),
        ...prev.slice(0, MAX_ALERTS - 1)
      ])
      console.log('Received alert:', data)
    } catch (error) {
      console.error('Error parsing alert:', error)
    }
  }, [])

  useEffect(() => {
    if (!isConnected) return

    console.log('WebSocket connected, subscribing to alerts...')
    const subscription = subscribe('/topic/alerts', handleNewAlert)

    return () => {
      subscription?.unsubscribe()
    }
  }, [isConnected, subscribe, handleNewAlert])

  const alertItems = useMemo(() => {
    return alerts.map(alert => {
      const parsed = parseAlertMessage(alert.message)
      return {
        key: `${alert.sourceArticleId}-${String(alert.timestamp)}`,
        icon: typeIcon[alert.type],
        cryptos: alert.cryptos.join(', '),
        level: parsed.level,
        risk: parsed.risk,
        sentiment: parsed.sentiment,
        keyPhrase: parsed.keyPhrase,
        formattedTime: formatInTimeZone(
          new Date(alert.timestamp),
          PARIS_TZ,
          'dd/MM/yyyy HH:mm:ss'
        )
      }
    })
  }, [alerts])

  if (!alertItems.length) return null

  const getSentimentColor = (sentiment: string) => {
    const upper = sentiment.toUpperCase()
    if (upper.includes('POSITIVE') || upper.includes('BULLISH'))
      return 'text-green-400'
    if (upper.includes('NEGATIVE') || upper.includes('BEARISH'))
      return 'text-red-400'
    return 'text-yellow-400'
  }

  const getRiskColor = (risk: string) => {
    const riskNum = parseFloat(risk)
    if (riskNum >= 0.7) return 'text-red-500'
    if (riskNum >= 0.4) return 'text-orange-400'
    return 'text-green-400'
  }

  const AlertItem = ({
    item,
    keyPrefix
  }: {
    item: (typeof alertItems)[0]
    keyPrefix: string
  }) => (
    <div
      key={`${item.key}-${keyPrefix}`}
      className='flex shrink-0 items-center gap-2 text-sm'
    >
      <span className='text-lg'>{item.icon}</span>
      <span className='font-bold text-blue-400'>{item.cryptos}</span>
      <span className='text-muted-foreground'>·</span>
      <span
        className={cn(
          'font-semibold uppercase text-xs px-2 py-0.5 rounded',
          getSentimentColor(item.sentiment)
        )}
      >
        {item.sentiment}
      </span>
      <span className='text-muted-foreground'>·</span>
      <span className='text-muted-foreground text-xs'>
        Risk:{' '}
        <span className={cn('font-semibold', getRiskColor(item.risk))}>
          {item.risk}
        </span>
      </span>
      <span className='text-muted-foreground'>·</span>
      <span className='truncate'>{item.keyPhrase}</span>
      <span className='text-muted-foreground'>·</span>
      <span className='text-muted-foreground text-xs whitespace-nowrap'>
        {item.formattedTime}
      </span>
      <span className='mx-6' />
    </div>
  )

  return (
    <Card
      className={cn(
        'py-2 overflow-hidden w-full relative rounded-md',
        className
      )}
      {...props}
    >
      <div className='flex whitespace-nowrap overflow-hidden'>
        <div className='flex animate-marquee'>
          {alertItems.map(item => (
            <AlertItem key={`${item.key}-1`} item={item} keyPrefix='1' />
          ))}
        </div>
      </div>
    </Card>
  )
}
