"use client"

import type React from "react"
import { PracticeView } from "./practice-view"
import { use, useEffect, useState, useRef } from "react"
import { tutorApi } from "@/lib/api/tutor"
import type { TutorSession, Message, SubmitPracticeResponse } from "@/lib/api/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  Send,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Zap,
  HelpCircle,
  Lightbulb,
  ChevronRight,
  Target,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import ProgressBar from "@/components/ui/progress-bar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { workflowsApi, progressApi } from "@/lib/api"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export default function LearningPage({ params }: { params: Promise<{ subtopic_id: string }> }) {
  const { subtopic_id } = use(params)
  const router = useRouter()
  const [session, setSession] = useState<any | null>(null)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [learningResult, setLearningResult] = useState<SubmitPracticeResponse | null>(null)
  const [subtopic, setSubtopic] = useState<any>(null)
  const [workflow, setWorkflow] = useState<any>(null)
  const [nodes, setNodes] = useState<any[]>([])
  const [nextNode, setNextNode] = useState<any>(null)
  const [nextSubtopic, setNextSubtopic] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("tutor")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const initPage = async () => {
      try {
        setIsLoading(true)

        // 1. Get subtopic details to find workflow_id
        const progressData = await progressApi.getSubtopicProgress(subtopic_id)
        if (!progressData) throw new Error("Subtopic not found")

        setSubtopic(progressData)
        const workflowId = progressData.workflow_id

        // 2. Get workflow details and nodes
        const [workflowData, nodesData] = await Promise.all([
          workflowsApi.getDetails(workflowId),
          workflowsApi.getNodes(workflowId)
        ])

        setWorkflow(workflowData)
        const sortedNodes = nodesData.sort((a: any, b: any) => a.order_index - b.order_index)
        setNodes(sortedNodes)

        // Find next subtopic
        const subtopics = (workflowData as any).subtopics || []
        const currentSubtopicIndex = subtopics.findIndex((s: any) => s.id === subtopic_id)
        if (currentSubtopicIndex !== -1 && currentSubtopicIndex < subtopics.length - 1) {
          setNextSubtopic(subtopics[currentSubtopicIndex + 1])
        }

        // Find next node (Dynamic Logic)
        // 1. Try to find the first 'pending' node
        let targetNode = sortedNodes.find((n: any) => n.status === 'pending')

        // 2. If no pending node, check if we are in Tutor and Practice is next
        if (!targetNode) {
          const tutorIndex = sortedNodes.findIndex((n: any) => n.node_type === 'tutor')
          if (tutorIndex !== -1 && tutorIndex < sortedNodes.length - 1) {
            // If Tutor is done/in_progress, assume next is Practice (or whatever follows)
            targetNode = sortedNodes[tutorIndex + 1]
          }
        }

        if (targetNode) {
          setNextNode(targetNode)
        }

        // 3. Initialize Tutor Session
        const currentLesson = {
          topic: progressData.title,
          outcome: Array.isArray(progressData.learning_objectives)
            ? progressData.learning_objectives[0]
            : progressData.learning_objectives,
          roadmap_step: progressData.order_index || 1
        }

        const sessionData = await tutorApi.createSession({
          workflow_id: workflowId,
          subtopic_id,
          current_lesson: currentLesson
        })

        setSession({
          ...sessionData,
          id: sessionData.sessionId,
          conversation_history: sessionData.conversation_history || []
        })

        // 4. Trigger Tutor Node Execution
        const tutorNode = sortedNodes.find((n: any) => n.node_type === 'tutor')
        if (tutorNode && tutorNode.status === 'pending') {
          await workflowsApi.executeNode(workflowId, tutorNode.id)
        }

      } catch (error) {
        console.error("Failed to initialize learning page:", error)
        toast.error("Failed to load learning session")
      } finally {
        setIsLoading(false)
      }
    }
    initPage()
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
      setSession((prev: TutorSession | null) => prev ? ({
        ...prev,
        conversation_history: data.conversation_history
      }) : null)
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setIsSending(false)
    }
  }

  const handleQuickAction = (text: string) => {
    setInput(text)
    setTimeout(() => {
      const btn = document.getElementById("send-btn")
      btn?.click()
    }, 10)
  }

  const handlePracticeComplete = (result: SubmitPracticeResponse) => {
    setLearningResult(result)

    // Log the result for debugging
    console.log('Practice completed:', result)
    console.log('Needs remediation:', result.next_action === 'remediation')
    console.log('Score:', result.score, '/', result.total)
    console.log('Percentage:', result.percentage)

    // Update nextNode to the node AFTER practice
    if (nodes.length > 0) {
      const practiceIndex = nodes.findIndex((n: any) => n.node_type === 'practice')
      if (practiceIndex !== -1 && practiceIndex < nodes.length - 1) {
        setNextNode(nodes[practiceIndex + 1])
        
        if (result.next_action === 'remediation') {
          toast.warning("Practice completed. Review mistakes before continuing.")
        } else {
          toast.success("Topic Completed! Ready for next step.")
        }
      }
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Learning Header */}
      <header className="h-14 border-b px-6 flex items-center justify-between bg-card/50 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-sm font-bold">
            <span className="text-muted-foreground">Week 1</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="truncate max-w-[200px]">Current Topic</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-24 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${subtopic?.confidence || 0}%` }}
              />
            </div>
            <span className="text-xs font-bold">{subtopic?.confidence || 0}%</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" className="gradient-primary h-8 font-bold">
                Complete Topic
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Next Steps</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {nextNode && (
                <DropdownMenuItem
                  onClick={async () => {
                    try {
                      console.log('=== Continue to Next Node ===')
                      console.log('Next Node:', nextNode)
                      console.log('Learning Result:', learningResult)
                      console.log('Next Action:', learningResult?.next_action)
                      console.log('Needs Remediation:', learningResult?.next_action === 'remediation')

                      toast.info(`Moving to ${nextNode.label || nextNode.node_type}...`)
                      await workflowsApi.next(workflow.id)

                      if (nextNode.node_type === 'practice') {
                        setActiveTab("practice")
                      } else {
                        const needsRemediation = learningResult?.next_action === 'remediation'
                        // Pass subtopic_id to workflow page so it knows which subtopic needs review
                        const redirectUrl = `/workflows/${workflow.id}${needsRemediation ? `?review=true&subtopic=${subtopic_id}` : ''}`
                        console.log('Redirecting to:', redirectUrl)
                        console.log('Subtopic needing review:', needsRemediation ? subtopic_id : 'none')
                        router.push(redirectUrl)
                      }
                    } catch (e) {
                      console.error('Failed to move to next node:', e)
                      toast.error("Failed to move to next node")
                    }
                  }}
                  className="cursor-pointer"
                >
                  <Zap className="mr-2 h-4 w-4" />
                  <span>Continue to {nextNode.label || nextNode.node_type.charAt(0).toUpperCase() + nextNode.node_type.slice(1)}</span>
                </DropdownMenuItem>
              )}

              {nextSubtopic && (
                <DropdownMenuItem
                  onClick={() => router.push(`/learn/${nextSubtopic.id}`)}
                  className="cursor-pointer"
                >
                  <ChevronRight className="mr-2 h-4 w-4" />
                  <span>Next: {nextSubtopic.title}</span>
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push(`/workflows/${workflow?.id}`)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Roadmap
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="flex-1 flex overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <div className="border-b px-6">
            <TabsList className="h-12 bg-transparent gap-8 p-0">
              <TabsTrigger
                value="tutor"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-sm h-full"
              >
                <MessageCircle className="h-4 w-4 mr-2" /> AI Tutor
              </TabsTrigger>
              <TabsTrigger
                value="practice"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-sm h-full"
              >
                <Zap className="h-4 w-4 mr-2" /> Practice
              </TabsTrigger>
              <TabsTrigger
                value="resources"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-sm h-full"
              >
                <Lightbulb className="h-4 w-4 mr-2" /> Resources
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="tutor" className="flex-1 flex flex-col m-0 p-0 overflow-hidden relative">
            <div className="flex-1 flex overflow-hidden">
              {/* Chat Area */}
              <div className="flex-1 flex flex-col overflow-hidden relative">
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
                  {session?.conversation_history.map((msg: any, i: number) => (
                    <div
                      key={i}
                      className={cn("flex gap-4 max-w-4xl mx-auto", msg.role === "user" ? "flex-row-reverse" : "")}
                    >
                      <Avatar
                        className={cn("h-8 w-8 border", msg.role === "assistant" ? "bg-primary" : "bg-secondary")}
                      >
                        {msg.role === "assistant" ? (
                          <>
                            <AvatarImage />
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              <Brain className="h-4 w-4" />
                            </AvatarFallback>
                          </>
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
                              ? "bg-primary text-primary-foreground rounded-tr-none"
                              : "bg-card border border-primary/10 rounded-tl-none",
                          )}
                        >
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight px-1">
                          {msg.timestamp
                            ? new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                            : "Now"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="flex gap-4 max-w-4xl mx-auto">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center animate-pulse">
                        <Brain className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div className="bg-card border border-primary/10 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                        <div className="flex gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
                          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.2s]" />
                          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="p-6 bg-gradient-to-t from-background via-background to-transparent pt-12">
                  <div className="max-w-4xl mx-auto space-y-4">
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                      {[
                        { icon: HelpCircle, text: "Explain this simply" },
                        { icon: Lightbulb, text: "Give me an example" },
                        { icon: Sparkles, text: "What's the core concept?" },
                      ].map((action, i) => (
                        <Button
                          key={i}
                          variant="secondary"
                          size="sm"
                          className="rounded-full h-8 text-xs font-bold shrink-0 border hover:border-primary transition-colors"
                          onClick={() => handleQuickAction(action.text)}
                        >
                          <action.icon className="h-3 w-3 mr-1.5 text-primary" />
                          {action.text}
                        </Button>
                      ))}
                    </div>
                    <form onSubmit={handleSend} className="relative group">
                      <Input
                        placeholder="Ask a question or request examples..."
                        className="h-14 pl-6 pr-14 rounded-2xl border-primary/20 focus-visible:ring-primary shadow-xl shadow-primary/5 text-base"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                      />
                      <Button
                        id="send-btn"
                        type="submit"
                        size="icon"
                        className="absolute right-2 top-2 h-10 w-10 rounded-xl gradient-primary shadow-lg shadow-primary/20"
                        disabled={!input.trim() || isSending}
                      >
                        <Send className="h-5 w-5" />
                      </Button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Tutor Sidebar */}
              <div className="hidden xl:flex w-80 border-l bg-card/30 flex-col p-6 space-y-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" /> Topic Mastery
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-bold">
                        <span>Understanding</span>
                        <span className="text-primary">{session?.understanding_level || 0}%</span>
                      </div>
                      <ProgressBar value={session?.understanding_level || 0} className="h-2" />
                    </div>
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 space-y-2">
                      <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <Brain className="h-3 w-3" /> AI Insight
                      </p>
                      <p className="text-xs font-medium leading-relaxed">
                        You're doing great with the basic concepts. Try asking for a complex example to reach next
                        level.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Learning Goals</h3>
                  <ul className="space-y-3">
                    {["Understand variables", "Master data types", "Learn function syntax"].map((goal, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm font-medium">
                        <CheckCircle2 className={cn("h-4 w-4 shrink-0", i === 0 ? "text-success" : "text-muted")} />
                        <span className={cn(i === 0 && "text-muted-foreground line-through")}>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="practice" className="flex-1 flex flex-col overflow-auto p-6 bg-secondary/5">
            <PracticeView
              subtopicId={subtopic_id}
              workflowId={workflow?.id || "active"}
              topic={subtopic?.title || "General Practice"}
              coveredUnits={Array.isArray(subtopic?.learning_objectives) ? subtopic.learning_objectives : [subtopic?.learning_objectives].filter(Boolean)}
              onComplete={handlePracticeComplete}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
