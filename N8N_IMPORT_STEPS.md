# Step-by-Step: Import N8n Workflows

## Current Status

Based on your test results:
- ✅ **Node 1 (Roadmap)** - Working! Already active
- ❌ **Node 2 (Tutor Prompt)** - Not active (using fallback)
- ❌ **Node 3 (Practice)** - Not active (404 error)
- ❌ **Node 4 (Evaluator)** - Not active (404 error)
- ❌ **Node 5 (Mistake Analysis)** - Not active (404 error)

---

## What You Need to Do

### Option 1: Import via n8n UI (Recommended)

1. **Open n8n** in browser: `http://localhost:5678`

2. **For each workflow** (Nodes 2, 3, 4, 5):

   **a. Import the workflow:**
   - Click "+ Add workflow" (top right)
   - Click the 3-dot menu (⋮) in top-right
   - Select "Import from file"
   - Navigate to: `/home/pritha/Desktop/project/n8n/`
   - Select the workflow file:
     - `node-2.0(prompt for tutor).json`
     - `node-3(practice).json`
     - `node-4(evaluator).json`
     - `node-5(mistake analysis).json`

   **b. Activate the workflow:**
   - After import, you'll see the workflow canvas
   - Look for the toggle switch in **top-right corner**
   - Click it to turn it **ON** (should turn green/blue)
   - You should see "Active" label appear
   - Click "Save" button

   **c. Verify webhook path:**
   - Click on the first node (Webhook node)
   - In the right panel, check "Path" field matches:
     - Node 2: `tutor-prompt-generator`
     - Node 3: `practice-generator`
     - Node 4: `evaluator`
     - Node 5: `mistake-analysis`

3. **Special: Node 2 requires Google Gemini credentials**

   - Open `node-2.0(prompt for tutor)` workflow
   - Click on the "Google Gemini Chat Model" node
   - In the right panel, you'll see "Credential to connect with"
   - Click "Create New Credential"
   - Select "Google PaLM API"
   - Enter your **GEMINI_API_KEY** (same one from backend `.env`)
   - Save the credential
   - Save the workflow

---

### Option 2: Quick Import All at Once

If n8n supports it, you can import all workflows quickly:

1. Go to n8n Settings (gear icon)
2. Look for "Import/Export" or "Workflows"
3. Import all 4 remaining workflow files at once
4. **Still need to activate each one manually!**

---

## Verification Steps

After importing and activating all workflows:

### 1. Check n8n Dashboard

Go to: `http://localhost:5678/workflows`

You should see 5 workflows listed, all with **"Active"** status:
- ✅ node-1(roadmap) - Active
- ✅ node-2.0(prompt for tutor) - Active
- ✅ node-3(practice) - Active
- ✅ node-4(evaluator) - Active
- ✅ node-5(mistake analysis) - Active

### 2. Check Webhook URLs

Click on each workflow and verify the webhook URL shows:
- Node 1: `http://localhost:5678/webhook/gen-found`
- Node 2: `http://localhost:5678/webhook/tutor-prompt-generator`
- Node 3: `http://localhost:5678/webhook/practice-generator`
- Node 4: `http://localhost:5678/webhook/evaluator`
- Node 5: `http://localhost:5678/webhook/mistake-analysis`

### 3. Re-run Tests

```bash
cd /home/pritha/Desktop/project/backend
npm run test:n8n
```

**Expected**: All 5 tests pass ✅

---

## If Tests Still Fail

### Workflow shows "Active" but 404 error persists

**Solution**: The workflow might need to be re-saved after activation
1. Open the workflow
2. Make a small change (e.g., add a space to a comment)
3. Save
4. Verify toggle is still ON
5. Test again

### Node 2 fails with credential error

**Solution**: Add Google Gemini credentials
1. Open workflow "node-2.0(prompt for tutor)"
2. Click "Google Gemini Chat Model" node
3. Add credentials with your GEMINI_API_KEY
4. Save workflow

### Port mismatch

If n8n is running on a different port:
1. Check n8n URL in browser
2. Update backend `.env`:
   ```
   N8N_WEBHOOK_URL=http://localhost:YOUR_PORT/webhook
   ```
3. Restart backend server

---

## Visual Guide

### Where to find the "Active" toggle:

```
┌─────────────────────────────────────────────────┐
│  [Workflow Name]        [Test] [Save] [⋮] [🔄] │ ← Top bar
│                                       ☑️ Active │ ← Toggle here!
├─────────────────────────────────────────────────┤
│                                                  │
│  [Webhook] → [Code] → [HTTP Request] → [...]   │
│                                                  │
└─────────────────────────────────────────────────┘
```

The toggle is a switch that should be:
- **Green/Blue** = Active ✅
- **Gray** = Inactive ❌

---

## Need More Help?

If workflows still don't work after following these steps:

1. **Check n8n logs** in the terminal where n8n is running
2. **Check backend logs**: `backend/logs/combined.log`
3. **Verify n8n version**: Run `n8n --version` (should be v1.x or higher)
4. **Try test workflow**: Create a simple test workflow with just a webhook node to verify n8n is working

---

## Summary

**Do this for each of the 4 workflows (Nodes 2-5):**
1. ✅ Import from file
2. ✅ Activate toggle (turn ON)
3. ✅ Save workflow
4. ✅ Verify "Active" status
5. ✅ (Node 2 only) Add Gemini credentials

**Then run**: `npm run test:n8n`

**Goal**: All 5 tests pass! 🎉
