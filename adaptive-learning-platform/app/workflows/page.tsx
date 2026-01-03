"use client"

import { useEffect, useState } from "react"
import { mockWorkflows, mockWorkflowProgress } from "@/lib/mock-data"
import type { Workflow } from "@/lib/api/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Plus, Brain, ArrowRight, Loader2, Trash2, Clock, Target, TrendingUp, BookOpen, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Badge } from "@/components/ui/badge"

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call with mock data
    const timer = setTimeout(() => {
      setWorkflows(mockWorkflows)
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const getProgress = (workflowId: string) => {
    return mockWorkflowProgress.find((p) => p.workflow.id === workflowId)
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
                    <p className="text-2xl font-bold">5</p>
                    <p className="text-sm text-muted-foreground">Topics Completed</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">20.1h</p>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Workflows Grid */}
            <div className="space-y-4">
              {workflows.map((workflow) => {
                const progress = getProgress(workflow.id)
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
                              <p className="text-2xl font-bold text-primary">{progress?.completion_percentage || 0}%</p>
                              <p className="text-sm text-muted-foreground">Complete</p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <Progress value={progress?.completion_percentage || 0} className="h-2" />
                          </div>

                          <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <BookOpen className="h-4 w-4" />
                              {workflow.topics.length} Topics
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Target className="h-4 w-4" />
                              {workflow.topics.reduce((acc, t) => acc + t.subtopics.length, 0)} Subtopics
                            </span>
                            <span className="flex items-center gap-1.5">
                              <TrendingUp className="h-4 w-4 text-green-500" />
                              {progress?.average_confidence || 0}% Confidence
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" />
                              {Math.round((progress?.total_time_spent_seconds || 0) / 3600)}h Spent
                            </span>
                          </div>

                          {/* Topics Preview */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {workflow.topics.map((topic) => (
                              <Badge key={topic.id} variant="outline" className="font-medium">
                                {topic.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6 pt-4 border-t">
                        <Button className="flex-1 gradient-primary" asChild>
                          <Link href={`/workflows/${workflow.id}`}>
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Continue Learning
                          </Link>
                        </Button>
                        <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/10">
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
