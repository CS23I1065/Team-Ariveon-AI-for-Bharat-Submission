import { apiClient } from "./client"
import type { TutorSession, UpdateTutorSessionRequest, CreateTutorSessionRequest } from "./types"

export const tutorApi = {
  async createSession(data: CreateTutorSessionRequest): Promise<TutorSession> {
    const response = await apiClient.axios.post<TutorSession>("/api/tutor/session", data)
    return response.data
  },

  async getSession(id: string): Promise<TutorSession> {
    const response = await apiClient.axios.get<TutorSession>(`/api/tutor/session/${id}`)
    return response.data
  },

  async updateSession(id: string, data: UpdateTutorSessionRequest): Promise<TutorSession> {
    const response = await apiClient.axios.put<TutorSession>(`/api/tutor/session/${id}`, data)
    return response.data
  },

  async completeSubtopic(sessionId: string): Promise<{ success: boolean; next_action: string }> {
    const response = await apiClient.axios.post<{ success: boolean; next_action: string }>(
      `/api/tutor/session/${sessionId}/complete-subtopic`,
    )
    return response.data
  },
}
