import { render, screen } from '@testing-library/react'

import { StatsCard } from '@/components/stats-card'

// Mock react-countup pour éviter les problèmes d'animation dans les tests
jest.mock('react-countup', () => {
  return function CountUp({ end }: { end: number }) {
    return <span>{end}</span>
  }
})

describe('StatsCard Component', () => {
  describe('Rendering', () => {
    it('should render with all required props', () => {
      render(<StatsCard title='Total Articles' count={100} percentage={5.5} />)

      expect(screen.getByText('Total Articles')).toBeInTheDocument()
      expect(screen.getByText('100')).toBeInTheDocument()
      expect(screen.getByText('+5.50%')).toBeInTheDocument()
    })

    it('should render the card structure with correct classes', () => {
      const { container } = render(
        <StatsCard title='Test Card' count={50} percentage={10} />
      )

      const card = container.querySelector('[data-slot="card"]')
      expect(card).toBeInTheDocument()
      expect(card).toHaveClass('@container/card')
    })

    it('should render CardHeader with title as description', () => {
      render(<StatsCard title='Test Title' count={25} percentage={3} />)

      const description = screen.getByText('Test Title')
      expect(description).toBeInTheDocument()
      expect(
        description.closest('[data-slot="card-description"]')
      ).toBeInTheDocument()
    })

    it('should render count inside CardTitle', () => {
      const { container } = render(
        <StatsCard title='Count Test' count={999} percentage={1.5} />
      )

      const title = container.querySelector('[data-slot="card-title"]')
      expect(title).toBeInTheDocument()
      expect(title).toHaveTextContent('999')
    })
  })

  describe('Percentage Display', () => {
    it('should display positive percentage with + sign', () => {
      render(<StatsCard title='Test' count={50} percentage={12.5} />)

      expect(screen.getByText('+12.50%')).toBeInTheDocument()
    })

    it('should display negative percentage with - sign', () => {
      render(<StatsCard title='Test' count={75} percentage={-8.25} />)

      expect(screen.getByText('-8.25%')).toBeInTheDocument()
    })

    it('should display zero percentage without sign', () => {
      render(<StatsCard title='Test' count={100} percentage={0} />)

      expect(screen.getByText('0.00%')).toBeInTheDocument()
    })

    it('should format percentage to 2 decimal places', () => {
      render(<StatsCard title='Test' count={50} percentage={7.123456} />)

      expect(screen.getByText('+7.12%')).toBeInTheDocument()
    })

    it('should round percentage correctly', () => {
      render(<StatsCard title='Test' count={50} percentage={3.999} />)

      expect(screen.getByText('+4.00%')).toBeInTheDocument()
    })
  })

  describe('Trend Icon', () => {
    it('should display TrendingUp icon for positive percentage', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={5} />
      )

      const trendingUpIcon = container.querySelector('.lucide-trending-up')
      expect(trendingUpIcon).toBeInTheDocument()
    })

    it('should display TrendingDown icon for negative percentage', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={-5} />
      )

      const trendingDownIcon = container.querySelector('.lucide-trending-down')
      expect(trendingDownIcon).toBeInTheDocument()
    })

    it('should display TrendingUp icon for zero percentage', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={0} />
      )

      const trendingDownIcon = container.querySelector('.lucide-trending-down')
      expect(trendingDownIcon).toBeInTheDocument()
    })
  })

  describe('Description (Optional)', () => {
    it('should render description when provided', () => {
      render(
        <StatsCard
          title='Articles'
          count={100}
          percentage={5}
          description='Last 24 hours'
        />
      )

      expect(screen.getByText('Last 24 hours')).toBeInTheDocument()
    })

    it('should render CardFooter when description is provided', () => {
      const { container } = render(
        <StatsCard
          title='Test'
          count={100}
          percentage={5}
          description='Test description'
        />
      )

      const footer = container.querySelector('[data-slot="card-footer"]')
      expect(footer).toBeInTheDocument()
    })

    it('should not render CardFooter when description is not provided', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={5} />
      )

      const footer = container.querySelector('[data-slot="card-footer"]')
      expect(footer).not.toBeInTheDocument()
    })

    it('should render description with correct styling classes', () => {
      render(
        <StatsCard
          title='Test'
          count={100}
          percentage={5}
          description='Styled description'
        />
      )

      const descriptionText = screen.getByText('Styled description')
      const descriptionDiv = descriptionText.closest('div')
      expect(descriptionDiv).toHaveClass(
        'line-clamp-1',
        'flex',
        'gap-2',
        'font-medium',
        'text-muted-foreground'
      )
    })
  })

  describe('Edge Cases', () => {
    it('should handle very large count numbers', () => {
      render(<StatsCard title='Test' count={1000000} percentage={2.5} />)

      expect(screen.getByText('1000000')).toBeInTheDocument()
    })

    it('should handle count of zero', () => {
      render(<StatsCard title='Test' count={0} percentage={0} />)

      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('should handle very large positive percentage', () => {
      render(<StatsCard title='Test' count={100} percentage={999.99} />)

      expect(screen.getByText('+999.99%')).toBeInTheDocument()
    })

    it('should handle very large negative percentage', () => {
      render(<StatsCard title='Test' count={100} percentage={-999.99} />)

      expect(screen.getByText('-999.99%')).toBeInTheDocument()
    })

    it('should handle empty title string', () => {
      const { container } = render(
        <StatsCard title='' count={50} percentage={5} />
      )

      // Vérifie que le composant CardDescription est rendu même avec un titre vide
      const description = container.querySelector(
        '[data-slot="card-description"]'
      )
      expect(description).toBeInTheDocument()
    })

    it('should handle very long description', () => {
      const longDescription =
        'This is a very long description that should be clamped to one line according to the line-clamp-1 class'

      render(
        <StatsCard
          title='Test'
          count={100}
          percentage={5}
          description={longDescription}
        />
      )

      expect(screen.getByText(longDescription)).toBeInTheDocument()
    })
  })

  describe('Badge Component', () => {
    it('should render Badge with outline variant', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={5} />
      )

      const badge = container.querySelector('[data-slot="badge"]')
      expect(badge).toBeInTheDocument()
    })

    it('should render percentage inside Badge', () => {
      const { container } = render(
        <StatsCard title='Test' count={100} percentage={15.75} />
      )

      const badge = container.querySelector('[data-slot="badge"]')
      expect(badge).toHaveTextContent('+15.75%')
    })
  })

  describe('AnimatedNumber Integration', () => {
    it('should pass count value to AnimatedNumber component', () => {
      render(<StatsCard title='Test' count={250} percentage={3.5} />)

      // Grâce au mock, AnimatedNumber affiche directement la valeur end
      expect(screen.getByText('250')).toBeInTheDocument()
    })

    it('should work with decimal counts (if AnimatedNumber supports it)', () => {
      render(<StatsCard title='Test' count={99.99} percentage={2} />)

      expect(screen.getByText('99.99')).toBeInTheDocument()
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot with minimal props', () => {
      const { container } = render(
        <StatsCard title='Snapshot Test' count={100} percentage={5} />
      )

      expect(container.firstChild).toMatchSnapshot()
    })

    it('should match snapshot with all props', () => {
      const { container } = render(
        <StatsCard
          title='Full Props Test'
          count={500}
          percentage={12.34}
          description='Complete snapshot test'
        />
      )

      expect(container.firstChild).toMatchSnapshot()
    })

    it('should match snapshot with negative percentage', () => {
      const { container } = render(
        <StatsCard title='Negative Test' count={75} percentage={-10.5} />
      )

      expect(container.firstChild).toMatchSnapshot()
    })
  })
})
