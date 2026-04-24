import { render, screen } from '@testing-library/react'

import { SentimentDistribution } from '@/components/sentiment-distribution'
import type { MetricsBo } from '@/types/api'

// Mock recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid='responsive-container'>{children}</div>
  ),
  PieChart: ({ children }: any) => (
    <div data-testid='pie-chart'>{children}</div>
  ),
  Pie: ({ children }: any) => <div data-testid='pie'>{children}</div>,
  Label: ({ content }: any) => {
    if (typeof content === 'function') {
      const viewBox = { cx: 150, cy: 150 }
      const result = content({ viewBox })
      if (result && result.props && result.props.children) {
        const children = result.props.children
        const totalText = children[0]?.props?.children || ''
        const labelText = children[1]?.props?.children || ''
        return (
          <div data-testid='label'>
            {totalText} {labelText}
          </div>
        )
      }
    }
    return <div data-testid='label' />
  }
}))

// Mock UI chart components
jest.mock('@/components/ui/chart', () => ({
  ChartContainer: ({ children }: any) => (
    <div data-testid='chart-container'>{children}</div>
  ),
  ChartTooltip: ({ children }: any) => (
    <div data-testid='chart-tooltip'>{children}</div>
  ),
  ChartTooltipContent: ({ children }: any) => (
    <div data-testid='chart-tooltip-content'>{children}</div>
  )
}))

describe('SentimentDistribution Component', () => {
  const mockMetrics: MetricsBo = {
    totalArticles: 1000,
    articlesLastHour: 50,
    nbOfArticlesAnalysed: 950,
    nbOfArticlesAnalysedLastHour: 45,
    totalPositiveArticles: 600,
    totalNegativeArticles: 250,
    totalNeutralArticles: 100,
    totalHighUrgencyArticles: 150,
    totalMediumUrgencyArticles: 400,
    totalLowUrgencyArticles: 400,
    avgRiskScore: 45.5,
    totalCryptos: 25,
    topCryptos: ['BTC', 'ETH', 'SOL'],
    polarityPositiveScore: 0.65,
    polarityNegativeScore: -0.35
  }

  describe('Header Section', () => {
    it('should render title', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('Sentiment Distribution')).toBeInTheDocument()
    })

    it('should render description', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(
        screen.getByText('Breakdown of article sentiments')
      ).toBeInTheDocument()
    })
  })

  describe('Chart Rendering', () => {
    it('should render chart container', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByTestId('chart-container')).toBeInTheDocument()
    })

    it('should render pie chart', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByTestId('pie-chart')).toBeInTheDocument()
    })

    it('should render pie element', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByTestId('pie')).toBeInTheDocument()
    })

    it('should render chart tooltip', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByTestId('chart-tooltip')).toBeInTheDocument()
    })

    it('should render label with total count', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      const label = screen.getByTestId('label')
      expect(label).toBeInTheDocument()
      expect(label).toHaveTextContent('950')
    })

    it('should render "Analysis" label in center', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText(/Analysis/)).toBeInTheDocument()
    })
  })

  describe('Sentiment Counts', () => {
    it('should display positive articles count', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('600')).toBeInTheDocument()
    })

    it('should display negative articles count', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('250')).toBeInTheDocument()
    })

    it('should display neutral articles count', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('100')).toBeInTheDocument()
    })

    it('should display all sentiment labels', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('positive')).toBeInTheDocument()
      expect(screen.getByText('negative')).toBeInTheDocument()
      expect(screen.getByText('neutral')).toBeInTheDocument()
    })

    it('should format large numbers with commas', () => {
      const largeMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 1500,
        totalNegativeArticles: 2000,
        totalNeutralArticles: 3500
      }

      render(<SentimentDistribution metrics={largeMetrics} />)

      expect(screen.getByText('1,500')).toBeInTheDocument()
      expect(screen.getByText('2,000')).toBeInTheDocument()
      expect(screen.getByText('3,500')).toBeInTheDocument()
    })
  })

  describe('Percentage Calculations', () => {
    it('should calculate and display correct percentages', () => {
      render(<SentimentDistribution metrics={mockMetrics} />)

      expect(screen.getByText('63.2%')).toBeInTheDocument()
      expect(screen.getByText('26.3%')).toBeInTheDocument()
      expect(screen.getByText('10.5%')).toBeInTheDocument()
    })

    it('should handle equal distribution', () => {
      const equalMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 300,
        totalNegativeArticles: 300,
        totalNeutralArticles: 300
      }

      render(<SentimentDistribution metrics={equalMetrics} />)

      const percentages = screen.getAllByText('33.3%')
      expect(percentages).toHaveLength(3)
    })

    it('should handle 100% in single category', () => {
      const singleCategoryMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 1000,
        totalNegativeArticles: 0,
        totalNeutralArticles: 0
      }

      render(<SentimentDistribution metrics={singleCategoryMetrics} />)

      expect(screen.getByText('100.0%')).toBeInTheDocument()
      const zeroPercent = screen.getAllByText('0.0%')
      expect(zeroPercent).toHaveLength(2)
    })
  })

  describe('TrendingUp Icons', () => {
    it('should render trending up icons for all sentiments', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      const trendingIcons = container.querySelectorAll('.lucide-trending-up')
      expect(trendingIcons).toHaveLength(3)
    })

    it('should render icons with correct size', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      const icon = container.querySelector('.lucide-trending-up')
      expect(icon).toHaveClass('w-3', 'h-3')
    })
  })

  describe('Layout and Styling', () => {
    it('should render grid with 3 columns', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      const grid = container.querySelector('.grid-cols-3')
      expect(grid).toBeInTheDocument()
    })

    it('should render card with flex layout', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      const card = container.querySelector('.flex.flex-col')
      expect(card).toBeInTheDocument()
    })

    it('should apply capitalize class to sentiment labels', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      const labels = container.querySelectorAll('.capitalize')
      expect(labels.length).toBeGreaterThan(0)
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero values for all sentiments', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 0,
        totalNegativeArticles: 0,
        totalNeutralArticles: 0
      }

      render(<SentimentDistribution metrics={zeroMetrics} />)

      // Should show "0" in center label
      const label = screen.getByTestId('label')
      expect(label).toHaveTextContent('0')
    })

    it('should handle NaN percentages when total is zero', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 0,
        totalNegativeArticles: 0,
        totalNeutralArticles: 0
      }

      render(<SentimentDistribution metrics={zeroMetrics} />)

      // NaN.toFixed(1) returns "NaN"
      const nanElements = screen.getAllByText('NaN%')
      expect(nanElements).toHaveLength(3)
    })

    it('should handle very small percentages', () => {
      const smallPercentageMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 1,
        totalNegativeArticles: 999,
        totalNeutralArticles: 0
      }

      render(<SentimentDistribution metrics={smallPercentageMetrics} />)

      expect(screen.getByText('0.1%')).toBeInTheDocument()
      expect(screen.getByText('99.9%')).toBeInTheDocument()
    })

    it('should handle single article', () => {
      const singleArticle: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 1,
        totalNegativeArticles: 0,
        totalNeutralArticles: 0
      }

      render(<SentimentDistribution metrics={singleArticle} />)

      expect(screen.getByText('100.0%')).toBeInTheDocument()
      const ones = screen.getAllByText('1')
      expect(ones.length).toBeGreaterThan(0)
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot with balanced distribution', () => {
      const { container } = render(
        <SentimentDistribution metrics={mockMetrics} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with extreme distribution', () => {
      const extremeMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 1000,
        totalNegativeArticles: 10,
        totalNeutralArticles: 5
      }

      const { container } = render(
        <SentimentDistribution metrics={extremeMetrics} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with zero values', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalPositiveArticles: 0,
        totalNegativeArticles: 0,
        totalNeutralArticles: 0
      }

      const { container } = render(
        <SentimentDistribution metrics={zeroMetrics} />
      )

      expect(container).toMatchSnapshot()
    })
  })
})
