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
      success: boolean
      data: {
        questions: any[]
        type: string
        test_mode: string
      }
    }>("/api/practice/generate", data)

    return {
      session_id: "", // Session ID not returned by backend yet
      questions: response.data.data.questions,
    }
  },

  async submit(data: SubmitPracticeRequest): Promise<SubmitPracticeResponse> {
    const response = await apiClient.axios.post<{
      success: boolean
      data: {
        score: number
        max_score: number
        percentage: number
        results: any[]
        overall_feedback: string
        needs_remediation: boolean
      }
    }>("/api/practice/submit", data)

    const responseData = response.data.data

    return {
      score: responseData.score,
      total: responseData.max_score,
      passed: !responseData.needs_remediation,
      results: responseData.results.map((r: any) => ({
        question_id: "", // Not returned by backend in results
        correct: r.is_correct,
        correct_answer: r.correct_answer,
        explanation: r.feedback,
        feedback: r.feedback
      })),
      confidence_after: responseData.percentage, // Using percentage as proxy for confidence
      next_action: responseData.needs_remediation ? 'remediation' : 'continue',
      overall_feedback: responseData.overall_feedback,
      percentage: responseData.percentage
    }
  },

  async getAttempts(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ data: any[] }>(`/api/practice/attempts/${subtopicId}`)
    return response.data.data
  },

  async getEvaluations(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ data: any[] }>(`/api/practice/evaluations/${subtopicId}`)
    return response.data.data
  },

  async getMistakes(subtopicId: string): Promise<any[]> {
    const response = await apiClient.axios.get<{ data: any[] }>(`/api/practice/mistakes/${subtopicId}`)
    return response.data.data
  },
}
