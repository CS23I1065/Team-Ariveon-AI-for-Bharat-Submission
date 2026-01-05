# API Quick Reference Card

## 🚀 Quick Start

### Import Everything
```typescript
import {
  authApi,
  workflowsApi,
  tutorApi,
  practiceApi,
  progressApi,
  remediationApi
} from "@/lib/api"

import type { Workflow, TutorSession } from "@/lib/api"
```

---

## 🔐 Authentication

```typescript
// Register
await authApi.register({ email, password, name })

// Login
await authApi.login({ email, password })

// Get current user
const user = await authApi.getCurrentUser()

// Logout
await authApi.logout()
```

---

## 📋 Workflows

```typescript
// Generate workflow
const { workflow } = await workflowsApi.generate({
  user_intent: "Learn TypeScript"
})

// List all
const workflows = await workflowsApi.list()

// Get details
const workflow = await workflowsApi.getDetails(id)

// Start execution
await workflowsApi.start(id)

// Check status
const status = await workflowsApi.getStatus(id)

// Next step
await workflowsApi.next(id)

// Get templates
const templates = await workflowsApi.getTemplates()

// Delete
await workflowsApi.delete(id)
```

---

## 👨‍🏫 Tutor

```typescript
// Create session
const { sessionId } = await tutorApi.createSession({
  workflow_id: "...",
  subtopic_id: "...",
  current_lesson: {
    topic: "Variables",
    outcome: "Understand vars",
    roadmap_step: 1
  }
})

// Get session
const session = await tutorApi.getSession(sessionId)

// Add message
await tutorApi.updateSession(sessionId, {
  message: "What is a variable?",
  role: "user"
})

// Complete subtopic
await tutorApi.completeSubtopic(sessionId, {
  confidence_score: 85
})

// List sessions
const sessions = await tutorApi.listSessions()
```

---

## 📝 Practice

```typescript
// Generate questions
const practice = await practiceApi.generate({
  workflow_id: "...",
  topic: "TypeScript",
  covered_units: ["Variables", "Types"],
  test_mode: "adaptive",
  num_questions: 5
})

// Submit answers
const evaluation = await practiceApi.submit({
  session_id: practice.session_id,
  answers: [
    { question_id: "q1", user_answer: "..." }
  ]
})

// Get attempts
const attempts = await practiceApi.getAttempts(subtopicId)

// Get evaluations
const evaluations = await practiceApi.getEvaluations(subtopicId)

// Get mistakes
const mistakes = await practiceApi.getMistakes(subtopicId)
```

---

## 📊 Progress

```typescript
// Workflow progress
const progress = await progressApi.getWorkflowProgress(workflowId)

// Subtopic progress
const subProgress = await progressApi.getSubtopicProgress(subtopicId)

// Update progress
await progressApi.updateSubtopicProgress(subtopicId, {
  status: "completed",
  confidence_score: 85,
  time_spent_seconds: 1200
})

// Get summary
const summary = await progressApi.getSummary()
```

---

## 🔄 Remediation

```typescript
// Check readiness
const readiness = await remediationApi.checkReadiness(subtopicId)

// Retry practice
await remediationApi.retryPractice(subtopicId)

// Get history
const history = await remediationApi.getRemediationSession(subtopicId)
```

---

## ⚡ Common Patterns

### Component with API Call
```typescript
"use client"

import { useEffect, useState } from "react"
import { workflowsApi, type Workflow } from "@/lib/api"
import { toast } from "sonner"

export function WorkflowList() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        const data = await workflowsApi.list()
        setWorkflows(data)
      } catch (error) {
        toast.error("Failed to load workflows")
      } finally {
        setIsLoading(false)
      }
    }
    fetchWorkflows()
  }, [])

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      {workflows.map(w => (
        <div key={w.id}>{w.user_intent}</div>
      ))}
    </div>
  )
}
```

### Form Submit with API
```typescript
const handleSubmit = async (e: FormEvent) => {
  e.preventDefault()
  setIsSubmitting(true)
  
  try {
    const response = await authApi.login({ email, password })
    toast.success("Login successful!")
    router.push("/dashboard")
  } catch (error) {
    toast.error("Login failed")
  } finally {
    setIsSubmitting(false)
  }
}
```

### Protected Route Pattern
```typescript
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authApi, type User } from "@/lib/api"

export function ProtectedPage() {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await authApi.getCurrentUser()
        setUser(currentUser)
      } catch {
        router.push("/login")
      }
    }
    checkAuth()
  }, [router])

  if (!user) return <div>Loading...</div>

  return <div>Welcome, {user.name}!</div>
}
```

---

## 🎯 Backend URLs

**Development:**
```
http://localhost:3000/api/*
```

**Production:**
Set in `.env.local`:
```
NEXT_PUBLIC_API_URL=https://your-api.com
```

---

## 🔧 Configuration

The API client in `lib/api/client.ts` automatically:
- ✅ Adds JWT token to all requests
- ✅ Redirects to `/login` on 401 errors
- ✅ Stores/retrieves token from localStorage

No manual configuration needed!

---

## 📝 TypeScript Types

All types are exported from `@/lib/api`:

```typescript
import type {
  // Auth
  User,
  RegisterRequest,
  LoginRequest,
  
  // Workflows
  Workflow,
  WorkflowTemplate,
  WorkflowNode,
  WorkflowStatus,
  GenerateWorkflowRequest,
  
  // Tutor
  TutorSession,
  Message,
  CreateTutorSessionRequest,
  
  // Practice
  Question,
  GeneratePracticeRequest,
  SubmitPracticeResponse,
  
  // Progress
  SubtopicProgress,
  WorkflowProgress
} from "@/lib/api"
```

---

## 🚨 Error Handling

```typescript
try {
  const data = await workflowsApi.list()
} catch (error) {
  if (error.response?.status === 401) {
    // Unauthorized - auto redirects to /login
  } else if (error.response?.status === 404) {
    toast.error("Not found")
  } else {
    toast.error("Something went wrong")
  }
}
```

---

## 🧪 Testing

```bash
# Start backend
cd backend
npm run dev

# Start frontend
cd adaptive-learning-platform
npm run dev

# Test flow:
1. Register → Login → Dashboard
2. Create workflow → Start → Check status
3. Create tutor session → Chat
4. Generate practice → Submit
```

---

## 📚 Full Documentation

See **`BACKEND_API_INTEGRATION.md`** for:
- Complete endpoint reference
- Request/response examples
- Advanced patterns
- Troubleshooting guide
