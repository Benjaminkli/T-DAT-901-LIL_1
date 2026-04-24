// Mock axios instance
jest.mock('@/axios/instance', () => ({
  instance: {
    post: jest.fn(),
    get: jest.fn()
  }
}))

import { authService } from '@/services/auth'
import { instance } from '@/axios/instance'

const mockedInstance = instance as jest.Mocked<typeof instance>

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('login', () => {
    it('should successfully login and return token', async () => {
      const mockToken = 'test-token-123'
      mockedInstance.post.mockResolvedValue({ data: mockToken })

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123'
      })

      expect(result).toBe(mockToken)
      expect(mockedInstance.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      })
    })

    it('should throw error on failed login', async () => {
      mockedInstance.post.mockRejectedValue(new Error('Login failed'))

      await expect(
        authService.login({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
      ).rejects.toThrow('Login failed')
    })
  })

  describe('register', () => {
    it('should successfully register and return token', async () => {
      const mockToken = 'test-token-456'
      mockedInstance.post.mockResolvedValue({ data: mockToken })

      const result = await authService.register({
        pseudonym: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      })

      expect(result).toBe(mockToken)
      expect(mockedInstance.post).toHaveBeenCalledWith('/auth/signup', {
        pseudonym: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      })
    })

    it('should throw error on failed registration', async () => {
      mockedInstance.post.mockRejectedValue(new Error('Registration failed'))

      await expect(
        authService.register({
          pseudonym: 'testuser',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        })
      ).rejects.toThrow('Registration failed')
    })
  })

  describe('currentUser', () => {
    it('should fetch and return current user', async () => {
      const mockUser = {
        id: '1',
        pseudonym: 'testuser',
        email: 'test@example.com',
        role: 'USER',
        active: true,
        createdAt: new Date()
      }
      
      mockedInstance.get.mockResolvedValue({ data: mockUser })

      const result = await authService.currentUser()

      expect(result).toEqual(mockUser)
      expect(mockedInstance.get).toHaveBeenCalledWith('/users/me')
    })

    it('should throw error if not authenticated', async () => {
      mockedInstance.get.mockRejectedValue(new Error('Unauthorized'))

      await expect(authService.currentUser()).rejects.toThrow('Unauthorized')
    })
  })
})
