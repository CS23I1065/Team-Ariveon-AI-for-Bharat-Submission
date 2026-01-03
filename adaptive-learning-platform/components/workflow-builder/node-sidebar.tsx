'use client'

import { DragEvent } from 'react'
import { cn } from '@/lib/utils'
import { 
  BookOpen, 
  CheckSquare, 
  MessageSquare, 
  RefreshCw, 
  GitBranch,
  Play,
  Target,
  GripVertical,
  Search
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useState } from 'react'

interface NodeTypeItem {
  type: string
  label: string
  description: string
  icon: React.ElementType
  color: string
  bgColor: string
}

const nodeTypesList: NodeTypeItem[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Beginning of workflow',
    icon: Play,
    color: 'text-green-600',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
  },
  {
    type: 'topic',
    label: 'Topic',
    description: 'Learning content module',
    icon: BookOpen,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
  {
    type: 'practice',
    label: 'Practice',
    description: 'Quiz or assessment',
    icon: CheckSquare,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
  },
  {
    type: 'tutor',
    label: 'AI Tutor',
    description: 'Conversational tutoring',
    icon: MessageSquare,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
  },
  {
    type: 'remediation',
    label: 'Remediation',
    description: 'Retry and re-learn',
    icon: RefreshCw,
    color: 'text-rose-600',
    bgColor: 'bg-rose-100 dark:bg-rose-900/30',
  },
  {
    type: 'condition',
    label: 'Condition',
    description: 'Branch based on result',
    icon: GitBranch,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
  },
  {
    type: 'end',
    label: 'Complete',
    description: 'End of workflow',
    icon: Target,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
  },
]

interface NodeSidebarProps {
  className?: string
}

export function NodeSidebar({ className }: NodeSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredNodes = nodeTypesList.filter(
    (node) =>
      node.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.setData('nodeLabel', label)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className={cn('w-72 border-r bg-card flex flex-col', className)}>
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          Workflow Nodes
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Drag nodes onto the canvas
        </p>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search nodes..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Node List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {filteredNodes.map((node) => {
            const Icon = node.icon
            return (
              <div
                key={node.type}
                draggable
                onDragStart={(e) => onDragStart(e, node.type, node.label)}
                className={cn(
                  'p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all',
                  'hover:shadow-lg hover:scale-[1.02] hover:border-primary/50',
                  'group bg-card'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="text-muted-foreground group-hover:text-foreground transition-colors">
                    <GripVertical className="h-4 w-4" />
                  </div>
                  <div className={cn('p-2 rounded-lg', node.bgColor)}>
                    <Icon className={cn('h-5 w-5', node.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">{node.label}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {node.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}

          {filteredNodes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No nodes found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Tips */}
      <div className="p-4 border-t bg-muted/30">
        <p className="text-xs text-muted-foreground">
          💡 <strong>Tip:</strong> Connect nodes by dragging from the output handle (right) to input handle (left)
        </p>
      </div>
    </div>
  )
}
