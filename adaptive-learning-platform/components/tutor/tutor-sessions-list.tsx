"use client"

import { useEffect, useState } from "react"
import { tutorApi } from "@/lib/api/tutor"
import type { TutorSession } from "@/lib/api/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, MessageCircle, CheckCircle2, Clock, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

export function TutorSessionsList() {
  const [sessions, setSessions] = useState<TutorSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    try {
      setIsLoading(true)
      const data = await tutorApi.listSessions()
      setSessions(data)
    } catch (error) {
      console.error("Failed to load tutor sessions:", error)
      toast.error("Failed to load tutor sessions")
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
    <Card>
      <CardHeader>
        <CardTitle>Tutor Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <MessageCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">No tutor sessions yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Start learning to create your first session
            </p>
            <Button asChild>
              <Link href="/lessons">Browse Lessons</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <Card key={session.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <MessageCircle className="h-4 w-4 text-primary" />
                        <h4 className="font-semibold">
                          Session #{session.id.slice(0, 8)}
                        </h4>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Subtopic: {session.subtopic_id}
                      </p>
                    </div>
                    <Badge
                      className={
                        session.status === "completed"
                          ? "bg-green-500/10 text-green-700"
                          : "bg-blue-500/10 text-blue-700"
                      }
                    >
                      {session.status === "completed" ? (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      ) : (
                        <Clock className="h-3 w-3 mr-1" />
                      )}
                      {session.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Messages</p>
                      <p className="font-semibold">{session.messages.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Started</p>
                      <p className="font-semibold text-xs">
                        {new Date(session.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Confidence</p>
                      <p className="font-semibold">
                        {session.confidence_after
                          ? `${session.confidence_after}%`
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  {session.messages.length > 0 && (
                    <div className="bg-muted p-3 rounded-lg mb-3">
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Last Message:
                      </p>
                      <p className="text-sm line-clamp-2">
                        {session.messages[session.messages.length - 1].content}
                      </p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    asChild
                  >
                    <Link href={`/learn/${session.subtopic_id}`}>
                      {session.status === "active" ? "Continue" : "Review"}
                      <ArrowRight className="h-3 w-3 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
