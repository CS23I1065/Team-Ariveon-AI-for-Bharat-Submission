# 📚 MIC MVP - Comprehensive Project Documentation

**Project**: Microsoft Imagine Cup MVP - AI-Driven Adaptive Learning Platform  
**Version**: 1.0.0  
**Date**: January 3, 2026  
**Status**: Sprint 1-3 Complete (75% MVP Complete)

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Database Schema](#database-schema)
5. [Implemented Features](#implemented-features)
6. [API Documentation](#api-documentation)
7. [N8n Workflows](#n8n-workflows)
8. [Testing](#testing)
9. [Setup & Installation](#setup--installation)
10. [Development Status](#development-status)

---

## 🎯 Project Overview

### Problem Statement
Traditional learning platforms use a "one-size-fits-all" approach that doesn't adapt to individual learning styles, pace, or mistakes.

### Solution
An AI-driven adaptive learning platform that:
- Generates personalized learning roadmaps
- Adapts teaching style based on user preferences
- Provides interactive AI tutoring
- Generates practice questions dynamically
- Analyzes mistakes and creates remediation workflows
- Tracks progress in real-time

### Key Features
- **Dynamic Workflow Generation**: LLM analyzes user intent and creates personalized learning paths
- **Adaptive Tutoring**: AI tutor adjusts teaching style (Socratic vs Direct) based on user profile
- **Intelligent Practice**: Auto-generates quizzes and practice questions
- **Mistake Analysis**: Identifies error patterns and suggests remediation
- **Progress Tracking**: Real-time tracking with confidence scoring
- **Remediation Loops**: Automatic re-teaching when students struggle

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (TODO)                          │
│     Next.js + React + Tailwind CSS + shadcn/ui                  │
└────────────────────────┬────────────────────────────────────────┘
                         │ REST API
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (Express.js)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Auth System  │  │   Workflow   │  │   Practice   │          │
│  │              │  │  Orchestrator│  │   System     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Tutor System │  │   Progress   │  │ Remediation  │          │
│  │              │  │   Tracker    │  │   Manager    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         ▼                               ▼
┌──────────────────┐            ┌──────────────────┐
│ SQLite Database  │            │  N8n Workflows   │
│  10 Tables       │            │  5 AI Nodes      │
│  9 Indexes       │            │  - Roadmap Gen   │
│  5 Triggers      │            │  - Tutor Prompt  │
└──────────────────┘            │  - Practice Gen  │
                                │  - Evaluator     │
                                │  - Mistake Anal  │
                                └──────────────────┘
                                         │
                         ┌───────────────┴───────────────┐
                         ▼                               ▼
                ┌──────────────────┐          ┌──────────────────┐
                │ Google Gemini    │          │ Azure Foundry    │
                │ 2.5-flash        │          │ Llama-3.3-70B    │
                │ (Node 0, 2)      │          │ (Node 1,3,4,5)   │
                └──────────────────┘          └──────────────────┘
```

### Component Breakdown

#### Backend Layer (Express.js + TypeScript)
- **Auth System**: JWT-based authentication with bcrypt password hashing
- **Tool Orchestrator**: Google Gemini 2.5-flash analyzes user intent
- **Workflow Manager**: CRUD operations for learning workflows
- **Workflow Executor**: Executes workflow nodes sequentially
- **Tutor System**: Session management with conversation history
- **Practice System**: Question generation and answer submission
- **Evaluation Engine**: Auto-scoring with feedback
- **Remediation Manager**: Creates adaptive remediation workflows
- **Progress Tracker**: Real-time progress with confidence scoring

#### Database Layer (SQLite)
- **Users**: Authentication and learning preferences
- **Workflows**: Learning workflow definitions
- **Workflow Nodes**: Individual steps in workflows
- **Subtopics**: Generated from roadmaps
- **Progress**: Per-subtopic tracking
- **Tutor Sessions**: Conversation history
- **Practice Attempts**: Answer submissions
- **Evaluations**: Scoring results
- **Mistake Analyses**: Error pattern identification
- **Node Transitions**: Workflow execution history

#### N8n Workflow Layer
- **Node 1 - Roadmap Generator**: Azure Llama-3.3-70B generates week-by-week roadmaps
- **Node 2 - Tutor Prompt Generator**: Google Gemini creates dynamic teaching prompts
- **Node 3 - Practice Generator**: Azure Llama-3.3-70B creates quizzes/practice
- **Node 4 - Evaluator**: Azure Llama-3.3-70B scores answers
- **Node 5 - Mistake Analysis**: Azure Llama-3.3-70B analyzes error patterns

---

## 💻 Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Language**: TypeScript 4.5+
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT (jsonwebtoken), bcrypt
- **Validation**: Zod
- **Logging**: Winston
- **HTTP Client**: Axios
- **Dev Tools**: tsx, nodemon

### AI & Workflows
- **Workflow Engine**: N8n (self-hosted)
- **LLM #1**: Google Gemini 2.5-flash (Tool Orchestrator, Node 2)
- **LLM #2**: Azure Foundry Llama-3.3-70B (Nodes 1, 3, 4, 5)
- **LangChain**: For LLM integration

### Frontend (Planned)
- **Framework**: Next.js 14+
- **UI Library**: React 18+
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: React Context / Zustand

### Development Tools
- **Version Control**: Git
- **Testing**: Custom integration tests
- **API Testing**: Axios-based test suites
- **Linting**: TypeScript compiler

---

## 🗄️ Database Schema

### Complete Schema (10 Tables)

#### 1. **users** - User Authentication & Profiles
```sql
- id (TEXT, PRIMARY KEY)
- email (TEXT, UNIQUE, NOT NULL)
- password_hash (TEXT, NOT NULL)
- name (TEXT, NOT NULL)
- learning_preferences (TEXT/JSON)
- created_at (DATETIME)
- updated_at (DATETIME)
```

#### 2. **workflows** - Learning Workflows
```sql
- id (TEXT, PRIMARY KEY)
- user_id (TEXT, FK → users.id)
- user_intent (TEXT, NOT NULL)
- generated_roadmap (TEXT/JSON)
- status (TEXT: pending/in_progress/completed/failed)
- current_node_id (TEXT)
- metadata (TEXT/JSON)
- created_at, updated_at (DATETIME)
```

#### 3. **workflow_nodes** - Workflow Steps
```sql
- id (TEXT, PRIMARY KEY)
- workflow_id (TEXT, FK → workflows.id)
- node_type (TEXT: roadmap/tutor/practice/evaluator/mistake_analysis)
- order_index (INTEGER)
- input_data (TEXT/JSON)
- output_data (TEXT/JSON)
- status (TEXT: pending/in_progress/completed/failed/skipped)
- started_at, completed_at (DATETIME)
- error_message (TEXT)
- retry_count (INTEGER)
- created_at, updated_at (DATETIME)
```

#### 4. **subtopics** - Generated Learning Topics
```sql
- id (TEXT, PRIMARY KEY)
- workflow_id (TEXT, FK → workflows.id)
- title (TEXT, NOT NULL)
- description (TEXT)
- order_index (INTEGER)
- parent_topic (TEXT)
- learning_objectives (TEXT/JSON array)
- estimated_duration_minutes (INTEGER)
- metadata (TEXT/JSON)
- created_at, updated_at (DATETIME)
```

#### 5. **progress** - Learning Progress Tracking
```sql
- id (TEXT, PRIMARY KEY)
- user_id (TEXT, FK → users.id)
- workflow_id (TEXT, FK → workflows.id)
- subtopic_id (TEXT, FK → subtopics.id)
- status (TEXT: not_started/in_progress/completed/struggling)
- confidence_score (INTEGER 0-100)
- time_spent_seconds (INTEGER)
- last_accessed_at (DATETIME)
- completed_at (DATETIME)
- metadata (TEXT/JSON)
- created_at, updated_at (DATETIME)
- UNIQUE(user_id, subtopic_id)
```

#### 6. **tutor_sessions** - AI Tutor Conversations
```sql
- id (TEXT, PRIMARY KEY)
- user_id (TEXT, FK → users.id)
- workflow_id (TEXT, FK → workflows.id)
- subtopic_id (TEXT, FK → subtopics.id)
- conversation_history (TEXT/JSON array)
- system_prompt (TEXT)
- status (TEXT: active/paused/completed/abandoned)
- understanding_level (INTEGER 0-100)
- started_at, ended_at (DATETIME)
- created_at, updated_at (DATETIME)
```

#### 7. **practice_attempts** - Practice Submissions
```sql
- id (TEXT, PRIMARY KEY)
- user_id (TEXT, FK → users.id)
- workflow_id (TEXT, FK → workflows.id)
- subtopic_id (TEXT, FK → subtopics.id)
- problem_statement (TEXT/JSON)
- user_answer (TEXT)
- expected_answer (TEXT)
- score (INTEGER 0-100)
- is_correct (BOOLEAN)
- feedback (TEXT)
- attempt_number (INTEGER)
- time_taken_seconds (INTEGER)
- created_at (DATETIME)
```

#### 8. **evaluations** - Evaluation Results
```sql
- id (TEXT, PRIMARY KEY)
- practice_attempt_id (TEXT, FK → practice_attempts.id)
- user_id (TEXT, FK → users.id)
- subtopic_id (TEXT, FK → subtopics.id)
- score (INTEGER 0-100)
- feedback (TEXT)
- strengths (TEXT/JSON array)
- weaknesses (TEXT/JSON array)
- suggestions (TEXT/JSON array)
- created_at (DATETIME)
```

#### 9. **mistake_analyses** - Error Pattern Analysis
```sql
- id (TEXT, PRIMARY KEY)
- user_id (TEXT, FK → users.id)
- subtopic_id (TEXT, FK → subtopics.id)
- recurring_mistakes (TEXT/JSON array)
- root_causes (TEXT/JSON array)
- recommended_actions (TEXT/JSON array)
- confidence_adjustment (INTEGER)
- created_at (DATETIME)
```

#### 10. **node_transitions** - Workflow Execution History
```sql
- id (TEXT, PRIMARY KEY)
- workflow_id (TEXT, FK → workflows.id)
- from_node_id (TEXT, FK → workflow_nodes.id)
- to_node_id (TEXT, FK → workflow_nodes.id)
- transition_type (TEXT: success/failure/conditional/skip)
- condition_met (BOOLEAN)
- metadata (TEXT/JSON)
- created_at (DATETIME)
```

### Indexes (9 Total)
- `idx_users_email` on users(email)
- `idx_workflows_user_id` on workflows(user_id)
- `idx_workflows_status` on workflows(status)
- `idx_workflow_nodes_workflow_id` on workflow_nodes(workflow_id)
- `idx_workflow_nodes_status` on workflow_nodes(status)
- `idx_subtopics_workflow_id` on subtopics(workflow_id)
- `idx_progress_user_id`, `idx_progress_workflow_id`, `idx_progress_subtopic_id`
- `idx_tutor_sessions_*` (3 indexes)
- `idx_practice_attempts_*` (2 indexes)
- `idx_evaluations_*` (2 indexes)
- `idx_mistake_analyses_*` (2 indexes)

### Triggers (5 Total)
- Auto-update `updated_at` timestamp on:
  - users
  - workflows
  - workflow_nodes
  - subtopics
  - tutor_sessions

---

## ✅ Implemented Features

### Sprint 1: Foundation (100% Complete)

#### Authentication System ✅
- **POST /api/auth/register** - User registration with email/password
- **POST /api/auth/login** - JWT token generation
- **GET /api/auth/me** - Get current user profile
- **PUT /api/auth/profile** - Update user profile & learning preferences
- **POST /api/auth/logout** - Logout (client-side token removal)

**Features**:
- JWT-based authentication (24h expiry)
- bcrypt password hashing (10 rounds)
- Learning preferences storage (JSON)
- Protected route middleware

#### Database Infrastructure ✅
- 10 normalized tables with foreign keys
- 9 performance indexes
- 5 auto-update triggers
- Migration system
- Schema validation
- Database connection pooling

#### Middleware Layer ✅
- **Authentication**: JWT verification
- **Error Handling**: Centralized error middleware
- **Validation**: Zod schema validation
- **Logging**: Winston logger with file/console output
- **CORS**: Cross-origin request handling

#### Utilities ✅
- JWT token generation/verification
- Password hashing/comparison
- Request/response logging
- Workflow logging
- Error logging

---

### Sprint 2: Core Orchestration (100% Complete)

#### Tool Orchestrator (Node 0) ✅
**File**: `backend/lib/orchestrator/tool-orchestrator.ts`

**Features**:
- Google Gemini 2.5-flash integration
- Analyzes user intent (natural language)
- Intelligently selects workflow nodes (doesn't always use all 5)
- Generates workflow structure with:
  - Learning mode (visual/auditory/kinesthetic/reading-writing)
  - Difficulty level (beginner/intermediate/advanced)
  - Estimated duration (weeks)
  - Rationale for decisions
- Lazy initialization (prevents startup crashes)
- Fallback workflow if LLM fails

**API Endpoint**:
- **POST /api/workflows/generate** - Generate personalized workflow

**Example Request**:
```json
{
  "user_intent": "I want to learn React.js for web development",
  "preferences": {
    "level": "beginner",
    "learning_style": "guided",
    "duration_weeks": 8
  }
}
```

**Example Response**:
```json
{
  "workflow": { "id": "...", "status": "pending", ... },
  "generation": {
    "topic": "React.js Web Development",
    "learningMode": "guided",
    "estimatedWeeks": 8,
    "difficultyLevel": "beginner",
    "rationale": "For a beginner learning React...",
    "nodeCount": 5
  }
}
```

#### Workflow Templates ✅
**File**: `backend/lib/orchestrator/workflow-templates.ts`

**Pre-defined Templates** (4):
1. **Standard**: 8 weeks, intermediate, all nodes
2. **Quick**: 2 weeks, beginner, minimal practice
3. **Practice-Focused**: 4 weeks, advanced, heavy practice
4. **Beginner**: 12 weeks, beginner, extra support

**API Endpoint**:
- **GET /api/workflows/templates** - List all templates

#### Workflow Manager ✅
**File**: `backend/lib/workflow/workflow-manager.ts`

**Features**:
- Create/Read/Update/Delete workflows
- Get workflow nodes
- Update workflow status
- Ownership verification
- Pagination support

**API Endpoints**:
- **POST /api/workflows** - Create workflow manually
- **GET /api/workflows** - List user's workflows (paginated)
- **GET /api/workflows/summaries** - Get workflow summaries
- **GET /api/workflows/:id** - Get workflow details
- **GET /api/workflows/:id/progress** - Get workflow progress
- **GET /api/workflows/:id/nodes** - Get workflow nodes
- **PUT /api/workflows/:id** - Update workflow
- **DELETE /api/workflows/:id** - Delete workflow

#### Workflow Executor ✅
**File**: `backend/lib/workflow/workflow-executor.ts` (447 lines)

**Features**:
- Start workflow execution
- Execute nodes sequentially
- Call n8n webhooks for each node
- Handle node transitions
- Update workflow status automatically
- Store execution results in database
- Get execution status and progress
- Error handling with retry logic

**API Endpoints**:
- **POST /api/workflows/:id/start** - Start workflow (executes Node 1)
- **POST /api/workflows/:id/nodes/:nodeId/execute** - Execute specific node
- **POST /api/workflows/:id/next** - Move to next node
- **GET /api/workflows/:id/status** - Get execution status

#### Roadmap Integration (Node 1) ✅
**Features**:
- Calls n8n Node 1 (Roadmap Generator)
- Parses roadmap response (weeks → topics → subtopics)
- Stores subtopics in `subtopics` table
- Initializes progress records for each subtopic
- Updates workflow with generated roadmap
- Validates workflow ownership

**Response Example**:
```json
{
  "weeks": [
    {
      "week": 1,
      "topic": "Introduction to TypeScript",
      "subtopics": ["Variables", "Data Types", "Functions"],
      "objectives": ["Understand basic syntax", ...]
    }
  ]
}
```

#### Tutor Session System ✅
**File**: `backend/routes/tutor.routes.ts`

**Features**:
- Calls n8n Node 2.0 (Tutor Prompt Generator)
- Integrates with user learning preferences
- Stores conversation history
- Detects subtopic completion
- Triggers next node (practice) after 3+ completed subtopics
- Session state management

**API Endpoints**:
- **POST /api/tutor/session** - Create tutor session
- **GET /api/tutor/session/:id** - Get session details
- **PUT /api/tutor/session/:id** - Update session (add messages)
- **POST /api/tutor/session/:id/complete-subtopic** - Complete subtopic
- **GET /api/tutor/sessions** - List user's sessions

#### N8n Webhook Client ✅
**File**: `backend/lib/n8n/webhook-client.ts`

**Integration Points**:
- Node 1: `/webhook/gen-found` (Roadmap Generator)
- Node 2.0: `/webhook/tutor-prompt-generator` (Tutor Prompt)
- Node 3: `/webhook/practice-generator` (Practice Questions)
- Node 4: `/webhook/evaluator` (Answer Evaluation)
- Node 5: `/webhook/mistake-analysis` (Mistake Analysis)

**Features**:
- 60-second timeout for LLM calls
- Error handling with fallbacks
- Structured logging
- Automatic retry on failure
- Response validation

#### Testing & Documentation ✅
- **Integration Tests**: `backend/tests/n8n-integration.test.ts`
  - Tests all 5 n8n webhook endpoints
  - Validates request/response formats
  - Checks connectivity and error handling
- **Test Script**: `npm run test:n8n`
- **API Documentation**: `backend/API_DOCUMENTATION.md` (25+ endpoints)
- **N8n Setup Guides**: 
  - `N8N_SETUP_GUIDE.md`
  - `N8N_IMPORT_STEPS.md`
  - `n8n/README.md`
- **Quick Start**: `QUICK_START.md`

**Test Results**: 5/5 passing (100%)

---

### Sprint 3: Node Execution & Practice System (100% Complete)

#### Practice Generation & Submission ✅
**File**: `backend/routes/practice.routes.ts`

**Features**:
- Generate practice questions via n8n Node 3
- Submit answers for evaluation via n8n Node 4
- Store practice attempts in database
- Calculate scores and update confidence
- Trigger mistake analysis when score < 70%
- Track attempt numbers per subtopic

**API Endpoints**:
- **POST /api/practice/generate** - Generate practice questions
  ```json
  {
    "workflow_id": "...",
    "topic": "TypeScript Basics",
    "covered_units": ["Variables", "Data Types"],
    "test_mode": "quiz",
    "learning_depth": "intermediate",
    "num_questions": 5
  }
  ```

- **POST /api/practice/submit** - Submit practice answers
  ```json
  {
    "workflow_id": "...",
    "subtopic_id": "...",
    "questions": [...],
    "answers": ["answer1", "answer2", ...],
    "time_taken_seconds": 300
  }
  ```
  **Response includes**:
  - Score & percentage
  - Per-question feedback
  - Strengths & weaknesses
  - Mistake analysis (if score < 70%)
  - Remediation plan
  - Remediation session (auto-created)

- **GET /api/practice/attempts/:subtopic_id** - Get practice history
- **GET /api/practice/evaluations/:subtopic_id** - Get evaluation results
- **GET /api/practice/mistakes/:subtopic_id** - Get mistake analyses

#### Evaluation Engine ✅
**Features**:
- Automatic evaluation via n8n Node 4
- Score tracking (0-100%)
- Detailed feedback per question
- Confidence score calculation
- Progress status updates:
  - score ≥ 70% → `completed`
  - score ≥ 40% → `in_progress`
  - score < 40% → `struggling`

**Evaluation Response**:
```json
{
  "score": 4,
  "max_score": 5,
  "percentage": 80,
  "results": [
    {
      "score": 100,
      "is_correct": true,
      "feedback": "Correct! Well done.",
      "correct_answer": "..."
    }
  ],
  "overall_feedback": "Good work!",
  "strengths": ["Understanding of basics"],
  "weaknesses": ["Edge cases"],
  "suggestions": ["Review error handling"]
}
```

#### Mistake Analysis & Remediation ✅
**Files**: 
- `backend/lib/workflow/remediation-manager.ts` (355 lines)
- `backend/routes/remediation.routes.ts`

**Features**:
- Automatic mistake analysis via n8n Node 5 when score < 70%
- 4 remediation strategies:
  - `reteach` (score < 40%)
  - `concept_review` (conceptual mistakes)
  - `tutor_session` (many mistakes)
  - `practice_more` (default)
- Smart detection of conceptual vs careless mistakes
- Identifies missing prerequisite knowledge
- Auto-creates remediation tutor sessions
- Custom teaching instructions based on error patterns
- Readiness checking before retry

**API Endpoints**:
- **POST /api/remediation/check-readiness/:subtopic_id** - Check if ready to retry
  ```json
  {
    "isReady": false,
    "messagesReviewed": 2,
    "confidenceLevel": 45,
    "recommendation": "Continue tutoring. 1 more interaction recommended."
  }
  ```

- **POST /api/remediation/retry-practice/:subtopic_id** - Authorize retry
- **GET /api/remediation/history/:subtopic_id** - Get remediation history
  ```json
  {
    "mistake_analyses": [...],
    "remediation_sessions": [...],
    "practice_timeline": [...],
    "total_attempts": 3,
    "improvement_trend": 15.5
  }
  ```

**Remediation Plan Structure**:
```typescript
{
  shouldRemediate: true,
  strategy: 'concept_review',
  targetSubtopics: ['subtopic-1', 'previous-subtopic'],
  revisitPreviousConcepts: true,
  customInstructions: "Student has conceptual gaps in..."
}
```

#### Progress Tracking ✅
**File**: `backend/routes/progress.routes.ts`

**Features**:
- Real-time progress updates based on scores
- Workflow-level statistics
- Subtopic-level detailed progress
- Time tracking (seconds/hours)
- Completion percentages
- Struggle detection
- Average confidence calculation

**API Endpoints**:
- **GET /api/progress/workflow/:workflow_id** - Workflow progress
  ```json
  {
    "progress": [...],
    "statistics": {
      "total_subtopics": 10,
      "completed": 3,
      "in_progress": 2,
      "struggling": 1,
      "not_started": 4,
      "completion_percentage": 30,
      "average_confidence": 65,
      "total_time_spent_hours": 2.5
    }
  }
  ```

- **GET /api/progress/subtopic/:subtopic_id** - Subtopic details
  ```json
  {
    "progress": {
      "status": "in_progress",
      "confidence_score": 65,
      "time_spent_seconds": 1200
    },
    "tutor_sessions": [...],
    "practice_statistics": {
      "total": 5,
      "correct": 3,
      "avg_score": 72
    },
    "latest_evaluation": {...},
    "latest_mistake_analysis": {...}
  }
  ```

- **PUT /api/progress/subtopic/:subtopic_id** - Update progress
- **GET /api/progress/summary** - All workflows summary

#### Sprint 3 Testing ✅
**File**: `backend/tests/sprint3-integration.test.ts`

**Test Coverage**:
1. ✅ User registration & authentication
2. ✅ Workflow creation & execution
3. ✅ Practice generation (3 questions)
4. ✅ Practice submission & evaluation (66.7% score)
5. ✅ Automatic mistake analysis trigger
6. ✅ Remediation plan creation
7. ✅ Remediation session auto-creation
8. ✅ Progress tracking (5 subtopics)
9. ✅ Readiness checking
10. ✅ History retrieval

**Test Results**: 100% success rate

**Sample Output**:
```
✅ Practice submitted and evaluated
   Score: 2/3 (66.7%)
   Needs remediation: true
   Mistakes analyzed: 1
   Remediation strategy: concept_review
   Remediation session created: 09e157fb-...
```

---

## 📡 API Documentation

### Complete API Endpoints (38 Total)

#### Authentication (5 endpoints)
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login user
GET    /api/auth/me                - Get current user
PUT    /api/auth/profile           - Update profile
POST   /api/auth/logout            - Logout user
```

#### Workflows (13 endpoints)
```
POST   /api/workflows/generate     - Generate workflow with LLM
GET    /api/workflows/templates    - List workflow templates
POST   /api/workflows              - Create workflow manually
GET    /api/workflows              - List user's workflows
GET    /api/workflows/summaries    - Get workflow summaries
GET    /api/workflows/:id          - Get workflow details
GET    /api/workflows/:id/progress - Get workflow progress
GET    /api/workflows/:id/nodes    - Get workflow nodes
PUT    /api/workflows/:id          - Update workflow
DELETE /api/workflows/:id          - Delete workflow
POST   /api/workflows/:id/start    - Start workflow execution
POST   /api/workflows/:id/nodes/:nodeId/execute - Execute node
POST   /api/workflows/:id/next     - Move to next node
GET    /api/workflows/:id/status   - Get execution status
```

#### Tutor Sessions (5 endpoints)
```
POST   /api/tutor/session          - Create tutor session
GET    /api/tutor/session/:id      - Get session details
PUT    /api/tutor/session/:id      - Update session
POST   /api/tutor/session/:id/complete-subtopic - Complete subtopic
GET    /api/tutor/sessions         - List sessions
```

#### Practice (5 endpoints)
```
POST   /api/practice/generate              - Generate questions
POST   /api/practice/submit                - Submit answers
GET    /api/practice/attempts/:subtopic_id - Get attempts
GET    /api/practice/evaluations/:subtopic_id - Get evaluations
GET    /api/practice/mistakes/:subtopic_id - Get mistakes
```

#### Progress (4 endpoints)
```
GET    /api/progress/workflow/:workflow_id - Workflow progress
GET    /api/progress/subtopic/:subtopic_id - Subtopic progress
PUT    /api/progress/subtopic/:subtopic_id - Update progress
GET    /api/progress/summary               - All workflows summary
```

#### Remediation (3 endpoints)
```
POST   /api/remediation/check-readiness/:subtopic_id - Check readiness
POST   /api/remediation/retry-practice/:subtopic_id  - Retry practice
GET    /api/remediation/history/:subtopic_id         - Get history
```

#### Health & Info (3 endpoints)
```
GET    /                           - API information
GET    /health                     - Health check
```

### Authentication
All endpoints except `/health`, `/`, `/api/auth/register`, `/api/auth/login` require:
```
Authorization: Bearer <JWT_TOKEN>
```

### Common Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

### Error Response Format
```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "statusCode": 400
}
```

---

## 🤖 N8n Workflows

### Node 1: Roadmap Generator
**Webhook**: `/webhook/gen-found`  
**LLM**: Azure Foundry Llama-3.3-70B  
**Purpose**: Generate week-by-week learning roadmap

**Input**:
```json
{
  "topic": "TypeScript for Web Development",
  "duration_weeks": 8,
  "difficulty_level": "intermediate"
}
```

**Output**:
```json
{
  "weeks": [
    {
      "week": 1,
      "topic": "TypeScript Basics",
      "subtopics": ["Variables", "Data Types", "Functions"],
      "objectives": ["Understand type system", "Write type-safe code"],
      "estimated_hours": 10
    }
  ]
}
```

### Node 2.0: Tutor Prompt Generator
**Webhook**: `/webhook/tutor-prompt-generator`  
**LLM**: Google Gemini 2.5-flash (via LangChain)  
**Purpose**: Generate dynamic teaching prompts based on user context

**Input**:
```json
{
  "user_profile": {
    "name": "John",
    "level": "beginner",
    "learning_style": "guided",
    "urgency": "medium"
  },
  "current_lesson": {
    "topic": "Variables and Data Types",
    "outcome": "Understand primitive types",
    "roadmap_step": 1
  },
  "mistake_context": []
}
```

**Output**:
```json
{
  "prompt": "You are a beginner-level tutor teaching Variables and Data Types..."
}
```

**Features**:
- Adapts to learning style (Socratic vs Direct)
- Incorporates past mistakes
- Adjusts urgency tone
- Dynamic persona generation

### Node 3: Practice Generator
**Webhook**: `/webhook/practice-generator`  
**LLM**: Azure Foundry Llama-3.3-70B  
**Purpose**: Generate practice questions or quizzes

**Input**:
```json
{
  "topic": "TypeScript Basics",
  "covered_units": ["Variables", "Data Types"],
  "learning_depth": "intermediate",
  "test_mode": "quiz",
  "num_questions": 5
}
```

**Output**:
```json
{
  "type": "quiz",
  "questions": [
    {
      "id": 1,
      "question": "What is the type of 'hello'?",
      "question_type": "multiple_choice",
      "options": ["string", "number", "boolean", "undefined"],
      "correct_option": 0,
      "difficulty": "easy"
    }
  ]
}
```

### Node 4: Evaluator
**Webhook**: `/webhook/evaluator`  
**LLM**: Azure Foundry Llama-3.3-70B  
**Purpose**: Evaluate user answers and provide scores

**Input**:
```json
{
  "topic": "TypeScript Basics",
  "covered_units": ["Variables"],
  "learning_depth": "intermediate",
  "test_mode": "quiz",
  "questions": [
    {
      "id": 1,
      "question": "What is the type of 'hello'?",
      "correct_option": 0
    }
  ],
  "user_answers": [
    {
      "id": 1,
      "answer": 0
    }
  ]
}
```

**Output**:
```json
{
  "score": 5,
  "max_score": 5,
  "results": [
    {
      "id": 1,
      "marks_awarded": 1,
      "max_marks": 1,
      "verdict": "correct"
    }
  ]
}
```

### Node 5: Mistake Analysis
**Webhook**: `/webhook/mistake-analysis`  
**LLM**: Azure Foundry Llama-3.3-70B  
**Purpose**: Analyze error patterns and suggest remediation

**Input**:
```json
{
  "topic": "TypeScript Basics",
  "questions": [...],
  "user_answers": [...]
}
```

**Output**:
```json
{
  "analysis": [
    {
      "id": 1,
      "mistake_type": "conceptual",
      "diagnosis": "Misunderstanding of type inference",
      "revision_focus": "Review how TypeScript infers types automatically"
    }
  ]
}
```

**Mistake Types**:
- `conceptual` - Fundamental misunderstanding
- `misunderstanding` - Confused concepts
- `careless` - Simple mistakes
- `knowledge_gap` - Missing prerequisite knowledge

---

## 🧪 Testing

### Integration Tests

#### 1. N8n Integration Tests
**File**: `backend/tests/n8n-integration.test.ts`  
**Command**: `npm run test:n8n`

**Tests**:
- ✅ Node 1: Roadmap Generator (4-week roadmap)
- ✅ Node 2.0: Tutor Prompt Generator (1281 chars)
- ✅ Node 3: Practice Generator (3 questions)
- ✅ Node 4: Evaluator (1/1 score)
- ✅ Node 5: Mistake Analysis (1 conceptual mistake)

**Results**: 5/5 passing (100%)

#### 2. Sprint 3 Integration Tests
**File**: `backend/tests/sprint3-integration.test.ts`  
**Command**: `npm run test:sprint3`

**Test Flow**:
1. User registration & login
2. Workflow creation
3. Workflow start (roadmap generation)
4. Practice generation
5. Practice submission (66.7% score)
6. Automatic mistake analysis
7. Remediation plan creation
8. Remediation session creation
9. Progress tracking
10. History retrieval

**Results**: 100% success rate

### Manual Testing
- API endpoint testing via Postman/Thunder Client
- N8n workflow testing in n8n UI
- Database query testing via SQLite browser

---

## 🚀 Setup & Installation

### Prerequisites
```bash
- Node.js 18+ 
- npm 8+
- N8n (self-hosted or cloud)
- Google Gemini API key
- Azure Foundry API credentials
```

### Backend Setup

1. **Clone Repository**
```bash
git clone https://github.com/pritha-99/mic_mvp.git
cd mic_mvp/backend
```

2. **Install Dependencies**
```bash
npm install
```

3. **Environment Configuration**
Create `.env` file:
```env
# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=24h

# Database
DATABASE_PATH=../database/mic_mvp.db

# N8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook

# Google Gemini (for Tool Orchestrator & Node 2)
GOOGLE_AI_API_KEY=your-google-ai-api-key

# Azure Foundry (for Nodes 1, 3, 4, 5)
AZURE_FOUNDRY_API_KEY=your-azure-api-key
AZURE_FOUNDRY_ENDPOINT=https://your-endpoint.azure.com
```

4. **Initialize Database**
```bash
npm run db:init
```

5. **Start Development Server**
```bash
npm run dev
```

Server starts at: `http://localhost:3000`

### N8n Setup

1. **Install N8n**
```bash
npm install -g n8n
```

2. **Start N8n**
```bash
n8n start
```

N8n UI: `http://localhost:5678`

3. **Import Workflows**
- Navigate to `n8n` folder
- Import each JSON file:
  - `node-1(roadmap).json`
  - `node-2.0(prompt for tutor).json`
  - `node-3(practice).json`
  - `node-4(evaluator).json`
  - `node-5(mistake analysis).json`

4. **Configure Credentials**
- Google Gemini credentials (Node 2)
- Azure Foundry credentials (Nodes 1, 3, 4, 5)

5. **Activate Workflows**
- Toggle each workflow to "Active"
- Verify webhook URLs match backend configuration

### Testing

```bash
# Run N8n integration tests
npm run test:n8n

# Run Sprint 3 integration tests
npm run test:sprint3

# Run all tests
npm test
```

### Production Deployment

1. **Build**
```bash
npm run build
```

2. **Environment Variables**
- Set production JWT secret
- Configure production database path
- Update N8n webhook URLs

3. **Start Production Server**
```bash
npm start
```

---

## 📊 Development Status

### Sprint Overview

| Sprint | Features | Status | Completion |
|--------|----------|--------|------------|
| **Sprint 1** | Foundation & Auth | ✅ Complete | 100% |
| **Sprint 2** | Core Orchestration | ✅ Complete | 100% |
| **Sprint 3** | Node Execution & Practice | ✅ Complete | 100% |
| **Sprint 4** | Testing & Polish | 🔄 Planned | 0% |

### Completed Features (Sprint 1-3)

#### Backend (100%)
- ✅ Authentication system (JWT + bcrypt)
- ✅ Database schema (10 tables, 9 indexes, 5 triggers)
- ✅ Middleware layer (auth, validation, error, logging)
- ✅ Tool Orchestrator (Google Gemini)
- ✅ Workflow templates (4 templates)
- ✅ Workflow manager (CRUD operations)
- ✅ Workflow executor (sequential execution)
- ✅ Tutor session system
- ✅ Practice generation & submission
- ✅ Evaluation engine
- ✅ Mistake analysis
- ✅ Remediation manager
- ✅ Progress tracking
- ✅ N8n webhook client
- ✅ Integration tests (2 suites)

#### N8n Workflows (100%)
- ✅ Node 1: Roadmap Generator (Azure Llama)
- ✅ Node 2: Tutor Prompt Generator (Google Gemini)
- ✅ Node 3: Practice Generator (Azure Llama)
- ✅ Node 4: Evaluator (Azure Llama)
- ✅ Node 5: Mistake Analysis (Azure Llama)

#### Documentation (100%)
- ✅ API Documentation (38 endpoints)
- ✅ N8n Setup Guide
- ✅ N8n Import Steps
- ✅ Quick Start Guide
- ✅ Backend Implementation Plan
- ✅ Sprint Status Reports
- ✅ Architecture Overview
- ✅ This comprehensive documentation

### Remaining Work (Sprint 4)

#### Testing & Polish (Planned)
- [ ] End-to-end workflow testing
- [ ] Performance optimization
- [ ] Error handling improvements
- [ ] Load testing
- [ ] Security audit
- [ ] Code cleanup
- [ ] Final documentation review

#### Frontend (Not Started)
- [ ] Next.js application setup
- [ ] UI components (shadcn/ui)
- [ ] Authentication flow
- [ ] Workflow creation interface
- [ ] Chat interface for tutor
- [ ] Practice interface
- [ ] Progress dashboard
- [ ] Responsive design

#### Deployment (Not Started)
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Production environment setup
- [ ] Monitoring & logging setup
- [ ] Backup strategy

### Key Metrics

**Code Statistics**:
- Total Backend Files: 25+
- Total Lines of Code: ~5,000+
- API Endpoints: 38
- Database Tables: 10
- N8n Workflows: 5
- Test Suites: 2
- Test Coverage: Critical paths tested

**Development Time**:
- Sprint 1: 2 days
- Sprint 2: 2 days
- Sprint 3: 2 days
- Total: 6 days

---

## 🎯 Next Steps

### Immediate (Sprint 4)
1. Complete integration testing
2. Fix any remaining bugs
3. Performance optimization
4. Security hardening
5. Documentation finalization

### Short-term (Frontend)
1. Next.js project setup
2. Authentication pages
3. Workflow creation UI
4. Chat interface
5. Practice interface
6. Progress dashboard

### Medium-term (Enhancements)
1. Redis caching
2. Rate limiting
3. Email notifications
4. File upload support
5. Analytics dashboard
6. Admin panel

### Long-term (Scale)
1. Multi-language support
2. Mobile apps
3. Collaborative learning
4. Gamification
5. VR/AR integration
6. Institutional partnerships

---

## 📝 Notes

### Design Decisions

1. **SQLite over PostgreSQL**: Simpler setup for MVP, easier deployment
2. **N8n for workflows**: Visual workflow editor, easier to modify AI prompts
3. **JWT Authentication**: Stateless, scalable, industry standard
4. **Google Gemini + Azure Llama**: Best of both worlds (speed + quality)
5. **TypeScript**: Type safety, better DX, fewer runtime errors
6. **Express over NestJS**: Simpler, lighter, faster for MVP

### Known Limitations

1. **No caching**: Every request hits database/LLM
2. **No rate limiting**: Open to abuse
3. **No real-time updates**: Need polling or WebSocket
4. **Single-user workflows**: No collaboration features
5. **English only**: No i18n support
6. **Basic error handling**: Need more granular error types
7. **No file uploads**: Can't upload learning materials
8. **No email**: Registration/password reset manual

### Future Improvements

1. Add Redis for session/cache
2. Implement WebSocket for real-time updates
3. Add rate limiting with express-rate-limit
4. Implement email service (SendGrid/AWS SES)
5. Add file upload (AWS S3/Cloudinary)
6. Create admin dashboard
7. Add analytics (Mixpanel/Amplitude)
8. Implement A/B testing
9. Add monitoring (Sentry/DataDog)
10. Create mobile apps

---

## 📞 Support & Contact

**Repository**: https://github.com/pritha-99/mic_mvp  
**Branch**: pritha  
**Project**: Microsoft Imagine Cup MVP  
**Status**: Active Development  

**Documentation Files**:
- `PROJECT_DOCUMENTATION.md` (this file)
- `API_DOCUMENTATION.md`
- `N8N_SETUP_GUIDE.md`
- `N8N_IMPORT_STEPS.md`
- `QUICK_START.md`
- `BACKEND_IMPLEMENTATION_PLAN.md`
- `ARCHITECTURE_OVERVIEW.md`
- `SPRINT_STATUS_REPORT.md`

---

**Last Updated**: January 3, 2026  
**Version**: 1.0.0  
**Progress**: Sprint 1-3 Complete (75% MVP)  
**Next Milestone**: Sprint 4 - Testing & Polish
