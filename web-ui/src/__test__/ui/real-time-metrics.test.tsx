import { render, screen } from '@testing-library/react'

import { RealTimeMetrics } from '@/components/real-time-metrics'
import type { MetricsBo } from '@/types/api'

// Mock AnimatedNumber component
jest.mock('@/components/animated-number', () => ({
  AnimatedNumber: ({ value, decimals, suffix, prefix }: any) => {
    const formatted =
      decimals !== undefined ? value.toFixed(decimals) : Math.floor(value)
    return (
      <span>
        {prefix}
        {formatted}
        {suffix}
      </span>
    )
  }
}))

describe('RealTimeMetrics Component', () => {
  const mockMetrics: MetricsBo = {
    totalArticles: 1000,
    articlesLastHour: 50,
    nbOfArticlesAnalysed: 750,
    nbOfArticlesAnalysedLastHour: 45,
    totalPositiveArticles: 600,
    totalNegativeArticles: 250,
    totalNeutralArticles: 100,
    totalHighUrgencyArticles: 50,
    totalMediumUrgencyArticles: 300,
    totalLowUrgencyArticles: 600,
    avgRiskScore: 35.5,
    totalCryptos: 25,
    topCryptos: [
      'BTC',
      'ETH',
      'SOL',
      'ADA',
      'DOGE',
      'XRP',
      'MATIC',
      'DOT',
      'AVAX',
      'LINK',
      'UNI',
      'ATOM'
    ],
    polarityPositiveScore: 0.65,
    polarityNegativeScore: -0.35
  }

  describe('Header Section', () => {
    it('should render title', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Pipeline Activity')).toBeInTheDocument()
    })

    it('should render description', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(
        screen.getByText('Real-time analysis pipeline metrics')
      ).toBeInTheDocument()
    })

    it('should show "Live" badge when connected', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Live')).toBeInTheDocument()
    })

    it('should show "Disconnected" badge when not connected', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={false} />)

      expect(screen.getByText('Disconnected')).toBeInTheDocument()
    })

    it('should render Activity icon', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      const activityIcon = container.querySelector('.lucide-activity')
      expect(activityIcon).toBeInTheDocument()
    })
  })

  describe('Total Articles Metric', () => {
    it('should display total articles', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      const totalArticles = screen.getAllByText('1000')
      expect(totalArticles.length).toBeGreaterThan(0)
      expect(screen.getByText(/in the pipeline/)).toBeInTheDocument()
    })

    it('should display "in the pipeline" description', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('in the pipeline')).toBeInTheDocument()
    })
  })

  describe('Analysis Progress Metric', () => {
    it('should display analysis progress label', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Analysis Progress')).toBeInTheDocument()
    })

    it('should calculate and display progress percentage', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      // 750 / 1000 = 75%
      expect(screen.getByText('75.0%')).toBeInTheDocument()
    })

    it('should display analyzed count', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('750')).toBeInTheDocument()
      const thousandText = screen.getAllByText('1000')
      expect(thousandText.length).toBeGreaterThan(0)
      expect(screen.getByText(/of 1000/)).toBeInTheDocument()
    })

    it('should cap progress at 100%', () => {
      const oversaturatedMetrics: MetricsBo = {
        ...mockMetrics,
        nbOfArticlesAnalysed: 1500,
        totalArticles: 1000
      }

      render(
        <RealTimeMetrics metrics={oversaturatedMetrics} connected={true} />
      )

      expect(screen.getByText('100.0%')).toBeInTheDocument()
    })

    it('should handle zero total articles', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalArticles: 0,
        nbOfArticlesAnalysed: 0
      }

      render(<RealTimeMetrics metrics={zeroMetrics} connected={true} />)

      const progress = screen.getByText(/of 0/)
      expect(progress).toBeInTheDocument()
    })
  })

  describe('Last Hour Metric', () => {
    it('should display last hour label', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Last Hour')).toBeInTheDocument()
    })

    it('should display articles from last hour', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      const fiftyText = screen.getAllByText('50')
      expect(fiftyText.length).toBeGreaterThan(0)
    })

    it('should show trending up icon when articles > 0', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      const trendingIcons = container.querySelectorAll('.lucide-trending-up')
      expect(trendingIcons.length).toBeGreaterThan(0)
    })

    it('should show "new articles" message when articles > 0', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText(/new articles/)).toBeInTheDocument()
      const fiftyText = screen.getAllByText('50')
      expect(fiftyText.length).toBeGreaterThan(0)
    })

    it('should show "No new articles" when articlesLastHour is 0', () => {
      const noActivityMetrics: MetricsBo = {
        ...mockMetrics,
        articlesLastHour: 0
      }

      render(<RealTimeMetrics metrics={noActivityMetrics} connected={true} />)

      expect(screen.getByText('No new articles')).toBeInTheDocument()
    })

    it('should apply green styling to new articles indicator', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      const newArticlesSpan = screen.getByText(/new articles/)
      expect(newArticlesSpan).toHaveClass('text-green-600')
    })
  })

  describe('Total Cryptos Metric', () => {
    it('should display total cryptos label', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Total Cryptos')).toBeInTheDocument()
    })

    it('should display total cryptos count', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('25')).toBeInTheDocument()
    })

    it('should display "cryptocurrencies tracked" description', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('cryptocurrencies tracked')).toBeInTheDocument()
    })

    it('should show 0 when no cryptos are tracked', () => {
      const noCryptosMetrics: MetricsBo = {
        ...mockMetrics,
        totalCryptos: 0
      }

      render(<RealTimeMetrics metrics={noCryptosMetrics} connected={true} />)

      expect(screen.getByText('0')).toBeInTheDocument()
    })
  })

  describe('Trending Cryptocurrencies Section', () => {
    it('should display trending cryptocurrencies title', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('Trending Cryptocurrencies')).toBeInTheDocument()
    })

    it('should display top 10 cryptocurrencies', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.getByText('BTC')).toBeInTheDocument()
      expect(screen.getByText('ETH')).toBeInTheDocument()
      expect(screen.getByText('SOL')).toBeInTheDocument()
      expect(screen.getByText('LINK')).toBeInTheDocument()
    })

    it('should not display more than 10 cryptocurrencies', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      expect(screen.queryByText('UNI')).not.toBeInTheDocument()
      expect(screen.queryByText('ATOM')).not.toBeInTheDocument()
    })

    it('should not render section when topCryptos is empty', () => {
      const noTopCryptos: MetricsBo = {
        ...mockMetrics,
        topCryptos: []
      }

      render(<RealTimeMetrics metrics={noTopCryptos} connected={true} />)

      expect(
        screen.queryByText('Trending Cryptocurrencies')
      ).not.toBeInTheDocument()
    })

    it('should render badges with outline variant', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      // At least the "Live" badge + crypto badges
      expect(badges.length).toBeGreaterThan(1)
    })

    it('should apply font-mono class to crypto badges', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      const btcBadge = screen.getByText('BTC').closest('[data-slot="badge"]')
      expect(btcBadge).toHaveClass('font-mono')
    })
  })

  describe('Grid Layout', () => {
    it('should have responsive grid layout', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      const grid = container.querySelector('.grid')
      expect(grid).toBeInTheDocument()
    })
  })

  describe('Connection Status Styling', () => {
    it('should show green badge when connected', () => {
      render(<RealTimeMetrics metrics={mockMetrics} connected={true} />)

      const liveBadge = screen.getByText('Live').closest('[data-slot="badge"]')
      expect(liveBadge).toHaveClass('border-green-500/30', 'text-green-400')
    })

    it('should show pulsing indicator when connected', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      const pulsingDot = container.querySelector('.animate-pulse.bg-green-400')
      expect(pulsingDot).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle very large numbers', () => {
      const largeMetrics: MetricsBo = {
        ...mockMetrics,
        totalArticles: 1000000,
        nbOfArticlesAnalysed: 750000
      }

      render(<RealTimeMetrics metrics={largeMetrics} connected={true} />)

      const millionText = screen.getAllByText('1000000')
      expect(millionText.length).toBeGreaterThan(0)
      expect(screen.getByText('750000')).toBeInTheDocument()
    })

    it('should handle zero metrics', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalArticles: 0,
        articlesLastHour: 0,
        nbOfArticlesAnalysed: 0
      }

      render(<RealTimeMetrics metrics={zeroMetrics} connected={true} />)

      const zeroText = screen.getAllByText('0')
      expect(zeroText.length).toBeGreaterThan(0)
      expect(screen.getByText('No new articles')).toBeInTheDocument()
    })

    it('should handle single crypto in trending', () => {
      const singleCrypto: MetricsBo = {
        ...mockMetrics,
        topCryptos: ['BTC']
      }

      render(<RealTimeMetrics metrics={singleCrypto} connected={true} />)

      expect(screen.getByText('BTC')).toBeInTheDocument()
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot when connected', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={true} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot when disconnected', () => {
      const { container } = render(
        <RealTimeMetrics metrics={mockMetrics} connected={false} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with no activity', () => {
      const noActivityMetrics: MetricsBo = {
        ...mockMetrics,
        articlesLastHour: 0,
        topCryptos: []
      }

      const { container } = render(
        <RealTimeMetrics metrics={noActivityMetrics} connected={true} />
      )

      expect(container).toMatchSnapshot()
    })
  })
})
