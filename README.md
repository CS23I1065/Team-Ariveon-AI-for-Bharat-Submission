# Adaptive Learning Platform - MIC MVP

AI-Driven Adaptive Learning Platform for Microsoft Imagine Cup

## 🏗️ Project Structure

```
project/
├── backend/                    # Backend services
│   ├── agents.py              # FastAPI server (Python) for AI agents
│   ├── server.ts              # Express/Next.js API server (TypeScript)
│   ├── package.json           # Node.js dependencies
│   └── requirements.txt       # Python dependencies
├── adaptive-learning-platform/ # Frontend Next.js application
│   └── package.json           # Frontend dependencies
├── n8n/                       # Workflow definitions (legacy)
└── requirements.txt           # Root Python dependencies
```

## 🛠️ Technology Stack

### Backend

**Python Stack:**
- **FastAPI** - Modern Python web framework
- **Uvicorn** - ASGI server
- **Boto3** - AWS SDK for Bedrock LLM integration

**Node.js/TypeScript Stack:**
- **Node.js** v18+
- **TypeScript** - Type-safe JavaScript
- **Express** - Web server framework
- **Next.js** - React framework with API routes
- **Better-SQLite3** - Database
- **LangChain** - AI orchestration
- **JWT** - Authentication

### Frontend

- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Radix UI** - Component library
- **Zustand** - State management
- **React Hook Form** - Form handling
- **Zod** - Schema validation

## 📋 Prerequisites

- **Node.js** >= 18.0.0
- **Python** >= 3.9
- **pnpm** (recommended for frontend) or npm
- **AWS Credentials** (for Bedrock access)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd project
```

### 2. Install Python Dependencies

```bash
# Install Python packages for agents.py
pip install -r requirements.txt

# Or if using a virtual environment (recommended):
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Install Frontend Dependencies

```bash
cd adaptive-learning-platform
pnpm install
# or: npm install
```

### 5. Configure Environment Variables

#### Backend Environment (.env)

Create `backend/.env`:

```env
# AWS Configuration (for agents.py)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_DEFAULT_REGION=us-east-1

# Agents API Configuration
AGENTS_API_URL=http://localhost:8000

# Google Gemini API (for TypeScript backend)
GEMINI_API_KEY=your_gemini_api_key

# Session Configuration
SESSION_SECRET=your_session_secret_here

# Optional: Model Configuration
GEMINI_MODEL=gemini-2.5-flash
MAX_TOKENS=8192
TEMPERATURE=0.7

# Server Configuration
PORT=3000
NODE_ENV=development
```

#### AWS Credentials Setup

For agents.py to access AWS Bedrock:

```bash
# Option 1: Configure AWS CLI
aws configure

# Option 2: Set environment variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_DEFAULT_REGION=us-east-1
```

## 🏃 Running the Application

### Start All Services

You'll need **3 terminal windows**:

#### Terminal 1: Python FastAPI Server (agents.py)

```bash
cd backend
python agents.py

# Or with uvicorn directly:
uvicorn agents:app --host 0.0.0.0 --port 8000 --reload
```

✅ Server runs at: `http://localhost:8000`

#### Terminal 2: TypeScript Backend Server

```bash
cd backend
npm run dev
```

✅ Backend API runs at: `http://localhost:3000`

#### Terminal 3: Frontend Application

```bash
cd adaptive-learning-platform
pnpm dev
```

✅ Frontend runs at: `http://localhost:3000` (or next available port)

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run agents.py integration tests
npm run test:n8n

# Run Sprint 3 integration tests
npm run test:sprint3
```

### Database Operations

```bash
cd backend

# Initialize database
npm run db:init

# Reset database
npm run db:reset
```

## 📡 API Endpoints

### Agents.py (Python FastAPI) - Port 8000

- **POST** `/gen-found` - Generate learning roadmap
- **POST** `/tutor-prompt-generator` - Generate tutor prompts
- **POST** `/practice-generator` - Generate practice questions
- **POST** `/evaluator` - Evaluate answers
- **POST** `/mistake-analysis` - Analyze mistakes

### Backend (TypeScript) - Port 3000

- **POST** `/api/auth/register` - User registration
- **POST** `/api/auth/login` - User login
- **GET** `/api/progress` - Get user progress
- **POST** `/api/practice/generate` - Generate practice
- **POST** `/api/practice/submit` - Submit practice answers
- **GET** `/api/workflows` - Get workflows
- And more...

## 🔧 Development Scripts

### Backend

```bash
npm run dev          # Start dev server with hot reload
npm run build        # Build TypeScript
npm run start        # Start production server
npm run lint         # Type check with TypeScript
npm run db:init      # Initialize database
npm run db:reset     # Reset database
```

### Frontend

```bash
pnpm dev            # Start development server
pnpm build          # Build for production
pnpm start          # Start production server
pnpm lint           # Run ESLint
```

## 📚 Documentation

- [Backend API Documentation](backend/API_DOCUMENTATION.md)
- [Architecture Overview](ARCHITECTURE_OVERVIEW.md)
- [Project Documentation](ARIVEON_PROJECT_DOCUMENTATION.md)

## 🐛 Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

```bash
# Find process using port 8000
lsof -ti:8000 | xargs kill -9

# Find process using port 3000
lsof -ti:3000 | xargs kill -9
```

### AWS Bedrock Access Issues

Ensure:
1. AWS credentials are configured
2. Your AWS account has Bedrock access enabled
3. The model `meta.llama3-70b-instruct-v1:0` is available in `us-east-1`

### Database Issues

```bash
cd backend
npm run db:reset  # Reset and reinitialize database
```

## 📝 License

[Add your license information here]

## 👥 Contributors

[Add contributor information here]

## 🤝 Contributing

[Add contribution guidelines here]
