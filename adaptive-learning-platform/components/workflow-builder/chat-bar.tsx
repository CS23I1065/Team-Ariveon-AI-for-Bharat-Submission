'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Send,
  Sparkles,
  Wand2,
  Lightbulb,
  Zap,
  MessageSquare,
  ChevronUp,
  ChevronDown,
  Info
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface ChatBarProps {
  onSendMessage: (message: string) => void
  isProcessing?: boolean
  className?: string
  rationale?: string
}

const quickActions = [
  { label: 'Add practice quiz', icon: Zap, action: 'Add a practice quiz after the current topic' },
  { label: 'Generate topics from goal', icon: Wand2, action: 'Generate learning topics for: ' },
  { label: 'Add remediation flow', icon: Lightbulb, action: 'Add remediation node for failed quizzes' },
]

export function ChatBar({ onSendMessage, isProcessing, className, rationale }: ChatBarProps) {
  const [message, setMessage] = useState('')
  const [isRationaleExpanded, setIsRationaleExpanded] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    if (message.trim() && !isProcessing) {
      onSendMessage(message.trim())
      setMessage('')
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickAction = (action: string) => {
    setMessage(action)
    inputRef.current?.focus()
  }

  return (
    <div className={cn('border-t bg-card', className)}>
      {/* AI Rationale Expandable Tab */}
      {rationale && (
        <div className="border-b bg-muted/20">
          <button
            onClick={() => setIsRationaleExpanded(!isRationaleExpanded)}
            className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <div className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 text-primary" />
              <span>AI Rationale & Strategy</span>
            </div>
            {isRationaleExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>

          {isRationaleExpanded && (
            <div className="px-4 pb-3 pt-1 max-h-[200px] overflow-y-auto border-t border-border/50">
              <div className="prose prose-xs dark:prose-invert max-w-none text-muted-foreground">
                <ReactMarkdown>{rationale}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="px-4 py-2 border-b bg-muted/30 flex items-center gap-2 overflow-x-auto">
        <span className="text-xs font-bold text-muted-foreground shrink-0">Quick:</span>
        {quickActions.map((action, i) => {
          const Icon = action.icon
          return (
            <button
              key={i}
              onClick={() => handleQuickAction(action.action)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium',
                'bg-background border hover:bg-primary/5 hover:border-primary/50 transition-colors',
                'shrink-0'
              )}
            >
              <Icon className="h-3 w-3 text-primary" />
              {action.label}
            </button>
          )
        })}
      </div>

      {/* Chat Input */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <Input
              ref={inputRef}
              placeholder="Ask AI to build your workflow... e.g., 'Create a TypeScript learning path with 5 topics'"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-10 pr-4 h-12 text-base"
              disabled={isProcessing}
            />
          </div>
          <Button
            size="lg"
            className="h-12 px-6 gradient-primary shadow-lg shadow-primary/25"
            onClick={handleSend}
            disabled={!message.trim() || isProcessing}
          >
            {isProcessing ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send className="h-5 w-5 mr-2" />
                Send
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          <MessageSquare className="h-3 w-3 inline mr-1" />
          AI can add nodes, connect them, and structure your learning path automatically
        </p>
      </div>
    </div>
  )
}
