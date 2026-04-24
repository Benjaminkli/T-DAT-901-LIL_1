import { render, screen } from '@testing-library/react'

import { RiskLevelsChart } from '@/components/risk-levels-chart'
import type { MetricsBo } from '@/types/api'

// Mock recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid='responsive-container'>{children}</div>
  ),
  BarChart: ({ children }: any) => (
    <div data-testid='bar-chart'>{children}</div>
  ),
  Bar: ({ children }: any) => <div data-testid='bar'>{children}</div>,
  XAxis: () => <div data-testid='x-axis' />,
  CartesianGrid: () => <div data-testid='cartesian-grid' />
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

describe('RiskLevelsChart Component', () => {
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
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('Risk Level Distribution')).toBeInTheDocument()
    })

    it('should render description with article count', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(
        screen.getByText(/Risk assessment across 950 analyzed articles/)
      ).toBeInTheDocument()
    })

    it('should render AlertCircle icon', () => {
      const { container } = render(<RiskLevelsChart metrics={mockMetrics} />)

      const alertIcon = container.querySelector('.lucide-circle-alert')
      expect(alertIcon).toBeInTheDocument()
    })

    it('should format large article counts with commas', () => {
      const largeMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 1500,
        totalMediumUrgencyArticles: 2000,
        totalLowUrgencyArticles: 3000
      }

      render(<RiskLevelsChart metrics={largeMetrics} />)

      expect(screen.getByText(/6,500 analyzed articles/)).toBeInTheDocument()
    })
  })

  describe('Average Risk Score', () => {
    it('should display average risk score label', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('Average Risk Score')).toBeInTheDocument()
    })

    it('should display average risk score value', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('45.50%')).toBeInTheDocument()
    })

    it('should display score with 2 decimal places', () => {
      const precisemetrics: MetricsBo = {
        ...mockMetrics,
        avgRiskScore: 33.333
      }

      render(<RiskLevelsChart metrics={precisemetrics} />)

      expect(screen.getByText('33.33%')).toBeInTheDocument()
    })

    it('should handle zero average risk score', () => {
      const zeroRiskMetrics: MetricsBo = {
        ...mockMetrics,
        avgRiskScore: 0
      }

      render(<RiskLevelsChart metrics={zeroRiskMetrics} />)

      expect(screen.getByText('0.00%')).toBeInTheDocument()
    })

    it('should handle 100% average risk score', () => {
      const maxRiskMetrics: MetricsBo = {
        ...mockMetrics,
        avgRiskScore: 100
      }

      render(<RiskLevelsChart metrics={maxRiskMetrics} />)

      expect(screen.getByText('100.00%')).toBeInTheDocument()
    })
  })

  describe('Chart Rendering', () => {
    it('should render chart container', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByTestId('chart-container')).toBeInTheDocument()
    })

    it('should render bar chart', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
    })

    it('should render x-axis', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByTestId('x-axis')).toBeInTheDocument()
    })

    it('should render cartesian grid', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument()
    })

    it('should render bar', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByTestId('bar')).toBeInTheDocument()
    })
  })

  describe('Risk Level Statistics', () => {
    it('should display high/critical risk count', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('150')).toBeInTheDocument()
    })

    it('should display medium risk count', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      const fourHundredText = screen.getAllByText('400')
      expect(fourHundredText.length).toBeGreaterThan(0)
    })

    it('should display low risk count', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      const fourHundredText = screen.getAllByText('400')
      expect(fourHundredText.length).toBeGreaterThan(0)
    })

    it('should display "High/Critical" label', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('High/Critical')).toBeInTheDocument()
    })

    it('should display "Medium" label', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('Medium')).toBeInTheDocument()
    })

    it('should display "Low" label', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('Low')).toBeInTheDocument()
    })

    it('should format counts with commas for large numbers', () => {
      const largeMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 1500,
        totalMediumUrgencyArticles: 2000,
        totalLowUrgencyArticles: 3000
      }

      render(<RiskLevelsChart metrics={largeMetrics} />)

      expect(screen.getByText('1,500')).toBeInTheDocument()
      expect(screen.getByText('2,000')).toBeInTheDocument()
      expect(screen.getByText('3,000')).toBeInTheDocument()
    })
  })

  describe('Percentage Calculations', () => {
    it('should calculate and display percentages correctly', () => {
      render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(screen.getByText('15.8%')).toBeInTheDocument()
      const fortyTwoPercent = screen.getAllByText('42.1%')
      expect(fortyTwoPercent.length).toBe(2)
    })

    it('should handle equal distribution', () => {
      const equalMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 300,
        totalMediumUrgencyArticles: 300,
        totalLowUrgencyArticles: 300
      }

      render(<RiskLevelsChart metrics={equalMetrics} />)

      const percentages = screen.getAllByText('33.3%')
      expect(percentages.length).toBe(3)
    })

    it('should handle 100% in single category', () => {
      const singleCategoryMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 0,
        totalMediumUrgencyArticles: 1000,
        totalLowUrgencyArticles: 0
      }

      render(<RiskLevelsChart metrics={singleCategoryMetrics} />)

      const zeroPercent = screen.getAllByText('0.0%')
      expect(zeroPercent.length).toBe(2)
      expect(screen.getByText('100.0%')).toBeInTheDocument()
    })
  })

  describe('Grid Layout', () => {
    it('should have three column grid in footer', () => {
      const { container } = render(<RiskLevelsChart metrics={mockMetrics} />)

      const grid = container.querySelector('.grid-cols-3')
      expect(grid).toBeInTheDocument()
    })
  })

  describe('Icons', () => {
    it('should render trending up icons for percentages', () => {
      const { container } = render(<RiskLevelsChart metrics={mockMetrics} />)

      const trendingIcons = container.querySelectorAll('.lucide-trending-up')
      expect(trendingIcons.length).toBe(3)
    })
  })

  describe('Custom className', () => {
    it('should apply custom className to component', () => {
      const { container } = render(
        <RiskLevelsChart metrics={mockMetrics} className='custom-class' />
      )

      const card = container.querySelector('.custom-class')
      expect(card).toBeInTheDocument()
    })

    it('should work without className prop', () => {
      const { container } = render(<RiskLevelsChart metrics={mockMetrics} />)

      const card = container.querySelector('[data-slot="card"]')
      expect(card).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero values for all risk levels', () => {
      const zeroMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 0,
        totalMediumUrgencyArticles: 0,
        totalLowUrgencyArticles: 0
      }

      render(<RiskLevelsChart metrics={zeroMetrics} />)

      expect(screen.getByText(/analyzed articles/)).toBeInTheDocument()
      expect(screen.getAllByText('0').length).toBeGreaterThan(0)
    })

    it('should handle very small percentages', () => {
      const smallPercentageMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 1,
        totalMediumUrgencyArticles: 999,
        totalLowUrgencyArticles: 0
      }

      render(<RiskLevelsChart metrics={smallPercentageMetrics} />)

      expect(screen.getByText('0.1%')).toBeInTheDocument()
      expect(screen.getByText('99.9%')).toBeInTheDocument()
    })

    it('should handle single article', () => {
      const singleArticle: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 1,
        totalMediumUrgencyArticles: 0,
        totalLowUrgencyArticles: 0
      }

      render(<RiskLevelsChart metrics={singleArticle} />)

      expect(screen.getByText('100.0%')).toBeInTheDocument()
      expect(screen.getByText(/analyzed articles/)).toBeInTheDocument()
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot with balanced risk distribution', () => {
      const { container } = render(<RiskLevelsChart metrics={mockMetrics} />)

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with high risk dominance', () => {
      const highRiskMetrics: MetricsBo = {
        ...mockMetrics,
        totalHighUrgencyArticles: 800,
        totalMediumUrgencyArticles: 100,
        totalLowUrgencyArticles: 100
      }

      const { container } = render(
        <RiskLevelsChart metrics={highRiskMetrics} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with custom className', () => {
      const { container } = render(
        <RiskLevelsChart metrics={mockMetrics} className='test-class' />
      )

      expect(container).toMatchSnapshot()
    })
  })
})
