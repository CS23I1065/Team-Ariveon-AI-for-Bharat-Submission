import { apiClient } from "./client"
import type { TutorSession } from "./types"

export interface ReadinessCheck {
  isReady: boolean
  messagesReviewed: number
  confidenceLevel: number
  recommendation: string
}

export const remediationApi = {
  async checkReadiness(subtopicId: string): Promise<ReadinessCheck> {
    const response = await apiClient.axios.post<{ success: boolean; data: ReadinessCheck }>(
      `/api/remediation/check-readiness/${subtopicId}`
    )
    return response.data.data
  },

  async retryPractice(subtopicId: string): Promise<{ authorized: boolean; message: string }> {
    const response = await apiClient.axios.post<{
      success: boolean
      authorized: boolean
      message: string
    }>(`/api/remediation/retry-practice/${subtopicId}`)
    return {
      authorized: response.data.authorized,
      message: response.data.message,
    }
  },

  async getRemediationSession(subtopicId: string): Promise<TutorSession> {
    const response = await apiClient.axios.get<{ session: TutorSession }>(
      `/api/remediation/history/${subtopicId}`
    )
    return response.data.session
  },
}
