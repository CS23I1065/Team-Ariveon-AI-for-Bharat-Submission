"use client"

import { useState, useEffect } from "react"
import { mockPracticeTopics, mockStudyStats } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { PrototypeDisclaimerDialog } from "@/components/ui/prototype-disclaimer-dialog"
import { CheckSquare, Play, Trophy, Target, ArrowRight, Loader2, Brain, Zap, Award, TrendingUp, BarChart2 } from "lucide-react"
import Link from "next/link"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export default function PracticePage() {
  const [topics, setTopics] = useState(mockPracticeTopics)
  const [isLoading, setIsLoading] = useState(true)
  const [showDisclaimerDialog, setShowDisclaimerDialog] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setTopics(mockPracticeTopics)
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const handlePrototypeClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowDisclaimerDialog(true)
  }

  const masteredTopics = topics.filter((t) => t.mastery >= 80)
  const inProgressTopics = topics.filter((t) => t.mastery > 0 && t.mastery < 80)
  const notStartedTopics = topics.filter((t) => t.mastery === 0)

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
          <PrototypeDisclaimerDialog open={showDisclaimerDialog} onOpenChange={setShowDisclaimerDialog} />
          <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Practice</h1>
              <p className="text-muted-foreground font-medium mt-1">
                Test your knowledge and track your mastery • {topics.length} practice modules available
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Total Questions
                  </CardTitle>
                  <CheckSquare className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{topics.reduce((acc, t) => acc + t.questionsAvailable, 0)}</div>
                  <p className="text-sm text-muted-foreground mt-1">Across all topics</p>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Accuracy
                  </CardTitle>
                  <Trophy className="h-5 w-5 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{Math.round((mockStudyStats.correctAnswers / mockStudyStats.totalQuestionsAnswered) * 100)}%</div>
                  <p className="text-sm text-muted-foreground mt-1">{mockStudyStats.correctAnswers}/{mockStudyStats.totalQuestionsAnswered} correct</p>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Mastered
                  </CardTitle>
                  <Target className="h-5 w-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{masteredTopics.length}/{topics.length}</div>
                  <p className="text-sm text-muted-foreground mt-1">Topics at 80%+</p>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Avg Mastery
                  </CardTitle>
                  <BarChart2 className="h-5 w-5 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{Math.round(topics.reduce((acc, t) => acc + t.mastery, 0) / topics.length)}%</div>
                  <p className="text-sm text-muted-foreground mt-1">Overall progress</p>
                </CardContent>
              </Card>
            </div>

            {/* Mastered Topics */}
            {masteredTopics.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  Mastered Topics
                  <Badge variant="secondary" className="ml-2">{masteredTopics.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {masteredTopics.map((topic) => (
                    <Card key={topic.id} className="hover:shadow-md transition-all group border-green-500/20 bg-green-500/5">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="h-12 w-12 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
                            <Trophy className="h-6 w-6 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold">{topic.title}</h3>
                              <Badge className="bg-green-500 hover:bg-green-600">{topic.mastery}%</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{topic.workflow}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span>Best: {topic.bestScore}%</span>
                              <span>•</span>
                              <span>{topic.attempts} attempts</span>
                              <span>•</span>
                              <span>{topic.questionsAvailable} questions</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4">
                          <Progress value={topic.mastery} className="h-2 bg-green-100" />
                        </div>
                        <Button variant="outline" size="sm" className="w-full mt-4" onClick={handlePrototypeClick}>
                          Practice Again <ArrowRight className="ml-2 h-3 w-3" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* In Progress Topics */}
            {inProgressTopics.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  In Progress
                  <Badge variant="secondary" className="ml-2">{inProgressTopics.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inProgressTopics.map((topic) => (
                    <Card key={topic.id} className="hover:shadow-md transition-all group border-primary/5">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                            <CheckSquare className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold">{topic.title}</h3>
                              <span className="text-lg font-bold text-primary">{topic.mastery}%</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{topic.workflow}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span>Last: {topic.lastScore}%</span>
                              <span>•</span>
                              <span>{topic.attempts} attempts</span>
                              <span>•</span>
                              <span>{topic.questionsAvailable} questions</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4">
                          <Progress value={topic.mastery} className="h-2" />
                        </div>
                        <Button className="w-full mt-4 gradient-primary" onClick={handlePrototypeClick}>
                          <Play className="h-4 w-4 mr-2" />
                          Continue Practice
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Not Started Topics */}
            {notStartedTopics.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  Ready to Start
                  <Badge variant="secondary" className="ml-2">{notStartedTopics.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notStartedTopics.map((topic) => (
                    <Card key={topic.id} className="hover:shadow-md transition-all group border-dashed">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                            <Brain className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold">{topic.title}</h3>
                            <p className="text-sm text-muted-foreground">{topic.workflow}</p>
                            <p className="text-xs text-muted-foreground mt-2">
                              {topic.questionsAvailable} questions available
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" className="w-full mt-4 group-hover:border-primary group-hover:text-primary" onClick={handlePrototypeClick}>
                          Start Practice <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
