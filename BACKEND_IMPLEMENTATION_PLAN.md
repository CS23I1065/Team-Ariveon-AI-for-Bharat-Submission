# 🎯 Backend Implementation Plan - MIC MVP
## AI-Driven Adaptive Learning Platform

**Project**: Microsoft Imagine Cup MVP  
**Platform**: N8n-style workflow orchestration for education  
**Problem**: Traditional learning platforms use "one-size-fits-all" approach  
**Solution**: Dynamic, personalized learning workflows with AI tutoring  

**Date**: January 2, 2026  
**Status**: Ready to implement  

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  User describes learning goal → Workflow CRUD → Chat Interface  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND API LAYER                            │
│  Express.js + JWT Auth + Route Handlers                         │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         ▼                               ▼
┌──────────────────┐            ┌──────────────────┐
│  Tool Orchestrator│           │  Workflow Engine  │
│  (LLM decides     │           │  (Executes nodes) │
│   workflow nodes) │           └──────────────────┘
└──────────────────┘                     │
         │                    ┌──────────┴──────────┐
         │                    ▼                     ▼
         │           ┌─────────────────┐   ┌─────────────────┐
         │           │  NODE EXECUTORS │   │  N8N WEBHOOKS   │
         │           │  Backend Nodes: │   │  External Nodes:│
         │           │  - Node 2.0     │   │  - Node 1       │
         │           │  - Node 3       │   │  - Node 4-6     │
         │           └─────────────────┘   └─────────────────┘
         │                    │
         └────────────────────┴─────────────────────┐
                                                     ▼
                              ┌────────────────────────────────┐
                              │  SQLITE DATABASE               │
                              │  - Users & Auth                │
                              │  - Workflows & Nodes           │
                              │  - Progress & Roadmaps         │
                              │  - Tutor Sessions & Messages   │
                              │  - Practice & Evaluations      │
                              └────────────────────────────────┘
```

---

## 🎓 Core Concept

### Learning Workflow Nodes

```
User Input: "I want to learn React.js"
    ↓
Tool Orchestrator LLM (analyzes intent, urgency, learning style)
    ↓
Generates Workflow:
    │
    ├─► Node 1: Roadmap Generator (n8n)
    │        ↓
    │   Generates: Topics → Subtopics → Learning path
    │        ↓
    ├─► Node 2.0: Tutor Prompt Generator (Backend - HIDDEN)
    │        ↓
    │   Generates: Dynamic system prompt based on:
    │   - User profile (level, style, urgency)
    │   - Current lesson
    │   - Mistake context (if any)
    │        ↓
    ├─► Node 3: Tutor (Backend - LangChain + Gemini)
    │        ↓
    │   Interactive teaching:
    │   - One subtopic at a time
    │   - Conversational learning
    │   - Progress tracking
    │   - After 3+ subtopics → Ready for practice
    │        ↓
    ├─► Node 4: Practice Generator (n8n)
    │        ↓
    │   Generates: Quiz/Practice questions
    │        ↓
    ├─► Node 5: Evaluator (n8n)
    │        ↓
    │   Scores: User answers
    │   If score < 70% → Mistake analysis
    │        ↓
    └─► Node 6: Mistake Analysis (n8n)
             ↓
        Analyzes: Error patterns
        Categorizes: Conceptual, Misunderstanding, Careless, Knowledge Gap
             ↓
        Loops back to Node 2.0 → Node 3 (Remediation)
```

---

## 🗂️ File Structure

```
backend/
├── server.ts                           # Express app entry point
├── .env                                # Environment variables
│
├── config/
│   ├── system-prompt.json              # Base tutor prompt (existing)
│   └── env.config.ts                   # Environment configuration
│
├── database/
│   ├── schema.sql                      # SQLite schema (all tables)
│   ├── db.ts                           # SQLite connection singleton
│   ├── init.ts                         # Initialize database
│   └── seed.ts                         # Seed data (optional)
│
├── middleware/
│   ├── auth.middleware.ts              # JWT verification
│   ├── error.middleware.ts             # Global error handler
│   └── validation.middleware.ts        # Request validation
│
├── lib/
│   ├── auth/
│   │   ├── jwt.ts                      # Token generation/verification
│   │   └── password.ts                 # Password hashing (bcrypt)
│   │
│   ├── orchestrator/
│   │   ├── tool-orchestrator.ts        # LLM generates workflow
│   │   └── workflow-templates.ts       # Default templates
│   │
│   ├── workflow/
│   │   ├── workflow-manager.ts         # CRUD operations
│   │   ├── workflow-executor.ts        # Execute workflow nodes
│   │   ├── workflow-state.ts           # State management
│   │   └── transition-handler.ts       # Node transitions
│   │
│   ├── nodes/
│   │   ├── node-contracts.ts           # TypeScript interfaces
│   │   ├── tutor-prompt-generator.ts   # Node 2.0 (Hidden)
│   │   ├── tutor-node.ts               # Node 3 (User-facing)
│   │   └── node-executor-factory.ts    # Factory pattern
│   │
│   ├── n8n/
│   │   ├── webhook-client.ts           # Trigger n8n workflows
│   │   └── webhook-transformer.ts      # Data transformation
│   │
│   ├── progress/
│   │   └── progress-tracker.ts         # Track learning progress
│   │
│   ├── session/
│   │   └── session-manager.ts          # Multi-level sessions
│   │
│   ├── agent-setup.ts                  # Existing LangChain agent (keep)
│   ├── memory-manager.ts               # Existing memory (migrate to DB)
│   └── prompt-loader.ts                # Existing prompt loader (keep)
│
├── routes/
│   ├── index.ts                        # Route aggregator
│   ├── auth.routes.ts                  # Login, Register, Logout
│   ├── workflow.routes.ts              # Workflow CRUD
│   ├── tutor.routes.ts                 # Tutor chat
│   ├── progress.routes.ts              # Progress tracking
│   └── node.routes.ts                  # Node execution
│
├── types/
│   ├── user.types.ts                   # User interfaces
│   ├── workflow.types.ts               # Workflow interfaces
│   └── api.types.ts                    # API request/response types
│
└── utils/
    ├── logger.ts                       # Winston logger
    ├── validators.ts                   # Input validation
    └── helpers.ts                      # Utility functions
```

---

## 📝 Standardized Node Contracts

### Node 1: Roadmap Generator (n8n)

**Input:**
```typescript
{
  topic: string;              // "Compiler Design", "React.js"
  level: string;              // "beginner", "intermediate", "advanced"
  duration: number;           // weeks (e.g., 4, 8, 12)
}
```

**Output:**
```typescript
{
  roadmap: Array<{
    week: number;
    title: string;
    concepts: string[];
    outcomes: string[];
    difficulty: string;
  }>;
}
```

**Example:**
```json
{
  "roadmap": [
    {
      "week": 1,
      "title": "Introduction to Compilers",
      "concepts": ["What is a Compiler", "Phases of Compilation"],
      "outcomes": ["Understand compiler structure"],
      "difficulty": "easy"
    },
    {
      "week": 2,
      "title": "Lexical Analysis",
      "concepts": ["Tokens", "Lexemes", "Regular Expressions"],
      "outcomes": ["Build a simple lexer"],
      "difficulty": "medium"
    }
  ]
}
```

---

### Node 2.0: Tutor Prompt Generator (Backend - HIDDEN)

**Purpose**: Dynamically generates system prompts for the tutor based on context

**Input:**
```typescript
{
  user_profile: {
    name: string;
    level: string;              // "college", "high_school", "professional"
    learning_style: string;     // "guided" | "direct"
    urgency: string;            // "high" | "medium" | "low"
  };
  
  current_lesson: {
    topic: string;
    week: number;
    concepts: string[];
    outcomes: string[];
    roadmap_step: number;
  };
  
  mistake_context?: Array<{
    id: number;
    mistake_type: 'conceptual' | 'misunderstanding' | 'careless' | 'knowledge_gap';
    diagnosis: string;
    revision_focus: string;
  }>;
  
  interaction_metrics?: {
    completedSubtopics: number;
    averageTimePerSubtopic: number;
    struggledConcepts: string[];
  };
}
```

**Output:**
```typescript
{
  systemPrompt: string;          // Dynamic prompt for Node 3 (Tutor)
  teachingStrategy: string;      // "socratic" | "direct" | "remedial"
  focusAreas: string[];
  estimatedInteractions: number;
}
```

**Teaching Strategies:**

1. **Socratic Method** (Guided learning, low urgency)
   - Ask probing questions to guide discovery
   - Let student arrive at conclusions
   - Build on existing knowledge

2. **Direct Instruction** (High urgency, direct style)
   - Provide clear, concise explanations
   - Give concrete examples immediately
   - Minimize theory, maximize practical application

3. **Remedial Focus** (After mistake analysis)
   - Address misconceptions FIRST before new content
   - Review fundamentals if needed
   - Use multiple examples to clarify
   - Don't move forward until gaps are filled

---

### Node 3: Tutor (Backend - LangChain)

**Input:**
```typescript
{
  workflowId: string;
  sessionId: string;
  
  subtopic: {
    id: string;
    name: string;
    description: string;
    week: number;
  };
  
  userMessage: string;
  systemPrompt: string;         // From Node 2.0
  
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
}
```

**Output:**
```typescript
{
  response: string;
  subtopicCompleted: boolean;
  completedSubtopicsCount: number;
  readyForTransition: boolean;    // >= 3 subtopics AND practice node exists
  nextNodeType?: 'practice' | 'continue_learning';
  metadata: {
    interactionCount: number;
    timeSpentMinutes: number;
    currentWeek: number;
  };
}
```

**Transition Logic:**
- User learns subtopics one at a time
- After completing 3+ subtopics → `readyForTransition: true`
- Frontend shows: "Ready to practice? [Yes] [Continue Learning]"
- User chooses to transition or continue

---

### Node 4: Practice Generator (n8n)

**Input:**
```typescript
{
  topic: string;
  covered_units: string[];        // ["Lexical Analysis", "Syntax Analysis"]
  learning_depth: string;         // "basic" | "intermediate" | "advanced"
  test_mode: 'practice' | 'quiz';
  num_questions: number;
}
```

**Output:**
```typescript
{
  type: 'practice' | 'quiz';
  questions: Array<{
    id: number;
    question: string;
    question_type?: 'conceptual' | 'numerical' | 'scenario';
    options?: string[];           // For quiz mode
    correct_option?: number;      // For quiz mode (0-3)
    difficulty: 'easy' | 'medium';
  }>;
}
```

---

### Node 5: Evaluator (n8n)

**Input:**
```typescript
{
  topic: string;
  questions: Array<{
    id: number;
    question: string;
  }>;
  user_answers: Array<{
    id: number;
    answer: string | number;
  }>;
}
```

**Output:**
```typescript
{
  score: number;                  // Total marks
  max_score: number;
  percentage: number;
  passed: boolean;                // >= 70%
  results: Array<{
    id: number;
    marks_awarded: number;
    max_marks: number;
    verdict: 'correct' | 'partial' | 'incorrect';
  }>;
}
```

---

### Node 6: Mistake Analysis (n8n)

**Input:**
```typescript
{
  topic: string;
  questions: Array<{
    id: number;
    type: string;
    question: string;
    options?: string[];
    correct_option?: number;
  }>;
  user_answers: Array<{
    id: number;
    answer: string | number;
  }>;
}
```

**Output:**
```typescript
{
  analysis: Array<{
    id: number;
    mistake_type: 'conceptual' | 'misunderstanding' | 'careless' | 'knowledge_gap';
    diagnosis: string;
    revision_focus: string;
  }>;
  remediation_needed: boolean;
  weak_concepts: string[];
}
```

**Mistake Categories:**

1. **Conceptual**: Wrong mental model, confident but incorrect
2. **Misunderstanding**: Partial understanding, some correct ideas but incomplete
3. **Careless**: Concept is known, mistake due to inattention or rushing
4. **Knowledge Gap**: No real understanding, missing prerequisite knowledge

**Remediation Flow:**
- Mistake analysis output → Node 2.0 input
- Node 2.0 generates remedial prompt with mistake context
- Node 3 (Tutor) focuses on weak areas before new content

---

## 💾 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    level TEXT,                    -- "college", "high_school", "professional"
    learning_style TEXT,           -- "guided", "direct"
    urgency TEXT,                  -- "high", "medium", "low"
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Workflows Table
```sql
CREATE TABLE workflows (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    topic TEXT NOT NULL,
    duration INTEGER,              -- weeks
    learning_mode TEXT,            -- "guided", "direct"
    status TEXT DEFAULT 'active',  -- "active", "paused", "completed"
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Workflow Nodes Table
```sql
CREATE TABLE workflow_nodes (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    type TEXT NOT NULL,            -- "roadmap", "tutor", "practice", "evaluator", "mistake_analysis"
    position INTEGER NOT NULL,
    status TEXT DEFAULT 'pending', -- "pending", "in_progress", "completed"
    config TEXT,                   -- JSON: node-specific configuration
    output TEXT,                   -- JSON: node output
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

### Progress Table
```sql
CREATE TABLE progress (
    id TEXT PRIMARY KEY,
    workflow_id TEXT UNIQUE NOT NULL,
    roadmap TEXT,                  -- JSON: full roadmap structure
    current_node_id TEXT,
    current_step INTEGER DEFAULT 1,
    completed_subtopics TEXT,      -- JSON: array of subtopic IDs
    overall_progress REAL DEFAULT 0, -- 0-100
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (current_node_id) REFERENCES workflow_nodes(id)
);
```

### Subtopics Table
```sql
CREATE TABLE subtopics (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    week INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT 0,
    tutor_session_id TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

### Tutor Sessions Table
```sql
CREATE TABLE tutor_sessions (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    subtopic_id TEXT,
    messages TEXT NOT NULL,        -- JSON: conversation history
    system_prompt TEXT,            -- From Node 2.0
    interaction_count INTEGER DEFAULT 0,
    time_spent_minutes INTEGER DEFAULT 0,
    subtopic_completed BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (node_id) REFERENCES workflow_nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id)
);
```

### Practice Attempts Table
```sql
CREATE TABLE practice_attempts (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    test_mode TEXT,                -- "practice" | "quiz"
    questions TEXT NOT NULL,       -- JSON: questions
    user_answers TEXT,             -- JSON: user responses
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (node_id) REFERENCES workflow_nodes(id) ON DELETE CASCADE
);
```

### Evaluations Table
```sql
CREATE TABLE evaluations (
    id TEXT PRIMARY KEY,
    practice_attempt_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    percentage REAL NOT NULL,
    passed BOOLEAN,                -- score >= 70%
    results TEXT NOT NULL,         -- JSON: detailed results
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (practice_attempt_id) REFERENCES practice_attempts(id) ON DELETE CASCADE
);
```

### Mistake Analyses Table
```sql
CREATE TABLE mistake_analyses (
    id TEXT PRIMARY KEY,
    evaluation_id TEXT NOT NULL,
    analysis TEXT NOT NULL,        -- JSON: mistake analysis output
    remediation_needed BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE
);
```

### Node Transitions Table
```sql
CREATE TABLE node_transitions (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    from_node_id TEXT NOT NULL,
    to_node_id TEXT NOT NULL,
    trigger_type TEXT,             -- "manual", "auto", "completion", "remediation"
    completed_subtopics INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);
```

### Indexes
```sql
CREATE INDEX idx_workflows_user ON workflows(user_id);
CREATE INDEX idx_nodes_workflow ON workflow_nodes(workflow_id);
CREATE INDEX idx_progress_workflow ON progress(workflow_id);
CREATE INDEX idx_subtopics_workflow ON subtopics(workflow_id);
CREATE INDEX idx_sessions_workflow ON tutor_sessions(workflow_id);
CREATE INDEX idx_sessions_node ON tutor_sessions(node_id);
CREATE INDEX idx_practice_workflow ON practice_attempts(workflow_id);
CREATE INDEX idx_evaluations_practice ON evaluations(practice_attempt_id);
CREATE INDEX idx_mistakes_evaluation ON mistake_analyses(evaluation_id);
```

---

## 🔄 Complete Data Flow Examples

### Example 1: New User Learns Compiler Design

```
┌─────────────────────────────────────────────────────────────┐
│ STEP 1: User Registration & Login                          │
└─────────────────────────────────────────────────────────────┘

POST /api/auth/register
{
  "email": "alex@example.com",
  "password": "SecurePass123",
  "name": "Alex",
  "level": "college",
  "learning_style": "guided",
  "urgency": "medium"
}

Response:
{
  "userId": "user-123",
  "token": "jwt-token-here"
}

┌─────────────────────────────────────────────────────────────┐
│ STEP 2: Tool Orchestrator Generates Workflow               │
└─────────────────────────────────────────────────────────────┘

POST /api/workflows/generate
Headers: { Authorization: "Bearer jwt-token-here" }
{
  "intent": "I want to learn Compiler Design in 8 weeks"
}

Tool Orchestrator LLM analyzes:
- Topic: "Compiler Design"
- Duration: 8 weeks
- User profile: college, guided, medium urgency
- Decides: Guided learning mode, full workflow

Generates:
{
  "workflowId": "wf-abc123",
  "topic": "Compiler Design",
  "learningMode": "guided",
  "duration": 8,
  "nodes": [
    { "id": "node-1", "type": "roadmap", "position": 1 },
    { "id": "node-2", "type": "tutor", "position": 2 },
    { "id": "node-3", "type": "practice", "position": 3 },
    { "id": "node-4", "type": "evaluator", "position": 4 },
    { "id": "node-5", "type": "mistake_analysis", "position": 5 }
  ]
}

Saved to database.

┌─────────────────────────────────────────────────────────────┐
│ STEP 3: Execute Node 1 - Roadmap (n8n)                     │
└─────────────────────────────────────────────────────────────┘

Backend triggers n8n webhook:
POST http://localhost:5678/webhook/roadmap
{
  "topic": "Compiler Design",
  "level": "beginner",
  "duration": 8
}

N8n returns:
{
  "roadmap": [
    {
      "week": 1,
      "title": "Introduction to Compilers",
      "concepts": ["What is a Compiler", "Phases of Compilation"],
      "outcomes": ["Understand compiler structure"],
      "difficulty": "easy"
    },
    {
      "week": 2,
      "title": "Lexical Analysis",
      "concepts": ["Tokens", "Lexemes", "Regular Expressions"],
      "outcomes": ["Build a simple lexer"],
      "difficulty": "medium"
    }
    // ... 6 more weeks
  ]
}

Backend saves to database:
- Roadmap in `progress` table
- Creates subtopics in `subtopics` table
- Updates node status to "completed"

┌─────────────────────────────────────────────────────────────┐
│ STEP 4: User Starts Learning - First Tutor Interaction     │
└─────────────────────────────────────────────────────────────┘

Frontend fetches current state:
GET /api/workflows/wf-abc123

Response:
{
  "currentNode": "tutor",
  "currentSubtopic": {
    "id": "sub-1",
    "name": "What is a Compiler",
    "week": 1
  },
  "completedSubtopics": 0,
  "readyForTransition": false
}

User sends first message:
POST /api/tutor/message
{
  "workflowId": "wf-abc123",
  "sessionId": "sess-456",
  "message": "What is a compiler?"
}

BACKEND LOGIC:
1. Node 2.0 (Tutor Prompt Generator) - HIDDEN
   Input:
   {
     "user_profile": {
       "name": "Alex",
       "level": "college",
       "learning_style": "guided",
       "urgency": "medium"
     },
     "current_lesson": {
       "topic": "What is a Compiler",
       "week": 1,
       "concepts": ["What is a Compiler", "Phases of Compilation"],
       "outcomes": ["Understand compiler structure"]
     },
     "mistake_context": []
   }
   
   Output:
   {
     "systemPrompt": "You are teaching 'What is a Compiler' to a college student named Alex. Use the Socratic Method: ask probing questions to guide discovery. Start by asking what they already know about translating code...",
     "teachingStrategy": "socratic",
     "focusAreas": ["What is a Compiler", "Phases of Compilation"]
   }

2. Node 3 (Tutor Node)
   - Uses generated system prompt
   - Processes with LangChain + Gemini
   - Saves conversation to database

Response:
{
  "response": "Great question! Before I explain, let me ask you: when you write code in Python or JavaScript, can your computer understand it directly? What do you think happens between your code and the computer executing it?",
  "subtopicCompleted": false,
  "completedSubtopicsCount": 0,
  "readyForTransition": false,
  "metadata": {
    "interactionCount": 1,
    "timeSpentMinutes": 2,
    "currentWeek": 1
  }
}

┌─────────────────────────────────────────────────────────────┐
│ STEP 5: Conversation Continues (5-6 messages)               │
└─────────────────────────────────────────────────────────────┘

User: "No, the computer needs it in machine code"
Tutor: "Exactly! And what do you think creates that machine code?"
User: "A compiler!"
Tutor: "Perfect! A compiler translates source code to machine code. Can you explain in your own words what a compiler does?"
User: "It takes code I write and converts it to instructions the CPU can execute"
Tutor: "Excellent understanding! You've grasped the core concept. Ready to learn about the phases of compilation?"
User: "Yes, I understand now. Next topic please."

Backend marks subtopic complete:
{
  "subtopicCompleted": true,
  "completedSubtopicsCount": 1
}

Database updated:
- `subtopics` table: `completed = 1` for "What is a Compiler"
- `tutor_sessions` table: `subtopic_completed = 1`

┌─────────────────────────────────────────────────────────────┐
│ STEP 6: User Completes 2 More Subtopics                    │
└─────────────────────────────────────────────────────────────┘

Subtopic 2: "Phases of Compilation" ✓
Subtopic 3: "Lexical Analysis Basics" ✓

Current state:
{
  "completedSubtopicsCount": 3,
  "readyForTransition": true,
  "nextNodeType": "practice"
}

┌─────────────────────────────────────────────────────────────┐
│ STEP 7: Transition Prompt Shown to User                    │
└─────────────────────────────────────────────────────────────┘

Frontend receives:
{
  "response": "Excellent progress! You've mastered 3 key concepts about compilers.",
  "completedSubtopicsCount": 3,
  "readyForTransition": true,
  "transitionPrompt": {
    "message": "You've completed 3 subtopics! Ready to test your knowledge with practice exercises?",
    "options": ["Yes, let's practice!", "Continue learning"]
  }
}

User clicks: "Yes, let's practice!"

┌─────────────────────────────────────────────────────────────┐
│ STEP 8: Execute Node 4 - Practice (n8n)                    │
└─────────────────────────────────────────────────────────────┘

POST /api/workflows/wf-abc123/transition
{
  "toNodeType": "practice"
}

Backend triggers n8n:
POST http://localhost:5678/webhook/practice
{
  "topic": "Compiler Design",
  "covered_units": ["What is a Compiler", "Phases of Compilation", "Lexical Analysis"],
  "learning_depth": "basic",
  "test_mode": "quiz",
  "num_questions": 10
}

N8n returns:
{
  "type": "quiz",
  "questions": [
    {
      "id": 1,
      "question": "What is the primary function of a compiler?",
      "options": [
        "Execute code directly",
        "Translate source code to machine code",
        "Debug programs",
        "Manage memory"
      ],
      "correct_option": 1,
      "difficulty": "easy"
    },
    {
      "id": 2,
      "question": "Which phase comes first in compilation?",
      "options": [
        "Syntax Analysis",
        "Semantic Analysis",
        "Lexical Analysis",
        "Code Generation"
      ],
      "correct_option": 2,
      "difficulty": "easy"
    }
    // ... 8 more questions
  ]
}

Frontend shows quiz. User answers all questions.

┌─────────────────────────────────────────────────────────────┐
│ STEP 9: Execute Node 5 - Evaluator (n8n)                   │
└─────────────────────────────────────────────────────────────┘

POST /api/nodes/practice/submit
{
  "practiceAttemptId": "practice-789",
  "userAnswers": [
    { "id": 1, "answer": 1 },  // Correct
    { "id": 2, "answer": 3 },  // Wrong
    { "id": 3, "answer": 2 },  // Correct
    // ... rest
  ]
}

Backend triggers n8n:
POST http://localhost:5678/webhook/evaluator
{
  "topic": "Compiler Design",
  "questions": [...],
  "user_answers": [...]
}

N8n returns:
{
  "score": 6,
  "max_score": 10,
  "percentage": 60,
  "passed": false,
  "results": [
    { "id": 1, "marks_awarded": 1, "max_marks": 1, "verdict": "correct" },
    { "id": 2, "marks_awarded": 0, "max_marks": 1, "verdict": "incorrect" },
    // ... rest
  ]
}

Score: 60% < 70% → Trigger Mistake Analysis

┌─────────────────────────────────────────────────────────────┐
│ STEP 10: Execute Node 6 - Mistake Analysis (n8n)           │
└─────────────────────────────────────────────────────────────┘

Backend triggers n8n:
POST http://localhost:5678/webhook/mistake-analysis
{
  "topic": "Compiler Design",
  "questions": [...],
  "user_answers": [...]
}

N8n returns:
{
  "analysis": [
    {
      "id": 2,
      "mistake_type": "conceptual",
      "diagnosis": "Confused lexical analysis with syntax analysis",
      "revision_focus": "Difference between tokens/lexemes and grammar rules"
    },
    {
      "id": 4,
      "mistake_type": "knowledge_gap",
      "diagnosis": "Doesn't understand compiler phases order",
      "revision_focus": "Compiler pipeline sequence: Lexical → Syntax → Semantic → Optimization → Code Gen"
    }
  ],
  "remediation_needed": true,
  "weak_concepts": ["Lexical Analysis", "Compiler Phases"]
}

┌─────────────────────────────────────────────────────────────┐
│ STEP 11: Loop Back to Tutor with Remediation               │
└─────────────────────────────────────────────────────────────┘

Backend automatically:
1. Records transition: mistake_analysis → tutor (remediation)
2. Prepares for next tutor session with mistake context

Next user message triggers:

Node 2.0 (Tutor Prompt Generator):
Input includes mistake_context:
{
  "user_profile": {...},
  "current_lesson": {
    "topic": "Lexical Analysis Review",
    "week": 1
  },
  "mistake_context": [
    {
      "mistake_type": "conceptual",
      "diagnosis": "Confused lexical analysis with syntax analysis",
      "revision_focus": "Difference between tokens/lexemes and grammar rules"
    }
  ]
}

Output:
{
  "systemPrompt": "🚨 CRITICAL REMEDIATION: Before teaching new content, address Alex's confusion between lexical and syntax analysis. Use concrete examples of tokens vs grammar. Be patient and use multiple analogies...",
  "teachingStrategy": "remedial"
}

Tutor focuses on weak areas:
"I noticed you had some confusion about lexical analysis. Let's clarify: Can you tell me the difference between a token and a grammar rule?"

User learns, understanding solidifies, continues learning...
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register       - Create new user
POST   /api/auth/login          - Login user
POST   /api/auth/logout         - Logout user
GET    /api/auth/me             - Get current user profile
PUT    /api/auth/profile        - Update user profile
```

### Workflows
```
POST   /api/workflows/generate              - Tool Orchestrator generates workflow
GET    /api/workflows                       - List user's workflows
GET    /api/workflows/:id                   - Get workflow details
PUT    /api/workflows/:id                   - Update workflow
DELETE /api/workflows/:id                   - Delete workflow
POST   /api/workflows/:id/execute           - Start workflow execution
GET    /api/workflows/:id/status            - Get current workflow status
POST   /api/workflows/:id/transition        - Move to next node
GET    /api/workflows/:id/transition-ready  - Check if ready to transition
```

### Tutor (Node 3)
```
POST   /api/tutor/message                   - Send message to tutor
GET    /api/tutor/:sessionId/history        - Get conversation history
POST   /api/tutor/:sessionId/complete       - Mark subtopic complete (manual)
GET    /api/tutor/:sessionId/ready          - Check if ready for practice
```

### Node Execution
```
POST   /api/nodes/:nodeId/execute           - Execute specific node
GET    /api/nodes/:nodeId/status            - Get node status
GET    /api/nodes/:nodeId/output            - Get node output
```

### Progress
```
GET    /api/workflows/:id/progress                      - Get overall progress
GET    /api/workflows/:id/roadmap                       - Get learning roadmap
PATCH  /api/workflows/:id/subtopics/:id/complete        - Mark subtopic complete
GET    /api/workflows/:id/transitions                   - Get transition history
GET    /api/workflows/:id/stats                         - Get learning statistics
```

### Practice & Evaluation
```
POST   /api/practice/submit                 - Submit practice answers
GET    /api/evaluations/:id                 - Get evaluation results
GET    /api/mistakes/:evaluationId          - Get mistake analysis
```

---

## 🔐 Environment Variables

```bash
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_PATH=./database/mic_mvp.db

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Google Gemini
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-1.5-flash
TEMPERATURE=0.7
MAX_TOKENS=8192

# N8n Webhooks (configure when webhooks are ready)
N8N_BASE_URL=http://localhost:5678
N8N_ROADMAP_WEBHOOK=${N8N_BASE_URL}/webhook/roadmap
N8N_PRACTICE_WEBHOOK=${N8N_BASE_URL}/webhook/practice
N8N_EVALUATOR_WEBHOOK=${N8N_BASE_URL}/webhook/evaluator
N8N_MISTAKE_ANALYSIS_WEBHOOK=${N8N_BASE_URL}/webhook/mistake-analysis

# Session Settings
SESSION_TIMEOUT_MINUTES=30
MAX_CONVERSATION_HISTORY=50

# Progress Settings
MIN_SUBTOPICS_FOR_PRACTICE=3
PASS_THRESHOLD_PERCENTAGE=70

# Logging
LOG_LEVEL=info
```

---

## 📦 Dependencies

```bash
# Core
npm install express cors dotenv
npm install typescript @types/node @types/express ts-node tsx

# Database
npm install better-sqlite3 @types/better-sqlite3

# Auth
npm install jsonwebtoken bcrypt
npm install @types/jsonwebtoken @types/bcrypt

# LangChain (already installed)
npm install @langchain/google-genai @langchain/core

# Validation
npm install zod

# Logging
npm install winston

# Utilities
npm install uuid @types/uuid

# Dev dependencies
npm install -D nodemon
```

---

## 📅 Implementation Timeline

### **Sprint 1: Foundation** (Day 1-2)

#### Day 1 Morning
- [ ] Database schema creation (`schema.sql`)
- [ ] Database connection setup (`db.ts`, `init.ts`)
- [ ] Test database operations
- [ ] JWT utilities (`jwt.ts`)
- [ ] Password hashing (`password.ts`)

#### Day 1 Afternoon
- [ ] Auth middleware (`auth.middleware.ts`)
- [ ] Auth routes (`auth.routes.ts`)
- [ ] Basic Express server (`server.ts`)
- [ ] Error handling middleware
- [ ] Test registration & login

#### Day 2 Morning
- [ ] User profile management
- [ ] Environment configuration
- [ ] Logger setup
- [ ] Validation middleware

#### Day 2 Afternoon
- [ ] Node contracts (`node-contracts.ts`)
- [ ] Workflow types & interfaces
- [ ] Basic workflow manager structure

---

### **Sprint 2: Core Orchestration** (Day 3-4)

#### Day 3 Morning
- [ ] Tool Orchestrator LLM (`tool-orchestrator.ts`)
- [ ] Workflow templates
- [ ] Test workflow generation

#### Day 3 Afternoon
- [ ] Workflow Manager CRUD (`workflow-manager.ts`)
- [ ] Workflow state management (`workflow-state.ts`)
- [ ] Workflow routes (`workflow.routes.ts`)

#### Day 4 Morning
- [ ] Node 2.0: Tutor Prompt Generator (`tutor-prompt-generator.ts`)
- [ ] Teaching strategy logic
- [ ] Test prompt generation

#### Day 4 Afternoon
- [ ] Node 3: Tutor Node (`tutor-node.ts`)
- [ ] Integrate with existing LangChain agent
- [ ] Test tutor conversations

---

### **Sprint 3: Node Execution** (Day 5-7)

#### Day 5 Morning
- [ ] Workflow Executor (`workflow-executor.ts`)
- [ ] Node execution factory
- [ ] Sequential node execution logic

#### Day 5 Afternoon
- [ ] Transition Handler (`transition-handler.ts`)
- [ ] Transition readiness detection
- [ ] Test transitions

#### Day 6 Morning
- [ ] N8n Webhook Client (`webhook-client.ts`)
- [ ] Data transformation layer
- [ ] Mock n8n responses for testing

#### Day 6 Afternoon
- [ ] Progress Tracker (`progress-tracker.ts`)
- [ ] Subtopic completion logic
- [ ] Overall progress calculation

#### Day 7 Full Day
- [ ] Session Manager (`session-manager.ts`)
- [ ] Tutor routes (`tutor.routes.ts`)
- [ ] Progress routes (`progress.routes.ts`)
- [ ] Node routes (`node.routes.ts`)

---

### **Sprint 4: Testing & Polish** (Day 8-10)

#### Day 8
- [ ] Integration testing
- [ ] End-to-end workflow testing
- [ ] Bug fixes

#### Day 9
- [ ] API documentation
- [ ] Error handling improvements
- [ ] Performance optimization

#### Day 10
- [ ] Final testing
- [ ] Documentation completion
- [ ] Deployment preparation

---

## 🎯 Success Criteria

### Phase 1: Foundation ✅
- [ ] User can register with email/password
- [ ] User can login and receive JWT token
- [ ] Protected routes require valid token
- [ ] Database tables created successfully

### Phase 2: Workflow Generation ✅
- [ ] Tool Orchestrator generates workflow from user intent
- [ ] Workflow saved to database correctly
- [ ] User can view their workflows
- [ ] Workflow CRUD operations work

### Phase 3: Tutor System ✅
- [ ] Node 2.0 generates dynamic system prompts
- [ ] Tutor responds contextually to user messages
- [ ] Conversation history saved to database
- [ ] Subtopic completion detected automatically

### Phase 4: Transitions ✅
- [ ] System detects when 3+ subtopics completed
- [ ] Transition prompt shown to user
- [ ] User can choose to continue or transition
- [ ] Node transitions recorded in database

### Phase 5: N8n Integration ✅
- [ ] Roadmap node triggered successfully
- [ ] Practice node triggered successfully
- [ ] Evaluator node triggered successfully
- [ ] Mistake analysis node triggered successfully

### Phase 6: Full Workflow ✅
- [ ] User can complete entire learning workflow
- [ ] Mistake analysis loops back to tutor
- [ ] Progress tracked accurately
- [ ] All node outputs saved correctly

---

## 🚨 Known Limitations (MVP)

1. **N8n Webhooks**: Currently using manual triggers, will convert to webhooks
2. **Session Cleanup**: No automatic cleanup of old sessions (add cron job later)
3. **Caching**: No Redis caching (can add for production)
4. **Rate Limiting**: No rate limiting on API endpoints (add for production)
5. **File Uploads**: No support for uploading learning materials
6. **Multi-language**: English only for MVP
7. **Analytics**: Basic progress tracking only, no detailed analytics dashboard
8. **Notifications**: No email/push notifications
9. **Collaboration**: Single-user workflows only, no team learning
10. **Mobile**: Web-only for MVP

---

## 🔮 Future Enhancements

### Short-term (Post-MVP)
1. Convert n8n manual triggers to webhooks
2. Add Redis caching for sessions
3. Implement rate limiting
4. Add email notifications
5. Create admin dashboard

### Medium-term
6. Add more node types (video, quiz, project)
7. Implement collaborative learning (study groups)
8. Add gamification (badges, streaks, leaderboards)
9. Create mobile apps (React Native)
10. Add voice interaction (speech-to-text)

### Long-term
11. AI-generated learning content
12. Live tutoring sessions
13. Peer-to-peer learning marketplace
14. VR/AR learning experiences
15. Integration with educational institutions

---

## 📚 Resources

### Documentation
- [LangChain Documentation](https://js.langchain.com/docs)
- [Google Gemini API](https://ai.google.dev/docs)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [JWT Best Practices](https://jwt.io/introduction)

### N8n Workflows
- Roadmap Generator: `/n8n/node-1(roadmap).json`
- Tutor Prompt: `/n8n/node-2.0(prompt for tutor).json`
- Practice Generator: `/n8n/node-3(practice).json`
- Evaluator: `/n8n/node-4(evaluator).json`
- Mistake Analysis: `/n8n/node-5(mistake analysis).json`

---

## 🎬 Ready to Start!

**Next Action**: Reply with **"Start Sprint 1"** to begin implementation.

I'll create:
1. Database schema and setup
2. JWT authentication system
3. Basic Express server with auth routes
4. Initial testing

**Let's build this! 🚀**

---

## 📝 Notes

- This document is the complete backend implementation plan
- All code will follow TypeScript best practices
- Database migrations not needed for MVP (SQLite file-based)
- N8n webhook integration will be done after manual trigger testing
- Focus on MVP features first, enhancements later
- Regular testing after each sprint

---

**Last Updated**: January 2, 2026  
**Status**: Ready for Implementation  
**Team**: Microsoft Imagine Cup - MIC MVP  
**Project**: AI-Driven Adaptive Learning Platform
