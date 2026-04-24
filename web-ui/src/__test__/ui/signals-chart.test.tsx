import { render, screen } from '@testing-library/react'

import { SignalsChart } from '@/components/signals-chart'
import type { MarketSignalDetailed } from '@/types/api'

// Mock recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid='responsive-container'>{children}</div>
  ),
  BarChart: ({ children }: any) => (
    <div data-testid='bar-chart'>{children}</div>
  ),
  Bar: ({ children }: any) => <div data-testid='bar'>{children}</div>,
  Cell: () => <div data-testid='cell' />,
  XAxis: () => <div data-testid='x-axis' />,
  YAxis: () => <div data-testid='y-axis' />,
  CartesianGrid: () => <div data-testid='cartesian-grid' />,
  Tooltip: () => <div data-testid='tooltip' />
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

describe('SignalsChart Component', () => {
  const mockSignals: MarketSignalDetailed[] = [
    { type: 'PRICE_TARGET', confidence: 0.85, value: '$50,000', position: 0 },
    { type: 'PRICE_TARGET', confidence: 0.75, value: '$3,000', position: 10 },
    { type: 'PERCENTAGE_MOVE', confidence: 0.65, value: '10%', position: 20 },
    { type: 'VOLUME_SPIKE', confidence: 0.55, value: '200%', position: 30 }
  ]

  // ==== Empty State ====
  describe('Empty State', () => {
    it('renders empty state with correct title and message', () => {
      render(<SignalsChart signals={[]} />)
      expect(screen.getByText('Market Signals Distribution')).toBeInTheDocument()
      expect(screen.getByText('No market signals available')).toBeInTheDocument()
      // No chart container rendered
      expect(screen.queryByTestId('bar-chart')).not.toBeInTheDocument()
    })
  })

  // ==== Header Section ====
  describe('Header Section', () => {
    it('renders title', () => {
      render(<SignalsChart signals={mockSignals} />)
      expect(screen.getByText('Market Signals Distribution')).toBeInTheDocument()
    })

    it('renders description with signal count and avg confidence', () => {
      render(<SignalsChart signals={mockSignals} />)
      expect(
        screen.getByText(/Analysis of 4 market signals with 70\.0% avg confidence/)
      ).toBeInTheDocument()
    })

    it('shows bullish count (number only)', () => {
      const { container } = render(<SignalsChart signals={mockSignals} />)
      const bullishSpan = container.querySelector('span.text-green-500')
      expect(bullishSpan).toBeTruthy()
      expect(bullishSpan?.textContent?.trim()).toBe('3')
    })

    it('shows bearish count (number only)', () => {
      const { container } = render(<SignalsChart signals={mockSignals} />)
      const bearishSpan = container.querySelector('span.text-amber-500')
      expect(bearishSpan).toBeTruthy()
      expect(bearishSpan?.textContent?.trim()).toBe('1')
    })
  })

  // ==== Chart Rendering ====
  describe('Chart Rendering', () => {
    it('renders chart container and core elements', () => {
      render(<SignalsChart signals={mockSignals} />)
      expect(screen.getByTestId('chart-container')).toBeInTheDocument()
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
      expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument()
      expect(screen.getByTestId('x-axis')).toBeInTheDocument()
      expect(screen.getByTestId('y-axis')).toBeInTheDocument()
      expect(screen.getByTestId('bar')).toBeInTheDocument()
      expect(screen.getByTestId('tooltip')).toBeInTheDocument()
    })
  })

  // ==== Signal Type Processing ====
  describe('Signal Type Processing', () => {
    it('renders cleaned type labels', () => {
      render(<SignalsChart signals={mockSignals} />)
      expect(screen.getByText('PRICE TARGET')).toBeInTheDocument()
      expect(screen.getByText('PERCENTAGE MOVE')).toBeInTheDocument()
      expect(screen.getByText('VOLUME SPIKE')).toBeInTheDocument()
    })

    it('shows aggregated count for PRICE TARGET signals (2)', () => {
      render(<SignalsChart signals={mockSignals} />)
      // Locate the stats grid item containing PRICE TARGET then verify count 2
      const priceTargetStat = screen.getAllByText('PRICE TARGET')[0].closest('div')?.parentElement
      expect(priceTargetStat).toHaveTextContent('2')
    })

    it('computes average confidence for PRICE TARGET (~80%)', () => {
      render(<SignalsChart signals={mockSignals} />)
      // Confidence values shown without decimal: 80%
      expect(screen.getByText(/80\s*%/)).toBeInTheDocument()
    })
  })

  // ==== Signal Statistics Grid ====
  describe('Signal Statistics Grid', () => {
    it('shows each card with count and percentage', () => {
      render(<SignalsChart signals={mockSignals} />)
      expect(screen.getByText(/80\s*%/)).toBeInTheDocument()
      expect(screen.getByText(/65\s*%/)).toBeInTheDocument()
      expect(screen.getByText(/55\s*%/)).toBeInTheDocument()
      // Counts
      expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2)
    })
  })

  // ==== Custom className ====
  describe('Custom ClassName', () => {
    it('applies custom className to root card', () => {
      const { container } = render(
        <SignalsChart signals={mockSignals} className='custom-class' />
      )
      expect(container.querySelector('.custom-class')).toBeInTheDocument()
    })
  })

  // ==== Edge Cases ====
  describe('Edge Cases', () => {
    it('single signal: description shows count 1 and avg confidence', () => {
      const single: MarketSignalDetailed[] = [
        { type: 'PRICE_TARGET', confidence: 0.9, value: '$50,000', position: 0 }
      ]
      render(<SignalsChart signals={single} />)
      expect(
        screen.getByText(/Analysis of 1 market signal with 90\.0% avg confidence/)
      ).toBeInTheDocument()
    })

    it('only bullish signals: shows bullish count only', () => {
      const bullish: MarketSignalDetailed[] = [
        { type: 'PRICE_TARGET', confidence: 0.85, value: '$50,000', position: 0 },
        { type: 'PERCENTAGE_MOVE', confidence: 0.75, value: '10%', position: 10 }
      ]
      render(<SignalsChart signals={bullish} />)
      expect(screen.getByText('2')).toBeInTheDocument()
      // No bearish count span with amber class
      const amberSpan = document.querySelector('span.text-amber-500')
      expect(amberSpan).toBeNull()
    })

    it('only bearish signals: shows bearish count only', () => {
      const bearish: MarketSignalDetailed[] = [
        { type: 'VOLUME_SPIKE', confidence: 0.55, value: '200%', position: 0 }
      ]
      const { container } = render(<SignalsChart signals={bearish} />)
      const bearishSpan = container.querySelector('span.text-amber-500')
      expect(bearishSpan).toBeTruthy()
      expect(bearishSpan?.textContent?.trim()).toBe('1')
      const bullishSpan = container.querySelector('span.text-green-500')
      expect(bullishSpan).toBeNull()
    })

    it('many signals same type: aggregated count 10', () => {
      const many: MarketSignalDetailed[] = Array.from({ length: 10 }, (_, i) => ({
        type: 'PRICE_TARGET' as const,
        confidence: 0.8,
        value: '$50,000',
        position: i
      }))
      const { container } = render(<SignalsChart signals={many} />)
      // Header bullish span should show 10
      const bullishSpan = container.querySelector('span.text-green-500')
      expect(bullishSpan).toBeTruthy()
      expect(bullishSpan?.textContent?.trim()).toBe('10')
      // Stats grid PRICE TARGET card should also have count 10 in bold element
      const boldCounts = Array.from(container.querySelectorAll('.text-xl.font-bold')).map(el => el.textContent?.trim())
      expect(boldCounts).toContain('10')
      // Description reflects 10 signals
      expect(screen.getByText(/Analysis of 10 market signals/)).toBeInTheDocument()
    })

    it('very high confidence rounds properly (99.9%) in description', () => {
      const hi: MarketSignalDetailed[] = [
        { type: 'PRICE_TARGET', confidence: 0.999, value: '$50,000', position: 0 }
      ]
      render(<SignalsChart signals={hi} />)
      expect(screen.getByText(/99\.9% avg confidence/)).toBeInTheDocument()
    })

    it('very low confidence rounds properly (0.1%) in description', () => {
      const lo: MarketSignalDetailed[] = [
        { type: 'PRICE_TARGET', confidence: 0.001, value: '$50,000', position: 0 }
      ]
      render(<SignalsChart signals={lo} />)
      expect(screen.getByText(/0\.1% avg confidence/)).toBeInTheDocument()
    })
  })

  // ==== Snapshot (reduced) ====
  // We keep a single snapshot to detect large unexpected structural changes.
  describe('Snapshot', () => {
    it('matches snapshot with mixed signals', () => {
      const { container } = render(<SignalsChart signals={mockSignals} />)
      expect(container).toMatchSnapshot()
    })
  })
})
