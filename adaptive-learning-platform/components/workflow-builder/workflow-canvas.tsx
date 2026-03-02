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
  useReactFlow,
  OnNodesChange,
  OnEdgesChange,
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
import { Trash2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

interface WorkflowCanvasProps {
  className?: string
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  setNodes: React.Dispatch<React.SetStateAction<Node<WorkflowNodeData>[]>>
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>
}

// Initial nodes for empty canvas
const initialNodes: Node<WorkflowNodeData>[] = []

const initialEdges: Edge[] = []

let nodeId = 1

function WorkflowCanvasInner({
  className,
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  setNodes,
  setEdges
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const { screenToFlowPosition, fitView } = useReactFlow()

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
    console.log('🟢 onDragOver: dropEffect set to move')
  }, [])

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()

      console.log('🔵 === DROP EVENT TRIGGERED ===')
      console.log('🔵 Event target:', event.target)
      console.log('🔵 Client position:', { x: event.clientX, y: event.clientY })

      const type = event.dataTransfer.getData('application/reactflow')
      const label = event.dataTransfer.getData('nodeLabel')

      console.log('🔵 Data from transfer:', { type, label })
      console.log('🔵 All transfer types:', event.dataTransfer.types)

      if (!type) {
        console.error('❌ No node type in drop data')
        toast.error('Failed to add node - no type data')
        return
      }

      // screenToFlowPosition is available from useReactFlow hook
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      console.log('🔵 Calculated flow position:', position)

      nodeId++
      const newNode: Node<WorkflowNodeData> = {
        id: `${type}-${nodeId}`,
        type,
        position,
        data: {
          label: label || type.charAt(0).toUpperCase() + type.slice(1),
        },
      }

      console.log('🔵 New node created:', newNode)
      console.log('🔵 Current nodes before update:', nodes)

      setNodes((nds) => {
        const updated = nds.concat(newNode)
        console.log('🟢 setNodes called - new nodes array:', updated)
        console.log('🟢 New nodes count:', updated.length)
        return updated
      })

      console.log('🟢 Toast should show now')
      toast.success(`${label} added to canvas!`)
    },
    [screenToFlowPosition, setNodes]
  )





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
      fitView: () => fitView({ padding: 0.2, duration: 800 })
    }
  }

  return (
    <div
      ref={reactFlowWrapper}
      className={cn('flex-1 relative h-full w-full', className)}
    >


      {/* Disclaimer */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="bg-blue-50 dark:bg-blue-950/50 backdrop-blur-sm px-4 py-2 rounded-lg border border-blue-200 dark:border-blue-800 shadow-sm">
          <p className="text-xs text-blue-800 dark:text-blue-200 font-large">
            ℹ️ These nodes represent a subset of the workflow. Additional nodes like Revision Node, Resource Node, Challenge Node etc. will be available in future updates.
          </p>
        </div>
      </div>

      {/* Empty state helper */}
      {nodes.length === 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-5 pointer-events-none">
          <div className="bg-card/95 backdrop-blur-sm px-8 py-6 rounded-2xl shadow-xl border-2 border-dashed border-primary/20 max-w-md">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-bold text-lg">Build Your Learning Path</h3>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">1</span>
                <span><strong>Drag nodes</strong> from the sidebar to the canvas</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">2</span>
                <span><strong>Connect nodes</strong> by dragging from one handle to another</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">3</span>
                <span>Or use <strong>AI generation</strong> below to auto-create your workflow</span>
              </p>
              <div className="mt-4 pt-3 border-t border-primary/10">
                <p className="text-xs text-muted-foreground/80">
                  💡 <strong>Tip:</strong> Click and drag to pan, scroll to zoom, or use controls at bottom-left
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeDoubleClick={onNodeDoubleClick}
        nodeTypes={nodeTypes}
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        snapToGrid
        snapGrid={[15, 15]}
        panOnDrag
        panOnScroll
        zoomOnScroll
        zoomOnPinch
        minZoom={0.1}
        maxZoom={4}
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
