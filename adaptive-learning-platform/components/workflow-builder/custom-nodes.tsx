'use client'

import { memo, useCallback } from 'react'
import { Handle, Position, NodeProps, useReactFlow } from 'reactflow'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  Brain,
  CheckSquare,
  Play,
  Target,
  Sparkles,
  GripVertical,
  Map,
  FileCheck,
  BarChart,
  CheckCircle2
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Node type definitions
export type WorkflowNodeType =
  | 'start'
  | 'roadmap'
  | 'tutor'
  | 'practice'
  | 'test'
  | 'analysis'
  | 'evaluator'
  | 'mistake_analysis'
  | 'completed'

export interface WorkflowNodeData {
  label: string
  description?: string
  config?: Record<string, any>
  // New configuration fields
  days?: string
  questionType?: 'subjective' | 'objective'
  learningMode?: 'guided' | 'direct'
}

export const nodeStyles: Record<WorkflowNodeType, {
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
  roadmap: {
    icon: Map,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    borderColor: 'border-blue-200 dark:border-blue-800',
  },
  tutor: {
    icon: Brain,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/30',
    borderColor: 'border-purple-200 dark:border-purple-800',
  },
  practice: {
    icon: BookOpen,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
    borderColor: 'border-amber-200 dark:border-amber-800',
  },
  test: {
    icon: CheckSquare,
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    borderColor: 'border-red-200 dark:border-red-800',
  },
  analysis: {
    icon: BarChart,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
  },
  evaluator: {
    icon: CheckSquare,
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    borderColor: 'border-red-200 dark:border-red-800',
  },
  mistake_analysis: {
    icon: BarChart,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
  },
  completed: {
    icon: CheckCircle2,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
  },
}

// Base node component
function BaseNode({
  id,
  data,
  type,
  selected
}: NodeProps<WorkflowNodeData> & { type: WorkflowNodeType }) {
  const style = nodeStyles[type]
  const Icon = style.icon
  const { setNodes } = useReactFlow()

  const updateData = useCallback((updates: Partial<WorkflowNodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: { ...node.data, ...updates },
          }
        }
        return node
      })
    )
  }, [id, setNodes])

  return (
    <div
      className={cn(
        'relative px-4 py-3 rounded-xl border-2 shadow-lg transition-all duration-200 min-w-[200px]',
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
      <div className="flex flex-col gap-3">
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
          </div>
        </div>

        {/* Configuration Fields */}
        <div className="nodrag cursor-default" onClick={(e) => e.stopPropagation()}>
          {type === 'roadmap' && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`days-${id}`} className="text-xs text-muted-foreground">Total Days</Label>
              <Input
                id={`days-${id}`}
                type="number"
                placeholder="Ex. 30"
                className="h-8 bg-background/50 text-sm"
                value={data.days || ''}
                onChange={(e) => updateData({ days: e.target.value })}
              />
            </div>
          )}

          {(type === 'practice' || type === 'test') && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Question Type</Label>
              <select
                className="flex h-8 w-full rounded-md border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={data.questionType || 'objective'}
                onChange={(e) => updateData({ questionType: e.target.value as any })}
              >
                <option value="objective">Objective</option>
                <option value="subjective">Subjective</option>
              </select>
            </div>
          )}

          {type === 'tutor' && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Learning Mode</Label>
              <select
                className="flex h-8 w-full rounded-md border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={data.learningMode || 'guided'}
                onChange={(e) => updateData({ learningMode: e.target.value as any })}
              >
                <option value="guided">Guided</option>
                <option value="direct">Direct Learning</option>
              </select>
            </div>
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
      {type !== 'completed' && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !bg-primary !border-2 !border-white"
        />
      )}
    </div>
  )
}

// Export individual node components
export const StartNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="start" />
))
StartNode.displayName = 'StartNode'

export const RoadmapNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="roadmap" />
))
RoadmapNode.displayName = 'RoadmapNode'

export const TutorNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="tutor" />
))
TutorNode.displayName = 'TutorNode'

export const PracticeNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="practice" />
))
PracticeNode.displayName = 'PracticeNode'

export const TestNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="test" />
))
TestNode.displayName = 'TestNode'

export const AnalysisNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="analysis" />
))
AnalysisNode.displayName = 'AnalysisNode'

export const CompletedNode = memo((props: NodeProps<WorkflowNodeData>) => (
  <BaseNode {...props} type="completed" />
))
CompletedNode.displayName = 'CompletedNode'

// Node types for React Flow
export const nodeTypes = {
  start: StartNode,
  roadmap: RoadmapNode,
  tutor: TutorNode,
  practice: PracticeNode,
  test: TestNode,
  analysis: AnalysisNode,
  evaluator: TestNode,
  mistake_analysis: AnalysisNode,
  completed: CompletedNode,
}
