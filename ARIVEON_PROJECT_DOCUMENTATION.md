# Ariveon - AI-Driven Adaptive Learning Platform

## Complete Technical Documentation

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Database Design](#database-design)
5. [Backend Implementation](#backend-implementation)
6. [AI Integration & Workflows](#ai-integration--workflows)
7. [API Reference](#api-reference)
8. [Authentication & Security](#authentication--security)
9. [Frontend Implementation](#frontend-implementation)
10. [Setup & Configuration](#setup--configuration)

---

## Project Overview

### Purpose

Ariveon is an intelligent learning platform that creates personalized educational experiences by combining AI-driven content generation, adaptive tutoring, and intelligent progress tracking. The system analyzes student performance in real-time and automatically adjusts the learning path to maximize understanding and retention.

### Core Problem Solved

Traditional learning platforms use static, one-size-fits-all approaches that don't adapt to individual learning styles, pace, or knowledge gaps. Ariveon addresses this by:

- Generating custom learning roadmaps based on user goals and constraints
- Adapting teaching methodology to individual learning preferences
- Automatically detecting knowledge gaps and creating remediation workflows
- Providing real-time feedback and progress tracking with confidence scoring

### Key Capabilities

1. **Dynamic Workflow Generation**: AI analyzes natural language learning goals and creates structured learning paths
2. **Adaptive Tutoring**: Teaching style adjusts between Socratic questioning and direct explanation based on user preferences
3. **Intelligent Practice**: Auto-generates contextual quizzes and exercises based on covered material
4. **Mistake Analysis**: Identifies error patterns and root causes of misconceptions
5. **Automatic Remediation**: Creates targeted re-teaching workflows when performance drops below thresholds
6. **Progress Tracking**: Real-time confidence scoring and completion tracking across all learning materials

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
│          React + TypeScript + Tailwind CSS                   │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API (HTTP/JSON)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                 BACKEND (Express.js)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth System  │  │  Tool        │  │  Workflow    │      │
│  │ (JWT)        │  │  Orchestrator│  │  Manager     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Tutor System │  │  Practice    │  │  Remediation │      │
│  │              │  │  Engine      │  │  Manager     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────┬───────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         ▼                               ▼
┌──────────────────┐            ┌──────────────────┐
│ SQLite Database  │            │  N8n Workflows   │
│  10 Tables       │            │  5 AI Nodes      │
│  Normalized      │            │  LLM Integration │
└──────────────────┘            └──────────────────┘
```

### Component Layers

#### 1. Presentation Layer (Frontend)
- **Framework**: Next.js 14+ with App Router
- **UI Components**: shadcn/ui component library
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: React Context API
- **API Communication**: Axios with interceptors for auth

#### 2. Application Layer (Backend)
- **API Server**: Express.js with TypeScript
- **Authentication**: JWT-based with bcrypt password hashing
- **Workflow Orchestration**: Custom execution engine
- **Business Logic**: Modular service layer
- **Middleware**: Auth verification, validation, error handling, logging

#### 3. AI Processing Layer (N8n)
- **Workflow Engine**: N8n for AI task orchestration
- **LLM Integration**: Google Gemini and Azure Foundry Llama
- **Node Types**: 5 specialized AI processing nodes
- **Webhook Communication**: RESTful integration with backend

#### 4. Data Layer
- **Database**: SQLite with better-sqlite3 driver
- **Schema**: 10 normalized tables with foreign keys
- **Indexing**: 9 performance-optimized indexes
- **Triggers**: 5 automatic timestamp update triggers

---

## Technology Stack

### Backend Technologies

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Runtime** | Node.js | 18+ | JavaScript execution environment |
| **Framework** | Express.js | 4.x | Web application framework |
| **Language** | TypeScript | 4.5+ | Type-safe development |
| **Database** | SQLite | 3.x | Embedded relational database |
| **DB Driver** | better-sqlite3 | Latest | Synchronous SQLite bindings |
| **Auth** | jsonwebtoken | Latest | JWT token generation |
| **Password** | bcrypt | Latest | Password hashing (10 rounds) |
| **Validation** | Zod | Latest | Schema validation |
| **Logging** | Winston | Latest | Structured logging |
| **HTTP Client** | Axios | 1.6+ | External API requests |
| **Dev Runner** | tsx | Latest | TypeScript execution |
| **Dev Watcher** | nodemon | Latest | Auto-restart on changes |

### AI & Workflow Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Tool Orchestrator** | Google Gemini 2.5-flash | Workflow generation from natural language |
| **Tutor Prompt Gen** | Google Gemini 2.5-flash | Dynamic system prompt creation |
| **Roadmap Generator** | Azure Foundry Llama-3.3-70B | Structured learning path creation |
| **Practice Generator** | Azure Foundry Llama-3.3-70B | Question generation |
| **Evaluator** | Azure Foundry Llama-3.3-70B | Answer scoring and feedback |
| **Mistake Analyzer** | Azure Foundry Llama-3.3-70B | Error pattern identification |
| **Workflow Engine** | N8n (self-hosted) | AI task orchestration |
| **LLM Framework** | LangChain | LLM integration layer |

### Frontend Technologies

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Framework** | Next.js 14+ | React framework with SSR |
| **UI Library** | React 18+ | Component-based UI |
| **Styling** | Tailwind CSS | Utility-first CSS |
| **Components** | shadcn/ui | Pre-built accessible components |
| **State** | React Context / Zustand | Application state management |
| **Type Safety** | TypeScript | Type checking |
| **HTTP** | Axios | API communication |

---

## Database Design

### Schema Overview

The database consists of 10 normalized tables with proper foreign key relationships, indexes, and triggers.

### Table Definitions

#### 1. users
Stores user account information and learning preferences.

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  level TEXT CHECK(level IN ('school', 'college', 'professional', 'hobbyist')),
  learning_style TEXT CHECK(learning_style IN ('visual', 'auditory', 'kinesthetic', 'reading-writing')),
  preferred_mode TEXT CHECK(preferred_mode IN ('guided', 'exploratory', 'mixed')),
  urgency TEXT CHECK(urgency IN ('low', 'medium', 'high')),
  learning_preferences TEXT -- JSON: detailed preferences
);
```

**Indexes**: `idx_users_email`

#### 2. workflows
Main workflow definitions containing learning paths.

```sql
CREATE TABLE workflows (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_intent TEXT NOT NULL,
  topic TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'failed')),
  current_node_index INTEGER DEFAULT 0,
  roadmap TEXT, -- JSON: generated roadmap
  generated_by TEXT DEFAULT 'tool_orchestrator',
  workflow_metadata TEXT, -- JSON: orchestrator output
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_workflows_user_id`, `idx_workflows_status`

#### 3. workflow_nodes
Individual nodes within workflows (steps in learning process).

```sql
CREATE TABLE workflow_nodes (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  node_type TEXT NOT NULL CHECK(node_type IN ('roadmap', 'tutor', 'practice', 'evaluator', 'mistake_analysis')),
  sequence_order INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'failed', 'skipped')),
  input_data TEXT, -- JSON
  output_data TEXT, -- JSON
  error_message TEXT,
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_workflow_nodes_workflow_id`, `idx_workflow_nodes_status`

#### 4. subtopics
Individual learning units within a roadmap.

```sql
CREATE TABLE subtopics (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  name TEXT NOT NULL,
  week INTEGER NOT NULL,
  concepts TEXT, -- JSON array
  objectives TEXT, -- JSON array
  difficulty TEXT CHECK(difficulty IN ('easy', 'medium', 'hard')),
  sequence_order INTEGER NOT NULL,
  completed BOOLEAN DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_subtopics_workflow_id`

#### 5. progress
Tracks user progress on each subtopic.

```sql
CREATE TABLE progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  subtopic_id TEXT NOT NULL,
  status TEXT DEFAULT 'not_started' CHECK(status IN ('not_started', 'in_progress', 'completed', 'struggling')),
  confidence_score INTEGER DEFAULT 0 CHECK(confidence_score >= 0 AND confidence_score <= 100),
  time_spent_seconds INTEGER DEFAULT 0,
  last_accessed TEXT,
  completed_at TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE,
  UNIQUE(user_id, workflow_id, subtopic_id)
);
```

**Indexes**: `idx_progress_user_workflow`, `idx_progress_subtopic`

#### 6. tutor_sessions
Conversation sessions between user and AI tutor.

```sql
CREATE TABLE tutor_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  subtopic_id TEXT NOT NULL,
  conversation_history TEXT, -- JSON array
  subtopic_completed BOOLEAN DEFAULT 0,
  teaching_mode TEXT CHECK(teaching_mode IN ('socratic', 'direct', 'mixed')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_tutor_sessions_user_id`, `idx_tutor_sessions_subtopic_id`

#### 7. practice_attempts
User attempts at practice questions and quizzes.

```sql
CREATE TABLE practice_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  subtopic_id TEXT NOT NULL,
  questions TEXT NOT NULL, -- JSON array
  user_answers TEXT NOT NULL, -- JSON array
  attempt_number INTEGER NOT NULL,
  time_taken_seconds INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_practice_attempts_subtopic_id`

#### 8. evaluations
Scoring and feedback on practice attempts.

```sql
CREATE TABLE evaluations (
  id TEXT PRIMARY KEY,
  practice_attempt_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  subtopic_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage REAL NOT NULL,
  results TEXT NOT NULL, -- JSON array
  overall_feedback TEXT,
  strengths TEXT, -- JSON array
  weaknesses TEXT, -- JSON array
  suggestions TEXT, -- JSON array
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (practice_attempt_id) REFERENCES practice_attempts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_evaluations_practice_attempt_id`, `idx_evaluations_subtopic_id`

#### 9. mistake_analyses
Detailed analysis of errors and misconceptions.

```sql
CREATE TABLE mistake_analyses (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  subtopic_id TEXT NOT NULL,
  mistake_patterns TEXT, -- JSON array
  root_causes TEXT, -- JSON array
  conceptual_gaps TEXT, -- JSON array
  remediation_plan TEXT, -- JSON object
  priority TEXT CHECK(priority IN ('low', 'medium', 'high', 'critical')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);
```

**Indexes**: `idx_mistake_analyses_subtopic_id`

#### 10. node_transitions
Tracks workflow progression between nodes.

```sql
CREATE TABLE node_transitions (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  from_node_type TEXT,
  to_node_type TEXT NOT NULL,
  trigger_reason TEXT,
  transition_data TEXT, -- JSON
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

### Automatic Triggers

Five triggers automatically update `updated_at` timestamps:

1. `update_users_timestamp` - Updates `users.updated_at` on row update
2. `update_workflows_timestamp` - Updates `workflows.updated_at` on row update
3. `update_progress_timestamp` - Updates `progress.updated_at` on row update
4. `update_tutor_sessions_timestamp` - Updates `tutor_sessions.updated_at` on row update
5. `update_subtopics_timestamp` - Updates `subtopics.updated_at` on row update

---

## Backend Implementation

### Project Structure

```
backend/
├── server.ts                      # Express application entry point
├── .env                           # Environment variables
│
├── config/
│   └── system-prompt.json         # Base AI tutor system prompt
│
├── database/
│   ├── schema.sql                 # Complete database schema
│   ├── db.ts                      # SQLite connection singleton
│   ├── init.ts                    # Database initialization
│   └── migrations/                # Schema migration scripts
│
├── middleware/
│   ├── auth.middleware.ts         # JWT verification middleware
│   ├── error.middleware.ts        # Global error handler
│   └── validation.middleware.ts   # Zod schema validation
│
├── lib/
│   ├── auth/
│   │   ├── jwt.ts                 # Token generation/verification
│   │   └── password.ts            # Password hashing utilities
│   │
│   ├── orchestrator/
│   │   ├── tool-orchestrator.ts   # AI workflow generator (Node 0)
│   │   └── workflow-templates.ts  # Pre-defined workflow templates
│   │
│   ├── workflow/
│   │   ├── workflow-manager.ts    # CRUD operations
│   │   ├── workflow-executor.ts   # Sequential execution engine
│   │   └── remediation-manager.ts # Remediation logic
│   │
│   ├── n8n/
│   │   └── webhook-client.ts      # N8n webhook integration
│   │
│   └── nodes/
│       └── node-contracts.ts      # TypeScript interfaces
│
├── routes/
│   ├── auth.routes.ts             # Authentication endpoints
│   ├── workflow.routes.ts         # Workflow management
│   ├── tutor.routes.ts            # Tutor session management
│   ├── practice.routes.ts         # Practice generation/submission
│   ├── progress.routes.ts         # Progress tracking
│   └── remediation.routes.ts      # Remediation endpoints
│
├── types/
│   ├── user.types.ts              # User-related types
│   ├── workflow.types.ts          # Workflow-related types
│   ├── progress.types.ts          # Progress tracking types
│   └── session.types.ts           # Session types
│
└── utils/
    └── logger.ts                  # Winston logger configuration
```

### Core Components

#### 1. Authentication System

**JWT Token Management**:
- Token generation with 24-hour expiry
- Secure token verification
- Bearer token authentication

**Password Security**:
- bcrypt hashing with 10 rounds
- Secure password comparison
- No plain text storage

**Authentication Middleware**:
- Protects all authenticated routes
- Validates JWT tokens
- Injects user ID into request context

#### 2. Tool Orchestrator (Node 0)

**Purpose**: Analyzes natural language learning goals and generates personalized workflow structures.

**Key Features**:
- Uses Google Gemini 2.5-flash for intent analysis
- Intelligently selects which nodes to include
- Determines learning mode, difficulty, and duration
- Provides rationale for decisions
- Lazy initialization to prevent startup crashes
- Fallback to template if LLM fails

**Example Output**:
```json
{
  "topic": "React Hooks Mastery",
  "learningMode": "guided",
  "estimatedWeeks": 4,
  "difficultyLevel": "intermediate",
  "nodes": [
    { "type": "roadmap", "order": 1 },
    { "type": "tutor", "order": 2 },
    { "type": "practice", "order": 3 },
    { "type": "evaluator", "order": 4 },
    { "type": "mistake_analysis", "order": 5 }
  ],
  "rationale": "Comprehensive path for intermediate learner..."
}
```

#### 3. Workflow Manager

**CRUD Operations**:
- Create new workflows
- Get workflow by ID with ownership check
- List user's workflows with pagination
- Update workflow status
- Update current node
- Save generated roadmap
- Delete workflow (cascades to related tables)

#### 4. Workflow Executor

**Purpose**: Manages sequential execution of workflow nodes.

**Execution Flow**:
1. Get workflow and validate ownership
2. Update status to 'in_progress'
3. Execute Node 1 (Roadmap Generator)
4. Parse and store subtopics
5. Initialize progress records
6. Mark workflow as ready for tutor phase

#### 5. N8n Webhook Client

**Integration Points**:
- Node 1: Generate learning roadmap
- Node 2: Generate tutor system prompt
- Node 3: Generate practice questions
- Node 4: Evaluate answers
- Node 5: Analyze mistakes

**Features**:
- 60-second timeout for LLM calls
- Automatic retry on network failure
- Structured error logging
- Response validation
- Fallback handling

#### 6. Tutor Session Manager

**Session Lifecycle**:
- Create new tutor session with AI-generated system prompt
- Update session with user messages and get AI responses
- Complete subtopic and check for workflow transition

**Tutor System Prompt Generation**:
- Calls N8n Node 2.0 (Tutor Prompt Generator)
- Analyzes subtopic content, user preferences, and knowledge level
- Generates contextual system prompt (500-1500 characters)
- Adapts teaching style dynamically (Socratic vs Direct)

#### 7. Practice System

**Practice Generation**:
- Generates questions based on covered material
- Supports multiple question types: MCQ, Short Answer, Code
- Difficulty-based question selection
- Quiz vs Practice modes

**Practice Submission & Evaluation**:
- Evaluates user answers using AI (Node 4)
- Provides detailed feedback per question
- Calculates overall score and confidence
- Triggers remediation if score < 70%
- Auto-creates remediation session if needed

#### 8. Remediation Manager

**Remediation Strategies**:

1. **Reteach** (score < 40%)
   - Complete re-teaching of the subtopic
   - Covers all core concepts again

2. **Concept Review** (conceptual mistakes)
   - Targeted review of specific misconceptions
   - Focuses on identified conceptual gaps

3. **Tutor Session** (multiple mistake types)
   - Interactive clarification session
   - Addresses specific error patterns

4. **Practice More** (minor mistakes)
   - Additional practice questions
   - No tutor intervention needed

**Readiness Criteria**:
- Minimum 2 remediation tutor messages
- Confidence score ≥ 60%
- AI-based recommendation

#### 9. Progress Tracker

**Tracking Levels**:
- Workflow-level progress with statistics
- Subtopic-level detailed progress
- All workflows summary

**Status Updates**:
- `not_started` → Initial state
- `in_progress` → First tutor message or practice attempt
- `completed` → Evaluation score ≥ 70%
- `struggling` → Evaluation score < 40%

**Confidence Score Calculation**:
- Based on practice evaluation percentage
- Updated after each evaluation
- Range: 0-100

---

## AI Integration & Workflows

### N8n Workflow Architecture

N8n serves as the AI processing layer, orchestrating LLM calls and data transformation. Each node is a self-contained workflow with specific responsibilities.

### Node Implementations

#### Node 1: Roadmap Generator

**Webhook**: `POST http://localhost:5678/webhook/gen-found`

**LLM**: Azure Foundry Llama-3.3-70B-Instruct

**Purpose**: Generates structured learning roadmaps

**Input**:
```json
{
  "topic": "Compiler Design",
  "level": "college",
  "duration_weeks": 8,
  "learning_style": "guided",
  "urgency": "medium"
}
```

**Output**:
```json
{
  "weeks": [
    {
      "week": 1,
      "topic": "Introduction to Compilers",
      "subtopics": ["What is a Compiler", "Phases of Compilation"],
      "objectives": ["Understand compilation process"],
      "outcomes": ["Can explain compiler architecture"],
      "difficulty": "easy"
    }
  ]
}
```

#### Node 2.0: Tutor Prompt Generator

**Webhook**: `POST http://localhost:5678/webhook/tutor-prompt-generator`

**LLM**: Google Gemini 2.5-flash

**Purpose**: Creates adaptive system prompts for AI tutor

**Characteristics**:
- Length: 500-1500 characters
- Adapts to learning style (visual/auditory/kinesthetic/reading-writing)
- Adjusts teaching mode (Socratic vs Direct)
- Incorporates previous knowledge
- Sets appropriate difficulty level

#### Node 3: Practice Generator

**Webhook**: `POST http://localhost:5678/webhook/practice-generator`

**LLM**: Azure Foundry Llama-3.3-70B-Instruct

**Purpose**: Generates practice questions and quizzes

**Question Types**:
1. **MCQ** (Multiple Choice) - 4 options, single correct answer
2. **Short Answer** - Open-ended, 2-3 sentences
3. **Code** - Programming challenge with test cases

#### Node 4: Evaluator

**Webhook**: `POST http://localhost:5678/webhook/evaluator`

**LLM**: Azure Foundry Llama-3.3-70B-Instruct

**Purpose**: Evaluates user answers and provides feedback

**Evaluation Criteria**:
- **MCQ**: Binary (100% or 0%)
- **Short Answer**: Semantic similarity (0-100%)
- **Code**: Test case pass rate + quality (0-100%)

**Output**:
- Score per question
- Overall score and percentage
- Detailed feedback
- Strengths and weaknesses
- Improvement suggestions

#### Node 5: Mistake Analysis

**Webhook**: `POST http://localhost:5678/webhook/mistake-analysis`

**LLM**: Azure Foundry Llama-3.3-70B-Instruct

**Purpose**: Analyzes errors and creates remediation plans

**Analysis Dimensions**:
1. **Mistake Patterns**: What types of errors occurred
2. **Root Causes**: Why the mistakes happened
3. **Conceptual Gaps**: Missing knowledge areas
4. **Careless Mistakes**: Simple errors vs deep misunderstandings
5. **Severity**: Impact of gaps (low/medium/high/critical)
6. **Prerequisite Topics**: What needs to be learned first
7. **Remediation Strategy**: How to address the issues

### AI Model Selection Strategy

**Google Gemini 2.5-flash** (Nodes 0 & 2.0):
- Fast response time (<2s)
- Excellent at intent understanding
- Cost-effective for frequent calls
- Used for workflow generation and prompt creation

**Azure Foundry Llama-3.3-70B-Instruct** (Nodes 1, 3, 4, 5):
- Superior reasoning for educational content
- Better structured output
- More detailed evaluations
- Used for roadmap, practice, evaluation, and analysis

---

## API Reference

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "John Doe",
  "level": "college",
  "learning_style": "visual",
  "preferred_mode": "guided",
  "urgency": "medium"
}
```

**Response (201)**:
```json
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST /api/auth/login
Authenticate and receive JWT token.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200)**:
```json
{
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### GET /api/auth/me
Get current authenticated user.

**Headers**: `Authorization: Bearer <token>`

**Response (200)**:
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "learning_preferences": { ... }
}
```

### Workflow Endpoints

#### POST /api/workflows/generate
Generate a new learning workflow using AI.

**Request**:
```json
{
  "user_intent": "I want to learn React.js",
  "preferences": {
    "level": "beginner",
    "duration_weeks": 8
  }
}
```

**Response (201)**:
```json
{
  "workflow": {
    "id": "workflow-uuid",
    "topic": "React.js Web Development",
    "status": "pending"
  },
  "generation": {
    "learningMode": "guided",
    "estimatedWeeks": 8,
    "nodeCount": 5
  }
}
```

#### POST /api/workflows/:id/start
Start workflow execution (generates roadmap).

**Response (200)**:
```json
{
  "workflow": {
    "status": "in_progress",
    "roadmap": { ... }
  },
  "subtopics": [...],
  "message": "Workflow started with 24 subtopics"
}
```

#### GET /api/workflows
List all workflows for authenticated user.

**Query**: `?limit=10&offset=0`

**Response (200)**:
```json
{
  "workflows": [...],
  "total": 5
}
```

#### GET /api/workflows/:id
Get workflow details.

**Response (200)**:
```json
{
  "id": "workflow-uuid",
  "topic": "React.js",
  "status": "in_progress",
  "roadmap": { ... }
}
```

### Tutor Endpoints

#### POST /api/tutor/session
Create a new tutor session.

**Request**:
```json
{
  "workflow_id": "workflow-uuid",
  "subtopic_id": "subtopic-uuid",
  "initial_message": "Let's learn about React hooks"
}
```

**Response (201)**:
```json
{
  "session_id": "session-uuid",
  "system_prompt": "You are teaching...",
  "tutor_response": "Great! Let's start...",
  "conversation_history": [...]
}
```

#### PUT /api/tutor/session/:id
Send message to tutor.

**Request**:
```json
{
  "user_message": "What is useState?"
}
```

**Response (200)**:
```json
{
  "tutor_response": "useState is a React Hook...",
  "conversation_history": [...]
}
```

#### POST /api/tutor/session/:id/complete-subtopic
Mark subtopic as completed.

**Response (200)**:
```json
{
  "success": true,
  "completedSubtopicsCount": 3,
  "readyForTransition": true,
  "nextNodeType": "practice"
}
```

### Practice Endpoints

#### POST /api/practice/generate
Generate practice questions.

**Request**:
```json
{
  "workflow_id": "workflow-uuid",
  "topic": "React Hooks",
  "covered_units": ["useState", "useEffect"],
  "test_mode": "quiz",
  "num_questions": 5
}
```

**Response (201)**:
```json
{
  "practice_attempt_id": "attempt-uuid",
  "questions": [...]
}
```

#### POST /api/practice/submit
Submit practice answers for evaluation.

**Request**:
```json
{
  "workflow_id": "workflow-uuid",
  "subtopic_id": "subtopic-uuid",
  "practice_attempt_id": "attempt-uuid",
  "questions": [...],
  "answers": [...],
  "time_taken_seconds": 300
}
```

**Response (200)**:
```json
{
  "evaluation_id": "eval-uuid",
  "score": 4,
  "percentage": 80,
  "results": [...],
  "overall_feedback": "Good work!",
  "strengths": [...],
  "weaknesses": [...],
  "suggestions": [...],
  "mistake_analysis": { ... },  // If score < 70%
  "remediation_session": { ... } // If remediation triggered
}
```

### Progress Endpoints

#### GET /api/progress/workflow/:workflow_id
Get progress for all subtopics in workflow.

**Response (200)**:
```json
{
  "progress": [...],
  "statistics": {
    "total_subtopics": 24,
    "completed": 5,
    "completion_percentage": 20.8,
    "average_confidence": 72
  }
}
```

#### GET /api/progress/subtopic/:subtopic_id
Get detailed progress for specific subtopic.

**Response (200)**:
```json
{
  "progress": {
    "status": "completed",
    "confidence_score": 85
  },
  "tutor_sessions": [...],
  "practice_statistics": { ... },
  "latest_evaluation": { ... }
}
```

#### PUT /api/progress/subtopic/:subtopic_id
Update progress manually.

**Request**:
```json
{
  "status": "in_progress",
  "confidence_score": 65
}
```

### Remediation Endpoints

#### POST /api/remediation/check-readiness/:subtopic_id
Check if user is ready to retry practice.

**Response (200)**:
```json
{
  "isReady": false,
  "currentState": {
    "messageCount": 1,
    "confidenceLevel": 45
  },
  "requirements": {
    "minMessages": 2,
    "minConfidence": 60
  },
  "recommendation": "Continue tutoring..."
}
```

#### POST /api/remediation/retry-practice/:subtopic_id
Authorize practice retry.

**Response (200)**:
```json
{
  "can_retry": true,
  "previous_attempts": 2,
  "latest_score": 40
}
```

#### GET /api/remediation/history/:subtopic_id
Get remediation history for subtopic.

**Response (200)**:
```json
{
  "mistake_analyses": [...],
  "remediation_sessions": [...],
  "practice_timeline": [...],
  "improvement_trend": 35
}
```

---

## Authentication & Security

### JWT Implementation

**Token Structure**:
- Algorithm: HS256
- Expiry: 24 hours
- Payload: `{ userId: string }`

**Token Lifecycle**:
1. User logs in with credentials
2. Backend verifies password (bcrypt)
3. JWT generated and returned
4. Client stores token
5. Token included in Authorization header
6. Backend verifies on each request
7. Token expires after 24 hours

### Security Features

- **Password Hashing**: bcrypt with 10 rounds
- **Token Secret**: Environment variable
- **Protected Routes**: JWT verification required
- **Ownership Verification**: user_id checked in queries
- **SQL Injection Prevention**: Parameterized queries
- **CORS**: Configured origin restrictions
- **Cascade Deletes**: Data consistency

### Middleware Chain

1. CORS Middleware
2. Body Parser
3. Auth Middleware (JWT verification)
4. Validation Middleware (Zod schemas)
5. Route Handler
6. Error Middleware

---

## Frontend Implementation

### Technology Choices

**Framework**: Next.js 14+ with App Router
- Server-side rendering
- File-based routing
- Built-in optimization

**UI Library**: shadcn/ui
- Accessible components
- Customizable with Tailwind
- TypeScript support

**Styling**: Tailwind CSS
- Utility-first approach
- Responsive design
- Dark mode support

### Application Structure

```
adaptive-learning-platform/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   ├── workflows/
│   │   ├── page.tsx
│   │   ├── [id]/page.tsx
│   │   └── create/page.tsx
│   ├── learn/
│   │   └── [subtopic_id]/page.tsx
│   ├── practice/
│   │   └── page.tsx
│   ├── progress/
│   │   └── page.tsx
│   └── remediation/
│       └── [subtopic_id]/page.tsx
│
├── components/
│   ├── auth/
│   │   └── protected-route.tsx
│   ├── dashboard/
│   │   └── sidebar.tsx
│   ├── workflow/
│   ├── tutor/
│   ├── practice/
│   └── ui/ (shadcn components)
│
├── lib/
│   ├── api-client.ts
│   ├── utils.ts
│   └── stores/
│
└── context/
    └── auth-context.tsx
```

### Key Features

#### 1. Authentication
- JWT-based authentication
- Protected routes with middleware
- Auto-redirect to login
- Token stored in localStorage

#### 2. Workflow Management
- Create workflows with natural language
- View workflow roadmaps
- Track progress visually
- Navigate to learning modules

#### 3. Tutor Interface
- Real-time chat with AI tutor
- Message history persistence
- Markdown rendering for code
- Subtopic completion tracking

#### 4. Practice System
- Question display with multiple formats
- Answer submission
- Real-time evaluation
- Detailed feedback display

#### 5. Progress Tracking
- Visual progress indicators
- Confidence score display
- Time tracking
- Statistics dashboard

#### 6. Remediation Flow
- Mistake analysis display
- Remediation session creation
- Readiness checking
- Retry authorization

### State Management

**Auth Context**:
- User authentication state
- Login/logout functions
- Token management

**API Client**:
- Axios instance with interceptors
- Auto-attach JWT token
- Error handling
- Response transformation

### UI Components

**shadcn/ui components used**:
- Button, Card, Input, Textarea
- Dialog, AlertDialog, Sheet
- Accordion, Tabs, Badge
- Progress, Separator
- Toast notifications

---

## Setup & Configuration

### Backend Setup

#### 1. Environment Variables

Create `.env` file in `backend/` directory:

```env
# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key

# Session Secret
SESSION_SECRET=random_secure_string

# N8n Webhook URL
N8N_WEBHOOK_URL=http://localhost:5678/webhook

# Model Configuration
GEMINI_MODEL=gemini-2.5-flash
MAX_TOKENS=8192
TEMPERATURE=0.7

# Server Port
PORT=3001
```

#### 2. Install Dependencies

```bash
cd backend
npm install
```

#### 3. Initialize Database

```bash
npm run db:init
```

This creates SQLite database with schema and triggers.

#### 4. Start Backend Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

### Frontend Setup

#### 1. Install Dependencies

```bash
cd adaptive-learning-platform
pnpm install
```

#### 2. Configure API URL

Update `lib/api-client.ts`:

```typescript
const API_BASE_URL = 'http://localhost:3001/api';
```

#### 3. Start Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000`

### N8n Setup

#### 1. Install N8n

```bash
npm install -g n8n
```

#### 2. Start N8n

```bash
n8n start
```

Visit `http://localhost:5678`

#### 3. Import Workflows

Import the 5 workflow JSON files from `n8n/` directory:
1. `node-1(roadmap).json`
2. `node-2.0(prompt for tutor).json`
3. `node-3(practice).json`
4. `node-4(evaluator).json`
5. `node-5(mistake analysis).json`

#### 4. Configure API Keys

In each workflow, update:
- Google Gemini API credentials
- Azure Foundry API credentials

#### 5. Activate Workflows

Ensure all 5 workflows are active and listening on webhooks.

### Database Management

#### View Database

```bash
cd backend
sqlite3 database.db
```

#### Run Migrations

```bash
npm run db:migrate
```

#### Reset Database

```bash
rm database.db
npm run db:init
```

### Testing

#### Run Backend Tests

```bash
cd backend
npm test
```

#### Test N8n Integration

```bash
npm run test:integration
```

---

## Key Implementation Details

### Workflow Execution Flow

1. **User Input** → Natural language learning goal
2. **Tool Orchestrator** → Analyzes intent, generates workflow structure
3. **Workflow Creation** → Saves to database with "pending" status
4. **Roadmap Generation** → Calls N8n Node 1, creates subtopics
5. **Progress Initialization** → Creates progress records for all subtopics
6. **Tutor Phase** → User learns each subtopic via AI tutor
7. **Practice Phase** → After completing subtopics, generates questions
8. **Evaluation** → AI evaluates answers, provides feedback
9. **Remediation** → If score < 70%, creates targeted remediation
10. **Completion** → All subtopics completed, workflow marked "completed"

### Remediation Trigger Logic

```
IF evaluation_score < 70% THEN
  1. Call Node 5 (Mistake Analysis)
  2. Identify mistake patterns and root causes
  3. Determine remediation strategy:
     - score < 40% → "reteach"
     - conceptual_gaps.length > 0 → "concept_review"
     - mistake_patterns.length > 2 → "tutor_session"
     - default → "practice_more"
  4. Create remediation tutor session (if strategy requires)
  5. Set readiness criteria (min 2 messages, 60% confidence)
  6. Update progress status to "struggling"
END IF
```

### Progress Calculation

```
Confidence Score = Last Evaluation Percentage (0-100)

Status Transitions:
  not_started → (first tutor message) → in_progress
  in_progress → (evaluation ≥ 70%) → completed
  in_progress → (evaluation < 40%) → struggling
  struggling → (remediation + retry ≥ 70%) → completed

Workflow Completion % = (completed_subtopics / total_subtopics) * 100
```

### AI Prompt Engineering

**Tutor System Prompt Template**:
```
You are teaching {{subtopic_name}} to a {{level}} learner who prefers {{learning_style}} explanations.

Teaching Mode: {{teaching_mode}}
- Socratic: Guide discovery through questions
- Direct: Provide clear explanations with examples

Previous Knowledge: {{previous_subtopics}}
Current Understanding: {{confidence_score}}/100

Focus Areas:
{{concepts}}

Learning Objectives:
{{objectives}}

Adapt your responses to the learner's style and pace.
```

---

## Performance Considerations

### Database Optimization

- **Indexes**: 9 indexes on frequently queried columns
- **Foreign Keys**: Cascading deletes for data integrity
- **Normalized Schema**: Reduces data redundancy
- **SQLite**: Fast for read-heavy workloads

### API Optimization

- **Pagination**: Limit/offset for large result sets
- **Selective Loading**: Only fetch needed data
- **Connection Pooling**: Reuse database connections
- **Caching**: Consider Redis for session data (future)

### AI Call Optimization

- **Lazy Loading**: Gemini client initialized on first use
- **Timeouts**: 60s limit prevents hanging requests
- **Error Handling**: Graceful fallback to templates
- **Model Selection**: Fast models for frequent calls

### Frontend Optimization

- **Next.js SSR**: Faster initial page loads
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Built-in Next.js image optimization
- **Lazy Loading**: Components loaded on demand

---

## Future Enhancements

### Planned Features

1. **Multi-modal Learning**
   - Video content integration
   - Interactive diagrams
   - Code playgrounds

2. **Collaborative Learning**
   - Study groups
   - Peer review
   - Leaderboards

3. **Advanced Analytics**
   - Learning pattern analysis
   - Predictive performance modeling
   - Personalized recommendations

4. **Content Library**
   - Pre-built course templates
   - Community-contributed roadmaps
   - Expert-curated paths

5. **Mobile App**
   - React Native implementation
   - Offline learning support
   - Push notifications

### Technical Debt

1. **Testing Coverage**
   - Add unit tests for all services
   - Integration tests for workflows
   - E2E tests for critical paths

2. **Error Handling**
   - Centralized error tracking (Sentry)
   - Better user-facing error messages
   - Retry mechanisms for failed AI calls

3. **Scalability**
   - Migration to PostgreSQL
   - Redis for session management
   - Load balancing for API servers

4. **Security**
   - Rate limiting
   - Input sanitization
   - CSRF protection
   - API key rotation

---

## Conclusion

Ariveon represents a comprehensive AI-driven adaptive learning platform that combines modern web technologies with advanced AI capabilities to create truly personalized learning experiences. The system's architecture is designed for extensibility, with clear separation of concerns and modular components that can be enhanced independently.

The platform successfully demonstrates how AI can be leveraged not just for content generation, but for intelligent adaptation, mistake analysis, and automated remediation—creating a learning experience that evolves with each student's unique needs and challenges.

---

**Documentation Version**: 1.0  
**Last Updated**: January 15, 2026  
**Platform Name**: Ariveon  
**License**: Proprietary
