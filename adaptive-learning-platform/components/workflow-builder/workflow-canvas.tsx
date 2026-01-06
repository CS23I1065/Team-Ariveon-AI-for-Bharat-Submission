'use client'

import { useCallback, useRef, useState, DragEvent, useEffect } from 'react'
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
import { nodeTypes, WorkflowNodeData, nodeStyles } from './custom-nodes'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'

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
    data: { label: 'Start Node' },
  },
]

const initialEdges: Edge[] = []

let nodeId = 1

function WorkflowCanvasInner({ className, onNodesChange, onEdgesChange }: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, handleNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, handleEdgesChange] = useEdgesState(initialEdges)
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  // Delete Dialog State
  const [nodeToDelete, setNodeToDelete] = useState<Node<WorkflowNodeData> | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const onNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
    setNodeToDelete(node)
    setIsDeleteDialogOpen(true)
  }, [])

  const handleDeleteNode = () => {
    if (!nodeToDelete) return

    setNodes((nds) => nds.filter((node) => node.id !== nodeToDelete.id))
    setIsDeleteDialogOpen(false)
    setNodeToDelete(null)
  }

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { strokeWidth: 2, stroke: 'var(--primary)' },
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
          // No description for new nodes
        },
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [reactFlowInstance, setNodes]
  )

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
  useEffect(() => {
    if (onNodesChange) {
      onNodesChange(nodes)
    }
  }, [nodes, onNodesChange])

  useEffect(() => {
    if (onEdgesChange) {
      onEdgesChange(edges)
    }
  }, [edges, onEdgesChange])

  // Method to add nodes programmatically (for AI chat)
  const addNode = useCallback(
    (type: string, label: string, description?: string, x?: number, y?: number, config?: any) => {
      nodeId++
      const newNode: Node<WorkflowNodeData> = {
        id: `${type}-${nodeId}`,
        type,
        position: { x: x || 400, y: y || 200 + nodeId * 100 },
        data: {
          label,
          config: { aiGenerated: true, ...config },
          // Map backend config to frontend data fields
          days: config?.days,
          questionType: config?.questionType,
          learningMode: config?.learningMode,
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
            style: { strokeWidth: 2, stroke: 'var(--primary)' },
          },
          eds
        )
      )
    },
    [setEdges]
  )

  // Expose methods for external use
  if (typeof window !== 'undefined') {
    (window as any).__workflowCanvas = {
      addNode,
      connectNodes,
      nodes,
      edges,
      fitView: () => reactFlowInstance?.fitView({ padding: 0.2, duration: 800 })
    }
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
        onNodeDoubleClick={onNodeDoubleClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          animated: true,
          style: { strokeWidth: 2, stroke: 'var(--primary)' },
        }}
        className="bg-background"
      >
        <Controls className="!bg-card !border !rounded-xl !shadow-lg text-primary" />
        <MiniMap
          className="!bg-card !border !rounded-xl !shadow-lg"
          nodeColor={(node) => {
            const type = node.type as keyof typeof nodeStyles
            switch (type) {
              case 'start': return '#16a34a'
              case 'roadmap': return '#2563eb'
              case 'practice': return '#d97706'
              case 'tutor': return '#9333ea'
              case 'test': return '#dc2626'
              case 'analysis': return '#0891b2'
              case 'completed': return '#059669'
              default: return '#64748b'
            }
          }}
          maskColor="hsl(var(--background)/0.8)"
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="hsl(var(--muted-foreground)/0.3)"
        />
      </ReactFlow>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Node?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-bold text-foreground">{nodeToDelete?.data.label}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteNode}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div >
  )
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  )
}
