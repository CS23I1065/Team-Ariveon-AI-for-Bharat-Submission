'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Node, Edge } from 'reactflow'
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
  CheckCircle2
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ProtectedRoute } from '@/components/auth/protected-route'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function CreateWorkflowPage() {
  const router = useRouter()
  const [workflowName, setWorkflowName] = useState('My Learning Path')
  const [nodes, setNodes] = useState<Node<WorkflowNodeData>[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)

  const handleNodesChange = useCallback((newNodes: Node<WorkflowNodeData>[]) => {
    setNodes(newNodes)
  }, [])

  const handleEdgesChange = useCallback((newEdges: Edge[]) => {
    setEdges(newEdges)
  }, [])

  const handleAIMessage = useCallback(async (message: string) => {
    setIsProcessing(true)
    
    // Simulate AI processing - in production, this would call the backend
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Get canvas methods
    const canvas = (window as any).__workflowCanvas
    
    if (message.toLowerCase().includes('typescript') || message.toLowerCase().includes('learning path')) {
      // AI generates a TypeScript learning path
      const topicId1 = canvas.addNode('topic', 'TypeScript Basics', 'Variables, types, interfaces', 350, 100)
      const topicId2 = canvas.addNode('topic', 'Functions & Generics', 'Advanced function patterns', 350, 220)
      const practiceId = canvas.addNode('practice', 'Practice Quiz', 'Test your knowledge', 600, 160)
      const tutorId = canvas.addNode('tutor', 'AI Tutor Session', 'Get help with concepts', 600, 280)
      const topicId3 = canvas.addNode('topic', 'React with TypeScript', 'Component typing, hooks', 850, 160)
      const endId = canvas.addNode('end', 'Complete', 'Finish learning path', 1100, 160)
      
      // Connect nodes
      setTimeout(() => {
        canvas.connectNodes('start-1', topicId1)
        canvas.connectNodes(topicId1, topicId2)
        canvas.connectNodes(topicId2, practiceId)
        canvas.connectNodes(practiceId, tutorId)
        canvas.connectNodes(tutorId, topicId3)
        canvas.connectNodes(topicId3, endId)
      }, 100)
      
      toast.success('AI generated a TypeScript learning path! 🎉')
    } else if (message.toLowerCase().includes('practice') || message.toLowerCase().includes('quiz')) {
      // Add a practice node
      canvas.addNode('practice', 'Practice Quiz', 'Test your knowledge', 500, 300)
      toast.success('Added a practice quiz node!')
    } else if (message.toLowerCase().includes('remediation')) {
      // Add remediation flow
      const conditionId = canvas.addNode('condition', 'Check Score', 'Pass or fail?', 500, 200)
      const remedId = canvas.addNode('remediation', 'Review Material', 'Extra practice', 500, 350)
      setTimeout(() => {
        canvas.connectNodes(conditionId, remedId)
      }, 100)
      toast.success('Added remediation flow!')
    } else {
      // Generic response - add a topic
      canvas.addNode('topic', 'New Topic', 'Click to edit', 400, 300)
      toast.success('Added a new topic node!')
    }
    
    setIsProcessing(false)
  }, [])

  const handleSave = async () => {
    setIsProcessing(true)
    
    // Simulate saving - in production, this would call the backend API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    toast.success('Workflow saved!')
    setIsProcessing(false)
  }

  const handleGenerate = async () => {
    setIsProcessing(true)
    
    // Simulate generation - in production, this would call the backend
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setShowSuccessDialog(true)
    setIsProcessing(false)
  }

  return (
    <ProtectedRoute>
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
              disabled={isProcessing}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button 
              className="gradient-primary shadow-lg shadow-primary/25"
              onClick={handleGenerate}
              disabled={isProcessing || nodes.length < 2}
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
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <NodeSidebar />
          
          {/* Canvas */}
          <WorkflowCanvas 
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
          />
        </div>

        {/* Chat Bar */}
        <ChatBar 
          onSendMessage={handleAIMessage}
          isProcessing={isProcessing}
        />

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <DialogTitle className="text-center text-xl">Roadmap Generated!</DialogTitle>
              <DialogDescription className="text-center">
                Your learning path has been created successfully. Start your journey now!
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <Button 
                className="gradient-primary w-full"
                onClick={() => router.push('/workflows/wf-1')}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Start Learning
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowSuccessDialog(false)}
              >
                Continue Editing
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedRoute>
  )
}
