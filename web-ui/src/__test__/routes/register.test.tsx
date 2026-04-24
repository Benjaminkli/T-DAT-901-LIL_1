import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Register } from '@/routes/register'

// Mock du useAuth hook
const mockRegister = jest.fn()
const mockNavigate = jest.fn()

jest.mock('@/contexts/AuthContext', () => ({
  useAuthContext: () => ({
    register: mockRegister,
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

describe('Register Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render register form with all elements', () => {
      render(<Register />)

      expect(screen.getByText('Inscription')).toBeInTheDocument()
      expect(screen.getByText('Créez un compte pour accéder à la plateforme')).toBeInTheDocument()
      expect(screen.getByLabelText("Nom d'utilisateur")).toBeInTheDocument()
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
      expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
      expect(screen.getByLabelText('Confirmer le mot de passe')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: "S'inscrire" })).toBeInTheDocument()
    })

    it('should render trading background', () => {
      render(<Register />)
      expect(screen.getByTestId('trading-background')).toBeInTheDocument()
    })

    it('should render link to login page', () => {
      render(<Register />)
      expect(screen.getByText('Déjà un compte ?')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument()
    })

    it('should have correct input placeholders', () => {
      render(<Register />)
      expect(screen.getByPlaceholderText('john_doe')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('votre@email.com')).toBeInTheDocument()
    })
  })

  describe('Form Interaction', () => {
    it('should update username input value', () => {
      render(<Register />)
      const usernameInput = screen.getByLabelText("Nom d'utilisateur") as HTMLInputElement

      fireEvent.change(usernameInput, { target: { value: 'testuser' } })
      expect(usernameInput.value).toBe('testuser')
    })

    it('should update email input value', () => {
      render(<Register />)
      const emailInput = screen.getByLabelText('Email') as HTMLInputElement

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      expect(emailInput.value).toBe('test@example.com')
    })

    it('should update password input value', () => {
      render(<Register />)
      const passwordInput = screen.getByLabelText('Mot de passe') as HTMLInputElement

      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      expect(passwordInput.value).toBe('password123')
    })

    it('should update confirm password input value', () => {
      render(<Register />)
      const confirmPasswordInput = screen.getByLabelText('Confirmer le mot de passe') as HTMLInputElement

      fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } })
      expect(confirmPasswordInput.value).toBe('password123')
    })

    it('should disable inputs while loading', async () => {
      mockRegister.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      render(<Register />)

      const usernameInput = screen.getByLabelText("Nom d'utilisateur")
      const emailInput = screen.getByLabelText('Email')
      const passwordInput = screen.getByLabelText('Mot de passe')
      const submitButton = screen.getByRole('button', { name: "S'inscrire" })

      fireEvent.change(usernameInput, { target: { value: 'testuser' } })
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
      fireEvent.change(passwordInput, { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(usernameInput).toBeDisabled()
        expect(emailInput).toBeDisabled()
        expect(passwordInput).toBeDisabled()
        expect(submitButton).toBeDisabled()
      })
    })
  })

  describe('Form Validation', () => {
    it('should show error when passwords do not match', async () => {
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'different' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(screen.getByText('Les mots de passe ne correspondent pas')).toBeInTheDocument()
      })
    })

    it('should show error when password is too short', async () => {
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: '12345' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: '12345' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(screen.getByText('Le mot de passe doit contenir au moins 6 caractères')).toBeInTheDocument()
      })
    })

    it('should have required attributes on all inputs', () => {
      render(<Register />)
      
      expect(screen.getByLabelText("Nom d'utilisateur")).toHaveAttribute('required')
      expect(screen.getByLabelText('Email')).toHaveAttribute('required')
      expect(screen.getByLabelText('Mot de passe')).toHaveAttribute('required')
      expect(screen.getByLabelText('Confirmer le mot de passe')).toHaveAttribute('required')
    })

    it('should have minLength attribute on password inputs', () => {
      render(<Register />)
      
      expect(screen.getByLabelText('Mot de passe')).toHaveAttribute('minLength', '6')
      expect(screen.getByLabelText('Confirmer le mot de passe')).toHaveAttribute('minLength', '6')
    })
  })

  describe('Form Submission', () => {
    it('should call register with correct data on submit', async () => {
      mockRegister.mockResolvedValue({})
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith({ pseudonym: 'testuser', email: 'test@example.com', password: 'password123', confirmPassword: 'password123' })
      })
    })

    it('should navigate to login page on successful registration', async () => {
      jest.useFakeTimers()
      mockRegister.mockResolvedValue({})
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      // Attendre que le message de succès apparaisse
      await waitFor(() => {
        expect(screen.getByText('Compte créé avec succès ! Redirection vers la page de connexion...')).toBeInTheDocument()
      })

      // Avancer les timers pour déclencher le setTimeout de navigation
      jest.advanceTimersByTime(2000)

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith({ to: '/login' })
      })

      jest.useRealTimers()
    })

    it('should display error message when email already exists', async () => {
      mockRegister.mockRejectedValue({ response: { status: 409 } })
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'existing@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(screen.getByText('Cet email est déjà utilisé')).toBeInTheDocument()
      })
    })

    it('should display generic error message on other errors', async () => {
      mockRegister.mockRejectedValue(new Error('Network error'))
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(screen.getByText("Une erreur est survenue lors de l'inscription")).toBeInTheDocument()
      })
    })

    it('should show loading state during submission', async () => {
      mockRegister.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      render(<Register />)

      fireEvent.change(screen.getByLabelText("Nom d'utilisateur"), { target: { value: 'testuser' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } })
      fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
      fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), { target: { value: 'password123' } })
      fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

      await waitFor(() => {
        expect(screen.getByText('Inscription...')).toBeInTheDocument()
      })
    })
  })

  describe('Navigation', () => {
    it('should navigate to login page when clicking login link', () => {
      render(<Register />)

      const loginLink = screen.getByRole('button', { name: 'Se connecter' })
      fireEvent.click(loginLink)

      expect(mockNavigate).toHaveBeenCalledWith({ to: '/login' })
    })
  })
})
