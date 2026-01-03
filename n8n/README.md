# N8n Workflows - Import These Into N8n

## 📁 Files in This Folder

This folder contains 5 n8n workflow JSON files that need to be imported into your n8n instance.

### Workflow Files

1. **node-1(roadmap).json** ✅
   - Webhook: `/gen-found`
   - Function: Generates learning roadmap
   - Status: Already working!

2. **node-2.0(prompt for tutor).json** ⚠️
   - Webhook: `/tutor-prompt-generator`
   - Function: Generates dynamic tutor prompts
   - **Requires**: Google Gemini API credentials in n8n

3. **node-3(practice).json** ⚠️
   - Webhook: `/practice-generator`
   - Function: Generates practice questions/quizzes

4. **node-4(evaluator).json** ⚠️
   - Webhook: `/evaluator`
   - Function: Evaluates user answers and provides scores

5. **node-5(mistake analysis).json** ⚠️
   - Webhook: `/mistake-analysis`
   - Function: Analyzes mistakes and suggests remediation

---

## 🚀 How to Import

### Quick Steps

For each workflow file:

1. Open n8n: `http://localhost:5678`
2. Click **"+ Add workflow"**
3. Click **⋮ menu** → **"Import from file"**
4. Select the workflow JSON file
5. **Click the "Active" toggle** (top-right, must be ON/green)
6. Click **"Save"**

---

## ⚠️ Important: Activation Required

**The workflows MUST be activated for the backend to use them!**

After importing each workflow:
- Look for the toggle switch in the **top-right corner**
- Make sure it's **ON** (green/blue color)
- You should see **"Active"** label

If not activated, you'll get **404 errors** when testing.

---

## 🔑 Node 2 Credentials

**node-2.0(prompt for tutor).json** uses Google Gemini:

1. After importing, open the workflow
2. Click on "Google Gemini Chat Model" node
3. Add credential: "Google PaLM API"
4. Use the same **GEMINI_API_KEY** from your backend `.env` file
5. Save

---

## ✅ Verify Setup

After importing all workflows:

1. **Check n8n dashboard**: All 5 should show "Active" status
2. **Run backend tests**:
   ```bash
   cd ../backend
   npm run test:n8n
   ```
3. **Expected result**: All 5 tests pass ✅

---

## 📖 Detailed Guides

- **Step-by-step**: See `/N8N_IMPORT_STEPS.md` in project root
- **Troubleshooting**: See `/N8N_SETUP_GUIDE.md` in project root
- **Quick start**: See `/QUICK_START.md` in project root

---

## 🔍 Workflow Details

### Node 1: Roadmap Generator
- **Input**: `{ topic, level, duration }`
- **Output**: `{ roadmap: [...] }`
- **LLM**: Azure Foundry Llama-3.3-70B

### Node 2: Tutor Prompt Generator
- **Input**: `{ user_profile, current_lesson, mistake_context }`
- **Output**: `{ prompt: "..." }`
- **LLM**: Google Gemini 2.5-flash

### Node 3: Practice Generator
- **Input**: `{ topic, covered_units, test_mode, num_questions }`
- **Output**: `{ type, questions: [...] }`
- **LLM**: Azure Foundry Llama-3.3-70B

### Node 4: Evaluator
- **Input**: `{ topic, questions, user_answers }`
- **Output**: `{ score, max_score, results: [...] }`
- **LLM**: Azure Foundry Llama-3.3-70B

### Node 5: Mistake Analysis
- **Input**: `{ topic, questions, user_answers }`
- **Output**: `{ analysis: [...] }`
- **LLM**: Azure Foundry Llama-3.3-70B

---

## 🐛 Common Issues

### "Webhook not registered" (404 error)
- **Cause**: Workflow not activated
- **Solution**: Open workflow, toggle "Active" ON, save

### Node 2 credential error
- **Cause**: Missing Google Gemini credentials
- **Solution**: Add Google PaLM API credential in n8n

### Port mismatch
- **Cause**: n8n running on different port
- **Solution**: Update `N8N_WEBHOOK_URL` in backend `.env`

---

## 📝 Notes

- All webhooks use **POST** method
- All workflows have **"Respond to Webhook"** nodes for proper HTTP responses
- Webhook paths match the backend `N8nWebhookClient` expectations
- Node 1 is already active (that's why 1/5 tests passed)
- Nodes 2-5 need to be imported and activated

---

**After importing and activating all workflows, your integration will be 100% functional!** 🎉
