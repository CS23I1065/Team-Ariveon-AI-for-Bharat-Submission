import { apiClient } from "./client"
import type {
  GeneratePracticeRequest,
  GeneratePracticeResponse,
  SubmitPracticeRequest,
  SubmitPracticeResponse,
} from "./types"

export const practiceApi = {
  async generate(data: GeneratePracticeRequest): Promise<GeneratePracticeResponse> {
    const response = await apiClient.axios.post<{
      message: string
      questions: any[]
      metadata: any
    }>("/api/practice/generate", data)
    return {
      session_id: response.data.metadata?.session_id || "",
      questions: response.data.questions,
    }
  },

  async submit(data: SubmitPracticeRequest): Promise<SubmitPracticeResponse> {
    const response = await apiClient.axios.post<{
      message: string
      evaluation: {
        score: number
        total: number
        passed: boolean
        results: any[]
        confidence_after: number
        next_action: string
      }
    }>("/api/practice/submit", data)
    return {
      score: response.data.evaluation.score,
      total: response.data.evaluation.total,
      passed: response.data.evaluation.passed,
      results: response.data.evaluation.results,
      confidence_after: response.data.evaluation.confidence_after,
      next_action: response.data.evaluation.next_action as any,
    }
  },

  async getAttempts(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ attempts: any[] }>(`/api/practice/attempts/${subtopicId}`)
    return response.data.attempts
  },

  async getEvaluations(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ evaluations: any[] }>(`/api/practice/evaluations/${subtopicId}`)
    return response.data.evaluations
  },

  async getMistakes(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ mistakes: any[] }>(`/api/practice/mistakes/${subtopicId}`)
    return response.data.mistakes
  },
}
