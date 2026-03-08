"use client"

import type React from "react"

import { use, useEffect, useState, useRef } from "react"
import { remediationApi, type ReadinessCheck } from "@/lib/api/remediation"
import { tutorApi } from "@/lib/api/tutor"
import type { TutorSession, Message } from "@/lib/api/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  Brain,
  Send,
  ArrowLeft,
  Loader2,
  RefreshCcw,
  Sparkles,
  ChevronRight,
  AlertCircle,
  Lightbulb,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import ProgressBar from "@/components/ui/progress-bar"

export default function RemediationPage({ params }: { params: Promise<{ subtopic_id: string }> }) {
  const { subtopic_id } = use(params)
  const [session, setSession] = useState<any | null>(null)
  const [readiness, setReadiness] = useState<ReadinessCheck | null>(null)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const initRemediation = async () => {
      try {
        const sessionData = await remediationApi.getRemediationSession(subtopic_id)
        const readinessData = await remediationApi.checkReadiness(subtopic_id)
        setSession(sessionData)
        setReadiness(readinessData)
      } catch (error) {
        console.error("Failed to init remediation:", error)
      } finally {
        setIsLoading(false)
      }
    }
    initRemediation()
  }, [subtopic_id])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [session?.conversation_history])

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!input.trim() || !session || isSending) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    }

    const updatedHistory = [...session.conversation_history, userMessage]
    setSession({ ...session, conversation_history: updatedHistory })
    setInput("")
    setIsSending(true)

    try {
      const data = await tutorApi.updateSession(session.id, {
        message: input,
        role: "user"
      })
      setSession((prev: any) => prev ? ({
        ...prev,
        conversation_history: data.conversation_history
      }) : null)
      // Re-check readiness after interaction
      const readinessData = await remediationApi.checkReadiness(subtopic_id)
      setReadiness(readinessData)
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-warning" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="h-14 border-b px-6 flex items-center justify-between bg-warning/5 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8">
            <Link href={`/workflows/active`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-sm font-bold">
            <span className="text-warning flex items-center gap-1.5">
              <RefreshCcw className="h-4 w-4" /> Remediation Mode
            </span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="truncate max-w-[200px]">Reviewing Concepts</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            size="sm"
            className={cn(
              "h-8 font-bold",
              readiness?.isReady ? "bg-success hover:bg-success/90" : "bg-warning hover:bg-warning/90",
            )}
            disabled={!readiness?.isReady}
          >
            {readiness?.isReady ? "Ready to Retry Practice" : "Continue Review"}
          </Button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="bg-warning/10 px-6 py-3 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-warning" />
              <p className="text-sm font-bold text-warning">
                Focusing on identified weak areas from your last attempt.
              </p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
            {session?.conversation_history.map((msg: any, i: number) => (
              <div
                key={i}
                className={cn("flex gap-4 max-w-4xl mx-auto", msg.role === "user" ? "flex-row-reverse" : "")}
              >
                <Avatar className={cn("h-8 w-8 border", msg.role === "assistant" ? "bg-warning" : "bg-secondary")}>
                  {msg.role === "assistant" ? (
                    <AvatarFallback className="bg-warning text-warning-foreground">
                      <Brain className="h-4 w-4" />
                    </AvatarFallback>
                  ) : (
                    <AvatarFallback className="bg-secondary text-foreground">
                      <span className="text-xs font-bold">ME</span>
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className={cn("flex flex-col space-y-1", msg.role === "user" ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed shadow-sm",
                      msg.role === "user"
                        ? "bg-warning text-warning-foreground rounded-tr-none"
                        : "bg-card border border-warning/20 rounded-tl-none",
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-gradient-to-t from-background via-background to-transparent pt-12">
            <form onSubmit={handleSend} className="max-w-4xl mx-auto relative group">
              <Input
                placeholder="Ask for more details or examples..."
                className="h-14 pl-6 pr-14 rounded-2xl border-warning/20 focus-visible:ring-warning shadow-xl shadow-warning/5 text-base"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <Button
                type="submit"
                size="icon"
                className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-warning hover:bg-warning/90 shadow-lg shadow-warning/20"
                disabled={!input.trim() || isSending}
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>

        <div className="hidden xl:flex w-80 border-l bg-warning/[0.02] flex-col p-6 space-y-8">
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-warning flex items-center gap-2">
              <RefreshCcw className="h-4 w-4" /> Readiness Check
            </h3>
            <Card className="border-warning/20 bg-warning/5 shadow-none">
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase text-muted-foreground">
                    <span>Confidence</span>
                    <span className="text-warning">{readiness?.confidenceLevel}%</span>
                  </div>
                  <ProgressBar value={readiness?.confidenceLevel || 0} className="h-1.5" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-warning" /> Recommendation
                  </p>
                  <p className="text-xs font-medium leading-relaxed italic">{readiness?.recommendation}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Mistake Analysis</h3>
            <div className="space-y-3">
              {[
                { title: "Conceptual Error", icon: Brain, color: "text-destructive" },
                { title: "Missing Prerequisite", icon: Lightbulb, color: "text-warning" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border bg-card/50">
                  <item.icon className={cn("h-4 w-4", item.color)} />
                  <span className="text-xs font-bold">{item.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
