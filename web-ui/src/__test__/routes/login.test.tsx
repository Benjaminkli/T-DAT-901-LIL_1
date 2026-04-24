import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Login } from '@/routes/login'

// Mock du useAuth hook
const mockLogin = jest.fn()
const mockNavigate = jest.fn()

jest.mock('@/contexts/AuthContext', () => ({
  useAuthContext: () => ({
    login: mockLogin,
    isAuthenticated: false,
    user: undefined
  })
}))

jest.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
  createFileRoute: jest.fn(() => jest.fn())
}))

jest.mock('@/components/trading-background', () => ({
  TradingBackground: () => <div data-testid="trading-background" />
}))

describe('Login Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render login form with all elements', () => {
      render(<Login />)

      expect(screen.getByText('Connexion')).toBeInTheDocument()
      expect(screen.getByText('Entrez vos identifiants pour vous connecter')).toBeInTheDocument()
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
      expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument()
    })

    it('should render trading background', () => {
      render(<Login />)
      expect(screen.getByTestId('trading-background')).toBeInTheDocument()
    })

    it('should render link to register page', () => {
      render(<Login />)
      expect(screen.getByText('Pas encore de compte ?')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: "S'inscrire" })).toBeInTheDocument()
    })

    it('should have correct input placeholders', () => {
      render(<Login />)
      expect(screen.getByPlaceholderText('votre@email.com')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    })
  })

  describe('Form Interaction', () => {
    it('should update email input value', () => {
      render(<Login />)
      const emailInput = screen.getByLabelText('Email') as HTMLInputElement

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      expect(emailInput.value).toBe('test@example.com')
    })

    it('should update password input value', () => {
      render(<Login />)
      const passwordInput = screen.getByLabelText('Mot de passe') as HTMLInputElement

      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      expect(passwordInput.value).toBe('password123')
    })

    it('should disable inputs while loading', async () => {
      mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      render(<Login />)

      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: 'Se connecter' })

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(emailInput).toBeDisabled()
        expect(passwordInput).toBeDisabled()
        expect(submitButton).toBeDisabled()
      })
    })
  })

  describe('Form Submission', () => {
    it('should call login with correct credentials on submit', async () => {
      mockLogin.mockResolvedValue({})
      render(<Login />)

      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: 'Se connecter' })

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith({ email: 'test@example.com', password: 'password123' })
      })
    })

    it('should navigate to home on successful login', async () => {
      mockLogin.mockResolvedValue({})
      render(<Login />)

      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: 'Se connecter' })

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith({ to: '/' })
      })
    })

    it('should display error message on login failure', async () => {
      mockLogin.mockRejectedValue(new Error('Login failed'))
      render(<Login />)

      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: 'Se connecter' })

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Email ou mot de passe incorrect')).toBeInTheDocument()
      })
    })

    it('should show loading state during submission', async () => {
      mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      render(<Login />)

      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: 'Se connecter' })

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Connexion...')).toBeInTheDocument()
      })
    })
  })

  describe('Navigation', () => {
    it('should navigate to register page when clicking register link', () => {
      render(<Login />)

      const registerLink = screen.getByRole('button', { name: "S'inscrire" })
      fireEvent.click(registerLink)

      expect(mockNavigate).toHaveBeenCalledWith({ to: '/register' })
    })
  })

  describe('Form Validation', () => {
    it('should have required attribute on email input', () => {
      render(<Login />)
      const emailInput = screen.getByLabelText('Email')
      expect(emailInput).toHaveAttribute('required')
    })

    it('should have required attribute on password input', () => {
      render(<Login />)
      const passwordInput = screen.getByLabelText('Mot de passe')
      expect(passwordInput).toHaveAttribute('required')
    })

    it('should have email type on email input', () => {
      render(<Login />)
      const emailInput = screen.getByLabelText('Email')
      expect(emailInput).toHaveAttribute('type', 'email')
    })

    it('should have password type on password input', () => {
      render(<Login />)
      const passwordInput = screen.getByLabelText('Mot de passe')
      expect(passwordInput).toHaveAttribute('type', 'password')
    })
  })
})
