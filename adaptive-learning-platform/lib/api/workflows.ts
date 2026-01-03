import { apiClient } from "./client"
import type {
  Workflow,
  GenerateWorkflowRequest,
  GenerateWorkflowResponse,
  WorkflowProgress,
  ProgressSummary,
} from "./types"

export const workflowsApi = {
  async generate(data: GenerateWorkflowRequest): Promise<GenerateWorkflowResponse> {
    const response = await apiClient.axios.post<GenerateWorkflowResponse>("/api/workflows/generate", data)
    return response.data
  },

  async list(): Promise<Workflow[]> {
    const response = await apiClient.axios.get<{ workflows: Workflow[] }>("/api/workflows")
    return response.data.workflows
  },

  async getSummaries(): Promise<ProgressSummary> {
    const response = await apiClient.axios.get<ProgressSummary>("/api/workflows/summaries")
    return response.data
  },

  async getDetails(id: string): Promise<WorkflowProgress> {
    const response = await apiClient.axios.get<WorkflowProgress>(`/api/workflows/${id}`)
    return response.data
  },

  async start(id: string): Promise<Workflow> {
    const response = await apiClient.axios.post<Workflow>(`/api/workflows/${id}/start`)
    return response.data
  },

  async delete(id: string): Promise<void> {
    await apiClient.axios.delete(`/api/workflows/${id}`)
  },
}
