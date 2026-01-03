# 🏗️ Microsoft Imagine Cup MVP - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                       │
│                     Learning Roadmap Generator UI                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Express + TypeScript)                │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  API Layer                                               │   │
│  │  • Auth Routes (JWT)                                     │   │
│  │  • Workflow Routes                                       │   │
│  │  • Tutor Routes (future)                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                             │                                    │
│  ┌─────────────────────────┴────────────────────────────────┐   │
│  │  Orchestration Layer                                      │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │ Node 0: Tool Orchestrator (LLM)                  │   │   │
│  │  │ • Analyzes user intent                           │   │   │
│  │  │ • Selects workflow nodes intelligently           │   │   │
│  │  │ • Generates workflow structure                   │   │   │
│  │  │ • Uses: Google Gemini 2.5-flash                  │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                                                            │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │ Workflow Manager                                  │   │   │
│  │  │ • CRUD operations                                 │   │   │
│  │  │ • Node management                                 │   │   │
│  │  │ • Progress tracking                               │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                                                            │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │ N8n Webhook Client                                │   │   │
│  │  │ • Calls n8n workflows                             │   │   │
│  │  │ • Handles responses                               │   │   │
│  │  │ • Error handling & fallbacks                      │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                    │
│  ┌─────────────────────────┴────────────────────────────────┐   │
│  │  Data Layer                                               │   │
│  │  • SQLite Database (10 tables)                           │   │
│  │  • Users, Workflows, Nodes, Progress, Sessions, etc.     │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Webhook HTTP Calls
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         N8N WORKFLOWS                            │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Node 1: Roadmap Generator                                 │  │
│  │ • Generates comprehensive learning roadmap                │  │
│  │ • Uses: Azure Foundry Llama-3.3-70B                       │  │
│  │ • Webhook: /webhook/gen-found                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Node 2.0: Tutor Prompt Generator                          │  │
│  │ • Generates context-aware tutor prompts                   │  │
│  │ • Socratic vs Direct teaching style                       │  │
│  │ • Uses: Google Gemini via LangChain                       │  │
│  │ • Webhook: /webhook/tutor-prompt-generator                │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Node 3: Practice Generator                                │  │
│  │ • Generates practice questions or quizzes                 │  │
│  │ • Adaptive to covered units                               │  │
│  │ • Uses: Azure Foundry Llama-3.3-70B                       │  │
│  │ • Webhook: /webhook/practice-generator                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Node 4: Evaluator                                         │  │
│  │ • Evaluates user answers                                  │  │
│  │ • Provides scores and verdicts                            │  │
│  │ • Uses: Azure Foundry Llama-3.3-70B                       │  │
│  │ • Webhook: /webhook/evaluator                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Node 5: Mistake Analysis                                  │  │
│  │ • Analyzes mistakes (conceptual, careless, etc.)          │  │
│  │ • Suggests remediation paths                              │  │
│  │ • Uses: Azure Foundry Llama-3.3-70B                       │  │
│  │ • Webhook: /webhook/mistake-analysis                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow

### Workflow Generation Flow

```
User Intent
    ↓
1. POST /api/workflows/generate
    ↓
2. Tool Orchestrator (Node 0) - Backend LLM
    ↓
3. Create Workflow in Database
    ↓
4. Create Workflow Nodes
    ↓
5. Return Workflow + Generation Metadata
```

### Learning Flow (Future)

```
Start Workflow
    ↓
Node 1: Generate Roadmap (n8n)
    ↓
Store Subtopics in Database
    ↓
Node 2.0: Generate Tutor Prompt (n8n)
    ↓
Node 3: Tutor Session (LangChain with n8n prompt)
    ↓
After 3+ Subtopics...
    ↓
Node 4: Generate Practice (n8n)
    ↓
User Submits Answers
    ↓
Node 5: Evaluate (n8n)
    ↓
If Score < 70%...
    ↓
Node 6: Mistake Analysis (n8n)
    ↓
Generate Remediation Workflow
    ↓
Loop back to Node 2.0/3
```

---

## 🗄️ Database Schema

### Core Tables
1. **users** - User accounts and learning preferences
2. **workflows** - Learning workflows (user intent → structured plan)
3. **workflow_nodes** - Individual nodes in a workflow
4. **subtopics** - Learning subtopics from roadmap
5. **progress** - User progress per subtopic
6. **tutor_sessions** - Tutor conversation history
7. **practice_attempts** - Practice submissions
8. **evaluations** - Practice scores and feedback
9. **mistake_analyses** - Mistake diagnosis results
10. **node_transitions** - Workflow execution history

---

## 🔧 Technology Stack

### Backend
- **Runtime**: Node.js v20
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **Logging**: Winston
- **LLM**: Google Gemini (Tool Orchestrator only)

### N8n Workflows
- **LLM**: Azure Foundry Llama-3.3-70B-Instruct
- **LLM**: Google Gemini (Node 2.0 only)
- **Integration**: Webhook-based
- **Timeout**: 60 seconds

### Frontend (Future)
- **Framework**: Next.js
- **UI**: React + Tailwind CSS
- **State**: React Hooks
- **API**: Fetch/Axios

---

## 🚀 API Endpoints

### Authentication
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Login and get JWT
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout

### Workflows
- `POST /api/workflows` - Create workflow manually
- `POST /api/workflows/generate` - Generate workflow with LLM ✨
- `GET /api/workflows` - List user workflows
- `GET /api/workflows/templates` - List workflow templates ✨
- `GET /api/workflows/:id` - Get workflow by ID
- `GET /api/workflows/:id/progress` - Get workflow progress
- `GET /api/workflows/:id/nodes` - Get workflow nodes
- `PUT /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow

### Future Endpoints
- `POST /api/workflows/:id/start` - Start workflow execution
- `POST /api/tutor/session` - Start tutor session
- `POST /api/tutor/message` - Send message to tutor
- `POST /api/practice/submit` - Submit practice answers
- `GET /api/progress/:userId` - Get user progress

---

## 🎯 MVP Completion Status

### ✅ Sprint 1 - Foundation (100%)
- [x] Database schema with 10 tables
- [x] JWT authentication system
- [x] User registration and login
- [x] Express server with middleware
- [x] Winston logging
- [x] Zod validation
- [x] Type definitions

### ✅ Sprint 2 - Orchestration (70%)
- [x] Workflow CRUD operations
- [x] Tool Orchestrator LLM (Node 0)
- [x] Workflow templates
- [x] N8n Webhook Client
- [x] Workflow generation endpoint
- [ ] Workflow execution (pending)
- [ ] Tutor session integration (pending)

### ⏳ Sprint 3 - Execution (0%)
- [ ] Workflow executor
- [ ] Transition handler
- [ ] Session manager
- [ ] Progress tracker
- [ ] Practice routes
- [ ] Evaluation routes
- [ ] Frontend integration

---

## 🔑 Environment Variables

```env
# Backend Server
PORT=3001

# Database
DATABASE_PATH=../database/mic_mvp.db

# JWT Authentication
SESSION_SECRET="your-secret-key"
JWT_EXPIRY=7d

# Google Gemini (Tool Orchestrator only)
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL=gemini-2.5-flash

# N8n Integration
N8N_WEBHOOK_URL="http://localhost:5678/webhook"
```

---

## 📦 Project Structure

```
mic_mvp/
├── backend/
│   ├── lib/
│   │   ├── auth/                    # JWT & password utilities
│   │   ├── n8n/
│   │   │   └── webhook-client.ts    # ✨ N8n webhook calls
│   │   ├── orchestrator/
│   │   │   ├── tool-orchestrator.ts # ✨ Node 0 (LLM)
│   │   │   └── workflow-templates.ts # ✨ Templates
│   │   ├── workflow/
│   │   │   └── workflow-manager.ts  # Workflow CRUD
│   │   └── nodes/
│   │       └── node-contracts.ts    # Node interfaces
│   ├── routes/
│   │   ├── auth.routes.ts           # Auth endpoints
│   │   └── workflow.routes.ts       # Workflow endpoints
│   ├── middleware/                  # Auth, validation, error
│   ├── types/                       # TypeScript types
│   ├── utils/                       # Logger
│   ├── database/                    # Schema & migrations
│   └── server.ts                    # Express app
│
├── n8n/
│   ├── node-1(roadmap).json         # ✨ Roadmap Generator
│   ├── node-2.0(prompt for tutor).json # ✨ Prompt Generator
│   ├── node-3(practice).json        # ✨ Practice Generator
│   ├── node-4(evaluator).json       # ✨ Evaluator
│   └── node-5(mistake analysis).json # ✨ Mistake Analyzer
│
├── database/
│   └── mic_mvp.db                   # SQLite database
│
└── learning-roadmap-generator-ui/   # Next.js frontend
```

---

## 🎓 Key Design Decisions

### 1. Hybrid Architecture
- **Backend LLM**: Only Tool Orchestrator (Node 0) for workflow generation
- **N8n LLMs**: All other nodes (1-5) to leverage n8n's workflow power
- **Reason**: Separation of concerns - backend handles orchestration, n8n handles execution

### 2. Dynamic Node Selection
- Tool Orchestrator **doesn't always include all 5 nodes**
- Analyzes user intent and selects appropriate nodes
- Example: "Explain async/await" → only tutor node
- Example: "Master TypeScript" → all 5 nodes

### 3. Webhook-Based Integration
- Backend doesn't implement node logic
- Calls n8n webhooks for all node operations
- Fallback prompts for critical failures
- Timeout: 60 seconds for LLM calls

### 4. SQLite for Simplicity
- Single file database
- No external dependencies
- Perfect for MVP and local development
- Can migrate to PostgreSQL later if needed

### 5. JWT Authentication
- Stateless authentication
- 7-day token expiry
- Refresh tokens not needed for MVP
- Secure password hashing with bcrypt

---

## 🚦 Next Steps

### Immediate (Sprint 2 Completion)
1. Create workflow execution endpoint
2. Integrate n8n Node 1 (Roadmap) into workflow start
3. Store roadmap subtopics in database
4. Test complete roadmap generation flow

### Short-term (Sprint 3)
1. Implement tutor session management
2. Integrate n8n Node 2.0 (Prompt Generator) with LangChain tutor
3. Implement practice submission and evaluation
4. Create mistake analysis and remediation loop
5. Build frontend UI for workflow interaction

### Long-term (Post-MVP)
1. Real-time progress tracking
2. Analytics dashboard
3. Multiple learning paths
4. Social features (study groups, leaderboards)
5. Mobile app
6. Payment integration (if needed)

---

## 📞 Support & Documentation

- **API Documentation**: Available at `GET /` when server is running
- **Logs**: `backend/logs/combined.log` and `error.log`
- **Database Schema**: `backend/database/schema.sql`
- **N8n Workflows**: `n8n/` directory (JSON exports)

---

**Last Updated**: January 3, 2026
**Status**: Sprint 2 - 70% Complete
**Next Milestone**: Workflow Execution & N8n Integration
