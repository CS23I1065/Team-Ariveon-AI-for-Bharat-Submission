import { apiClient } from "./client"

export interface User {
  id: string
  email: string
  name: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
  created_at: string
  updated_at?: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}

export interface UpdateProfileRequest {
  name?: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
}

export const authApi = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.axios.post<AuthResponse>("/api/auth/register", data)
    // Store token in localStorage
    if (typeof window !== "undefined" && response.data.token) {
      localStorage.setItem("auth_token", response.data.token)
    }
    return response.data
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.axios.post<AuthResponse>("/api/auth/login", data)
    // Store token in localStorage
    if (typeof window !== "undefined" && response.data.token) {
      localStorage.setItem("auth_token", response.data.token)
    }
    return response.data
  },

  async logout(): Promise<void> {
    try {
      await apiClient.axios.post("/api/auth/logout")
    } finally {
      // Clear token from localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token")
      }
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.axios.get<{ user: User }>("/api/auth/me")
    return response.data.user
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await apiClient.axios.put<{ user: User }>("/api/auth/profile", data)
    return response.data.user
  },
}
