# N8n Workflow Setup Guide

## Issue: Webhooks Not Registered (404 Errors)

The tests are failing because the n8n workflows are not activated in your n8n instance.

```
The requested webhook "POST tutor-prompt-generator" is not registered.
Hint: The workflow must be active for a production URL to run successfully.
```

---

## Solution: Import and Activate N8n Workflows

### Step 1: Start N8n

```bash
# If not already running
n8n start

# Or if installed globally
npx n8n
```

Access n8n at: `http://localhost:5678`

---

### Step 2: Import All 5 Workflows

For each workflow file in `n8n/` folder:

1. **Open n8n** at `http://localhost:5678`
2. Click **"Add workflow"** (top right)
3. Click the **3-dot menu** → **"Import from file"**
4. Select the workflow JSON file
5. **IMPORTANT**: Click the **Activate toggle** (top-right switch - must be ON/green)
6. Click **"Save"**

Import these files in order:

#### ✅ Node 1: Roadmap Generator
- File: `n8n/node-1(roadmap).json`
- Webhook path: `/gen-found`
- Status: ✅ Already working

#### ⚠️ Node 2: Tutor Prompt Generator
- File: `n8n/node-2.0(prompt for tutor).json`
- Webhook path: `/tutor-prompt-generator`
- **Action needed**: Import and activate

#### ⚠️ Node 3: Practice Generator
- File: `n8n/node-3(practice).json`
- Webhook path: `/practice-generator`
- **Action needed**: Import and activate

#### ⚠️ Node 4: Evaluator
- File: `n8n/node-4(evaluator).json`
- Webhook path: `/evaluator`
- **Action needed**: Import and activate

#### ⚠️ Node 5: Mistake Analysis
- File: `n8n/node-5(mistake analysis).json`
- Webhook path: `/mistake-analysis`
- **Action needed**: Import and activate

---

### Step 3: Verify Webhook URLs

After importing each workflow:

1. Open the workflow in n8n
2. Click on the **Webhook node** (first node)
3. In the settings panel, verify:
   - **HTTP Method**: POST
   - **Path**: matches the expected path (e.g., `tutor-prompt-generator`)
   - **Respond**: "Using 'Respond to Webhook' Node"

4. Copy the **Production URL** shown (e.g., `http://localhost:5678/webhook/tutor-prompt-generator`)

---

### Step 4: Activate All Workflows

**CRITICAL**: Each workflow MUST be activated!

1. Open each workflow
2. Look for the toggle switch in the **top-right corner**
3. Make sure it's **ON** (green/blue)
4. You should see "Active" status

---

### Step 5: Test the Setup

Run the integration tests again:

```bash
cd backend
npm run test:n8n
```

**Expected result**: All 5 tests should pass ✅

---

## Troubleshooting

### Test still fails with 404

**Check**:
1. Is n8n running? (`http://localhost:5678`)
2. Are all 5 workflows imported?
3. Are all 5 workflows **ACTIVE** (toggle ON)?
4. Do webhook paths match?

**How to check active workflows**:
1. Go to n8n dashboard
2. Look at the workflows list
3. Active workflows show a green/blue "Active" badge

---

### Wrong webhook URL

If n8n is running on a different port:

1. Update `.env`:
   ```env
   N8N_WEBHOOK_URL=http://localhost:YOUR_PORT/webhook
   ```

2. Restart the backend server

---

### Webhook path mismatch

If the error says "webhook not registered":

1. Open the workflow in n8n
2. Click the Webhook node
3. Check the **Path** setting
4. It should match:
   - Node 1: `gen-found`
   - Node 2: `tutor-prompt-generator`
   - Node 3: `practice-generator`
   - Node 4: `evaluator`
   - Node 5: `mistake-analysis`

---

### Missing credentials

Some workflows use Google Gemini or Azure:

1. **Node 2** uses Google Gemini
   - In n8n, go to **Credentials**
   - Add **Google PaLM API** credential
   - Use your Gemini API key

2. **Nodes 1, 3, 4, 5** use Azure Foundry
   - These use HTTP Request nodes
   - API key is already in the workflow JSON
   - No additional setup needed

---

## Quick Verification Checklist

Before running tests, verify:

- [ ] n8n is running (`http://localhost:5678`)
- [ ] All 5 workflows are imported
- [ ] All 5 workflows show "Active" status
- [ ] Webhook toggle is ON (green) for each workflow
- [ ] Backend `.env` has correct `N8N_WEBHOOK_URL`
- [ ] Backend server is running

---

## Manual Testing (Alternative)

If you want to test individual webhooks manually:

```bash
# Test Node 1 (Roadmap)
curl -X POST http://localhost:5678/webhook/gen-found \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Python",
    "level": "beginner",
    "duration": 4
  }'

# Test Node 2 (Tutor Prompt)
curl -X POST http://localhost:5678/webhook/tutor-prompt-generator \
  -H "Content-Type: application/json" \
  -d '{
    "user_profile": {
      "name": "Test",
      "level": "beginner",
      "learning_style": "guided",
      "urgency": "medium"
    },
    "current_lesson": {
      "topic": "Variables",
      "outcome": "Understand variables",
      "roadmap_step": 1
    }
  }'
```

If these work, then the workflows are active!

---

## Expected Test Output

When everything is set up correctly:

```
✅ Roadmap Generator Test Passed
   - Weeks generated: 4
   - First week: Introduction to TypeScript

✅ Tutor Prompt Generator Test Passed
   - Prompt length: 500+ characters

✅ Practice Generator Test Passed
   - Questions generated: 3
   - Type: quiz

✅ Evaluator Test Passed
   - Score: 1/1
   - Results: 1

✅ Mistake Analysis Test Passed
   - Mistakes analyzed: 0

Total Tests: 5
Passed: 5
Failed: 0
Success Rate: 100.0%

🎉 All tests passed! N8n integration is working correctly.
```

---

## Need Help?

1. Check n8n logs in the terminal where n8n is running
2. Check backend logs in `backend/logs/combined.log`
3. Verify webhook URLs match between n8n and backend

---

**Once all workflows are activated, run the tests again!** 🚀
