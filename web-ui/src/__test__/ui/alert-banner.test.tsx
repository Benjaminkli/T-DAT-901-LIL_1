import { render, screen, waitFor } from '@testing-library/react'

import { AlertBanner } from '@/components/alert-banner'

// Mock du hook websocket
jest.mock('@/hooks/websocket', () => ({
  useWebsocket: jest.fn(() => ({
    isConnected: false,
    subscribe: jest.fn()
  }))
}))

// Mock de l'API
jest.mock('@/services/api', () => ({
  api: {
    getLatestAlerts: jest.fn(() => Promise.resolve([]))
  }
}))

// Mock de date-fns-tz
jest.mock('date-fns-tz', () => ({
  formatInTimeZone: jest.fn(() => '01/01/2025 12:00:00')
}))

describe('AlertBanner Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render null when no alerts', async () => {
      const { container } = render(<AlertBanner />)

      await waitFor(() => {
        expect(container.firstChild).toBeNull()
      })
    })

    it('should render alert banner with alerts', async () => {
      const { api } = await import('@/services/api')
      const mockAlerts = [
        {
          sentiment: 'POSITIVE',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC', 'ETH'],
          message:
            'INFO alert: Risk: 0.3 Sentiment: BULLISH Key phrases detected: moon, bullish',
          timestamp: 1704110400
        }
      ]

      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue(mockAlerts)

      const { container } = render(<AlertBanner />)

      await waitFor(() => {
        expect(
          container.querySelector('[data-slot="card"]')
        ).toBeInTheDocument()
      })
    })
  })

  describe('Alert Types', () => {
    it('should display correct icon for bullish signal', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'POSITIVE',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.3 Sentiment: BULLISH Key phrases detected: moon',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('📈')).toBeInTheDocument()
      })
    })

    it('should display correct icon for bearish signal', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'NEGATIVE',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.8 Sentiment: BEARISH Key phrases detected: crash',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('📉')).toBeInTheDocument()
      })
    })
  })

  describe('Alert Information Display', () => {
    it('should display cryptos', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'NEUTRAL',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC', 'ETH', 'DOGE'],
          message:
            'INFO alert: Risk: 0.5 Sentiment: NEUTRAL Key phrases detected: test',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('BTC, ETH, DOGE')).toBeInTheDocument()
      })
    })

    it('should display sentiment', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'BULLISH',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.3 Sentiment: BULLISH Key phrases detected: moon',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('BULLISH')).toBeInTheDocument()
      })
    })

    it('should display risk level', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'NEUTRAL',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.75 Sentiment: NEUTRAL Key phrases detected: test',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('0.75')).toBeInTheDocument()
      })
    })

    it('should display formatted timestamp', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'NEUTRAL',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.5 Sentiment: NEUTRAL Key phrases detected: test',
          timestamp: 1704110400
        }
      ])

      render(<AlertBanner />)

      await waitFor(() => {
        expect(screen.getByText('01/01/2025 12:00:00')).toBeInTheDocument()
      })
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot with no alerts', async () => {
      const { container } = render(<AlertBanner />)

      await waitFor(() => {
        expect(container).toMatchSnapshot()
      })
    })

    it('should match snapshot with alert', async () => {
      const { api } = await import('@/services/api')
      ;(api.getLatestAlerts as jest.Mock).mockResolvedValue([
        {
          sentiment: 'POSITIVE',
          sourceAnalysisId: 'analysis-1',
          sourceArticleId: 'article-1',
          cryptos: ['BTC'],
          message:
            'INFO alert: Risk: 0.3 Sentiment: BULLISH Key phrases detected: moon',
          timestamp: 1704110400
        }
      ])

      const { container } = render(<AlertBanner />)

      await waitFor(() => {
        expect(container).toMatchSnapshot()
      })
    })
  })
})
