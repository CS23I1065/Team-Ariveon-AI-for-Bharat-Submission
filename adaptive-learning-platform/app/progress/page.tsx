"use client"

import { useEffect, useState } from "react"
import { mockProgressSummary, mockStudyStats, mockWorkflowProgress } from "@/lib/mock-data"
import type { ProgressSummary } from "@/lib/api/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { getPercentageColor } from "@/lib/percentage-colors"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from "recharts"
import { Brain, Trophy, Clock, Target, Loader2, Flame, TrendingUp, Award, Calendar, Zap, CheckCircle2, Info } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Badge } from "@/components/ui/badge"

export default function ProgressPage() {
  const [data, setData] = useState<ProgressSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(mockProgressSummary)
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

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

  const chartData = data?.workflows.map((w) => ({
    name: w.workflow.user_intent.split(" ").slice(0, 2).join(" "),
    confidence: w.average_confidence,
    progress: w.completion_percentage,
    hours: Math.round(w.total_time_spent_seconds / 3600 * 10) / 10,
  }))

  const weeklyData = mockStudyStats.dailyActivity.map((d) => ({
    day: d.day,
    hours: d.hours,
    lessons: d.lessons,
  }))

  const masteryData = [
    { name: "Mastered", value: 5, color: "#22c55e" },
    { name: "In Progress", value: 8, color: "#3b82f6" },
    { name: "Not Started", value: 5, color: "#e5e7eb" },
  ]

  const COLORS = ["#22c55e", "#3b82f6", "#e5e7eb"]

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto p-8 max-w-7xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Your Learning Journey</h1>
              <p className="text-muted-foreground font-medium mt-1">
                Detailed analytics and insights into your mastery over time
              </p>
            </div>
            <Badge variant="secondary" className="text-base px-4 py-2">
              <Flame className="h-4 w-4 mr-2 text-orange-500" />
              {mockStudyStats.currentStreak} Day Streak
            </Badge>
          </div>

          {/* Disclaimer Alert */}
          <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <AlertTitle className="text-blue-900 dark:text-blue-100">Disclaimer</AlertTitle>
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              The data displayed on this page is for demonstration purposes only and does not represent actual user data or learning metrics.
            </AlertDescription>
          </Alert>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Active Paths", value: data?.workflows.length || 0, icon: Brain, color: "text-blue-500", bgColor: "bg-blue-500/10" },
              { label: "Avg Confidence", value: `${data?.overall_average_confidence || 0}%`, icon: Trophy, color: "text-amber-500", bgColor: "bg-amber-500/10" },
              { label: "Topics Mastered", value: `${mockStudyStats.topicsCompleted}/${mockStudyStats.totalTopics}`, icon: Target, color: "text-green-500", bgColor: "bg-green-500/10" },
              { label: "Hours This Week", value: `${mockStudyStats.totalHoursThisWeek}h`, icon: Clock, color: "text-purple-500", bgColor: "bg-purple-500/10" },
              { label: "Questions Done", value: mockStudyStats.totalQuestionsAnswered, icon: CheckCircle2, color: "text-primary", bgColor: "bg-primary/10" },
            ].map((stat, i) => (
              <Card key={i} className="border-primary/10">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", stat.bgColor)}>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Weekly Activity */}
            <Card className="lg:col-span-2 border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Weekly Activity
                </CardTitle>
                <CardDescription className="font-medium">
                  Your study hours and lessons completed this week
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} fontWeight={600} />
                    <YAxis axisLine={false} tickLine={false} fontSize={12} fontWeight={600} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Area type="monotone" dataKey="hours" stroke="#8b5cf6" strokeWidth={3} fill="url(#colorHours)" />
                    <Line type="monotone" dataKey="lessons" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: "#22c55e" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Mastery Distribution */}
            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-500" />
                  Topic Mastery
                </CardTitle>
                <CardDescription className="font-medium">
                  Distribution of your mastery levels
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[280px] flex flex-col items-center justify-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={masteryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {masteryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2">
                  {masteryData.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs font-medium text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  Confidence by Path
                </CardTitle>
                <CardDescription className="font-medium">Mastery level achieved across different topics</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                    <XAxis type="number" axisLine={false} tickLine={false} fontSize={12} fontWeight={600} domain={[0, 100]} />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} fontSize={12} fontWeight={600} width={80} />
                    <Tooltip
                      cursor={{ fill: "rgba(0,0,0,0.05)" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar dataKey="confidence" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  Progress Comparison
                </CardTitle>
                <CardDescription className="font-medium">Completion rate across active workflows</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} fontWeight={600} />
                    <YAxis axisLine={false} tickLine={false} fontSize={12} fontWeight={600} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e5e7eb",
                      }}
                    />
                    <Bar dataKey="progress" name="Progress %" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar dataKey="hours" name="Hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Achievements & Path Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Achievements */}
            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockStudyStats.recentAchievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-center gap-4 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                    <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                      <Trophy className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold">{achievement.title}</p>
                      <p className="text-sm text-muted-foreground truncate">{achievement.description}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">{achievement.earnedAt}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Active Path Summary */}
            <Card className="lg:col-span-2 border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Active Paths Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data?.workflows.map((w, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-6 p-4 rounded-xl border border-primary/5 hover:bg-primary/[0.02] transition-colors"
                    >
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Brain className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="font-bold truncate">{w.workflow.user_intent}</p>
                          <span className={`text-lg font-bold ${getPercentageColor(w.completion_percentage).text}`}>{w.completion_percentage}%</span>
                        </div>
                        <Progress value={w.completion_percentage} className="h-2" />
                      </div>
                      <div className="flex items-center gap-6 text-center">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Confidence</p>
                          <p className={`text-lg font-bold ${getPercentageColor(w.average_confidence).text}`}>{w.average_confidence}%</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Time</p>
                          <p className="text-lg font-bold">{Math.round(w.total_time_spent_seconds / 3600)}h</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
