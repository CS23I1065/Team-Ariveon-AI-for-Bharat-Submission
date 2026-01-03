import { apiClient } from "./client"
import type {
  GeneratePracticeRequest,
  GeneratePracticeResponse,
  SubmitPracticeRequest,
  SubmitPracticeResponse,
} from "./types"

export const practiceApi = {
  async generate(data: GeneratePracticeRequest): Promise<GeneratePracticeResponse> {
    const response = await apiClient.axios.post<GeneratePracticeResponse>("/api/practice/generate", data)
    return response.data
  },

  async submit(data: SubmitPracticeRequest): Promise<SubmitPracticeResponse> {
    const response = await apiClient.axios.post<SubmitPracticeResponse>("/api/practice/submit", data)
    return response.data
  },

  async getAttempts(subtopicId: string): Promise<any> {
    const response = await apiClient.axios.get(`/api/practice/attempts/${subtopicId}`)
    return response.data
  },
}
