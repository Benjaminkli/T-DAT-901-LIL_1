import { render } from '@testing-library/react'

import { TradingBackground } from '@/components/trading-background'

describe('TradingBackground Component', () => {
  describe('Container Rendering', () => {
    it('should render main container', () => {
      const { container } = render(<TradingBackground />)

      const mainDiv = container.querySelector('.fixed.inset-0.-z-10')
      expect(mainDiv).toBeInTheDocument()
    })

    it('should have overflow hidden', () => {
      const { container } = render(<TradingBackground />)

      const mainDiv = container.querySelector('.overflow-hidden')
      expect(mainDiv).toBeInTheDocument()
    })

    it('should have pointer events disabled', () => {
      const { container } = render(<TradingBackground />)

      const mainDiv = container.querySelector('.pointer-events-none')
      expect(mainDiv).toBeInTheDocument()
    })

    it('should be positioned behind content with z-index', () => {
      const { container } = render(<TradingBackground />)

      const mainDiv = container.querySelector('.-z-10')
      expect(mainDiv).toBeInTheDocument()
    })
  })

  describe('Grid Pattern', () => {
    it('should render grid pattern overlay', () => {
      const { container } = render(<TradingBackground />)

      const gridPattern = container.querySelector(
        '.absolute.inset-0.opacity-\\[0\\.02\\]'
      )
      expect(gridPattern).toBeInTheDocument()
    })

    it('should have correct background image style', () => {
      const { container } = render(<TradingBackground />)

      const gridPattern = container.querySelector(
        '.absolute.inset-0.opacity-\\[0\\.02\\]'
      )
      expect(gridPattern).toHaveStyle({
        backgroundSize: '40px 40px'
      })
    })

    it('should have dark mode opacity class', () => {
      const { container } = render(<TradingBackground />)

      const gridPattern = container.querySelector(
        '.dark\\:opacity-\\[0\\.05\\]'
      )
      expect(gridPattern).toBeInTheDocument()
    })
  })

  describe('Animated Blobs', () => {
    it('should render three animated blob elements', () => {
      const { container } = render(<TradingBackground />)

      const blobs = container.querySelectorAll(
        '.rounded-full.blur-3xl.animate-pulse'
      )
      expect(blobs).toHaveLength(3)
    })

    it('should render blue blob at top left', () => {
      const { container } = render(<TradingBackground />)

      const blueBlob = container.querySelector('.bg-blue-500\\/10')
      expect(blueBlob).toBeInTheDocument()
      expect(blueBlob).toHaveClass('top-0', 'left-1/4')
    })

    it('should render green blob at bottom right', () => {
      const { container } = render(<TradingBackground />)

      const greenBlob = container.querySelector('.bg-green-500\\/10')
      expect(greenBlob).toBeInTheDocument()
      expect(greenBlob).toHaveClass('bottom-0', 'right-1/4')
    })

    it('should render purple blob at center', () => {
      const { container } = render(<TradingBackground />)

      const purpleBlob = container.querySelector('.bg-purple-500\\/10')
      expect(purpleBlob).toBeInTheDocument()
      expect(purpleBlob).toHaveClass('top-1/2', 'left-1/2')
    })

    it('should have correct blob sizes', () => {
      const { container } = render(<TradingBackground />)

      const blobs = container.querySelectorAll('.w-96.h-96')
      expect(blobs).toHaveLength(3)
    })

    it('should have dark mode blob colors', () => {
      const { container } = render(<TradingBackground />)

      const darkBlueBlob = container.querySelector('.dark\\:bg-blue-500\\/5')
      const darkGreenBlob = container.querySelector('.dark\\:bg-green-500\\/5')
      const darkPurpleBlob = container.querySelector(
        '.dark\\:bg-purple-500\\/5'
      )

      expect(darkBlueBlob).toBeInTheDocument()
      expect(darkGreenBlob).toBeInTheDocument()
      expect(darkPurpleBlob).toBeInTheDocument()
    })
  })

  describe('SVG Wave Pattern', () => {
    it('should render SVG element', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })

    it('should have correct SVG attributes', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg')
      expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg')
    })

    it('should have full width and height classes', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg.w-full.h-full')
      expect(svg).toBeInTheDocument()
    })

    it('should have correct opacity', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg.opacity-\\[0\\.03\\]')
      expect(svg).toBeInTheDocument()
    })

    it('should have dark mode opacity class', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg.dark\\:opacity-\\[0\\.08\\]')
      expect(svg).toBeInTheDocument()
    })

    it('should render linear gradient', () => {
      const { container } = render(<TradingBackground />)

      const gradient = container.querySelector('linearGradient#grad1')
      expect(gradient).toBeInTheDocument()
    })

    it('should have gradient stops', () => {
      const { container } = render(<TradingBackground />)

      const stops = container.querySelectorAll('linearGradient#grad1 stop')
      expect(stops).toHaveLength(2)
    })

    it('should render two path elements', () => {
      const { container } = render(<TradingBackground />)

      const paths = container.querySelectorAll('svg path')
      expect(paths).toHaveLength(2)
    })

    it('should have animated paths', () => {
      const { container } = render(<TradingBackground />)

      const animatedPaths = container.querySelectorAll('svg path.animate-pulse')
      expect(animatedPaths).toHaveLength(2)
    })

    it('should apply gradient fill to paths', () => {
      const { container } = render(<TradingBackground />)

      const paths = container.querySelectorAll('svg path')
      paths.forEach(path => {
        expect(path).toHaveAttribute('fill', 'url(#grad1)')
      })
    })
  })

  describe('Animation Classes', () => {
    it('should have animate-pulse on blobs', () => {
      const { container } = render(<TradingBackground />)

      const animatedBlobs = container.querySelectorAll(
        '.rounded-full.animate-pulse'
      )
      expect(animatedBlobs.length).toBeGreaterThan(0)
    })

    it('should have delay classes on some blobs', () => {
      const { container } = render(<TradingBackground />)

      const delayedBlob = container.querySelector('.delay-700')
      expect(delayedBlob).toBeInTheDocument()
    })

    it('should have delay-1000 on purple blob', () => {
      const { container } = render(<TradingBackground />)

      const purpleBlob = container.querySelector('.bg-purple-500\\/10')
      expect(purpleBlob).toHaveClass('delay-1000')
    })

    it('should have delay-500 on second path', () => {
      const { container } = render(<TradingBackground />)

      const paths = container.querySelectorAll('svg path')
      const secondPath = paths[1]
      expect(secondPath).toHaveClass('delay-500')
    })
  })

  describe('Styling and Layout', () => {
    it('should use absolute positioning for all elements', () => {
      const { container } = render(<TradingBackground />)

      const absoluteElements = container.querySelectorAll('.absolute')
      expect(absoluteElements.length).toBeGreaterThan(0)
    })

    it('should have blur effect on blobs', () => {
      const { container } = render(<TradingBackground />)

      const blurredElements = container.querySelectorAll('.blur-3xl')
      expect(blurredElements).toHaveLength(3)
    })

    it('should have rounded-full class on blobs', () => {
      const { container } = render(<TradingBackground />)

      const roundedBlobs = container.querySelectorAll('.rounded-full')
      expect(roundedBlobs).toHaveLength(3)
    })

    it('should position SVG absolutely', () => {
      const { container } = render(<TradingBackground />)

      const svg = container.querySelector('svg.absolute')
      expect(svg).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should render without errors', () => {
      expect(() => {
        render(<TradingBackground />)
      }).not.toThrow()
    })

    it('should be purely decorative (no interactive elements)', () => {
      const { container } = render(<TradingBackground />)

      const buttons = container.querySelectorAll('button')
      const links = container.querySelectorAll('a')
      const inputs = container.querySelectorAll('input')

      expect(buttons).toHaveLength(0)
      expect(links).toHaveLength(0)
      expect(inputs).toHaveLength(0)
    })

    it('should not have any text content', () => {
      const { container } = render(<TradingBackground />)

      const mainDiv = container.firstChild
      expect(mainDiv?.textContent).toBe('')
    })

    it('should have exactly one root element', () => {
      const { container } = render(<TradingBackground />)

      expect(container.children).toHaveLength(1)
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { container } = render(<TradingBackground />)

      expect(container).toMatchSnapshot()
    })

    it('should render consistently', () => {
      const { container: container1 } = render(<TradingBackground />)
      const { container: container2 } = render(<TradingBackground />)

      expect(container1.innerHTML).toBe(container2.innerHTML)
    })
  })
})
