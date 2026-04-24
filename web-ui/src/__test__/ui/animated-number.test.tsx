import { render, screen } from '@testing-library/react'

import { AnimatedNumber } from '@/components/animated-number'

// Mock react-countup
jest.mock('react-countup', () => {
  return function CountUp({ end, prefix, suffix, decimals, className }: any) {
    const formatted = typeof end === 'number' ? end.toFixed(decimals || 0) : end
    return (
      <span className={className}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    )
  }
})

describe('AnimatedNumber Component', () => {
  describe('Rendering', () => {
    it('should render with basic value', () => {
      render(<AnimatedNumber value={100} />)

      expect(screen.getByText('100')).toBeInTheDocument()
    })

    it('should render with decimal places', () => {
      render(<AnimatedNumber value={99.99} decimals={2} />)

      expect(screen.getByText('99.99')).toBeInTheDocument()
    })

    it('should render with prefix', () => {
      render(<AnimatedNumber value={100} prefix='$' />)

      expect(screen.getByText('$100')).toBeInTheDocument()
    })

    it('should render with suffix', () => {
      render(<AnimatedNumber value={50} suffix='%' />)

      expect(screen.getByText('50%')).toBeInTheDocument()
    })

    it('should render with both prefix and suffix', () => {
      render(<AnimatedNumber value={1000} prefix='$' suffix=' USD' />)

      expect(screen.getByText('$1000 USD')).toBeInTheDocument()
    })

    it('should apply custom className', () => {
      render(<AnimatedNumber value={100} className='custom-class' />)

      const element = screen.getByText('100')
      expect(element).toHaveClass('custom-class')
    })
  })

  describe('Decimal Formatting', () => {
    it('should format with 0 decimals by default', () => {
      render(<AnimatedNumber value={123.456} />)

      expect(screen.getByText('123')).toBeInTheDocument()
    })

    it('should format with 1 decimal', () => {
      render(<AnimatedNumber value={123.456} decimals={1} />)

      expect(screen.getByText('123.5')).toBeInTheDocument()
    })

    it('should format with 2 decimals', () => {
      render(<AnimatedNumber value={123.456} decimals={2} />)

      expect(screen.getByText('123.46')).toBeInTheDocument()
    })

    it('should format with 3 decimals', () => {
      render(<AnimatedNumber value={123.456789} decimals={3} />)

      expect(screen.getByText('123.457')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero value', () => {
      render(<AnimatedNumber value={0} />)

      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('should handle negative value', () => {
      render(<AnimatedNumber value={-100} />)

      expect(screen.getByText('-100')).toBeInTheDocument()
    })

    it('should handle large numbers', () => {
      render(<AnimatedNumber value={1000000} />)

      expect(screen.getByText('1000000')).toBeInTheDocument()
    })

    it('should handle very small decimals', () => {
      render(<AnimatedNumber value={0.001} decimals={3} />)

      expect(screen.getByText('0.001')).toBeInTheDocument()
    })
  })

  describe('Props Combination', () => {
    it('should work with all props together', () => {
      render(
        <AnimatedNumber
          value={1234.56}
          decimals={2}
          prefix='€'
          suffix=' EUR'
          duration={2}
          className='price-display'
        />
      )

      expect(screen.getByText('€1234.56 EUR')).toBeInTheDocument()
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot with basic props', () => {
      const { container } = render(<AnimatedNumber value={100} />)

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with all props', () => {
      const { container } = render(
        <AnimatedNumber
          value={999.99}
          decimals={2}
          prefix='$'
          suffix=' USD'
          duration={1.5}
          className='animated-price'
        />
      )

      expect(container).toMatchSnapshot()
    })
  })
})
