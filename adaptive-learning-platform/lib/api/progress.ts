import { apiClient } from "./client"

export interface UpdateProgressRequest {
  status?: 'not_started' | 'in_progress' | 'completed' | 'struggling'
  confidence_score?: number
  time_spent_seconds?: number
}

export const progressApi = {
  async getWorkflowProgress(workflowId: string): Promise<any> {
    const response = await apiClient.axios.get<{ progress: any }>(`/api/progress/workflow/${workflowId}`)
    return response.data.progress
  },

  async getSubtopicProgress(subtopicId: string): Promise<any> {
    const response = await apiClient.axios.get<{ progress: any }>(`/api/progress/subtopic/${subtopicId}`)
    return response.data.progress
  },

  async updateSubtopicProgress(subtopicId: string, data: UpdateProgressRequest): Promise<any> {
    const response = await apiClient.axios.put<{ message: string; progress: any }>(
      `/api/progress/subtopic/${subtopicId}`,
      data
    )
    return response.data.progress
  },

  async getSummary(): Promise<any> {
    const response = await apiClient.axios.get<{ summary: any }>("/api/progress/summary")
    return response.data.summary
  },
}
