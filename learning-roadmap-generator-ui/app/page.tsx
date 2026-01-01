"use client"

import type React from "react"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Loader2, GraduationCap, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

type RoadmapStep = {
  week: number
  title: string
  concepts: string[]
  outcomes: string[]
  difficulty: "Easy" | "Medium" | "Hard"
}

type RoadmapResponse = {
  roadmap: RoadmapStep[]
}

type SavedRoadmap = {
  topic: string
  level: string
  createdAt: Date
}

const difficultyColors = {
  Easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Hard: "bg-rose-100 text-rose-700 border-rose-200",
}

export default function RoadmapGenerator() {
  const [topic, setTopic] = useState("")
  const [level, setLevel] = useState<string>("")
  const [duration, setDuration] = useState<string>("")
  const [goal, setGoal] = useState("")
  const [roadmap, setRoadmap] = useState<RoadmapStep[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmap[]>([
    { topic: "React Fundamentals", level: "Beginner", createdAt: new Date("2024-12-20") },
    { topic: "TypeScript Advanced", level: "Advanced", createdAt: new Date("2024-12-15") },
  ])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api/generate-roadmap"

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          level,
          duration: Number.parseInt(duration),
          goal,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate roadmap")
      }

      const data = await response.json()

      if (Array.isArray(data)) {
        // API returned array directly
        setRoadmap(data)
      } else if (Array.isArray(data?.roadmap)) {
        // API returned { roadmap: [...] }
        setRoadmap(data.roadmap)
      } else {
        throw new Error("Invalid roadmap format from API")
      }


      // Add to saved roadmaps
      setSavedRoadmaps((prev) => [{ topic, level, createdAt: new Date() }, ...prev])
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card p-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src="/diverse-students-studying.png" alt="User" />
            <AvatarFallback className="bg-primary text-primary-foreground">JS</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground">John Smith</p>
            <p className="text-xs text-muted-foreground">Student</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            My Roadmaps
          </h3>
          <div className="space-y-2">
            {savedRoadmaps.map((saved, index) => (
              <button key={index} className="w-full text-left p-2 rounded-md hover:bg-accent transition-colors group">
                <p className="text-sm font-medium text-foreground group-hover:text-accent-foreground">{saved.topic}</p>
                <p className="text-xs text-muted-foreground">{saved.level}</p>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2 text-balance">Learning Roadmap Generator</h1>
            <p className="text-muted-foreground">Create a personalized learning path tailored to your goals</p>
          </div>

          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Create Your Roadmap
              </CardTitle>
              <CardDescription>
                Fill in the details below to generate your personalized learning roadmap
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="topic">
                      Topic <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="topic"
                      placeholder="e.g., React, Machine Learning"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="level">
                      Level <span className="text-destructive">*</span>
                    </Label>
                    <Select value={level} onValueChange={setLevel} required disabled={loading}>
                      <SelectTrigger id="level">
                        <SelectValue placeholder="Select your level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (weeks)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="1"
                      max="52"
                      placeholder="e.g., 12"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="goal">Learning Goal (optional)</Label>
                    <Input
                      id="goal"
                      placeholder="e.g., Build a web application"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading || !topic || !level}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Roadmap...
                    </>
                  ) : (
                    "Generate Roadmap"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Roadmap Output */}
          {roadmap && roadmap.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">Your Learning Roadmap</h2>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border" />

                <div className="space-y-6">
                  {roadmap.map((step, index) => (
                    <div key={index} className="relative pl-14">
                      {/* Timeline dot */}
                      <div className="absolute left-4 top-6 h-5 w-5 rounded-full border-4 border-background bg-primary" />

                      <Card>
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-muted-foreground">Week {step.week}</span>
                                <span
                                  className={`text-xs px-2 py-1 rounded-md border font-medium ${difficultyColors[step.difficulty]}`}
                                >
                                  {step.difficulty}
                                </span>
                              </div>
                              <CardTitle className="text-xl">{step.title}</CardTitle>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {step.concepts && step.concepts.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-foreground mb-2">Key Concepts</h4>
                              <ul className="space-y-1">
                                {step.concepts.map((concept, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <span className="text-primary mt-1">•</span>
                                    <span>{concept}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {step.outcomes && step.outcomes.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-foreground mb-2">Learning Outcomes</h4>
                              <ul className="space-y-1">
                                {step.outcomes.map((outcome, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <span className="text-primary mt-1">✓</span>
                                    <span>{outcome}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
