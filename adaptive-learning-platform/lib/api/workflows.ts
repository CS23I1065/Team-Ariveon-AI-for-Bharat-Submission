import { apiClient } from "./client"
import type {
  Workflow,
  GenerateWorkflowRequest,
  GenerateWorkflowResponse,
  WorkflowProgress,
  ProgressSummary,
  WorkflowTemplate,
  WorkflowStatus,
  WorkflowNode,
} from "./types"

export const workflowsApi = {
  async generate(data: GenerateWorkflowRequest): Promise<GenerateWorkflowResponse> {
    const response = await apiClient.axios.post<{
      message: string
      workflow: Workflow
      nodes: WorkflowNode[]
      generation: any
    }>("/api/workflows/generate", data)
    return {
      workflow: response.data.workflow,
      nodes: response.data.nodes || [],
      generation: response.data.generation
    }
  },

  async list(): Promise<Workflow[]> {
    const response = await apiClient.axios.get<{ workflows: Workflow[] }>("/api/workflows")
    return response.data.workflows
  },

  async getSummaries(): Promise<ProgressSummary> {
    const response = await apiClient.axios.get<ProgressSummary>("/api/workflows/summaries")
    return response.data
  },

  async getDetails(id: string): Promise<Workflow> {
    const response = await apiClient.axios.get<{ workflow: Workflow }>(`/api/workflows/${id}`)
    return response.data.workflow
  },

  async start(id: string): Promise<{ message: string; workflowId: string; currentNode: string; status: string }> {
    const response = await apiClient.axios.post<{
      message: string
      workflowId: string
      currentNode: string
      status: string
    }>(`/api/workflows/${id}/start`)
    return response.data
  },

  async delete(id: string): Promise<void> {
    await apiClient.axios.delete(`/api/workflows/${id}`)
  },

  async getTemplates(): Promise<WorkflowTemplate[]> {
    const response = await apiClient.axios.get<{ templates: WorkflowTemplate[] }>("/api/workflows/templates")
    return response.data.templates
  },

  async getNodes(id: string): Promise<WorkflowNode[]> {
    const response = await apiClient.axios.get<{ nodes: WorkflowNode[] }>(`/api/workflows/${id}/nodes`)
    return response.data.nodes
  },

  async executeNode(workflowId: string, nodeId: string): Promise<{ success: boolean; result: any }> {
    const response = await apiClient.axios.post<{ success: boolean; result: any }>(
      `/api/workflows/${workflowId}/nodes/${nodeId}/execute`
    )
    return response.data
  },

  async next(id: string): Promise<{ message: string; nextNode: string; completed: boolean }> {
    const response = await apiClient.axios.post<{
      message: string
      nextNode: string
      completed: boolean
    }>(`/api/workflows/${id}/next`)
    return response.data
  },

  async getStatus(id: string): Promise<WorkflowStatus> {
    const response = await apiClient.axios.get<{
      workflowId: string
      status: string
      currentNode: string
      completedNodes: number
      totalNodes: number
      progress: number
    }>(`/api/workflows/${id}/status`)
    return response.data as unknown as WorkflowStatus
  },

  async getProgress(id: string): Promise<any> {
    const response = await apiClient.axios.get<{ progress: any }>(`/api/workflows/${id}/progress`)
    return response.data.progress
  },

  async update(id: string, data: { status?: string; metadata?: any }): Promise<{ message: string }> {
    const response = await apiClient.axios.put<{ message: string }>(`/api/workflows/${id}`, data)
    return response.data
  },
}
