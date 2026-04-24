import { instance } from "@/axios/instance"
import type { User } from "@/types/api"

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  pseudonym: string
  email: string
  password: string
  confirmPassword: string
}

export const authService = {

  async login(credentials: LoginRequest): Promise<string> {
    const response = await instance.post<string>('/auth/login', credentials)
    return response.data
  },

  async register(data: RegisterRequest): Promise<string> {
    const response = await instance.post<string>('/auth/signup', data)
    return response.data
  },
  
  async currentUser(): Promise<User> {
    const response = await instance.get<User>('/users/me')
    return response.data
  },

  async logout(): Promise<void> {
    await instance.post('/auth/logout')
  },

  async updateProfile(data: { pseudonym?: string; email?: string }): Promise<User> {
    const response = await instance.put<User>('/users/me', data)
    return response.data
  },

  async updatePassword(data: { oldPassword: string; newPassword: string }): Promise<void> {
    await instance.put('/users/me/password', data)
  }

}
