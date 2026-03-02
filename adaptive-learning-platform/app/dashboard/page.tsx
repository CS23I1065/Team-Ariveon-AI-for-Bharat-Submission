"use client"

import { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/stores/auth-store"
import { mockProgressSummary, mockActiveLessons, mockStudyStats } from "@/lib/mock-data"
import type { ProgressSummary } from "@/lib/api/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { OnboardingSpotlight } from "@/components/dashboard/onboarding-spotlight"
import { PrototypeDisclaimerDialog } from "@/components/ui/prototype-disclaimer-dialog"
import { getPercentageColor } from "@/lib/percentage-colors"
import { Plus, Play, Clock, Trophy, Flame, TrendingUp, ArrowRight, Loader2, Target, Zap, Info } from "lucide-react"
import Link from "next/link"
import { Brain, Sparkles, CheckCircle2, BookOpen } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [summaries, setSummaries] = useState<ProgressSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showDisclaimerDialog, setShowDisclaimerDialog] = useState(false)

  useEffect(() => {
    // Simulate API call with mock data
    const timer = setTimeout(() => {
      setSummaries(mockProgressSummary)
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    // Show onboarding every time user logs in and dashboard loads
    if (!isLoading && user) {
      // Show onboarding after a brief delay for better UX
      const timer = setTimeout(() => {
        setShowOnboarding(true)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [isLoading, user])

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
  }

  const handlePrototypeClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowDisclaimerDialog(true)
  }

  const stats = [
    { label: "Active Paths", value: summaries?.workflows.length || 0, icon: Brain, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    {
      label: "Avg Confidence",
      value: `${summaries?.overall_average_confidence || 0}%`,
      icon: Trophy,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      label: "Total Hours",
      value: Math.round((summaries?.total_time_spent_seconds || 0) / 3600),
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    { label: "Study Streak", value: `${mockStudyStats.currentStreak} Days`, icon: Flame, color: "text-orange-500", bgColor: "bg-orange-500/10" },
  ]

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Onboarding Spotlight */}
      <OnboardingSpotlight show={showOnboarding} onComplete={handleOnboardingComplete} />
      
      {/* Prototype Disclaimer Dialog */}
      <PrototypeDisclaimerDialog open={showDisclaimerDialog} onOpenChange={setShowDisclaimerDialog} />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name || "Learner"}!</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Here's what's happening with your learning journey today.
          </p>
        </div>
        <Button className="gradient-primary shadow-lg shadow-primary/25 h-11 relative z-50" asChild>
          <Link href="/workflows/create">
            <Plus className="h-5 w-5 mr-2" />
            Create New Path
          </Link>
        </Button>
      </div>

      {/* Disclaimer Alert */}
      <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        <AlertTitle className="text-blue-900 dark:text-blue-100">Disclaimer</AlertTitle>
        <AlertDescription className="text-blue-800 dark:text-blue-200">
          The data displayed on this dashboard is for demonstration purposes only and does not represent actual user data or learning metrics.
        </AlertDescription>
      </Alert>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-primary/10 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Learning Paths */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Play className="h-5 w-5 text-primary fill-primary" />
              Continue Learning
            </h2>
            <button onClick={handlePrototypeClick} className="text-sm font-bold text-primary hover:underline">
              View all
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {summaries?.workflows.map((w, i) => (
              <Card key={i} className="hover:shadow-md transition-all group overflow-hidden border-primary/5">
                <div className="p-6 flex flex-col md:flex-row md:items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 group-hover:from-primary group-hover:to-primary/80 group-hover:text-primary-foreground transition-all">
                    <Brain className="h-7 w-7" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold">{w.workflow.user_intent}</h3>
                      <span className={`text-sm font-bold ${getPercentageColor(w.completion_percentage).text}`}>{w.completion_percentage}%</span>
                    </div>
                    <Progress value={w.completion_percentage} className="h-2" />
                    <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                      <span className="flex items-center gap-1.5">
                        <TrendingUp className={`h-4 w-4 ${getPercentageColor(w.average_confidence).text}`} />
                        <span className={getPercentageColor(w.average_confidence).text}>{w.average_confidence}%</span> Confidence
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {Math.round(w.total_time_spent_seconds / 3600)}h Spent
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Target className="h-4 w-4" />
                        {w.workflow.topics.length} Topics
                      </span>
                    </div>
                  </div>
                  <Button className="gradient-primary h-11 shrink-0 px-6" onClick={handlePrototypeClick}>
                    Resume <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Recent Lessons */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-500" />
                Recent Sessions
              </h2>
              <button onClick={handlePrototypeClick} className="text-sm font-bold text-primary hover:underline">
                View all
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockActiveLessons.slice(0, 2).map((lesson) => (
                <Card key={lesson.id} className="hover:shadow-md transition-all border-primary/5">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
                        <BookOpen className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate">{lesson.subtopic}</p>
                        <p className="text-sm text-muted-foreground truncate">{lesson.topic}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{lesson.progress}% done</span>
                          <span>•</span>
                          <span>{lesson.timeRemaining} left</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3" onClick={handlePrototypeClick}>
                      Continue
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Weekly Goal */}
          <Card className="border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                Weekly Goal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-bold">{mockStudyStats.totalHoursThisWeek}h</span>
                  <span className="text-muted-foreground">/ {mockStudyStats.weeklyGoalHours}h goal</span>
                </div>
                <Progress value={mockStudyStats.weeklyProgress} className="h-3" />
                <p className="text-sm text-muted-foreground">
                  {mockStudyStats.weeklyProgress}% complete • {mockStudyStats.weeklyGoalHours - mockStudyStats.totalHoursThisWeek}h remaining
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Recommended Actions */}
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Recommended
            </h2>
            <div className="space-y-3">
              {[
                { title: "Continue Utility Types", sub: "TypeScript Fundamentals", action: "Resume", href: "/learn/st-3", icon: BookOpen, color: "text-blue-500" },
                { title: "Practice Generics", sub: "85% mastery achieved", action: "Start Quiz", href: "/practice", icon: CheckCircle2, color: "text-green-500" },
                { title: "Review Pandas", sub: "Last session 2h ago", action: "Continue", href: "/learn/st-8", icon: Brain, color: "text-purple-500" },
              ].map((rec, i) => (
                <Card key={i} className="border-primary/5 hover:border-primary/20 transition-colors group">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center ${rec.color}`}>
                        <rec.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate">{rec.title}</p>
                        <p className="text-sm text-muted-foreground truncate">{rec.sub}</p>
                      </div>
                      <Button size="sm" variant="ghost" className="group-hover:text-primary shrink-0" onClick={handlePrototypeClick}>
                        {rec.action} <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Recent Achievements */}
          <Card className="border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockStudyStats.recentAchievements.map((achievement) => (
                <div key={achievement.id} className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center">
                    <Trophy className="h-4 w-4 text-amber-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{achievement.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{achievement.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
