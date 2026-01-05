"use client"

import { useEffect, useState } from "react"
import { workflowsApi } from "@/lib/api/workflows"
import type { WorkflowStatus, WorkflowNode } from "@/lib/api/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle2,
  Circle,
  Loader2,
  XCircle,
  Play,
  SkipForward,
  AlertCircle,
  Clock,
} from "lucide-react"
import { toast } from "sonner"

interface WorkflowExecutionProps {
  workflowId: string
}

export function WorkflowExecution({ workflowId }: WorkflowExecutionProps) {
  const [status, setStatus] = useState<WorkflowStatus | null>(null)
  const [nodes, setNodes] = useState<WorkflowNode[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExecuting, setIsExecuting] = useState(false)

  useEffect(() => {
    loadStatus()
    loadNodes()
  }, [workflowId])

  const loadStatus = async () => {
    try {
      const data = await workflowsApi.getStatus(workflowId)
      setStatus(data)
    } catch (error) {
      console.error("Failed to load workflow status:", error)
    }
  }

  const loadNodes = async () => {
    try {
      setIsLoading(true)
      const data = await workflowsApi.getNodes(workflowId)
      setNodes(data)
    } catch (error) {
      console.error("Failed to load workflow nodes:", error)
      toast.error("Failed to load workflow nodes")
    } finally {
      setIsLoading(false)
    }
  }

  const executeNode = async (nodeId: string) => {
    try {
      setIsExecuting(true)
      toast.info("Executing node...")
      await workflowsApi.executeNode(workflowId, nodeId)
      toast.success("Node executed successfully!")
      await loadStatus()
      await loadNodes()
    } catch (error) {
      console.error("Failed to execute node:", error)
      toast.error("Failed to execute node")
    } finally {
      setIsExecuting(false)
    }
  }

  const moveToNext = async () => {
    try {
      setIsExecuting(true)
      toast.info("Moving to next step...")
      const result = await workflowsApi.next(workflowId)
      if (result.next_node) {
        toast.success("Moved to next node!")
      } else {
        toast.success("Workflow completed!")
      }
      await loadStatus()
      await loadNodes()
    } catch (error) {
      console.error("Failed to move to next:", error)
      toast.error("Failed to move to next step")
    } finally {
      setIsExecuting(false)
    }
  }

  const getStatusIcon = (nodeStatus: string) => {
    switch (nodeStatus) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "in_progress":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
      case "failed":
        return <XCircle className="h-5 w-5 text-red-500" />
      case "skipped":
        return <SkipForward className="h-5 w-5 text-gray-400" />
      default:
        return <Circle className="h-5 w-5 text-gray-300" />
    }
  }

  const getStatusBadge = (nodeStatus: string) => {
    const variants: Record<string, string> = {
      completed: "bg-green-500/10 text-green-700 dark:text-green-400",
      in_progress: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
      failed: "bg-red-500/10 text-red-700 dark:text-red-400",
      skipped: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
      pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    }
    return variants[nodeStatus] || variants.pending
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      {status && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Execution Status</CardTitle>
              <Badge className={getStatusBadge(status.status)}>{status.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{Math.round(status.progress_percentage)}%</span>
              </div>
              <Progress value={status.progress_percentage} className="h-2" />
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{status.completed_nodes.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{status.pending_nodes.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Current</p>
                <p className="text-lg font-semibold truncate">
                  {status.current_node?.node_type || "None"}
                </p>
              </div>
            </div>

            {status.status === "in_progress" && status.current_node && (
              <Button onClick={moveToNext} disabled={isExecuting} className="w-full">
                {isExecuting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <SkipForward className="h-4 w-4 mr-2" />
                    Move to Next Step
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Nodes List */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {nodes.map((node, index) => (
              <div
                key={node.id}
                className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                  node.id === status?.current_node_id
                    ? "bg-primary/5 border-primary"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex-shrink-0">{getStatusIcon(node.status)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">
                      Step {node.order_index}: {node.node_type.replace(/_/g, " ")}
                    </span>
                    <Badge variant="outline" className={getStatusBadge(node.status)}>
                      {node.status}
                    </Badge>
                  </div>

                  {node.error_message && (
                    <div className="flex items-center gap-2 text-sm text-red-600 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      <span>{node.error_message}</span>
                    </div>
                  )}

                  {node.started_at && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        Started: {new Date(node.started_at).toLocaleString()}
                        {node.completed_at &&
                          ` • Completed: ${new Date(node.completed_at).toLocaleString()}`}
                      </span>
                    </div>
                  )}
                </div>

                {node.status === "pending" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => executeNode(node.id)}
                    disabled={isExecuting || status?.status === "in_progress"}
                  >
                    <Play className="h-3 w-3 mr-1" />
                    Execute
                  </Button>
                )}

                {node.status === "failed" && node.retry_count < 3 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => executeNode(node.id)}
                    disabled={isExecuting}
                  >
                    Retry ({node.retry_count}/3)
                  </Button>
                )}
              </div>
            ))}

            {nodes.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No workflow steps found</p>
                <p className="text-sm mt-2">Start the workflow to generate steps</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
