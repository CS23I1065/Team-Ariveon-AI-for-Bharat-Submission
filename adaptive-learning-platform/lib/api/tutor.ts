import { apiClient } from "./client"
import type { TutorSession, UpdateTutorSessionRequest, CreateTutorSessionRequest } from "./types"

export const tutorApi = {
  async createSession(data: CreateTutorSessionRequest): Promise<{ message: string; sessionId: string; prompt: string; conversation_history: any[] }> {
    const response = await apiClient.axios.post<{
      message: string
      sessionId: string
      prompt: string
      conversation_history: any[]
    }>("/api/tutor/session", data)
    return response.data
  },

  async getSession(id: string): Promise<TutorSession> {
    const response = await apiClient.axios.get<{ session: TutorSession }>(`/api/tutor/session/${id}`)
    return response.data.session
  },

  async updateSession(id: string, data: UpdateTutorSessionRequest): Promise<{ message: string; conversation_history: any[] }> {
    const response = await apiClient.axios.put<{
      message: string
      conversation_history: any[]
    }>(`/api/tutor/session/${id}`, data)
    return response.data
  },

  async completeSubtopic(
    sessionId: string,
    data: { confidence_score: number }
  ): Promise<{
    message: string
    subtopic_id: string
    completed_subtopics: number
    trigger_next_node: boolean
    next_action: string
  }> {
    const response = await apiClient.axios.post<{
      message: string
      subtopic_id: string
      completed_subtopics: number
      trigger_next_node: boolean
      next_action: string
    }>(`/api/tutor/session/${sessionId}/complete-subtopic`, data)
    return response.data
  },

  async listSessions(params?: { limit?: number; offset?: number }): Promise<TutorSession[]> {
    const response = await apiClient.axios.get<{ sessions: TutorSession[] }>("/api/tutor/sessions", { params })
    return response.data.sessions
  },
}
