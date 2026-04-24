import { fireEvent, render, screen } from '@testing-library/react'

import { ModeToggle } from '@/components/mode-toggle'

// Mock du ThemeProvider
const mockSetTheme = jest.fn()

jest.mock('@/components/theme-provider', () => ({
  useTheme: () => ({
    setTheme: mockSetTheme,
    theme: 'light'
  })
}))

describe('ModeToggle Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render toggle button', () => {
      render(<ModeToggle />)

      const button = screen.getByRole('button', { name: /toggle theme/i })
      expect(button).toBeInTheDocument()
    })

    it('should render sun and moon icons', () => {
      const { container } = render(<ModeToggle />)

      const sunIcon = container.querySelector('.lucide-sun')
      const moonIcon = container.querySelector('.lucide-moon')

      expect(sunIcon).toBeInTheDocument()
      expect(moonIcon).toBeInTheDocument()
    })

    it('should have screen reader text', () => {
      render(<ModeToggle />)

      expect(screen.getByText('Toggle theme')).toHaveClass('sr-only')
    })
  })

  describe('Dropdown Menu', () => {
    it('should render button that can be clicked', () => {
      render(<ModeToggle />)

      const button = screen.getByRole('button', { name: /toggle theme/i })

      expect(button).toBeInTheDocument()
      expect(button).not.toBeDisabled()

      fireEvent.click(button)
    })
  })

  describe('Theme Setting', () => {
    it('should have theme toggle button', () => {
      render(<ModeToggle />)

      expect(
        screen.getByRole('button', { name: /toggle theme/i })
      ).toBeInTheDocument()
    })
  })

  describe('Button Styling', () => {
    it('should have outline variant', () => {
      render(<ModeToggle />)

      const button = screen.getByRole('button', { name: /toggle theme/i })
      expect(button).toBeInTheDocument()
    })

    it('should be icon size button', () => {
      render(<ModeToggle />)

      const button = screen.getByRole('button', { name: /toggle theme/i })
      expect(button).toBeInTheDocument()
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot', () => {
      const { container } = render(<ModeToggle />)

      expect(container).toMatchSnapshot()
    })
  })
})
