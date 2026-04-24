import { instance } from '@/axios/instance'
import type { User } from '@/types/api'
import { Role } from '@/types/api'

export interface PageableRequest {
  page: number
  size: number
  sort?: string[]
}

export interface UsersResponse {
  _embedded: {
    userBoList: User[]
  }
  _links: {
    first?: { href: string }
    self: { href: string }
    next?: { href: string }
    last?: { href: string }
  }
  page: {
    size: number
    totalElements: number
    totalPages: number
    number: number
  }
}

export interface CreateUserRequest {
  pseudonym: string
  email: string
  password: string
  role: Role
  active: boolean
}

export interface UpdateUserRequest {
  pseudonym?: string
  email?: string
  role?: Role
  active?: boolean
}

export const adminService = {
  // Users Management
  async getUsers(pageable: PageableRequest): Promise<UsersResponse> {
    const params = new URLSearchParams({
      page: String(pageable.page),
      size: String(pageable.size),
    })

    if (pageable.sort && pageable.sort.length > 0) {
      for (const s of pageable.sort) {
        params.append('sort', s)
      }
    }

    const response = await instance.get<UsersResponse>(`/users?${params.toString()}`)
    return response.data
  },

  async getUserById(userId: string): Promise<User> {
    const response = await instance.get<User>(`/users/${userId}`)
    return response.data
  },

  async createUser(data: CreateUserRequest): Promise<User> {
    const response = await instance.post<User>('/users', data)
    return response.data
  },

  async updateUser(userId: string, data: UpdateUserRequest): Promise<User> {
    const response = await instance.put<User>(`/users/${userId}`, data)
    return response.data
  },

  async deleteUser(userId: string): Promise<void> {
    await instance.delete(`/users/${userId}`)
  },

  // Articles Analysis Management
  async initiateAnalysis(articleIds: string[], force = false): Promise<string> {
    const params = new URLSearchParams({
      force: String(force),
    })

    const response = await instance.post<string>(`/articles/init-analysis?${params.toString()}`, articleIds)
    return response.data
  },
}
