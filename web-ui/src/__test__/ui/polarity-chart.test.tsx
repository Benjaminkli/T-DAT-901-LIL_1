import { render, screen } from '@testing-library/react'

import { PolarityChart } from '@/components/polarity-chart'
import type { MetricsBo } from '@/types/api'

// Mock recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: never) => (
    <div data-testid='responsive-container'>{children}</div>
  ),
  BarChart: ({ children }: never) => (
    <div data-testid='bar-chart'>{children}</div>
  ),
  Bar: ({ children }: never) => <div data-testid='bar'>{children}</div>,
  XAxis: () => <div data-testid='x-axis' />,
  CartesianGrid: () => <div data-testid='cartesian-grid' />
}))

// Mock UI chart components
jest.mock('@/components/ui/chart', () => ({
  ChartContainer: ({ children }: never) => (
    <div data-testid='chart-container'>{children}</div>
  ),
  ChartTooltip: ({ children }: never) => (
    <div data-testid='chart-tooltip'>{children}</div>
  ),
  ChartTooltipContent: ({ children }: never) => (
    <div data-testid='chart-tooltip-content'>{children}</div>
  )
}))

describe('PolarityChart Component', () => {
  const mockPositiveMetrics: MetricsBo = {
    totalArticles: 1000,
    articlesLastHour: 50,
    nbOfArticlesAnalysed: 950,
    nbOfArticlesAnalysedLastHour: 45,
    totalPositiveArticles: 600,
    totalNegativeArticles: 250,
    totalNeutralArticles: 100,
    totalHighUrgencyArticles: 50,
    totalMediumUrgencyArticles: 300,
    totalLowUrgencyArticles: 600,
    avgRiskScore: 35.5,
    totalCryptos: 25,
    topCryptos: ['BTC', 'ETH', 'SOL'],
    polarityPositiveScore: 0.65,
    polarityNegativeScore: -0.35
  }

  const mockNegativeMetrics: MetricsBo = {
    ...mockPositiveMetrics,
    polarityPositiveScore: 0.25,
    polarityNegativeScore: -0.45,
    totalPositiveArticles: 200,
    totalNegativeArticles: 700
  }

  const mockNeutralMetrics: MetricsBo = {
    ...mockPositiveMetrics,
    polarityPositiveScore: 0.5,
    polarityNegativeScore: -0.5,
    totalPositiveArticles: 500,
    totalNegativeArticles: 500
  }

  describe('Header Section', () => {
    it('should render title', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByText('Market Polarity Analysis')).toBeInTheDocument()
    })

    it('should render description', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(
        screen.getByText('Overall sentiment polarity across analyzed articles')
      ).toBeInTheDocument()
    })

    it('should show trending up icon for positive polarity', () => {
      const { container } = render(
        <PolarityChart metrics={mockPositiveMetrics} />
      )

      const trendingUpIcons = container.querySelectorAll('.lucide-trending-up')
      expect(trendingUpIcons.length).toBeGreaterThan(0)
    })

    it('should show trending down icon for negative polarity', () => {
      const { container } = render(
        <PolarityChart metrics={mockNegativeMetrics} />
      )

      const trendingDownIcons = container.querySelectorAll(
        '.lucide-trending-down'
      )
      expect(trendingDownIcons.length).toBeGreaterThan(0)
    })
  })

  describe('Net Polarity Score', () => {
    it('should display positive net polarity score', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByText('+30.00%')).toBeInTheDocument()
    })

    it('should display negative net polarity score', () => {
      render(<PolarityChart metrics={mockNegativeMetrics} />)

      expect(screen.getByText('-20.00%')).toBeInTheDocument()
    })

    it('should display neutral net polarity score', () => {
      render(<PolarityChart metrics={mockNeutralMetrics} />)

      expect(screen.getByText('0.00%')).toBeInTheDocument()
    })

    it('should show "Bullish Market" for positive polarity', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByText('Bullish Market')).toBeInTheDocument()
    })

    it('should show "Bearish Market" for negative polarity', () => {
      render(<PolarityChart metrics={mockNegativeMetrics} />)

      expect(screen.getByText('Bearish Market')).toBeInTheDocument()
    })

    it('should apply green color to positive net score', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      const scoreElement = screen.getByText('+30.00%')
      expect(scoreElement).toHaveClass('text-green-600')
    })

    it('should apply red color to negative net score', () => {
      render(<PolarityChart metrics={mockNegativeMetrics} />)

      const scoreElement = screen.getByText('-20.00%')
      expect(scoreElement).toHaveClass('text-red-600')
    })
  })

  describe('Chart Rendering', () => {
    it('should render chart container', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByTestId('chart-container')).toBeInTheDocument()
    })

    it('should render bar chart', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
    })

    it('should render x-axis', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByTestId('x-axis')).toBeInTheDocument()
    })

    it('should render cartesian grid', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument()
    })

    it('should render bar', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByTestId('bar')).toBeInTheDocument()
    })
  })

  describe('Footer Statistics', () => {
    it('should display positive score', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)
      // Match nombre + % même si séparé par des noeuds
      const positive = screen.getByText((_, node) => node?.textContent.replace(/\s+/g, '') === '65.00%')
      expect(positive).toBeInTheDocument()
    })

    it('should display negative score (absolute value)', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)
      // L'UI affiche 35.00% sans signe (valeur absolue)
      const negative = screen.getByText((_, node) => node?.textContent.replace(/\s+/g, '') === '35.00%')
      expect(negative).toBeInTheDocument()
    })

    it('should display positive articles count', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)
      expect(screen.getByText(/600\s*articles/)).toBeInTheDocument()
    })

    it('should display negative articles count', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)
      expect(screen.getByText(/250\s*articles/)).toBeInTheDocument()
    })

    it('should display "Positive" label', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByText('Positive')).toBeInTheDocument()
    })

    it('should display "Negative" label', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      expect(screen.getByText('Negative')).toBeInTheDocument()
    })

    it('should format large article counts with commas', () => {
      const largeMetrics: MetricsBo = {
        ...mockPositiveMetrics,
        totalPositiveArticles: 1500,
        totalNegativeArticles: 2000
      }

      render(<PolarityChart metrics={largeMetrics} />)

      expect(screen.getByText('1,500 articles')).toBeInTheDocument()
      expect(screen.getByText('2,000 articles')).toBeInTheDocument()
    })
  })

  describe('Grid Layout', () => {
    it('should have two column grid in footer', () => {
      const { container } = render(
        <PolarityChart metrics={mockPositiveMetrics} />
      )

      const grid = container.querySelector('.grid-cols-2')
      expect(grid).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero positive score', () => {
      const zeroPositiveMetrics: MetricsBo = {
        ...mockPositiveMetrics,
        polarityPositiveScore: 0,
        totalPositiveArticles: 0
      }

      render(<PolarityChart metrics={zeroPositiveMetrics} />)

      expect(screen.getByText('0.00%')).toBeInTheDocument()
      expect(screen.getByText('0 articles')).toBeInTheDocument()
    })

    it('should handle zero negative score', () => {
      const zeroNegativeMetrics: MetricsBo = {
        ...mockPositiveMetrics,
        polarityNegativeScore: 0,
        totalNegativeArticles: 0
      }

      render(<PolarityChart metrics={zeroNegativeMetrics} />)

      expect(screen.getByText('0 articles')).toBeInTheDocument()
    })

    it('should handle very small polarity scores', () => {
      const smallMetrics: MetricsBo = {
        ...mockPositiveMetrics,
        polarityPositiveScore: 0.001,
        polarityNegativeScore: -0.001
      }

      render(<PolarityChart metrics={smallMetrics} />)

      // Net score = 0.00% (header) + deux cartes footer à 0.10% chacune en absolu
      const tinyFooterValues = screen.getAllByText((_, node) => node?.textContent.replace(/\s+/g, '') === '0.10%')
      expect(tinyFooterValues.length).toBe(2)
      // Vérifie labels associés
      expect(screen.getByText('Positive')).toBeInTheDocument()
      expect(screen.getByText('Negative')).toBeInTheDocument()
      // Net header score
      expect(screen.getByText('0.00%')).toBeInTheDocument()
    })

    it('should handle perfect positive polarity', () => {
      const perfectPositive: MetricsBo = {
        ...mockPositiveMetrics,
        polarityPositiveScore: 1.0,
        polarityNegativeScore: 0
      }

      render(<PolarityChart metrics={perfectPositive} />)

      expect(screen.getByText('+100.00%')).toBeInTheDocument()
      expect(screen.getByText('Bullish Market')).toBeInTheDocument()
    })

    it('should handle perfect negative polarity', () => {
      const perfectNegative: MetricsBo = {
        ...mockPositiveMetrics,
        polarityPositiveScore: 0,
        polarityNegativeScore: -1.0
      }

      render(<PolarityChart metrics={perfectNegative} />)

      const negativeScores = screen.getAllByText('-100.00%')
      expect(negativeScores.length).toBeGreaterThan(0)
      expect(screen.getByText('Bearish Market')).toBeInTheDocument()
    })
  })

  describe('Color Coding', () => {
    it('should apply green styling to positive section', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      const positiveLabel = screen.getByText('Positive')
      expect(positiveLabel).toHaveClass('text-green-600')
    })

    it('should apply red styling to negative section', () => {
      render(<PolarityChart metrics={mockPositiveMetrics} />)

      const negativeLabel = screen.getByText('Negative')
      expect(negativeLabel).toHaveClass('text-red-600')
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot with positive polarity', () => {
      const { container } = render(
        <PolarityChart metrics={mockPositiveMetrics} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with negative polarity', () => {
      const { container } = render(
        <PolarityChart metrics={mockNegativeMetrics} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with neutral polarity', () => {
      const { container } = render(
        <PolarityChart metrics={mockNeutralMetrics} />
      )

      expect(container).toMatchSnapshot()
    })
  })
})
