"use client"

import { useEffect, useState } from "react"
import { practiceApi } from "@/lib/api/practice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, CheckCircle2, XCircle, TrendingUp, AlertTriangle, Clock } from "lucide-react"
import { toast } from "sonner"

interface PracticeHistoryProps {
  subtopicId: string
}

export function PracticeHistory({ subtopicId }: PracticeHistoryProps) {
  const [attempts, setAttempts] = useState<any[]>([])
  const [evaluations, setEvaluations] = useState<any[]>([])
  const [mistakes, setMistakes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [subtopicId])

  const loadHistory = async () => {
    try {
      setIsLoading(true)
      const [attemptsData, evaluationsData, mistakesData] = await Promise.all([
        practiceApi.getAttempts(subtopicId),
        practiceApi.getEvaluations(subtopicId),
        practiceApi.getMistakes(subtopicId),
      ])
      setAttempts(attemptsData.attempts || [])
      setEvaluations(evaluationsData.evaluations || [])
      setMistakes(mistakesData.analyses || [])
    } catch (error) {
      console.error("Failed to load practice history:", error)
      toast.error("Failed to load practice history")
    } finally {
      setIsLoading(false)
    }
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
    <Tabs defaultValue="attempts" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="attempts">
          Attempts ({attempts.length})
        </TabsTrigger>
        <TabsTrigger value="evaluations">
          Evaluations ({evaluations.length})
        </TabsTrigger>
        <TabsTrigger value="mistakes">
          Mistakes ({mistakes.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="attempts" className="space-y-4 mt-4">
        {attempts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Clock className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No practice attempts yet</p>
            </CardContent>
          </Card>
        ) : (
          attempts.map((attempt, index) => (
            <Card key={attempt.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Attempt #{attempts.length - index}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {attempt.is_correct ? (
                      <Badge className="bg-green-500/10 text-green-700">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Correct
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-700">
                        <XCircle className="h-3 w-3 mr-1" />
                        Incorrect
                      </Badge>
                    )}
                    <span className="text-sm text-muted-foreground">
                      {attempt.score}%
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <p className="font-medium text-muted-foreground mb-1">Question:</p>
                  <p className="text-foreground">{attempt.problem_statement}</p>
                </div>
                <div className="text-sm">
                  <p className="font-medium text-muted-foreground mb-1">Your Answer:</p>
                  <p className="text-foreground">{attempt.user_answer}</p>
                </div>
                {!attempt.is_correct && attempt.expected_answer && (
                  <div className="text-sm">
                    <p className="font-medium text-muted-foreground mb-1">
                      Expected Answer:
                    </p>
                    <p className="text-foreground">{attempt.expected_answer}</p>
                  </div>
                )}
                {attempt.feedback && (
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <p className="font-medium mb-1">Feedback:</p>
                    <p className="text-muted-foreground">{attempt.feedback}</p>
                  </div>
                )}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Attempt #{attempt.attempt_number}</span>
                  {attempt.time_taken_seconds && (
                    <span>Time: {Math.round(attempt.time_taken_seconds)}s</span>
                  )}
                  <span>{new Date(attempt.created_at).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>

      <TabsContent value="evaluations" className="space-y-4 mt-4">
        {evaluations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No evaluations yet</p>
            </CardContent>
          </Card>
        ) : (
          evaluations.map((evaluation) => (
            <Card key={evaluation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Evaluation</CardTitle>
                  <Badge
                    className={
                      evaluation.score >= 70
                        ? "bg-green-500/10 text-green-700"
                        : "bg-yellow-500/10 text-yellow-700"
                    }
                  >
                    {evaluation.score}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {evaluation.feedback && (
                  <div className="text-sm">
                    <p className="font-medium mb-2">Overall Feedback:</p>
                    <p className="text-muted-foreground">{evaluation.feedback}</p>
                  </div>
                )}

                {evaluation.strengths && evaluation.strengths.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-2">Strengths:</p>
                    <div className="flex flex-wrap gap-2">
                      {evaluation.strengths.map((strength: string, i: number) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-green-500/10 text-green-700"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {strength}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {evaluation.weaknesses && evaluation.weaknesses.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-2">Areas to Improve:</p>
                    <div className="flex flex-wrap gap-2">
                      {evaluation.weaknesses.map((weakness: string, i: number) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-amber-500/10 text-amber-700"
                        >
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {weakness}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {evaluation.suggestions && evaluation.suggestions.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-2">Suggestions:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {evaluation.suggestions.map((suggestion: string, i: number) => (
                        <li key={i}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {new Date(evaluation.created_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>

      <TabsContent value="mistakes" className="space-y-4 mt-4">
        {mistakes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
              <p className="text-muted-foreground">No mistake analyses yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Keep practicing to improve!
              </p>
            </CardContent>
          </Card>
        ) : (
          mistakes.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader>
                <CardTitle className="text-base">Mistake Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysis.recurring_mistakes &&
                  analysis.recurring_mistakes.length > 0 && (
                    <div>
                      <p className="font-medium text-sm mb-2">
                        Recurring Mistakes:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                        {analysis.recurring_mistakes.map(
                          (mistake: string, i: number) => (
                            <li key={i}>{mistake}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                {analysis.root_causes && analysis.root_causes.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-2">Root Causes:</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.root_causes.map((cause: string, i: number) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-red-500/10 text-red-700"
                        >
                          {cause}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.recommended_actions &&
                  analysis.recommended_actions.length > 0 && (
                    <div>
                      <p className="font-medium text-sm mb-2">
                        Recommended Actions:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                        {analysis.recommended_actions.map(
                          (action: string, i: number) => (
                            <li key={i}>{action}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                {analysis.confidence_adjustment && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Confidence Adjustment:</span>
                    <Badge
                      variant="outline"
                      className={
                        analysis.confidence_adjustment < 0
                          ? "bg-red-500/10 text-red-700"
                          : "bg-green-500/10 text-green-700"
                      }
                    >
                      {analysis.confidence_adjustment > 0 ? "+" : ""}
                      {analysis.confidence_adjustment}%
                    </Badge>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {new Date(analysis.created_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>
    </Tabs>
  )
}
