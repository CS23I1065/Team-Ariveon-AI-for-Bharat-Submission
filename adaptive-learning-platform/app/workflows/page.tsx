"use client"

import { useEffect, useState } from "react"
import type { Workflow, WorkflowSummary } from "@/lib/api/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { getPercentageColor } from "@/lib/percentage-colors"
import { Plus, Brain, ArrowRight, Loader2, Trash2, Clock, Target, TrendingUp, BookOpen, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Badge } from "@/components/ui/badge"
import { workflowsApi, progressApi } from "@/lib/api"
import { toast } from "sonner"

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [workflowSummaries, setWorkflowSummaries] = useState<WorkflowSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalCompleted, setTotalCompleted] = useState(0)
  const [totalTime, setTotalTime] = useState(0)

  useEffect(() => {
    loadWorkflows()
  }, [])

  const loadWorkflows = async () => {
    try {
      setIsLoading(true)
      const [workflowsList, summary] = await Promise.all([
        workflowsApi.list(),
        progressApi.getSummary().catch(() => ({ workflows: [], total_time_spent_seconds: 0 }))
      ])
      
      setWorkflows(workflowsList)
      setWorkflowSummaries(summary.workflows || [])
      
      // Calculate stats
      const completed = summary.workflows?.filter((w: WorkflowSummary) => w.completion_percentage === 100).length || 0
      const time = summary.total_time_spent_seconds || 0
      
      setTotalCompleted(completed)
      setTotalTime(time)
    } catch (error: any) {
      console.error('Failed to load workflows:', error)
      toast.error(error.response?.data?.message || 'Failed to load workflows')
    } finally {
      setIsLoading(false)
    }
  }

  const getProgress = (workflowId: string) => {
    return workflowSummaries.find((p) => p.workflow.id === workflowId)
  }

  const handleDelete = async (workflowId: string, workflowName: string) => {
    if (!confirm(`Are you sure you want to delete "${workflowName}"?`)) return

    try {
      await workflowsApi.delete(workflowId)
      toast.success('Workflow deleted successfully')
      loadWorkflows() // Reload the list
    } catch (error: any) {
      console.error('Failed to delete workflow:', error)
      toast.error(error.response?.data?.message || 'Failed to delete workflow')
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen bg-background">
          <DashboardSidebar />
          <main className="flex-1 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Learning Paths</h1>
                <p className="text-muted-foreground font-medium mt-1">
                  Manage your personalized learning journeys • {workflows.length} active paths
                </p>
              </div>
              <Button className="gradient-primary shadow-lg shadow-primary/25 h-11" asChild>
                <Link href="/workflows/create">
                  <Plus className="h-5 w-5 mr-2" />
                  Create New Path
                </Link>
              </Button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Brain className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{workflows.length}</p>
                    <p className="text-sm text-muted-foreground">Active Paths</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalCompleted}</p>
                    <p className="text-sm text-muted-foreground">Paths Completed</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{(totalTime / 3600).toFixed(1)}h</p>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Workflows Grid */}
            <div className="space-y-4">
              {workflows.length === 0 && !isLoading && (
                <Card className="border-dashed">
                  <CardContent className="p-12 text-center">
                    <Brain className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-bold mb-2">No Learning Paths Yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Create your first personalized learning path to get started
                    </p>
                    <Button className="gradient-primary" asChild>
                      <Link href="/workflows/create">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Your First Path
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
              {workflows.map((workflow) => {
                const progress = getProgress(workflow.id)
                
                // Get subtopics from workflow (backend stores them in generated_roadmap or as separate subtopics)
                const subtopics = (workflow as any).subtopics || []
                const topics = (workflow as any).topics || []
                
                // Extract unique parent topics from subtopics
                const uniqueTopics = subtopics.length > 0 
                  ? Array.from(new Set(subtopics.map((s: any) => s.parent_topic).filter(Boolean)))
                  : []
                
                const topicsCount = topics.length > 0 ? topics.length : uniqueTopics.length
                const subtopicsCount = subtopics.length || topics.reduce((acc: number, t: any) => acc + (t.subtopics?.length || 0), 0)
                
                return (
                  <Card key={workflow.id} className="hover:shadow-lg transition-all group overflow-hidden border-primary/5">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-6">
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 group-hover:from-primary group-hover:to-primary/80 group-hover:text-primary-foreground transition-all">
                          <Brain className="h-8 w-8" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-xl font-bold">{workflow.user_intent}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="font-medium">
                                  {workflow.status}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  Created {new Date(workflow.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-2xl font-bold ${getPercentageColor(progress?.completion_percentage || 0).text}`}>{progress?.completion_percentage || 0}%</p>
                              <p className="text-sm text-muted-foreground">Complete</p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <Progress value={progress?.completion_percentage || 0} className="h-2" />
                          </div>

                          <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <BookOpen className="h-4 w-4" />
                              {topicsCount} Topics
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Target className="h-4 w-4" />
                              {subtopicsCount} Subtopics
                            </span>
                            <span className="flex items-center gap-1.5">
                              <TrendingUp className={`h-4 w-4 ${getPercentageColor(progress?.average_confidence || 0).text}`} />
                              <span className={getPercentageColor(progress?.average_confidence || 0).text}>{progress?.average_confidence || 0}%</span> Confidence
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" />
                              {Math.round((progress?.total_time_spent_seconds || 0) / 3600)}h Spent
                            </span>
                          </div>

                          {/* Topics Preview */}
                          {topics.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {topics.slice(0, 5).map((topic: any) => (
                                <Badge key={topic.id} variant="outline" className="font-medium">
                                  {topic.name}
                                </Badge>
                              ))}
                              {topics.length > 5 && (
                                <Badge variant="outline" className="font-medium text-muted-foreground">
                                  +{topics.length - 5} more
                                </Badge>
                              )}
                            </div>
                          )}
                          {topics.length === 0 && uniqueTopics.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {uniqueTopics.slice(0, 5).map((topic: string, idx: number) => (
                                <Badge key={idx} variant="outline" className="font-medium">
                                  {topic}
                                </Badge>
                              ))}
                              {uniqueTopics.length > 5 && (
                                <Badge variant="outline" className="font-medium text-muted-foreground">
                                  +{uniqueTopics.length - 5} more
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6 pt-4 border-t">
                        <Button className="flex-1 gradient-primary" asChild>
                          <Link href={`/workflows/${workflow.id}`}>
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Continue Learning
                          </Link>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(workflow.id, workflow.user_intent)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
