"use client"

import { useState, useEffect } from "react"
import { mockActiveLessons, mockTutorSessions } from "@/lib/mock-data"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { PrototypeDisclaimerDialog } from "@/components/ui/prototype-disclaimer-dialog"
import { BookOpen, Play, Clock, ArrowRight, Loader2, MessageSquare, TrendingUp, Brain, Sparkles } from "lucide-react"
import Link from "next/link"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Badge } from "@/components/ui/badge"

export default function LessonsPage() {
  const [lessons, setLessons] = useState(mockActiveLessons)
  const [isLoading, setIsLoading] = useState(true)
  const [showDisclaimerDialog, setShowDisclaimerDialog] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLessons(mockActiveLessons)
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const handlePrototypeClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowDisclaimerDialog(true)
  }

  const getSessionMessages = (subtopicId: string) => {
    const session = mockTutorSessions[subtopicId]
    return session?.messages.length || 0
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
          <PrototypeDisclaimerDialog open={showDisclaimerDialog} onOpenChange={setShowDisclaimerDialog} />
          <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Active Lessons</h1>
              <p className="text-muted-foreground font-medium mt-1">
                Continue your learning sessions with the AI tutor • {lessons.length} active sessions
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{lessons.length}</p>
                    <p className="text-sm text-muted-foreground">In Progress</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">47</p>
                    <p className="text-sm text-muted-foreground">Messages Exchanged</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">1h 25m</p>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">63%</p>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Lessons */}
            <div className="space-y-4">
              {lessons.map((lesson) => {
                const messageCount = getSessionMessages(lesson.id)
                return (
                  <Card key={lesson.id} className="hover:shadow-lg transition-all group border-primary/5">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-6">
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-green-500/5 flex items-center justify-center shrink-0 group-hover:from-green-500 group-hover:to-green-400 group-hover:text-white transition-all">
                          <BookOpen className="h-8 w-8" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-xl font-bold">{lesson.subtopic}</h3>
                                <Badge variant="secondary" className="font-medium">
                                  <Sparkles className="h-3 w-3 mr-1" />
                                  AI Tutor
                                </Badge>
                              </div>
                              <p className="text-muted-foreground font-medium mt-1">
                                {lesson.topic} • {lesson.title}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary">{lesson.progress}%</p>
                              <p className="text-sm text-muted-foreground">Progress</p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <Progress value={lesson.progress} className="h-2" />
                          </div>

                          <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <MessageSquare className="h-4 w-4" />
                              {messageCount} messages
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" />
                              {lesson.timeRemaining} remaining
                            </span>
                            <span className="flex items-center gap-1.5">
                              <TrendingUp className="h-4 w-4 text-green-500" />
                              {lesson.confidence}% confidence
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Brain className="h-4 w-4" />
                              Last accessed {new Date(lesson.lastAccessed).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <Button className="gradient-primary h-12 shrink-0 px-8" onClick={handlePrototypeClick}>
                          <Play className="h-5 w-5 mr-2" />
                          Resume Session
                        </Button>
                      </div>

                      {/* Session Preview */}
                      {mockTutorSessions[lesson.id] && (
                        <div className="mt-6 pt-4 border-t">
                          <p className="text-sm font-medium text-muted-foreground mb-3">Last conversation:</p>
                          <div className="bg-muted/50 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Sparkles className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">AI Tutor</p>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {mockTutorSessions[lesson.id].messages[mockTutorSessions[lesson.id].messages.length - 1]?.content.substring(0, 150)}...
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Quick Start New Lesson */}
            <Card className="border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-8 flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold">Start a New Lesson</h3>
                <p className="text-muted-foreground max-w-md mt-2">
                  Continue your learning path or explore new topics with the AI tutor
                </p>
                <Button className="mt-4" variant="outline" onClick={handlePrototypeClick}>
                  Browse Learning Paths <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
