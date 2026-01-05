# Migration Checklist: Replace Mock Data with Real APIs

## 📋 Overview

This checklist guides you through replacing mock data with real backend API calls in existing frontend pages.

---

## ✅ Checklist

### Phase 1: Authentication Pages (CRITICAL - Do First)

#### [ ] 1. Login Page (`app/login/page.tsx`)

**Current State:** Not using any API  
**Required Changes:**
```typescript
import { authApi } from "@/lib/api"
import { toast } from "sonner"

const handleLogin = async (e: FormEvent) => {
  e.preventDefault()
  setIsLoading(true)
  
  try {
    await authApi.login({ email, password })
    toast.success("Login successful!")
    router.push("/dashboard")
  } catch (error) {
    toast.error("Invalid credentials")
  } finally {
    setIsLoading(false)
  }
}
```

**Testing:**
- [ ] Valid credentials → Redirects to dashboard
- [ ] Invalid credentials → Shows error toast
- [ ] Token stored in localStorage
- [ ] Can access protected routes after login

---

#### [ ] 2. Register Page (`app/register/page.tsx`)

**Current State:** Not using any API  
**Required Changes:**
```typescript
import { authApi } from "@/lib/api"

const handleRegister = async (e: FormEvent) => {
  e.preventDefault()
  setIsLoading(true)
  
  try {
    await authApi.register({
      email,
      password,
      name,
      learning_preferences: {
        learning_style: selectedStyle,
        pace: selectedPace,
        preferred_difficulty: selectedDifficulty
      }
    })
    toast.success("Account created!")
    router.push("/dashboard")
  } catch (error) {
    toast.error("Registration failed")
  } finally {
    setIsLoading(false)
  }
}
```

**Testing:**
- [ ] New account created successfully
- [ ] Auto-login after registration
- [ ] Token stored
- [ ] Redirects to dashboard

---

### Phase 2: Dashboard & Progress

#### [ ] 3. Dashboard (`app/dashboard/page.tsx`)

**Current State:** Using `mockProgressSummary` from `lib/mock-data.ts`  
**Required Changes:**
```typescript
import { progressApi, workflowsApi } from "@/lib/api"
import { useState, useEffect } from "react"

const [summary, setSummary] = useState(null)
const [workflows, setWorkflows] = useState([])
const [isLoading, setIsLoading] = useState(true)

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const [summaryData, workflowsData] = await Promise.all([
        progressApi.getSummary(),
        workflowsApi.list()
      ])
      setSummary(summaryData)
      setWorkflows(workflowsData)
    } catch (error) {
      toast.error("Failed to load dashboard")
    } finally {
      setIsLoading(false)
    }
  }
  fetchDashboardData()
}, [])
```

**Additional Components to Add:**
- [ ] Add `<TutorSessionsList />` component
- [ ] Add recent activity feed

**Testing:**
- [ ] Dashboard loads user's real data
- [ ] Shows actual workflow progress
- [ ] Displays correct statistics

---

#### [ ] 4. Progress Page (`app/progress/page.tsx`)

**Current State:** Using mock data  
**Required Changes:**
```typescript
import { progressApi, workflowsApi } from "@/lib/api"

const [workflows, setWorkflows] = useState([])
const [selectedWorkflow, setSelectedWorkflow] = useState(null)
const [progress, setProgress] = useState(null)

useEffect(() => {
  const fetchWorkflows = async () => {
    const data = await workflowsApi.list()
    setWorkflows(data)
    if (data.length > 0) {
      loadWorkflowProgress(data[0].id)
    }
  }
  fetchWorkflows()
}, [])

const loadWorkflowProgress = async (workflowId: string) => {
  const progressData = await progressApi.getWorkflowProgress(workflowId)
  setProgress(progressData)
}
```

**Testing:**
- [ ] Shows real workflow progress
- [ ] Progress bars reflect actual completion
- [ ] Subtopic statuses are accurate

---

### Phase 3: Workflows

#### [ ] 5. Workflows List (`app/workflows/page.tsx`)

**Current State:** Using `mockWorkflows`  
**Required Changes:**
```typescript
import { workflowsApi } from "@/lib/api"

const [workflows, setWorkflows] = useState([])

useEffect(() => {
  const fetchWorkflows = async () => {
    try {
      const data = await workflowsApi.list()
      setWorkflows(data)
    } catch (error) {
      toast.error("Failed to load workflows")
    }
  }
  fetchWorkflows()
}, [])

const handleDelete = async (id: string) => {
  try {
    await workflowsApi.delete(id)
    setWorkflows(prev => prev.filter(w => w.id !== id))
    toast.success("Workflow deleted")
  } catch (error) {
    toast.error("Delete failed")
  }
}
```

**Testing:**
- [ ] Lists real workflows
- [ ] Delete functionality works
- [ ] Empty state shows when no workflows

---

#### [ ] 6. Workflow Details (`app/workflows/[id]/page.tsx`)

**Current State:** Using mock data  
**Required Changes:**
```typescript
import { workflowsApi } from "@/lib/api"
import { WorkflowExecution } from "@/components/workflow/workflow-execution"

const [workflow, setWorkflow] = useState(null)

useEffect(() => {
  const fetchWorkflow = async () => {
    const data = await workflowsApi.getDetails(params.id)
    setWorkflow(data)
  }
  fetchWorkflow()
}, [params.id])

// Add WorkflowExecution component
return (
  <div>
    <h1>{workflow.user_intent}</h1>
    <WorkflowExecution workflowId={workflow.id} />
    {/* ... rest of UI */}
  </div>
)
```

**Testing:**
- [ ] Shows real workflow details
- [ ] Execution status updates in real-time
- [ ] Can execute nodes
- [ ] Can move to next step

---

#### [ ] 7. Create Workflow (`app/workflows/create/page.tsx`)

**Current State:** Not implemented  
**Required Changes:**
```typescript
import { workflowsApi } from "@/lib/api"

const [userIntent, setUserIntent] = useState("")
const [isGenerating, setIsGenerating] = useState(false)

const handleGenerate = async () => {
  setIsGenerating(true)
  try {
    const { workflow } = await workflowsApi.generate({ user_intent: userIntent })
    toast.success("Workflow generated!")
    router.push(`/workflows/${workflow.id}`)
  } catch (error) {
    toast.error("Generation failed")
  } finally {
    setIsGenerating(false)
  }
}
```

**Testing:**
- [ ] Can generate new workflow
- [ ] Redirects to workflow details
- [ ] Workflow appears in list

---

#### [ ] 8. Workflow Templates (`app/workflows/templates/page.tsx`)

**Current State:** Already created with real API  
**Testing:**
- [ ] Templates load from backend
- [ ] Can select template
- [ ] "Use Template" creates workflow

---

### Phase 4: Learning & Tutor

#### [ ] 9. Learn Page (`app/learn/[subtopic_id]/page.tsx`)

**Current State:** Using mock tutor session  
**Required Changes:**
```typescript
import { tutorApi } from "@/lib/api"
import { UpdateProgressDialog } from "@/components/progress/update-progress-dialog"

const [session, setSession] = useState(null)
const [messages, setMessages] = useState([])

useEffect(() => {
  const initSession = async () => {
    // Get existing session or create new
    const { sessionId } = await tutorApi.createSession({
      workflow_id: workflowId,
      subtopic_id: params.subtopic_id,
      current_lesson: {
        topic: "...",
        outcome: "...",
        roadmap_step: 1
      }
    })
    const sessionData = await tutorApi.getSession(sessionId)
    setSession(sessionData)
    setMessages(sessionData.messages)
  }
  initSession()
}, [params.subtopic_id])

const handleSendMessage = async (message: string) => {
  const response = await tutorApi.updateSession(session.id, {
    message,
    role: "user"
  })
  setMessages(response.conversation_history)
}

const handleComplete = async (confidence: number) => {
  const result = await tutorApi.completeSubtopic(session.id, {
    confidence_score: confidence
  })
  
  if (result.trigger_next_node) {
    toast.success(`Moving to ${result.next_action}!`)
    // Navigate based on next_action
  }
}
```

**Additional Components:**
- [ ] Add `<UpdateProgressDialog />` component

**Testing:**
- [ ] Creates tutor session
- [ ] Can send messages
- [ ] AI responds correctly
- [ ] Can complete subtopic
- [ ] Triggers next node when ready

---

### Phase 5: Practice

#### [ ] 10. Practice Page (`app/practice/page.tsx`)

**Current State:** Using mock practice data  
**Required Changes:**
```typescript
import { practiceApi } from "@/lib/api"
import { PracticeHistory } from "@/components/practice/practice-history"

const [questions, setQuestions] = useState([])
const [answers, setAnswers] = useState({})
const [sessionId, setSessionId] = useState("")

const handleGenerate = async () => {
  const practice = await practiceApi.generate({
    workflow_id: workflowId,
    topic: selectedTopic,
    covered_units: coveredSubtopics,
    test_mode: "adaptive",
    num_questions: 5
  })
  setQuestions(practice.questions)
  setSessionId(practice.session_id)
}

const handleSubmit = async () => {
  const evaluation = await practiceApi.submit({
    session_id: sessionId,
    answers: Object.entries(answers).map(([question_id, user_answer]) => ({
      question_id,
      user_answer
    }))
  })
  
  toast.success(`Score: ${evaluation.score}/${evaluation.total}`)
  
  if (!evaluation.passed && evaluation.next_action === "remediation") {
    router.push(`/remediation/${subtopicId}`)
  }
}
```

**Additional Components:**
- [ ] Add `<PracticeHistory />` component to show past attempts

**Testing:**
- [ ] Generates real practice questions
- [ ] Can submit answers
- [ ] Shows evaluation results
- [ ] Redirects to remediation if needed
- [ ] History shows past attempts

---

### Phase 6: Remediation

#### [ ] 11. Remediation Page (`app/remediation/[subtopic_id]/page.tsx`)

**Current State:** Using mock data  
**Required Changes:**
```typescript
import { remediationApi, tutorApi } from "@/lib/api"

const [readiness, setReadiness] = useState(null)
const [session, setSession] = useState(null)

useEffect(() => {
  const loadRemediation = async () => {
    const [readinessData, sessionData] = await Promise.all([
      remediationApi.checkReadiness(params.subtopic_id),
      remediationApi.getRemediationSession(params.subtopic_id)
    ])
    setReadiness(readinessData)
    setSession(sessionData)
  }
  loadRemediation()
}, [params.subtopic_id])

const handleRetry = async () => {
  const result = await remediationApi.retryPractice(params.subtopic_id)
  if (result.authorized) {
    router.push(`/practice?subtopic=${params.subtopic_id}`)
  } else {
    toast.error("Review more before retrying")
  }
}
```

**Testing:**
- [ ] Shows remediation session
- [ ] Readiness check works
- [ ] Can retry practice when ready

---

### Phase 7: Settings

#### [ ] 12. Settings Page (`app/settings/page.tsx`)

**Current State:** Not fully implemented  
**Required Changes:**
```typescript
import { authApi } from "@/lib/api"

const [user, setUser] = useState(null)

useEffect(() => {
  const loadUser = async () => {
    const userData = await authApi.getCurrentUser()
    setUser(userData)
  }
  loadUser()
}, [])

const handleUpdateProfile = async (data) => {
  const updatedUser = await authApi.updateProfile(data)
  setUser(updatedUser)
  toast.success("Profile updated!")
}
```

**Testing:**
- [ ] Shows current user info
- [ ] Can update profile
- [ ] Changes persist

---

## 🧹 Cleanup Tasks

### [ ] 13. Remove Mock Data File

After all pages are migrated:
```bash
# Delete or comment out mock-data.ts
rm lib/mock-data.ts
```

**Testing:**
- [ ] No import errors
- [ ] All pages work without mock data

---

### [ ] 14. Update Auth Store

If using Zustand for auth state:
```typescript
// lib/stores/auth-store.ts
import { authApi } from "@/lib/api"

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  
  login: async (email, password) => {
    const response = await authApi.login({ email, password })
    set({ user: response.user })
  },
  
  logout: async () => {
    await authApi.logout()
    set({ user: null })
  },
  
  loadUser: async () => {
    try {
      const user = await authApi.getCurrentUser()
      set({ user, isLoading: false })
    } catch {
      set({ user: null, isLoading: false })
    }
  }
}))
```

---

## 🧪 Testing Checklist

### End-to-End Flow Test

- [ ] Register new account
- [ ] Login with credentials
- [ ] Create new workflow
- [ ] Start workflow execution
- [ ] Create tutor session
- [ ] Chat with tutor
- [ ] Complete subtopic
- [ ] Generate practice
- [ ] Submit practice
- [ ] Check remediation (if failed)
- [ ] View progress dashboard
- [ ] Update profile
- [ ] Logout

### Error Handling Test

- [ ] Login with wrong password → Shows error
- [ ] Access protected route without token → Redirects to login
- [ ] Token expires → Auto redirects to login
- [ ] Network error → Shows error toast
- [ ] Backend down → Graceful error message

### Performance Test

- [ ] Dashboard loads < 2 seconds
- [ ] Workflow list loads < 1 second
- [ ] Practice generation < 5 seconds
- [ ] No unnecessary re-renders

---

## 📊 Migration Progress Tracker

| Page | Mock Data Removed | API Integrated | Tested | Complete |
|------|-------------------|----------------|--------|----------|
| Login | ❌ | ❌ | ❌ | ❌ |
| Register | ❌ | ❌ | ❌ | ❌ |
| Dashboard | ❌ | ❌ | ❌ | ❌ |
| Progress | ❌ | ❌ | ❌ | ❌ |
| Workflows List | ❌ | ❌ | ❌ | ❌ |
| Workflow Details | ❌ | ❌ | ❌ | ❌ |
| Create Workflow | ❌ | ❌ | ❌ | ❌ |
| Templates | ✅ | ✅ | ❌ | ❌ |
| Learn | ❌ | ❌ | ❌ | ❌ |
| Practice | ❌ | ❌ | ❌ | ❌ |
| Remediation | ❌ | ❌ | ❌ | ❌ |
| Settings | ❌ | ❌ | ❌ | ❌ |

**Overall Progress: 8% (1/12 pages complete)**

---

## 🎯 Recommended Order

1. **Authentication** (Login, Register) - CRITICAL
2. **Dashboard** - High visibility
3. **Workflows** (List, Create, Details)
4. **Learning Flow** (Learn, Practice)
5. **Progress & Settings**
6. **Cleanup**

**Estimated Time:** 8-12 hours for complete migration

---

## 🆘 Troubleshooting

### "Network Error" in Browser
- Check backend is running on port 3000
- Verify CORS is enabled
- Check `NEXT_PUBLIC_API_URL` in `.env.local`

### "401 Unauthorized" on All Requests
- Check localStorage for `auth_token`
- Try logging in again
- Verify token format in backend

### TypeScript Errors
- Run `npm run build` to check all type errors
- Ensure all imports use `@/lib/api`
- Check types match between frontend and backend

### Components Not Re-rendering
- Ensure state updates trigger re-renders
- Use proper dependency arrays in useEffect
- Consider using React Query for automatic refetching

---

## ✅ Success Criteria

Migration is complete when:
- [ ] All 12 pages use real APIs (no mock data)
- [ ] All end-to-end flows work
- [ ] Error handling is robust
- [ ] TypeScript has no errors
- [ ] All tests pass
- [ ] Performance is acceptable

**Next Steps After Migration:**
1. Optimize with React Query
2. Add loading skeletons
3. Implement real-time updates
4. Add offline support
5. Deploy to production
