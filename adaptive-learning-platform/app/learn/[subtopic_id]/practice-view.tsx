"use client"

import Link from "next/link"

import { useState } from "react"
import { practiceApi } from "@/lib/api/practice"
import type { Question, SubmitPracticeResponse } from "@/lib/api/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Zap,
  Loader2,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  ArrowRight,
  Brain,
  Timer,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { getPercentageColor } from "@/lib/percentage-colors"

interface PracticeViewProps {
  subtopicId: string
  workflowId: string
  topic: string
  coveredUnits: string[]
  onComplete: (result: SubmitPracticeResponse) => void
}

export function PracticeView({ subtopicId, workflowId, topic, coveredUnits, onComplete }: PracticeViewProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [status, setStatus] = useState<"idle" | "loading" | "active" | "submitting" | "results">("idle")
  const [results, setResults] = useState<SubmitPracticeResponse | null>(null)
  const [startTime, setStartTime] = useState<number>(0)

  const startPractice = async () => {
    setStatus("loading")
    try {
      const data = await practiceApi.generate({
        workflow_id: workflowId,
        topic: topic,
        covered_units: coveredUnits,
        test_mode: "standard",
        learning_depth: "intermediate",
        num_questions: 5,
      })
      const normalizedQuestions = data.questions.map((q: any) => ({
        ...q,
        type: q.type || (q.options && q.options.length > 0 ? "multiple_choice" : "short_answer")
      }))
      setQuestions(normalizedQuestions)
      setAnswers(new Array(normalizedQuestions.length).fill(""))
      setStartTime(Date.now())
      setStatus("active")
    } catch (error) {
      toast.error("Failed to generate practice questions")
      setStatus("idle")
    }
  }

  const handleAnswer = (value: string) => {
    const newAnswers = [...answers]
    newAnswers[currentIndex] = value
    setAnswers(newAnswers)
  }

  const handleSubmit = async () => {
    setStatus("submitting")
    const timeTaken = Math.round((Date.now() - startTime) / 1000)
    try {
      const formattedAnswers = questions.map((q, i) => ({
        question_id: q.id,
        user_answer: answers[i]
      }))

      const data = await practiceApi.submit({
        workflow_id: workflowId,
        subtopic_id: subtopicId,
        questions,
        answers: formattedAnswers,
        time_taken_seconds: timeTaken,
      })
      setResults(data)
      setStatus("results")
      onComplete(data)
    } catch (error) {
      toast.error("Failed to submit answers")
      setStatus("active")
    }
  }

  if (status === "idle" || status === "loading") {
    return (
      <Card className="max-w-md w-full p-8 text-center space-y-6 border-dashed mx-auto">
        <div className="bg-primary/10 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto">
          {status === "loading" ? (
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          ) : (
            <Zap className="h-8 w-8 text-primary" />
          )}
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Ready for Practice?</h2>
          <p className="text-muted-foreground font-medium">
            Test your knowledge with 5 auto-generated questions tailored to your progress.
          </p>
        </div>
        <Button
          className="w-full gradient-primary h-12 font-bold shadow-lg shadow-primary/20"
          onClick={startPractice}
          disabled={status === "loading"}
        >
          {status === "loading" ? "Generating Questions..." : "Start Practice Quiz"}
        </Button>
      </Card>
    )
  }

  if (status === "results" && results) {
    const percentage = results.percentage || 0
    const bgColorClass = percentage >= 70 ? "bg-green-600" : percentage >= 30 ? "bg-yellow-600" : "bg-red-600"
    
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
        <Card className="border-primary/20 overflow-hidden shadow-xl">
          <div
            className={cn(
              "p-8 text-center text-white",
              bgColorClass,
            )}
          >
            <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-white/20 border-4 border-white/30 mb-4">
              <span className="text-3xl font-black">{percentage}%</span>
            </div>
            <h2 className="text-3xl font-black mb-2">{percentage >= 70 ? "Mastery Achieved!" : "Good Effort!"}</h2>
            <p className="font-bold opacity-90">{results.overall_feedback}</p>
          </div>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-secondary/50 p-4 rounded-xl text-center space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase">Correct</p>
                <p className="text-2xl font-black text-primary">
                  {results.score} / {questions.length}
                </p>
              </div>
              <div className="bg-secondary/50 p-4 rounded-xl text-center space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase">Time Taken</p>
                <p className="text-2xl font-black text-primary">{Math.round((Date.now() - startTime) / 60000)}m</p>
              </div>
              <div className="bg-secondary/50 p-4 rounded-xl text-center space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase">Status</p>
                <p className={cn("text-xl font-black", getPercentageColor(percentage).text)}>
                  {percentage >= 70 ? "Passed" : "Needs Review"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg border-b pb-2">Detailed Feedback</h3>
              <div className="space-y-4">
                {results.results.map((res, i) => (
                  <div key={i} className="flex gap-4 p-4 rounded-xl border bg-card">
                    <div
                      className={cn(
                        "h-8 w-8 rounded-full shrink-0 flex items-center justify-center",
                        res.correct ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
                      )}
                    >
                      {res.correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                    </div>
                    <div className="space-y-1 flex-1">
                      <p className="font-bold text-sm">Question {i + 1}</p>
                      <p className="text-sm text-muted-foreground font-medium">{res.feedback || res.explanation}</p>
                      {!res.correct && res.correct_answer && (
                        <p className="text-sm font-bold mt-2 text-success">
                          Correct Answer: <span className="text-foreground">{res.correct_answer}</span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-8">
              {percentage < 70 ? (
                <Button
                  className="flex-1 gradient-primary h-12 font-bold shadow-lg shadow-primary/20"
                  onClick={startPractice}
                >
                  <RefreshCcw className="h-4 w-4 mr-2" /> Retry Practice
                </Button>
              ) : (
                <Button className="flex-1 gradient-primary h-12 font-bold shadow-lg shadow-primary/20" asChild>
                  <Link href="/dashboard">
                    Continue Journey <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-bold text-primary uppercase tracking-widest">
            Question {currentIndex + 1} of {questions.length}
          </p>
          <div className="flex gap-1">
            {questions.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 w-8 rounded-full transition-all",
                  i === currentIndex ? "bg-primary" : answers[i] ? "bg-primary/30" : "bg-secondary",
                )}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full text-sm font-bold">
          <Timer className="h-4 w-4 text-primary" />
          {Math.round((Date.now() - startTime) / 1000)}s
        </div>
      </div>

      <Card className="border-primary/10 shadow-xl overflow-hidden">
        <CardContent className="p-8 space-y-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold leading-tight">{currentQuestion.question}</h3>
            {currentQuestion.type === "multiple_choice" && (
              <RadioGroup
                value={answers[currentIndex]}
                onValueChange={handleAnswer}
                className="grid grid-cols-1 gap-4 pt-4"
              >
                {currentQuestion.options?.map((option, i) => (
                  <div key={i}>
                    <RadioGroupItem value={option} id={`option-${i}`} className="peer sr-only" />
                    <Label
                      htmlFor={`option-${i}`}
                      className={cn(
                        "flex items-center p-4 rounded-xl border-2 transition-all cursor-pointer font-bold",
                        answers[currentIndex] === option
                          ? "border-primary bg-primary/5 text-primary"
                          : "hover:border-primary/20 hover:bg-secondary/50",
                      )}
                    >
                      <div
                        className={cn(
                          "h-6 w-6 rounded-full border-2 flex items-center justify-center mr-4 shrink-0 transition-colors",
                          answers[currentIndex] === option
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30",
                        )}
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {currentQuestion.type === "short_answer" && (
              <Input
                className="h-14 text-lg p-6 border-2 focus-visible:ring-primary mt-4"
                placeholder="Type your answer here..."
                value={answers[currentIndex]}
                onChange={(e) => handleAnswer(e.target.value)}
              />
            )}

            {currentQuestion.type === "code" && (
              <Textarea
                className="min-h-[200px] font-mono p-6 border-2 focus-visible:ring-primary mt-4 text-sm"
                placeholder="// Write your code solution here..."
                value={answers[currentIndex]}
                onChange={(e) => handleAnswer(e.target.value)}
              />
            )}
          </div>

          <div className="flex items-center justify-between pt-8 border-t">
            <Button
              variant="ghost"
              className="font-bold"
              onClick={() => setCurrentIndex((prev) => prev - 1)}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" /> Previous
            </Button>

            {currentIndex === questions.length - 1 ? (
              <Button
                className="gradient-primary px-8 h-12 font-bold shadow-lg shadow-primary/20"
                disabled={!answers[currentIndex] || status === "submitting"}
                onClick={handleSubmit}
              >
                {status === "submitting" ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                Submit Final Answers
              </Button>
            ) : (
              <Button
                className="gradient-primary px-8 h-12 font-bold shadow-lg shadow-primary/20"
                disabled={!answers[currentIndex]}
                onClick={() => setCurrentIndex((prev) => prev + 1)}
              >
                Next Question <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-2 text-muted-foreground font-medium text-sm">
        <Brain className="h-4 w-4" />
        AI is evaluating your conceptual understanding in real-time
      </div>
    </div>
  )
}
