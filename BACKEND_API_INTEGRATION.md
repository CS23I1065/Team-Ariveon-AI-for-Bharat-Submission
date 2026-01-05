# Backend API Integration Guide

## Overview
This document describes the complete integration between the frontend Next.js application and the Express backend API.

## Configuration

### Environment Variables
Create a `.env.local` file in the frontend root:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

For production:
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

### API Client Setup
The API client is configured in `lib/api/client.ts` with:
- Automatic JWT token injection from localStorage
- Automatic redirect to login on 401 errors
- Request/response interceptors
- Centralized error handling

## API Modules

### 1. Authentication API (`lib/api/auth.ts`)

**Available Methods:**
```typescript
// Register new user
authApi.register({
  email: "user@example.com",
  password: "password123",
  name: "John Doe",
  learning_preferences: {
    learning_style: "visual",
    pace: "medium",
    preferred_difficulty: "intermediate"
  }
})

// Login
authApi.login({
  email: "user@example.com",
  password: "password123"
})

// Get current user
authApi.getCurrentUser()

// Update profile
authApi.updateProfile({
  name: "Jane Doe",
  learning_preferences: { ... }
})

// Logout
authApi.logout()
```

**Backend Endpoints:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

**Response Format:**
```typescript
{
  message: string
  user: {
    id: string
    email: string
    name: string
    learning_preferences: object
    created_at: string
  }
  token: string // JWT token (auto-stored in localStorage)
}
```

---

### 2. Workflows API (`lib/api/workflows.ts`)

**Available Methods:**
```typescript
// Generate workflow using AI
workflowsApi.generate({
  user_intent: "I want to learn TypeScript from scratch"
})

// List all workflows
workflowsApi.list()

// Get workflow by ID
workflowsApi.getDetails(workflowId)

// Get workflow templates
workflowsApi.getTemplates()

// Start workflow execution
workflowsApi.start(workflowId)

// Get workflow status
workflowsApi.getStatus(workflowId)

// Get workflow progress
workflowsApi.getProgress(workflowId)

// Get workflow nodes
workflowsApi.getNodes(workflowId)

// Execute specific node
workflowsApi.executeNode(workflowId, nodeId)

// Move to next node
workflowsApi.next(workflowId)

// Update workflow
workflowsApi.update(workflowId, { status: "completed" })

// Delete workflow
workflowsApi.delete(workflowId)
```

**Backend Endpoints:**
- `POST /api/workflows/generate` - Generate workflow with AI
- `GET /api/workflows` - List all workflows
- `GET /api/workflows/templates` - Get workflow templates
- `GET /api/workflows/:id` - Get workflow details
- `GET /api/workflows/:id/progress` - Get workflow progress
- `GET /api/workflows/:id/status` - Get execution status
- `GET /api/workflows/:id/nodes` - Get workflow nodes
- `POST /api/workflows/:id/start` - Start execution
- `POST /api/workflows/:id/nodes/:nodeId/execute` - Execute node
- `POST /api/workflows/:id/next` - Move to next node
- `PUT /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow

**Key Response Formats:**

**Generate Response:**
```typescript
{
  message: "Workflow generated successfully"
  workflow: {
    id: string
    user_id: string
    user_intent: string
    status: "pending" | "in_progress" | "completed"
    generated_roadmap: object
    metadata: object
  }
  generation: {
    topic: string
    learningMode: string
    estimatedWeeks: number
    difficultyLevel: string
    rationale: string
    nodeCount: number
  }
}
```

**Status Response:**
```typescript
{
  workflowId: string
  status: "pending" | "in_progress" | "completed" | "failed"
  currentNode: string
  completedNodes: number
  totalNodes: number
  progress: number // percentage
}
```

---

### 3. Tutor API (`lib/api/tutor.ts`)

**Available Methods:**
```typescript
// Create tutor session
tutorApi.createSession({
  workflow_id: "workflow-uuid",
  subtopic_id: "subtopic-uuid",
  current_lesson: {
    topic: "Variables and Data Types",
    outcome: "Understand primitive types",
    roadmap_step: 1
  },
  mistake_context: []
})

// Get session
tutorApi.getSession(sessionId)

// Update session (add message)
tutorApi.updateSession(sessionId, {
  message: "What is a variable?",
  role: "user"
})

// Complete subtopic
tutorApi.completeSubtopic(sessionId, {
  confidence_score: 85
})

// List all sessions
tutorApi.listSessions({ limit: 20, offset: 0 })
```

**Backend Endpoints:**
- `POST /api/tutor/session` - Create new session
- `GET /api/tutor/session/:id` - Get session details
- `PUT /api/tutor/session/:id` - Add message to session
- `POST /api/tutor/session/:id/complete-subtopic` - Mark subtopic complete
- `GET /api/tutor/sessions` - List all sessions

**Key Response Formats:**

**Create Session:**
```typescript
{
  message: "Tutor session created"
  sessionId: string
  prompt: string // AI-generated teaching prompt
}
```

**Complete Subtopic:**
```typescript
{
  message: "Subtopic completed"
  subtopic_id: string
  completed_subtopics: number
  trigger_next_node: boolean
  next_action: "practice" | "tutor" | "complete"
}
```

---

### 4. Practice API (`lib/api/practice.ts`)

**Available Methods:**
```typescript
// Generate practice questions
practiceApi.generate({
  workflow_id: "workflow-uuid",
  topic: "TypeScript Basics",
  covered_units: ["Variables", "Data Types", "Functions"],
  test_mode: "adaptive",
  num_questions: 5,
  learning_depth: "intermediate"
})

// Submit practice answers
practiceApi.submit({
  session_id: "practice-session-uuid",
  answers: [
    { question_id: "q1", user_answer: "let x: number = 5" },
    { question_id: "q2", user_answer: "string" }
  ]
})

// Get practice attempts
practiceApi.getAttempts(subtopicId)

// Get evaluations
practiceApi.getEvaluations(subtopicId)

// Get mistakes
practiceApi.getMistakes(subtopicId)
```

**Backend Endpoints:**
- `POST /api/practice/generate` - Generate practice questions
- `POST /api/practice/submit` - Submit practice answers
- `GET /api/practice/attempts/:subtopicId` - Get attempt history
- `GET /api/practice/evaluations/:subtopicId` - Get evaluations
- `GET /api/practice/mistakes/:subtopicId` - Get mistake analysis

**Key Response Formats:**

**Generate:**
```typescript
{
  message: "Practice questions generated"
  questions: [
    {
      id: string
      type: "multiple_choice" | "short_answer" | "code"
      question: string
      options?: string[]
    }
  ]
  metadata: {
    session_id: string
  }
}
```

**Submit:**
```typescript
{
  message: "Practice submitted and evaluated"
  evaluation: {
    score: number
    total: number
    passed: boolean
    results: [
      {
        question_id: string
        correct: boolean
        correct_answer: string
        explanation: string
      }
    ]
    confidence_after: number
    next_action: "continue" | "remediation" | "complete"
  }
}
```

---

### 5. Progress API (`lib/api/progress.ts`)

**Available Methods:**
```typescript
// Get workflow progress
progressApi.getWorkflowProgress(workflowId)

// Get subtopic progress
progressApi.getSubtopicProgress(subtopicId)

// Update subtopic progress
progressApi.updateSubtopicProgress(subtopicId, {
  status: "completed",
  confidence_score: 85,
  time_spent_seconds: 1200
})

// Get overall summary
progressApi.getSummary()
```

**Backend Endpoints:**
- `GET /api/progress/workflow/:workflow_id` - Get workflow progress
- `GET /api/progress/subtopic/:subtopic_id` - Get subtopic progress
- `PUT /api/progress/subtopic/:subtopic_id` - Update progress
- `GET /api/progress/summary` - Get overall summary

**Key Response Formats:**

**Workflow Progress:**
```typescript
{
  progress: {
    workflow_id: string
    total_nodes: number
    completed_nodes: number
    completion_percentage: number
    total_subtopics: number
    completed_subtopics: number
    average_confidence_score: number
    total_time_spent_seconds: number
  }
}
```

---

### 6. Remediation API (`lib/api/remediation.ts`)

**Available Methods:**
```typescript
// Check remediation readiness
remediationApi.checkReadiness(subtopicId)

// Retry practice after remediation
remediationApi.retryPractice(subtopicId)

// Get remediation session history
remediationApi.getRemediationSession(subtopicId)
```

**Backend Endpoints:**
- `POST /api/remediation/check-readiness/:subtopic_id` - Check readiness
- `POST /api/remediation/retry-practice/:subtopic_id` - Retry practice
- `GET /api/remediation/history/:subtopic_id` - Get history

---

## Usage Examples

### Complete Authentication Flow
```typescript
import { authApi } from "@/lib/api"

// Register
const handleRegister = async () => {
  try {
    const response = await authApi.register({
      email: "user@example.com",
      password: "password123",
      name: "John Doe"
    })
    // Token is automatically stored
    console.log("User:", response.user)
    router.push("/dashboard")
  } catch (error) {
    console.error("Registration failed:", error)
  }
}

// Login
const handleLogin = async () => {
  try {
    const response = await authApi.login({
      email: "user@example.com",
      password: "password123"
    })
    // Token is automatically stored
    router.push("/dashboard")
  } catch (error) {
    console.error("Login failed:", error)
  }
}

// Get current user
useEffect(() => {
  const fetchUser = async () => {
    try {
      const user = await authApi.getCurrentUser()
      setUser(user)
    } catch (error) {
      router.push("/login")
    }
  }
  fetchUser()
}, [])
```

### Workflow Creation and Execution
```typescript
import { workflowsApi } from "@/lib/api"

// Generate workflow
const createWorkflow = async () => {
  const response = await workflowsApi.generate({
    user_intent: "Learn React from scratch"
  })
  return response.workflow.id
}

// Start workflow
const startWorkflow = async (workflowId: string) => {
  const response = await workflowsApi.start(workflowId)
  console.log("Started:", response.currentNode)
}

// Monitor progress
const checkProgress = async (workflowId: string) => {
  const status = await workflowsApi.getStatus(workflowId)
  console.log(`Progress: ${status.progress}%`)
}

// Move to next step
const moveNext = async (workflowId: string) => {
  const response = await workflowsApi.next(workflowId)
  console.log("Next node:", response.nextNode)
}
```

### Learning Session Flow
```typescript
import { tutorApi, practiceApi, progressApi } from "@/lib/api"

// 1. Create tutor session
const sessionId = (await tutorApi.createSession({
  workflow_id: workflowId,
  subtopic_id: subtopicId,
  current_lesson: {
    topic: "Variables",
    outcome: "Understand variables",
    roadmap_step: 1
  }
})).sessionId

// 2. Chat with tutor
await tutorApi.updateSession(sessionId, {
  message: "What is a variable?",
  role: "user"
})

// 3. Complete subtopic
const completion = await tutorApi.completeSubtopic(sessionId, {
  confidence_score: 85
})

// 4. If triggered, generate practice
if (completion.trigger_next_node && completion.next_action === "practice") {
  const practice = await practiceApi.generate({
    workflow_id: workflowId,
    topic: "TypeScript Basics",
    covered_units: ["Variables", "Data Types"],
    test_mode: "adaptive",
    num_questions: 5
  })
  
  // 5. Submit answers
  const evaluation = await practiceApi.submit({
    session_id: practice.session_id,
    answers: [...]
  })
  
  console.log(`Score: ${evaluation.score}/${evaluation.total}`)
}
```

---

## Error Handling

All API calls should be wrapped in try-catch blocks:

```typescript
try {
  const data = await workflowsApi.list()
  setWorkflows(data)
} catch (error) {
  if (error.response?.status === 401) {
    // User not authenticated - handled by interceptor
  } else if (error.response?.status === 404) {
    toast.error("Resource not found")
  } else {
    toast.error("An error occurred")
  }
}
```

---

## TypeScript Types

All request and response types are defined in `lib/api/types.ts` and exported from `lib/api/index.ts`:

```typescript
import type {
  Workflow,
  TutorSession,
  GeneratePracticeRequest,
  SubmitPracticeResponse,
  // ... all other types
} from "@/lib/api"
```

---

## Testing the Integration

### 1. Start the backend
```bash
cd backend
npm run dev
# Backend runs on http://localhost:3000
```

### 2. Start the frontend
```bash
cd adaptive-learning-platform
npm run dev
# Frontend runs on http://localhost:3001
```

### 3. Test authentication flow
1. Navigate to `/register`
2. Create a new account
3. Verify redirect to dashboard
4. Check that auth token is stored in localStorage

### 4. Test workflow creation
1. Go to `/workflows/create`
2. Enter a learning goal
3. Submit and verify workflow generation
4. Check `/workflows` to see the new workflow

### 5. Monitor network requests
Open browser DevTools → Network tab to see:
- API requests to `http://localhost:3000/api/*`
- JWT tokens in Authorization headers
- Response data structures

---

## API Response Wrapper Pattern

The frontend API client unwraps nested responses:

**Backend sends:**
```json
{
  "message": "Success",
  "workflows": [...]
}
```

**Frontend receives:**
```typescript
const workflows = await workflowsApi.list()
// Returns: Workflow[] (not { message, workflows })
```

This keeps component code clean and type-safe.

---

## Common Issues

### 1. CORS Errors
**Solution:** Backend has CORS enabled for all origins in development. For production, configure allowed origins in `backend/server.ts`.

### 2. 401 Unauthorized
**Cause:** Missing or invalid JWT token
**Solution:** Check localStorage for `auth_token`. If missing, redirect to `/login`.

### 3. Network Errors
**Cause:** Backend not running
**Solution:** Ensure backend is running on port 3000

### 4. Type Errors
**Cause:** Request/response type mismatch
**Solution:** Check `lib/api/types.ts` matches backend API documentation

---

## Next Steps

1. Replace mock data in existing pages with real API calls
2. Implement loading states using React Query or SWR
3. Add optimistic updates for better UX
4. Implement error boundaries for graceful error handling
5. Add request caching to reduce API calls
6. Implement real-time updates using WebSockets (future enhancement)

---

## API Client Imports

Simplest way to import everything:

```typescript
// Import all API clients
import {
  authApi,
  workflowsApi,
  tutorApi,
  practiceApi,
  progressApi,
  remediationApi
} from "@/lib/api"

// Import types
import type {
  Workflow,
  TutorSession,
  GeneratePracticeRequest
} from "@/lib/api"
```
