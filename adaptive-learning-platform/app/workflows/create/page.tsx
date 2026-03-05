'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Node, Edge, useNodesState, useEdgesState } from 'reactflow'
import { WorkflowCanvas } from '@/components/workflow-builder/workflow-canvas'
import { NodeSidebar } from '@/components/workflow-builder/node-sidebar'
import { ChatBar } from '@/components/workflow-builder/chat-bar'
import { WorkflowNodeData } from '@/components/workflow-builder/custom-nodes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ArrowLeft,
  Save,
  Wand2,
  Brain,
  Loader2,
  Sparkles,
  CheckCircle2,
  Play
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { workflowsApi } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth-store'
import ReactMarkdown from 'react-markdown'

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 100, y: 200 },
    data: { label: 'Start Node' },
  },
]

export default function CreateWorkflowPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [workflowName, setWorkflowName] = useState('My Learning Path')
  const [userIntent, setUserIntent] = useState('')

  // Use React Flow hooks for state management
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  const [isProcessing, setIsProcessing] = useState(false)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [generatedWorkflowId, setGeneratedWorkflowId] = useState<string | null>(null)
  const [workflowRationale, setWorkflowRationale] = useState<string>('')

  useEffect(() => {
    toast.success('Welcome back!')
  }, [])

  coif (!user?.id) {
      toast.error('Please register first to create workflows')
      router.push('/register')
      return
    }

    setIsProcessing(true)
    setUserIntent(message)

    try {
      // Call the backend AI to generate workflow
      toast.info('AI is generating your learning path...')
      const response = await workflowsApi.generate({ 
        user_id: user.id,
        user_intent: message 
     
      const response = await workflowsApi.generate({ user_intent: message })

      console.log('Workflow generation response:', response)

      toast.success('AI generated your learning path! 🎉')
      setGeneratedWorkflowId(response.workflow.id)
      setWorkflowName(response.workflow.user_intent)
      // Extract rationale from response (check both possible locations)
      const rationale = response.generation?.rationale || response.generation?.metadata?.rationale || ''
      setWorkflowRationale(rationale)

      // Visualize the generated workflow nodes on the canvas
      const canvas = (window as any).__workflowCanvas
      if (canvas && response.nodes) {
        console.log('Visualizing nodes:', response.nodes)

        // Add workflow nodes to canvas
        const nodeIds: string[] = []
        // Start first node at 500 to match the spacing of subsequent nodes (400) relative to Start Node (100)
        let xPosition = 500
        const yPosition = 250

        // Filter out internal nodes that shouldn't be visible to users
        const visibleNodes = response.nodes.filter((node: any) =>
          !['evaluator'].includes(node.type)
        )

        visibleNodes.forEach((node: any, index: number) => {
          const nodeId = canvas.addNode(
            node.type,
            node.label,
            node.description,
            xPosition,
            yPosition,
            node.config
          )
          nodeIds.push(nodeId)
          xPosition += 400 // Consistent spacing
        })

        // Connect nodes sequentially
        setTimeout(() => {
          // Connect start to first node
          if (nodeIds.length > 0) {
            canvas.connectNodes('start-1', nodeIds[0])
          }

          // Connect all nodes in sequence
          for (let i = 0; i < nodeIds.length - 1; i++) {
            canvas.connectNodes(nodeIds[i], nodeIds[i + 1])
          }

          // Connect last node to end
          if (nodeIds.length > 0) {
            const endId = canvas.addNode(
              'completed',
              'Complete',
              'Workflow completed',
              xPosition,
              yPosition
            )
            canvas.connectNodes(nodeIds[nodeIds.length - 1], endId)

            // Fit view after a short delay
            setTimeout(() => {
              canvas.fitView()
            }, 100)
          }
        }, 100)

        toast.success('Workflow nodes visualized! Review and edit before starting.', { duration: 5000 })
      }

      // Auto-show success dialog after generation
      setTimeout(() => {
        setShowSuccessDialog(true)
      }, 1000)
    } catch (error: any) {
      console.error('Workflow generation failed:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate workflow'
      toast.error(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const handleSave = async () => {
    if (!generatedWorkflowId) {
      toast.error('Please generate a workflow first')
      return
    }

    setIsProcessing(true)

    try {
      await workflowsApi.update(generatedWorkflowId, {
        metadata: {
          name: workflowName,
          saved_at: new Date().toISOString()
        }
      })
      toast.success('Workflow saved!')
    } catch (error) {
      console.error('Save failed:', error)
      toast.error('Failed to save workflow')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleStartWorkflow = async () => {
    if (!generatedWorkflowId) {
      toast.error('Please generate a workflow first')
      return
    }

    setIsProcessing(true)

    try {
      toast.info('Starting workflow execution...')
      await workflowsApi.start(generatedWorkflowId)
      toast.success('Workflow execution started!')
      router.push(`/workflows/${generatedWorkflowId}`)
    } catch (error: any) {
      console.error('Start workflow failed:', error)
      toast.error(error.response?.data?.message || 'Failed to start workflow')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleGenerate = async () => {
    if (!userIntent && !generatedWorkflowId) {
      toast.error('Please describe what you want to learn using the chat below')
      return
    }

    if (generatedWorkflowId) {
      // Already generated, just show the dialog
      setShowSuccessDialog(true)
      return
    }

    setIsProcessing(true)

    try {
      if (!user?.id) {
        toast.error('Please register first to create workflows')
        router.push('/register')
        return
      }

      toast.info('AI is generating your learning workflow...')
      const response = await workflowsApi.generate({ 
        user_id: user.id,
        user_intent: userIntent || workflowName 
      })

      console.log('Workflow generation response:', response)

      setGeneratedWorkflowId(response.workflow.id)
      // Extract rationale from response
      const rationale = response.generation?.rationale || response.generation?.metadata?.rationale || ''
      setWorkflowRationale(rationale)

      // Visualize the generated workflow nodes on the canvas
      const canvas = (window as any).__workflowCanvas
      if (canvas && response.nodes) {
        console.log('Visualizing nodes:', response.nodes)

        // Add workflow nodes to canvas
        const nodeIds: string[] = []
        // Start first node at 500 to match the spacing of subsequent nodes (400) relative to Start Node (100)
        let xPosition = 500
        const yPosition = 250

        // Filter out internal nodes that shouldn't be visible to users
        const visibleNodes = response.nodes.filter((node: any) =>
          !['evaluator'].includes(node.type)
        )

        visibleNodes.forEach((node: any, index: number) => {
          const nodeId = canvas.addNode(
            node.type,
            node.label,
            node.description,
            xPosition,
            yPosition,
            node.config
          )
          nodeIds.push(nodeId)
          xPosition += 400 // Consistent spacing
        })

        // Connect nodes sequentially
        setTimeout(() => {
          // Connect start to first node
          if (nodeIds.length > 0) {
            canvas.connectNodes('start-1', nodeIds[0])
          }

          // Connect all nodes in sequence
          for (let i = 0; i < nodeIds.length - 1; i++) {
            canvas.connectNodes(nodeIds[i], nodeIds[i + 1])
          }

          // Connect last node to end
          if (nodeIds.length > 0) {
            const endId = canvas.addNode(
              'completed',
              'Complete',
              'Workflow completed',
              xPosition,
              yPosition
            )
            canvas.connectNodes(nodeIds[nodeIds.length - 1], endId)

            // Fit view after a short delay
            setTimeout(() => {
              canvas.fitView()
            }, 100)
          }
        }, 100)
      }

      setShowSuccessDialog(true)
      toast.success('Workflow generated! Review the nodes and click "Start Workflow" when ready.')
    } catch (error: any) {
      console.error('Generation failed:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate roadmap'
      toast.error(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    
      <div className="flex flex-col h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/workflows">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <div>
                <Input
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  className="text-lg font-bold border-0 p-0 h-auto focus-visible:ring-0 bg-transparent"
                  placeholder="Workflow name..."
                />
                <p className="text-xs text-muted-foreground">
                  {nodes.length} nodes • {edges.length} connections
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={isProcessing || !generatedWorkflowId}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button
              className="gradient-primary shadow-lg shadow-primary/25"
              onClick={handleGenerate}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4 mr-2" />
              )}
              Generate Roadmap
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Sidebar */}
          <NodeSidebar />

          {/* Canvas */}
          <WorkflowCanvas
            className="flex-1"
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            setNodes={setNodes}
            setEdges={setEdges}
          />
        </div>

        {/* Chat Bar */}
        <ChatBar
          onSendMessage={handleAIMessage}
          isProcessing={isProcessing}
          rationale={workflowRationale}
        />

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <DialogTitle className="text-center text-xl">Workflow Generated!</DialogTitle>
              <DialogDescription className="text-center">
                Review the workflow nodes on the canvas. You can edit node configurations or start execution when ready.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <Button
                className="gradient-primary w-full"
                onClick={handleStartWorkflow}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-2 fill-current" />
                )}
                Start Workflow Execution
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setShowSuccessDialog(false)
                }}
              >
                Continue Editing
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setShowSuccessDialog(false)
                  router.push('/workflows')
                }}
              >
                View All Workflows
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    
  )
}
