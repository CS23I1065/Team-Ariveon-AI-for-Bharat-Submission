'use client'

import { useCallback, useRef, useState, DragEvent } from 'react'
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  ReactFlowProvider,
  ReactFlowInstance,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { nodeTypes, WorkflowNodeData } from './custom-nodes'
import { cn } from '@/lib/utils'

interface WorkflowCanvasProps {
  className?: string
  onNodesChange?: (nodes: Node<WorkflowNodeData>[]) => void
  onEdgesChange?: (edges: Edge[]) => void
}

// Initial nodes for empty canvas
const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 100, y: 200 },
    data: { label: 'Start', description: 'Begin learning journey' },
  },
]

const initialEdges: Edge[] = []

let nodeId = 1

function WorkflowCanvasInner({ className, onNodesChange, onEdgesChange }: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, handleNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, handleEdgesChange] = useEdgesState(initialEdges)
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { strokeWidth: 2, stroke: 'hsl(var(--primary))' },
          },
          eds
        )
      )
    },
    [setEdges]
  )

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()

      const type = event.dataTransfer.getData('application/reactflow')
      const label = event.dataTransfer.getData('nodeLabel')

      if (!type || !reactFlowInstance || !reactFlowWrapper.current) {
        return
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      nodeId++
      const newNode: Node<WorkflowNodeData> = {
        id: `${type}-${nodeId}`,
        type,
        position,
        data: { 
          label: label || type.charAt(0).toUpperCase() + type.slice(1),
          description: getDefaultDescription(type),
        },
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [reactFlowInstance, setNodes]
  )

  const getDefaultDescription = (type: string): string => {
    const descriptions: Record<string, string> = {
      start: 'Begin learning journey',
      topic: 'Click to edit topic name',
      practice: 'Quiz or assessment',
      tutor: 'AI tutoring session',
      remediation: 'Review and retry',
      condition: 'Branch based on score',
      end: 'Complete workflow',
    }
    return descriptions[type] || ''
  }

  // Notify parent of node changes via useEffect to avoid state update during render
  const handleNodesChangeWrapper = useCallback(
    (changes: any) => {
      handleNodesChange(changes)
    },
    [handleNodesChange]
  )

  const handleEdgesChangeWrapper = useCallback(
    (changes: any) => {
      handleEdgesChange(changes)
    },
    [handleEdgesChange]
  )

  // Use effects to notify parent of changes
  if (onNodesChange) {
    onNodesChange(nodes)
  }
  if (onEdgesChange) {
    onEdgesChange(edges)
  }

  // Method to add nodes programmatically (for AI chat)
  const addNode = useCallback(
    (type: string, label: string, description?: string, x?: number, y?: number) => {
      nodeId++
      const newNode: Node<WorkflowNodeData> = {
        id: `${type}-${nodeId}`,
        type,
        position: { x: x || 400, y: y || 200 + nodeId * 100 },
        data: { 
          label,
          description: description || getDefaultDescription(type),
          config: { aiGenerated: true },
        },
      }
      setNodes((nds) => nds.concat(newNode))
      return newNode.id
    },
    [setNodes]
  )

  // Method to connect nodes programmatically
  const connectNodes = useCallback(
    (sourceId: string, targetId: string) => {
      setEdges((eds) =>
        addEdge(
          {
            id: `e-${sourceId}-${targetId}`,
            source: sourceId,
            target: targetId,
            animated: true,
            style: { strokeWidth: 2, stroke: 'hsl(var(--primary))' },
          },
          eds
        )
      )
    },
    [setEdges]
  )

  // Expose methods for external use
  if (typeof window !== 'undefined') {
    (window as any).__workflowCanvas = { addNode, connectNodes, nodes, edges }
  }

  return (
    <div ref={reactFlowWrapper} className={cn('flex-1', className)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChangeWrapper}
        onEdgesChange={handleEdgesChangeWrapper}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          animated: true,
          style: { strokeWidth: 2, stroke: 'hsl(var(--primary))' },
        }}
        className="bg-background"
      >
        <Controls className="!bg-card !border !rounded-xl !shadow-lg" />
        <MiniMap
          className="!bg-card !border !rounded-xl !shadow-lg"
          nodeStrokeColor="hsl(var(--primary))"
          nodeColor="hsl(var(--primary)/0.2)"
          maskColor="hsl(var(--background)/0.8)"
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="hsl(var(--muted-foreground)/0.3)"
        />
      </ReactFlow>
    </div>
  )
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  )
}
