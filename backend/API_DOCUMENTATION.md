# API Documentation - MIC MVP Backend

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Endpoints

### Authentication

#### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "learning_preferences": {
    "learning_style": "visual",
    "pace": "medium",
    "preferred_difficulty": "intermediate"
  }
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "learning_preferences": { ... }
  },
  "token": "jwt_token_here"
}
```

---

#### Login
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token_here"
}
```

---

#### Get Current User
**GET** `/auth/me`

Get currently authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "learning_preferences": { ... },
    "created_at": "2026-01-03T12:00:00Z"
  }
}
```

---

### Workflows

#### Generate Workflow (AI)
**POST** `/workflows/generate`

Generate a learning workflow using AI based on user intent.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "user_intent": "I want to master TypeScript from scratch"
}
```

**Response:** `201 Created`
```json
{
  "message": "Workflow generated successfully",
  "workflow": {
    "id": "workflow_uuid",
    "user_id": "user_uuid",
    "user_intent": "I want to master TypeScript from scratch",
    "status": "pending",
    "metadata": { ... }
  },
  "generation": {
    "topic": "TypeScript",
    "learningMode": "direct",
    "estimatedWeeks": 8,
    "difficultyLevel": "intermediate",
    "rationale": "User wants comprehensive learning...",
    "nodeCount": 5
  }
}
```

---

#### Get Workflow Templates
**GET** `/workflows/templates`

Get list of available workflow templates.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "templates": [
    {
      "id": "standard",
      "name": "Standard Learning Path",
      "description": "Balanced approach...",
      "duration_weeks": 8,
      "difficulty": "intermediate"
    }
  ]
}
```

---

#### Start Workflow Execution
**POST** `/workflows/:id/start`

Start executing a workflow (generates roadmap and begins learning).

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Workflow execution started",
  "workflowId": "uuid",
  "currentNode": "roadmap",
  "status": "in_progress"
}
```

---

#### Get Workflow Status
**GET** `/workflows/:id/status`

Get current execution status of a workflow.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "workflowId": "uuid",
  "status": "in_progress",
  "currentNode": "tutor",
  "completedNodes": 2,
  "totalNodes": 5,
  "progress": 40
}
```

---

#### Move to Next Node
**POST** `/workflows/:id/next`

Move to the next node in workflow execution.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Moved to next node",
  "nextNode": "practice",
  "completed": false
}
```

---

#### Get Workflow Progress
**GET** `/workflows/:id/progress`

Get detailed progress information for a workflow.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "progress": {
    "workflow_id": "uuid",
    "total_nodes": 5,
    "completed_nodes": 2,
    "completion_percentage": 40,
    "total_subtopics": 8,
    "completed_subtopics": 3,
    "average_confidence_score": 75,
    "total_time_spent_seconds": 3600
  }
}
```

---

#### List Workflows
**GET** `/workflows`

Get all workflows for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:** `200 OK`
```json
{
  "workflows": [
    {
      "id": "uuid",
      "user_intent": "Learn TypeScript",
      "status": "in_progress",
      "created_at": "2026-01-03T12:00:00Z"
    }
  ],
  "limit": 20,
  "offset": 0
}
```

---

#### Get Workflow by ID
**GET** `/workflows/:id`

Get detailed information about a specific workflow.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "workflow": {
    "id": "uuid",
    "user_id": "user_uuid",
    "user_intent": "Learn TypeScript",
    "generated_roadmap": { ... },
    "status": "in_progress",
    "metadata": { ... }
  }
}
```

---

#### Update Workflow
**PUT** `/workflows/:id`

Update workflow metadata or status.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "completed",
  "metadata": {
    "notes": "Finished ahead of schedule"
  }
}
```

**Response:** `200 OK`

---

#### Delete Workflow
**DELETE** `/workflows/:id`

Delete a workflow and all associated data.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Workflow deleted successfully"
}
```

---

### Tutor Sessions

#### Create Tutor Session
**POST** `/tutor/session`

Create a new tutoring session for a specific lesson.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "workflow_id": "workflow_uuid",
  "subtopic_id": "subtopic_uuid",
  "current_lesson": {
    "topic": "Variables and Data Types",
    "outcome": "Understand primitive types in TypeScript",
    "roadmap_step": 1
  },
  "mistake_context": []
}
```

**Response:** `201 Created`
```json
{
  "message": "Tutor session created",
  "sessionId": "session_uuid",
  "prompt": "You are a beginner level tutor teaching..."
}
```

---

#### Get Tutor Session
**GET** `/tutor/session/:id`

Get details of a specific tutor session.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "session": {
    "id": "session_uuid",
    "workflow_id": "workflow_uuid",
    "subtopic_id": "subtopic_uuid",
    "prompt": "...",
    "conversation_history": [
      {
        "role": "user",
        "content": "What is a variable?",
        "timestamp": "2026-01-03T12:00:00Z"
      }
    ]
  }
}
```

---

#### Update Tutor Session
**PUT** `/tutor/session/:id`

Add a message to the tutor session conversation.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "message": "I understand now, thanks!",
  "role": "user"
}
```

**Response:** `200 OK`
```json
{
  "message": "Session updated",
  "conversation_history": [ ... ]
}
```

---

#### Complete Subtopic
**POST** `/tutor/session/:id/complete-subtopic`

Mark the current subtopic as completed and check for progression.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "confidence_score": 85
}
```

**Response:** `200 OK`
```json
{
  "message": "Subtopic completed",
  "subtopic_id": "uuid",
  "completed_subtopics": 3,
  "trigger_next_node": true,
  "next_action": "practice"
}
```

---

#### List Tutor Sessions
**GET** `/tutor/sessions`

Get all tutor sessions for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:** `200 OK`
```json
{
  "sessions": [
    {
      "id": "session_uuid",
      "workflow_id": "workflow_uuid",
      "subtopic_id": "subtopic_uuid",
      "created_at": "2026-01-03T12:00:00Z"
    }
  ]
}
```

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "Unauthorized access to resource"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Something went wrong"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. This will be added in production.

---

## Workflow Execution Flow

```
1. Generate Workflow (AI)
   POST /workflows/generate
   
2. Start Workflow
   POST /workflows/:id/start
   → Executes Node 1 (Roadmap Generation)
   → Stores subtopics in database
   
3. Create Tutor Session
   POST /tutor/session
   → Generates teaching prompt
   → Begins learning for first subtopic
   
4. Complete Subtopics (repeat 3+ times)
   POST /tutor/session/:id/complete-subtopic
   → Marks progress
   → After 3+ subtopics, triggers practice
   
5. Move to Next Node
   POST /workflows/:id/next
   → Moves to practice generation
   → Continues through evaluator → mistake analysis
   
6. Check Status
   GET /workflows/:id/status
   → Monitor progress
   → See current node and completion %
```

---

## N8n Integration

The backend communicates with n8n workflows via webhooks:

- **Node 1**: `/webhook/gen-found` - Roadmap generation
- **Node 2**: `/webhook/tutor-prompt-generator` - Tutor prompt generation
- **Node 3**: `/webhook/practice-generator` - Practice questions
- **Node 4**: `/webhook/evaluator` - Answer evaluation
- **Node 5**: `/webhook/mistake-analysis` - Mistake analysis

Configure `N8N_WEBHOOK_URL` in `.env`:
```
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

---

## Testing

Run n8n integration tests:
```bash
npm run test:n8n
```

This will test all 5 n8n webhook endpoints.

---

## Environment Variables

Required in `.env`:
```
GEMINI_API_KEY=your_gemini_api_key
SESSION_SECRET=your_session_secret
N8N_WEBHOOK_URL=http://localhost:5678/webhook
PORT=3000
NODE_ENV=development
```
