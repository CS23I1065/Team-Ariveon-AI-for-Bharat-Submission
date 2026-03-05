import { apiClient } from "./client"

export interface User {
  id: string
  name: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
}

export interface RegisterRequest {
  name: string
  learning_preferences?: {
    learning_style?: string
    pace?: string
    preferred_difficulty?: string
  }
}

export const authApi = {
  async register(data: RegisterRequest): Promise<{ user: User }> {
    const response = await apiClient.axios.post<{ user: User }>("/api/auth/register", data)
    return response.data
  },
}

