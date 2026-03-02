"use client"

import { use, useEffect, useState } from "react"
import {
  ArrowLeft,
  BarChart2,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  MoreVertical,
  Play,
  Settings,
  Target,
  TrendingUp,
  Zap,
  Calendar,
  Brain,
  AlertCircle,
  Loader2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { getPercentageColor } from "@/lib/percentage-colors"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { workflowsApi, progressApi } from "@/lib/api"
import { toast } from "sonner"
import { useSearchParams, useRouter } from "next/navigation"
import { MistakeAnalysisModal } from "@/components/practice/mistake-analysis-modal"
import { practiceApi } from "@/lib/api/practice"

interface Topic {
  id: string
  name: string
  description: string
  order: number
  subtopics: Subtopic[]
}

interface Subtopic {
  id: string
  name: string
  description: string
  order: number
  estimated_time_minutes: number
}

export default function WorkflowDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const [workflow, setWorkflow] = useState<any | null>(null)
  const [progress, setProgress] = useState<any[]>([])
  const [statistics, setStatistics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Mistake Analysis Modal State
  const [showMistakeModal, setShowMistakeModal] = useState(false)
  const [mistakeAnalysis, setMistakeAnalysis] = useState<any[]>([])
  const [remediationSubtopicId, setRemediationSubtopicId] = useState<string | null>(null)
  const [recentScore, setRecentScore] = useState(0)
  const [recentTotal, setRecentTotal] = useState(0)

  useEffect(() => {
    loadWorkflowDetails()
  }, [id])

  const loadWorkflowDetails = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Add timestamp to prevent caching
      const timestamp = Date.now()
      const [workflowData, progressData] = await Promise.all([
        workflowsApi.getDetails(id),
        progressApi.getWorkflowProgress(id).then(data => data).catch(() => ({ progress: [], statistics: {} }))
      ])

      setWorkflow(workflowData)
      // Ensure we force a refresh of the progress state
      const freshProgress = progressData.progress || []
      setProgress(freshProgress)
      setStatistics(progressData.statistics || {})

      // Check for review param immediately after loading data
      if (searchParams.get('review') === 'true') {
        const targetSubtopicId = searchParams.get('subtopic')
        if (targetSubtopicId) {
          // Direct lookup by subtopic ID from URL
          await checkRemediationForSubtopic(targetSubtopicId)
        } else {
          // Fallback: search for struggling subtopics
          checkRemediation(freshProgress)
        }
      }
    } catch (error: any) {
      console.error('Failed to load workflow details:', error)
      setError(error.response?.data?.message || 'Failed to load workflow details')
      toast.error('Failed to load workflow details')
    } finally {
      setIsLoading(false)
    }
  }

  const checkRemediation = async (currentProgress: any[]) => {
    // Find the most recently accessed subtopic that is struggling
    const strugglingSubtopics = currentProgress
      .filter((p: any) => p.status === 'struggling')
      .sort((a: any, b: any) => {
        const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0
        const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0
        return dateB - dateA
      })

    if (strugglingSubtopics.length > 0) {
      const target = strugglingSubtopics[0]
      await checkRemediationForSubtopic(target.subtopic_id)
    } else {
      // If review is requested but no struggling topic found, show a message
      // This helps debugging if the status wasn't updated yet
      console.log("Review requested but no struggling topic found in progress:", currentProgress)
    }
  }

  const checkRemediationForSubtopic = async (subtopicId: string) => {
    try {
      console.log('Checking remediation for subtopic:', subtopicId)
      
      const [mistakes, evaluations] = await Promise.all([
        practiceApi.getMistakes(subtopicId),
        practiceApi.getEvaluations(subtopicId)
      ])

      console.log('Mistakes found:', mistakes.length)
      console.log('Evaluations found:', evaluations.length)

      if (mistakes.length > 0) {
        // Get the latest analysis
        const latestAnalysis = mistakes[0]
        setMistakeAnalysis(latestAnalysis.recurring_mistakes || [])
        setRemediationSubtopicId(subtopicId)

        // Get score from latest evaluation
        if (evaluations.length > 0) {
          setRecentScore(evaluations[0].score)
          setRecentTotal(5) // Assuming 5 questions for now
        }

        setShowMistakeModal(true)

        // Clear query param
        router.replace(`/workflows/${id}`, { scroll: false })
      } else {
        console.log("No mistake analysis found for subtopic:", subtopicId)
        toast.info("No mistake analysis found for this topic.")
      }
    } catch (error) {
      console.error("Failed to load mistake analysis:", error)
      toast.error("Failed to load mistake analysis")
    }
  }

  const handleRemediate = () => {
    if (remediationSubtopicId) {
      setShowMistakeModal(false)
      router.push(`/learn/${remediationSubtopicId}?mode=remediation`)
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </ProtectedRoute>
    )
  }

  if (error || !workflow) {
    return (
      <ProtectedRoute>
        <div className="flex h-screen items-center justify-center flex-col gap-4">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <p className="text-lg font-semibold">{error || 'Workflow not found'}</p>
          <Button asChild>
            <Link href="/workflows">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Workflows
            </Link>
          </Button>
        </div>
      </ProtectedRoute>
    )
  }

  const getSubtopicStatus = (subtopicId: string) => {
    const p = progress.find((p: any) => p.subtopic_id === subtopicId)
    return p?.status || "not_started"
  }

  const getSubtopicProgress = (subtopicId: string) => {
    return progress.find((p: any) => p.subtopic_id === subtopicId)
  }

  // Get subtopics from workflow - backend stores them separately
  const subtopics = (workflow as any).subtopics || []

  // Group subtopics by parent_topic to create topics hierarchy
  const topicsMap = new Map<string, any[]>()
  subtopics.forEach((sub: any) => {
    const parentTopic = sub.parent_topic || 'General'
    if (!topicsMap.has(parentTopic)) {
      topicsMap.set(parentTopic, [])
    }
    topicsMap.get(parentTopic)!.push(sub)
  })

  // Create topics array from grouped subtopics
  const topics: Topic[] = Array.from(topicsMap.entries()).map(([name, subs], index) => ({
    id: `topic-${index}`,
    name,
    description: `Learn ${name}`,
    order: index + 1,
    subtopics: subs.map((sub: any, subIndex: number) => ({
      id: sub.id,
      name: sub.title,
      description: sub.description || '',
      order: sub.order_index || subIndex + 1,
      estimated_time_minutes: sub.estimated_duration_minutes || 30
    }))
  }))

  // Calculate statistics from backend data or fallback to local calculation
  const allSubtopics = subtopics
  const completedCount = statistics?.completed || progress.filter((p: any) => p.status === "completed").length
  const inProgressCount = statistics?.in_progress || progress.filter((p: any) => p.status === "in_progress").length
  const totalHours = statistics?.total_time_spent_hours || Math.round(progress.reduce((acc: number, p: any) => acc + (p.time_spent_seconds || 0), 0) / 3600)
  const avgConfidence = statistics?.average_confidence || Math.round(
    progress.filter((p: any) => (p.confidence_score || 0) > 0).reduce((acc: number, p: any) => acc + (p.confidence_score || 0), 0) /
    (progress.filter((p: any) => (p.confidence_score || 0) > 0).length || 1)
  )
  const completionPercentage = statistics?.completion_percentage || Math.round((completedCount / (allSubtopics.length || 1)) * 100)

  // Find next subtopic to continue
  const nextSubtopic = allSubtopics.find((s: any) => {
    const status = getSubtopicStatus(s.id)
    return status === "in_progress" || status === "not_started"
  })

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <header className="border-b bg-card px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/workflows">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold truncate max-w-md">{workflow.user_intent}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                <Badge variant="secondary" className="capitalize">{workflow.status}</Badge>
                <span>•</span>
                <span>{completedCount} / {allSubtopics.length} Completed</span>
                <span>•</span>
                <span>{topics.length} Topics</span>
              </div>
            </div>
          </div>
          {nextSubtopic && (
            <Button className="gradient-primary h-11" asChild>
              <Link href={`/learn/${nextSubtopic.id}`}>
                <Play className="h-5 w-5 mr-2 fill-current" />
                Continue Learning
              </Link>
            </Button>
          )}
        </header>

        <div className="flex-1 overflow-auto bg-secondary/10">
          <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar Stats */}
            <div className="space-y-6">
              <Card className="border-primary/10 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 text-center border-b">
                  <div className="inline-flex items-center justify-center h-24 w-24 rounded-full border-4 border-primary/20 relative mb-4 bg-card">
                    <span className={`text-2xl font-black ${getPercentageColor(completionPercentage).text}`}>{completionPercentage}%</span>
                  </div>
                  <h3 className="text-lg font-bold">Overall Progress</h3>
                  <Progress value={completionPercentage} className="h-2 mt-3" />
                </div>
                <CardContent className="p-0">
                  <div className="grid grid-cols-2 divide-x border-b">
                    <div className="p-4 text-center">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Confidence</p>
                      <p className={`text-xl font-black ${getPercentageColor(avgConfidence).text}`}>{avgConfidence}%</p>
                    </div>
                    <div className="p-4 text-center">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Time Spent</p>
                      <p className="text-xl font-black text-purple-600">{totalHours}h</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 divide-x">
                    <div className="p-4 text-center">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Completed</p>
                      <p className="text-xl font-black text-primary">{completedCount}</p>
                    </div>
                    <div className="p-4 text-center">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">In Progress</p>
                      <p className="text-xl font-black text-amber-600">{inProgressCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/5">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Zap className="h-5 w-5 text-amber-500" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start font-bold bg-transparent" asChild>
                    <Link href="/practice">
                      <CheckCircle2 className="h-4 w-4 mr-2 text-primary" />
                      Take Practice Quiz
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start font-bold bg-transparent" asChild>
                    <Link href="/progress">
                      <BarChart2 className="h-4 w-4 mr-2 text-primary" />
                      View Progress Report
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start font-bold bg-transparent" asChild>
                    <Link href="/lessons">
                      <BookOpen className="h-4 w-4 mr-2 text-primary" />
                      Active Sessions
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Tabs defaultValue="roadmap" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 h-12">
                  <TabsTrigger value="roadmap" className="text-base font-bold">
                    Roadmap
                  </TabsTrigger>
                  <TabsTrigger value="overview" className="text-base font-bold">
                    Overview
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="roadmap" className="space-y-4">
                  <Accordion type="multiple" defaultValue={topics.map(t => t.id)} className="space-y-4">
                    {topics.map((topic, topicIndex) => {
                      const topicSubtopics = topic.subtopics
                      const topicCompleted = topicSubtopics.filter(
                        (s) => getSubtopicStatus(s.id) === "completed"
                      ).length
                      const topicProgress = Math.round((topicCompleted / topicSubtopics.length) * 100)

                      return (
                        <AccordionItem
                          key={topic.id}
                          value={topic.id}
                          className="border rounded-xl bg-card overflow-hidden shadow-sm"
                        >
                          <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-secondary/50">
                            <div className="flex items-center gap-4 text-left flex-1">
                              <div className={cn(
                                "h-12 w-12 rounded-xl flex items-center justify-center font-bold",
                                topicProgress === 100
                                  ? "bg-green-500/10 text-green-600"
                                  : topicProgress > 0
                                    ? "bg-blue-500/10 text-blue-600"
                                    : "bg-muted text-muted-foreground"
                              )}>
                                {topicProgress === 100 ? (
                                  <CheckCircle2 className="h-6 w-6" />
                                ) : (
                                  <span className="text-lg">{topicIndex + 1}</span>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <p className="text-base font-bold">{topic.name}</p>
                                  <Badge variant={topicProgress === 100 ? "default" : "secondary"} className="ml-4">
                                    {topicCompleted}/{topicSubtopics.length}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground font-medium mt-1">
                                  {topic.description}
                                </p>
                                <Progress value={topicProgress} className="h-1.5 mt-2" />
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="p-0 border-t">
                            <div className="divide-y">
                              {topicSubtopics.map((sub, subIndex) => {
                                const status = getSubtopicStatus(sub.id)
                                const prog = getSubtopicProgress(sub.id)

                                return (
                                  <div key={sub.id} className="p-6 flex items-center justify-between group hover:bg-secondary/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                      <div
                                        className={cn(
                                          "h-8 w-8 rounded-full border-2 flex items-center justify-center transition-colors",
                                          status === "completed"
                                            ? "bg-green-500 border-green-500 text-white"
                                            : status === "in_progress"
                                              ? "bg-blue-500 border-blue-500 text-white"
                                              : status === "struggling"
                                                ? "bg-destructive border-destructive text-white"
                                                : "border-muted-foreground/30 group-hover:border-primary",
                                        )}
                                      >
                                        {status === "completed" ? (
                                          <CheckCircle2 className="h-4 w-4" />
                                        ) : status === "in_progress" ? (
                                          <Play className="h-3 w-3 fill-current" />
                                        ) : (
                                          <span className="text-xs font-bold">{subIndex + 1}</span>
                                        )}
                                      </div>
                                      <div>
                                        <h4 className="font-bold">{sub.name}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                          <Badge
                                            variant="outline"
                                            className={cn(
                                              "text-xs font-bold",
                                              status === "completed" && "border-green-500 text-green-600",
                                              status === "in_progress" && "border-blue-500 text-blue-600",
                                              status === "struggling" && "border-destructive text-destructive",
                                            )}
                                          >
                                            {status.replace("_", " ")}
                                          </Badge>
                                          {prog && (prog.confidence_score || prog.confidence || 0) > 0 && (
                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                              <TrendingUp className="h-3 w-3 text-green-500" />
                                              {prog.confidence_score || prog.confidence}% confidence
                                            </span>
                                          )}
                                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            ~{sub.estimated_time_minutes} min
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    <Button
                                      variant={status === "completed" ? "outline" : "default"}
                                      size="sm"
                                      className={cn(
                                        "font-bold h-9",
                                        status !== "completed" && "gradient-primary"
                                      )}
                                      asChild
                                    >
                                      <Link href={`/learn/${sub.id}`}>
                                        {status === "completed" ? "Review" : status === "not_started" ? "Start" : "Resume"}
                                        <ChevronRight className="ml-1 h-4 w-4" />
                                      </Link>
                                    </Button>
                                  </div>
                                )
                              })}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      )
                    })}
                  </Accordion>
                </TabsContent>

                <TabsContent value="overview" className="space-y-6">
                  <Card className="border-primary/5">
                    <CardHeader>
                      <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <Target className="h-5 w-5 text-primary" />
                        Learning Objectives
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-4">
                        {[
                          "Master core syntax and paradigms",
                          "Build functional projects using learned concepts",
                          "Develop debugging and problem-solving skills",
                          "Prepare for advanced certification or professional use",
                        ].map((obj, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm font-medium">
                            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold mt-0.5">
                              {i + 1}
                            </div>
                            {obj}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="border-primary/5 p-6 space-y-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      <p className="text-xs font-bold text-muted-foreground uppercase">Created</p>
                      <p className="font-bold">{new Date(workflow.created_at).toLocaleDateString()}</p>
                    </Card>
                    <Card className="border-primary/5 p-6 space-y-2">
                      <Brain className="h-5 w-5 text-purple-500" />
                      <p className="text-xs font-bold text-muted-foreground uppercase">Total Subtopics</p>
                      <p className="font-bold">{allSubtopics.length} lessons</p>
                    </Card>
                    <Card className="border-primary/5 p-6 space-y-2">
                      <Clock className="h-5 w-5 text-amber-500" />
                      <p className="text-xs font-bold text-muted-foreground uppercase">Est. Duration</p>
                      <p className="font-bold">{Math.round(allSubtopics.reduce((acc: number, s: any) => acc + s.estimated_time_minutes, 0) / 60)}h total</p>
                    </Card>
                    <Card className="border-primary/5 p-6 space-y-2">
                      <TrendingUp className="h-5 w-5 text-green-500" />
                      <p className="text-xs font-bold text-muted-foreground uppercase">Difficulty</p>
                      <p className="font-bold">Intermediate</p>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
        <MistakeAnalysisModal
          isOpen={showMistakeModal}
          onClose={() => setShowMistakeModal(false)}
          onRemediate={handleRemediate}
          analysis={mistakeAnalysis}
          score={recentScore}
          total={recentTotal}
        />
      </div>
    </ProtectedRoute>
  )
}
