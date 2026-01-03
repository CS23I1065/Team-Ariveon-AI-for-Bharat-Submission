# Quick Start Guide - Sprint 2 Complete!

## 🎉 You've completed Sprint 2!

All backend infrastructure for workflow execution is now in place.

---

## What You Can Do Now

### 1. Start the Backend Server

```bash
cd backend
npm run dev
```

Server will start on `http://localhost:3000`

---

### 2. Test the API

#### Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User",
    "learning_preferences": {
      "learning_style": "visual",
      "pace": "medium",
      "preferred_difficulty": "intermediate"
    }
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

Save the token from the response!

#### Generate a Workflow
```bash
curl -X POST http://localhost:3000/api/workflows/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "user_intent": "I want to learn TypeScript from scratch"
  }'
```

Save the workflow ID from the response!

#### Start Workflow Execution
```bash
curl -X POST http://localhost:3000/api/workflows/WORKFLOW_ID/start \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

This will:
1. Call n8n to generate a roadmap
2. Store subtopics in database
3. Initialize progress tracking
4. Set workflow to "in_progress"

---

### 3. Test N8n Integration

**Important**: Make sure n8n is running with all 5 workflows active!

#### First Time Setup

If you haven't imported the n8n workflows yet:

1. **Read the setup guide**: See `N8N_SETUP_GUIDE.md` for detailed instructions
2. **Import workflows**: Import all 5 JSON files from `n8n/` folder into n8n
3. **Activate workflows**: Toggle each workflow to "Active" (green toggle in top-right)
4. **Verify credentials**: Node 2 needs Google Gemini API credentials

#### Run Tests

```bash
cd backend
npm run test:n8n
```

**Expected output**: All 5 tests should pass ✅

If you see 404 errors, the workflows are not activated. Follow `N8N_SETUP_GUIDE.md`.

This will test:
- ✅ Roadmap Generator
- ✅ Tutor Prompt Generator
- ✅ Practice Generator
- ✅ Evaluator
- ✅ Mistake Analysis

---

### 4. Create a Tutor Session

```bash
curl -X POST http://localhost:3000/api/tutor/session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "workflow_id": "YOUR_WORKFLOW_ID",
    "current_lesson": {
      "topic": "Variables and Data Types",
      "outcome": "Understand primitive types in TypeScript",
      "roadmap_step": 1
    }
  }'
```

---

## API Documentation

Full documentation: `backend/API_DOCUMENTATION.md`

Or visit: `http://localhost:3000/` for endpoint list

---

## Environment Setup

Make sure your `.env` file has:

```env
GEMINI_API_KEY=your_gemini_api_key
SESSION_SECRET=your_session_secret
N8N_WEBHOOK_URL=http://localhost:5678/webhook
PORT=3000
NODE_ENV=development
```

---

## Troubleshooting

### Server won't start
```bash
# Check if database exists
ls -la backend/database/mic_mvp.db

# If not, initialize it
npm run db:init
```

### N8n tests fail
1. Make sure n8n is running: `http://localhost:5678`
2. **Import all 5 workflows** from the `n8n/` folder (see `N8N_SETUP_GUIDE.md`)
3. **ACTIVATE each workflow** - toggle must be ON (green)
4. Verify webhook URLs match `.env` setting
5. Node 2 requires Google Gemini credentials in n8n

**Common issue**: Workflows imported but not activated
- Solution: Open each workflow in n8n and toggle the "Active" switch

**Still failing?** See `N8N_SETUP_GUIDE.md` for step-by-step instructions

### "GEMINI_API_KEY not set" error
- Add your Gemini API key to `.env`
- Server uses lazy initialization, so error only appears on first workflow generation

---

## What's Working

✅ User registration and authentication  
✅ JWT token-based auth  
✅ Workflow generation with AI  
✅ Workflow CRUD operations  
✅ Workflow execution engine  
✅ Roadmap generation via n8n  
✅ Subtopic storage and progress tracking  
✅ Tutor session management  
✅ All 5 n8n webhook integrations  

---

## What's Next (Sprint 3)

You'll implement:
1. Practice generation endpoints
2. Answer evaluation endpoints
3. Mistake analysis endpoints
4. Remediation workflow logic
5. Complete workflow loop

---

## File Structure

```
backend/
├── lib/
│   ├── workflow/
│   │   ├── workflow-manager.ts ✅
│   │   └── workflow-executor.ts ✅ NEW
│   ├── orchestrator/
│   │   ├── tool-orchestrator.ts ✅
│   │   └── workflow-templates.ts ✅
│   └── n8n/
│       └── webhook-client.ts ✅
├── routes/
│   ├── auth.routes.ts ✅
│   ├── workflow.routes.ts ✅ UPDATED
│   └── tutor.routes.ts ✅ NEW
├── tests/
│   └── n8n-integration.test.ts ✅ NEW
└── API_DOCUMENTATION.md ✅ NEW
```

---

## Support

For issues or questions:
1. Check `SPRINT_2_COMPLETION.md` for detailed info
2. Review `API_DOCUMENTATION.md` for endpoint details
3. Check logs in `backend/logs/`

---

**Happy Coding! 🚀**

Sprint 2 Complete - Ready for Sprint 3!
