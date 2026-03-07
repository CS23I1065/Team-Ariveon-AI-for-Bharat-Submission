# Prototype Mode - Quick Setup Guide

## Overview

This project has been configured for **Prototype Mode** - a simplified version with no authentication or database requirements. Perfect for demos and assessments!

## What Changed?

### Backend Changes ✅

1. **No Database Required**
   - All data stored in memory (resets on server restart)
   - Created `backend/lib/simple-storage.ts` for in-memory storage
   - Created `backend/database/mock-db.ts` to wrap storage with DB-like interface

2. **No Authentication Required**
   - Removed auth routes and middleware
   - All requests use demo user: `demo-user`
   - User ID is optional in requests (defaults to `demo-user`)

3. **Updated Files**
   - `backend/server.ts` - Removed DB initialization and auth routes
   - All route files now use mock database
   - Workflow, tutor, practice, progress, and remediation routes updated

### Frontend Changes ✅

1. **Always Logged In**
   - `components/providers/auth-provider.tsx` - Always returns demo user
   - No login/registration needed
   - User session never expires

2. **No Route Protection**
   - `components/auth/protected-route.tsx` - Bypassed authentication checks
   - All pages accessible without login

## How to Run

### Backend

```bash
cd backend
npm install
npm run dev
```

Server starts on `http://localhost:5000` (or port specified in env)

### Frontend

```bash
cd adaptive-learning-platform
npm install
npm run dev
```

Frontend starts on `http://localhost:3000`

## Testing the Prototype

1. **Start Backend**
   ```bash
   cd backend && npm run dev
   ```

2. **Start Frontend**
   ```bash
   cd adaptive-learning-platform && npm run dev
   ```

3. **Access Application**
   - Open browser to `http://localhost:3000`
   - You're automatically logged in as "Demo User"
   - No authentication required!

4. **Test Workflow Generation**
   ```bash
   curl -X POST http://localhost:5000/api/workflows/generate \
     -H "Content-Type: application/json" \
     -d '{
       "user_intent": "Learn React in 4 weeks",
       "user_id": "demo-user"
     }'
   ```

   Or just use the frontend - navigate to "Create Workflow" and enter your learning goal.

## API Endpoints (No Auth Required!)

All endpoints work without authentication:

- `GET /health` - Server health and storage stats
- `POST /api/workflows/generate` - Generate learning workflow
- `GET /api/workflows` - List all workflows
- `POST /api/tutor/session` - Start tutor session
- `POST /api/practice/generate` - Generate practice problems
- And more...

## Environment Variables

Only need these for the prototype:

**Backend** (`backend/.env` or `backend/.env.local`):
```env
GEMINI_API_KEY=your-api-key-here
PORT=5000
NODE_ENV=development
```

**Frontend** (`adaptive-learning-platform/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Key Features in Prototype Mode

✅ **No Setup Required** - No database installation needed  
✅ **Instant Start** - Just `npm run dev` and go  
✅ **No Auth Hassle** - Always logged in as demo user  
✅ **Full Functionality** - All AI features work normally  
✅ **Easy Testing** - Perfect for demos and assessments  

## Limitations

⚠️ **Data Lost on Restart** - All workflows/sessions cleared when server restarts  
⚠️ **Single User** - Everything stored for "demo-user" only  
⚠️ **No Persistence** - Not suitable for production  

## Reverting to Full Mode (Optional)

If you need authentication and database back:

1. Revert database imports from `mock-db.ts` to `db.ts`
2. Uncomment auth routes in `server.ts`
3. Restore original auth provider and protected route logic
4. Run database migrations: `npm run db:migrate`

## Support

For issues with prototype mode, check:
- Backend logs for API errors
- Frontend console for client errors
- `/health` endpoint for storage stats

---

**Demo User ID**: `demo-user`  
**Mode**: Prototype (No Auth, In-Memory Storage)  
**Status**: Ready for Assessment ✅
