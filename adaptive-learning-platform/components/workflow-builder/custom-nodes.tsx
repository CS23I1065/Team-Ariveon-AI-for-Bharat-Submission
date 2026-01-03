'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { cn } from '@/lib/utils'
import { 
  BookOpen, 
  Brain, 
  CheckSquare, 
  RefreshCw, 
  GitBranch, 
  Play,
  MessageSquare,
  Target,
  Sparkles,
  GripVertical
} from 'lucide-react'

// Node type definitions
export type WorkflowNodeType = 
  | 'start'
  | 'topic' 
  | 'practice' 
  | 'tutor' 
  | 'remediation' 
  | 'condition'
  | 'end'

export interface WorkflowNodeData {
  label: string
  description?: string
  config?: Record<string, any>
}

const nodeStyles: Record<WorkflowNodeType, { 
  icon: React.ElementType
  color: string
  bgColor: string
  borderColor: string
}> = {
  start: {
    icon: Play,
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-950/30',
    borderColor: 'border-green-200 dark:border-green-800',
  },
  topic: {
    icon: BookOpen,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    borderColor: 'border-blue-200 dark:border-blue-800',
  },
  practice: {
    icon: CheckSquare,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
    borderColor: 'border-amber-200 dark:border-amber-800',
  },
  tutor: {
    icon: MessageSquare,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/30',
    borderColor: 'border-purple-200 dark:border-purple-800',
  },
  remediation: {
    icon: RefreshCw,
    color: 'text-rose-600',
    bgColor: 'bg-rose-50 dark:bg-rose-950/30',
    borderColor: 'border-rose-200 dark:border-rose-800',
  },
  condition: {
    icon: GitBranch,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
  },
  end: {
    icon: Target,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
  },
}

// Base node component
function BaseNode({ 
  data, 
  type, 
  selected 
}: NodeProps<WorkflowNodeData> & { type: WorkflowNodeType }) {
  const style = nodeStyles[type]
  const Icon = style.icon

  return (
    <div
      className={cn(
        'relative px-4 py-3 rounded-xl border-2 shadow-lg transition-all duration-200 min-w-[180px]',
        style.bgColor,
        style.borderColor,
        selected && 'ring-2 ring-primary ring-offset-2 shadow-xl scale-105',
        'hover:shadow-xl group'
      )}
    >
      {/* Drag Handle */}
      <div className="absolute -left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Input Handle */}
      {type !== 'start' && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !bg-primary !border-2 !border-white"
        />
      )}

      {/* Node Content */}
      <div className="flex items-center gap-3">
        <div className={cn(
          'p-2 rounded-lg',
          style.bgColor,
          'border',
          style.borderColor
        )}>
          <Icon className={cn('h-5 w-5', style.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{data.label}</p>
          {data.description && (
            <p className="text-xs text-muted-foreground truncate">{data.description}</p>
          )}
        </div>
      </div>

      {/* Sparkle for AI-generated nodes */}
      {data.config?.aiGenerated && (
        <div className="absolute -top-2 -right-2">
          <div className="bg-primary text-primary-foreground p-1 rounded-full">
            <Sparkles className="h-3 w-3" />
          </div>
        </div>
      )}

      {/* Output Handle */}
      {type !== 'end' && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !bg-primary !border-2 !border-white"
        />
      )}

      {/* Condition node has two outputs */}
      {type === 'condition' && (
        <>
          <Handle
            type="source"
            position={Position.Right}
            id="yes"
            className="!w-3 !h-3 !bg-green-500 !border-2 !border-white !top-1/3"
          />
          <Handle
            type="source"
            position={Position.Right}
            id="no"
            className="!w-3 !h-3 !bg-red-500 !border-2 !border-white !top-2/3"
          />
        </>
      )}
    </div>
  )
}

// Export individual node components
export const StartNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="start" />
))
StartNode.displayName = 'StartNode'

export const TopicNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="topic" />
))
TopicNode.displayName = 'TopicNode'

export const PracticeNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="practice" />
))
PracticeNode.displayName = 'PracticeNode'

export const TutorNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="tutor" />
))
TutorNode.displayName = 'TutorNode'

export const RemediationNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="remediation" />
))
RemediationNode.displayName = 'RemediationNode'

export const ConditionNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="condition" />
))
ConditionNode.displayName = 'ConditionNode'

export const EndNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="end" />
))
EndNode.displayName = 'EndNode'

// Node types for React Flow
export const nodeTypes = {
  start: StartNode,
  topic: TopicNode,
  practice: PracticeNode,
  tutor: TutorNode,
  remediation: RemediationNode,
  condition: ConditionNode,
  end: EndNode,
}
