import { render, screen, waitFor } from '@testing-library/react'
import { renderHook, act } from '@testing-library/react'
import { AuthProvider, useAuthContext } from '@/contexts/AuthContext'
import { authService } from '@/services/auth'
import type { ReactNode } from 'react'
import type { User } from '@/types/api'

jest.mock('@/services/auth')
const mockedAuthService = authService as jest.Mocked<typeof authService>

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('AuthProvider', () => {
    it('should show loading state initially', () => {
      mockedAuthService.currentUser.mockImplementation(() => new Promise(() => {}))

      render(
        <AuthProvider>
          <div>Test Child</div>
        </AuthProvider>
      )

      expect(screen.getByText('Chargement...')).toBeInTheDocument()
    })

    it('should load user on mount', async () => {
      const mockUser: User = {
        id: '1',
        pseudonym: 'testuser',
        email: 'test@example.com',
        role: 'USER',
        active: true,
        createdAt: new Date(),
      }
      
      mockedAuthService.currentUser.mockResolvedValue(mockUser)

      const wrapper = ({ children }: { children: ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      )

      const { result } = renderHook(() => useAuthContext(), { wrapper })

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser)
        expect(result.current.isAuthenticated).toBe(true)
      })
    })

    it('should handle when user is not authenticated', async () => {
      mockedAuthService.currentUser.mockRejectedValue(new Error('Unauthorized'))

      const wrapper = ({ children }: { children: ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      )

      const { result } = renderHook(() => useAuthContext(), { wrapper })

      await waitFor(() => {
        expect(result.current.user).toBeUndefined()
        expect(result.current.isAuthenticated).toBe(false)
      })
    })
  })

  describe('useAuthContext hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        renderHook(() => useAuthContext())
      }).toThrow('useAuthContext must be used within an AuthProvider')

      consoleError.mockRestore()
    })

    it('should provide login function', async () => {
      const mockToken = 'test-token-123'
      mockedAuthService.currentUser.mockResolvedValue({
        id: '1',
        pseudonym: 'testuser',
        email: 'test@example.com',
        role: 'USER',
        active: true,
        createdAt: new Date()
      })
      mockedAuthService.login.mockResolvedValue(mockToken)

      const wrapper = ({ children }: { children: ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      )

      const { result } = renderHook(() => useAuthContext(), { wrapper })

      await waitFor(() => expect(result.current.user).toBeDefined())

      await act(async () => {
        await result.current.login({
          email: 'test@example.com',
          password: 'password123'
        })
      })

      expect(mockedAuthService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      })
    })

    it('should provide register function', async () => {
      const mockToken = 'test-token-456'
      mockedAuthService.currentUser.mockResolvedValue({
        id: '2',
        pseudonym: 'newuser',
        email: 'new@example.com',
        role: 'USER',
        active: true,
        createdAt: new Date()
      })
      mockedAuthService.register.mockResolvedValue(mockToken)

      const wrapper = ({ children }: { children: ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      )

      const { result } = renderHook(() => useAuthContext(), { wrapper })

      await waitFor(() => expect(result.current.user).toBeDefined())

      await act(async () => {
        await result.current.register({
          pseudonym: 'newuser',
          email: 'new@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        })
      })

      expect(mockedAuthService.register).toHaveBeenCalledWith({
        pseudonym: 'newuser',
        email: 'new@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      })
    })
  })
})
