# 🎨 Frontend Meta Prompt - AI-Driven Adaptive Learning Platform

## 📋 Project Context

Build a modern, responsive, and intuitive frontend for an **AI-Driven Adaptive Learning Platform** that provides personalized learning experiences. The platform uses AI to generate custom learning roadmaps, provide interactive tutoring, create practice questions, and track student progress with intelligent remediation.

---

## 🎯 Core Value Proposition

**Problem**: Traditional learning platforms don't adapt to individual learning styles, pace, or mistakes.

**Solution**: An adaptive platform that:
- Generates personalized week-by-week learning roadmaps
- Provides AI tutoring that adapts to your learning style (Socratic vs Direct)
- Creates dynamic practice questions and quizzes
- Analyzes mistakes and creates custom remediation plans
- Tracks progress with real-time confidence scoring

---

## 💻 Tech Stack Requirements

### Mandatory Technologies
```json
{
  "framework": "Next.js 14+ (App Router)",
  "ui_library": "React 18+",
  "styling": "Tailwind CSS",
  "components": "shadcn/ui",
  "state_management": "React Context API or Zustand",
  "http_client": "axios",
  "forms": "react-hook-form + zod",
  "charts": "recharts or tremor",
  "animations": "framer-motion",
  "icons": "lucide-react",
  "toast_notifications": "sonner",
  "date_handling": "date-fns"
}
```

### Design System
- **Color Palette**: Modern, professional, accessible (WCAG AA compliant)
  - Primary: Deep blue/purple gradient (#4F46E5 to #7C3AED)
  - Success: Emerald (#10B981)
  - Warning: Amber (#F59E0B)
  - Error: Rose (#EF4444)
  - Neutral: Slate grays
- **Typography**: Inter or Geist Sans (clean, modern, readable)
- **Spacing**: Consistent 4px/8px grid system
- **Shadows**: Subtle depth, avoid harsh shadows
- **Borders**: Rounded corners (6-12px), thin borders (1px)
- **Theme**: Support light/dark mode toggle

---

## 🏗️ Application Structure

### Pages & Routes

#### 1. **Public Pages** (No Auth Required)

##### `/` - Landing Page
**Purpose**: Marketing page explaining the platform

**Sections**:
- Hero section with gradient background
  - Headline: "AI-Powered Learning That Adapts to You"
  - Subheadline: "Personalized roadmaps, adaptive tutoring, and intelligent practice"
  - CTA buttons: "Get Started Free" (primary), "Watch Demo" (secondary)
- Features section (3-column grid)
  - Feature 1: "🗺️ Smart Roadmaps" - AI generates week-by-week learning plans
  - Feature 2: "🤖 Adaptive Tutoring" - Teaching style adjusts to your preferences
  - Feature 3: "📊 Progress Tracking" - Real-time confidence scoring
  - Feature 4: "✅ Intelligent Practice" - Auto-generated quizzes and exercises
  - Feature 5: "🔄 Smart Remediation" - Custom plans when you struggle
  - Feature 6: "📈 Mistake Analysis" - Learn from error patterns
- How it works (4-step timeline)
  - Step 1: Tell us what you want to learn
  - Step 2: AI creates your personalized roadmap
  - Step 3: Learn with adaptive AI tutor
  - Step 4: Practice and track your progress
- Social proof section
  - Stats: "1000+ learners", "95% completion rate", "4.9/5 rating"
- Footer with links

##### `/login` - Login Page
**Layout**: Centered card (max-width: 420px)

**Components**:
- Logo and platform name
- Heading: "Welcome back"
- Email input (with validation icon)
- Password input (with show/hide toggle)
- "Remember me" checkbox
- "Sign In" button (full width, gradient)
- "Forgot password?" link
- Divider with "Don't have an account?"
- "Sign up" link
- Subtle background pattern or gradient

**Validation**: Real-time email format check, password required

##### `/register` - Registration Page
**Layout**: Centered card (max-width: 420px)

**Components**:
- Logo and platform name
- Heading: "Start learning today"
- Name input
- Email input (with validation)
- Password input (strength indicator)
- Confirm password input
- Learning preferences (dropdown):
  - Learning style: Socratic / Guided / Direct
  - Experience level: Beginner / Intermediate / Advanced
  - Weekly time commitment: 5h / 10h / 15h / 20h+
- Terms checkbox: "I agree to Terms of Service"
- "Create Account" button (gradient)
- "Already have an account? Sign in" link

**Validation**: Email unique check, password strength (8+ chars), passwords match

---

#### 2. **Authenticated Pages** (Require Login)

##### `/dashboard` - Main Dashboard
**Layout**: Sidebar + Main content area

**Sidebar Navigation** (collapsible on mobile):
- Logo at top
- User profile section (avatar, name, badge)
- Navigation items:
  - 📊 Dashboard (active)
  - 🗺️ My Learning Paths
  - 📚 Active Lessons
  - ✅ Practice & Quizzes
  - 📈 Progress & Stats
  - ⚙️ Settings
- Bottom: Theme toggle, Logout

**Main Content**:
- Header: "Welcome back, [Name]!" with current date
- Quick stats cards (4-column grid):
  - Card 1: "Active Paths" - Count + icon
  - Card 2: "Completed Topics" - Count + progress ring
  - Card 3: "Average Confidence" - Percentage + trend arrow
  - Card 4: "Study Streak" - Days + fire icon
- "Continue Learning" section
  - List of in-progress workflows (cards)
  - Each card shows:
    - Workflow title (e.g., "Learn React.js")
    - Progress bar with percentage
    - Current subtopic
    - "Resume" button
    - Time remaining estimate
- "Recommended Actions" section
  - Smart suggestions based on progress:
    - "Complete practice for TypeScript Basics"
    - "Review mistakes in Variables & Types"
    - "Start next lesson: Advanced Functions"
- "Recent Activity" timeline
  - Last 5 activities with timestamps
  - Icons for different activity types

##### `/workflows` - Learning Paths Page
**Layout**: Header + Grid view

**Header**:
- Page title: "My Learning Paths"
- "Create New Path" button (gradient, prominent)
- View toggle: Grid / List
- Filter/Sort options: All / Active / Completed / By Date

**Content**:
- Empty state (if no workflows):
  - Illustration of learning path
  - "No learning paths yet"
  - "Create your first personalized roadmap"
  - Large "Get Started" button
- Grid of workflow cards (3 columns):
  - Card design:
    - Status badge (top-right): Pending / In Progress / Completed
    - Icon/emoji representing topic
    - Title (e.g., "Master TypeScript")
    - Description (user intent truncated)
    - Progress bar
    - Stats row: X/Y topics completed, Z hours
    - Footer: Created date + "View Details" button
  - Hover effect: Subtle lift + shadow

##### `/workflows/create` - Create New Workflow
**Layout**: Multi-step wizard (centered, max-width: 720px)

**Step Indicator**: 1️⃣ → 2️⃣ → 3️⃣ (visual progress)

**Step 1: What do you want to learn?**
- Large heading: "Let's create your learning path"
- Text area (auto-expanding):
  - Placeholder: "I want to learn React.js for web development..."
  - Helper text: "Be specific! Include your goals, timeline, and current level."
- Examples section (clickable chips to auto-fill):
  - "Learn Python for data science"
  - "Master TypeScript basics in 4 weeks"
  - "Build full-stack apps with Next.js"
- "Next" button (disabled until text entered)

**Step 2: Customize preferences**
- Duration slider: 2-16 weeks
- Difficulty selection (3 cards):
  - Beginner: "New to this topic"
  - Intermediate: "Some experience"
  - Advanced: "Deep dive & mastery"
- Learning style (3 cards):
  - Socratic: "Learn through questions"
  - Guided: "Step-by-step with examples"
  - Direct: "Concise explanations"
- "Back" + "Next" buttons

**Step 3: Review & Generate**
- Summary card:
  - Your goal (editable)
  - Preferences list
  - Estimated completion date
- "Generate My Roadmap" button (large, gradient, pulsing glow)
- Loading state:
  - Animated spinner
  - "AI is analyzing your request..."
  - "Creating personalized roadmap..."
  - Progress messages every 2 seconds

**Success State**:
- Confetti animation
- "Your roadmap is ready! 🎉"
- Preview of roadmap (first 2 weeks)
- "Start Learning" button → redirects to `/workflows/[id]`

##### `/workflows/[id]` - Workflow Details Page
**Layout**: Two-column layout (sidebar + main)

**Left Sidebar** (30% width, sticky):
- Workflow header:
  - Back button
  - Title + edit icon
  - Status badge
- Overall progress:
  - Circular progress chart (percentage)
  - Confidence score (with color gradient)
  - Time spent (hours)
- Quick actions:
  - "Continue Learning" button (gradient)
  - "Take Practice Quiz"
  - "View Progress Report"
- Workflow info:
  - Created: [date]
  - Updated: [time ago]
  - Difficulty: [level]

**Main Content Area** (70% width):
- Tabs: Overview / Roadmap / Progress

**Overview Tab**:
- Roadmap summary card
  - Total weeks
  - Total subtopics
  - Key objectives (bullet list)
- Current focus section
  - "You are here" marker
  - Current week + topic
  - Next 3 upcoming topics (preview)
- Recent activity for this workflow

**Roadmap Tab**:
- Expandable accordion by week:
  - Week header: "Week 1: Introduction to TypeScript"
    - Expand/collapse icon
    - Duration estimate
  - Expanded view:
    - Subtopics list (each is clickable):
      - Checkbox (checked if completed)
      - Subtopic title
      - Status indicator (Not started / In progress / Completed / Struggling)
      - Confidence score (if started)
      - "Start" / "Resume" / "Review" button
    - Learning objectives (collapsible section)
- Visual progress indicators per week (mini progress bars)

**Progress Tab**:
- Statistics cards (3-column):
  - Completion rate
  - Average confidence
  - Total practice questions answered
- Progress over time chart (line graph)
  - X-axis: Weeks
  - Y-axis: Confidence score
  - Show trend line
- Subtopics breakdown (table):
  - Columns: Subtopic | Status | Confidence | Time Spent | Actions
  - Color-coded status
  - Sort by any column
  - "View Details" action per row

##### `/learn/[subtopic_id]` - Learning Interface
**Layout**: Full-screen learning mode (no sidebar)

**Top Navigation Bar** (compact, semi-transparent):
- Back to workflow button
- Breadcrumb: Workflow > Week X > Subtopic
- Progress indicator: X/Y subtopics
- Timer (time in session)
- Exit button

**Main Learning Area**:
- Tabs: Tutor / Practice / Resources

**Tutor Tab** (Chat Interface):
- Chat messages container:
  - AI tutor messages (left-aligned, gradient bubble):
    - Avatar (AI icon)
    - Message text (markdown support)
    - Timestamp
  - User messages (right-aligned, solid bubble):
    - Message text
    - Timestamp
  - System messages (centered, subtle):
    - "Subtopic completed! 🎉"
    - "Practice unlocked"
- Input area (bottom, sticky):
  - Text input (auto-expanding, max 4 lines)
  - Placeholder: "Ask a question or request examples..."
  - Send button
  - Mic button (optional voice input)
  - Character count (subtle)
- Sidebar panel (toggleable):
  - "Quick Actions":
    - "I don't understand"
    - "Give me an example"
    - "What's next?"
  - Progress for this subtopic:
    - Messages exchanged
    - Understanding level (0-100)
    - "Mark as Complete" button (if 3+ messages)

**Practice Tab**:
- Header:
  - "Practice: [Subtopic Name]"
  - Type: Quiz / Practice
  - Question count
- Question display:
  - Progress: Question X of Y
  - Question text (large, readable)
  - Question type indicator (MCQ / Short Answer / Code)
  - Multiple choice options (if applicable):
    - Clickable cards
    - Hover effect
    - Selection state
  - Short answer input (if text response)
  - Code editor (if code question) - syntax highlighted
  - "Previous" / "Next" / "Submit" buttons
- Timer (optional, non-intrusive)
- Progress dots at bottom (filled = answered)

**Results Screen** (after submission):
- Score card (large, centered):
  - Percentage score with circular progress
  - Points: X/Y
  - Color-coded (green if >70%, yellow if 40-70%, red if <40%)
- Detailed results:
  - Each question with:
    - Question number
    - Your answer
    - Correct answer (if wrong)
    - Feedback (AI explanation)
    - Status icon (✓ or ✗)
- Overall feedback section:
  - Strengths (green chips)
  - Weaknesses (amber chips)
  - Suggestions (blue cards with icons)
- Action buttons:
  - "Retry Practice" (if score < 70%)
  - "Continue Learning"
  - "Review Mistakes" (if any)
- Auto-created remediation notice (if score < 70%):
  - Alert banner: "We've created a review plan for you"
  - "Start Review Session" button

##### `/remediation/[subtopic_id]` - Remediation Session
**Layout**: Similar to learning interface but with special UI treatment

**Visual Differences**:
- Amber/orange accent color (instead of primary blue)
- Icon indicator: 🔄 Remediation Mode
- Progress tracker showing remediation steps

**Content**:
- Remediation strategy indicator:
  - Badge showing strategy (Reteach / Practice More / Concept Review)
  - Explanation of what will happen
- Enhanced tutor chat:
  - AI focuses on identified weak areas
  - More examples and explanations
  - Gentler, encouraging tone
- Targeted practice questions:
  - Only on problematic concepts
  - Increasing difficulty
- Readiness check (after reviewing):
  - "Are you ready to try again?"
  - Shows: Messages reviewed, Current confidence
  - Recommendation (Continue / Ready to retry)
  - "Retry Practice" button (enabled when ready)

##### `/progress` - Global Progress & Stats
**Layout**: Dashboard-style analytics page

**Header**:
- Page title: "Your Learning Journey"
- Date range selector (Last 7 days / 30 days / All time)
- "Export Report" button

**Content Sections**:

1. **Overview Stats** (4 cards):
   - Total learning paths
   - Completed subtopics
   - Average confidence score
   - Total study hours

2. **Progress Over Time** (large chart):
   - Line chart showing confidence trend
   - Multiple lines if multiple workflows
   - Interactive tooltips
   - Legend

3. **Workflows Summary** (table):
   - Columns: Name | Progress | Confidence | Status | Last Activity
   - Progress bars inline
   - Clickable rows → workflow details
   - Color-coded status

4. **Recent Achievements** (cards):
   - Badges/awards earned
   - Milestones reached
   - Streaks achieved
   - Celebratory icons

5. **Strengths & Weaknesses** (two-column):
   - Left: Top strengths (from evaluations)
   - Right: Areas to improve
   - Visual indicators (icons, colors)

6. **Practice Statistics**:
   - Total questions attempted
   - Average score
   - Success rate chart (donut)
   - Question types breakdown

##### `/settings` - Settings Page
**Layout**: Sidebar navigation + content panels

**Settings Navigation** (left sidebar):
- Profile
- Preferences
- Notifications
- Security
- Billing (placeholder)

**Profile Panel**:
- Avatar upload (drag & drop or click)
- Name input
- Email (read-only, verified badge)
- Bio/About textarea
- "Save Changes" button

**Preferences Panel**:
- Learning style selection (cards)
- Default difficulty level
- Weekly time commitment slider
- Language preference (dropdown)
- Timezone selector
- "Save Preferences" button

**Notifications Panel**:
- Email notifications toggles:
  - New roadmap ready
  - Practice reminder
  - Milestone achieved
  - Weekly progress report
- Push notifications (if supported)
- "Save Settings" button

**Security Panel**:
- Change password section:
  - Current password input
  - New password input
  - Confirm password input
  - "Update Password" button
- Active sessions list
- "Log out all devices" button (danger)

**Theme Panel**:
- Theme selector:
  - Light mode (preview card)
  - Dark mode (preview card)
  - System (auto)
- Accent color picker (optional)
- Font size adjuster

---

## 🔐 Authentication Flow

### Implementation Requirements

**JWT Storage**: 
- Store token in httpOnly cookie (if possible) or localStorage
- Include in all API requests: `Authorization: Bearer {token}`

**Protected Routes**:
- Check authentication on app load
- Redirect to `/login` if not authenticated
- Show loading state during auth check
- Persist auth state across refreshes

**Login Flow**:
1. User enters credentials
2. POST to `/api/auth/login`
3. Store JWT token
4. Fetch user profile (GET `/api/auth/me`)
5. Redirect to `/dashboard`

**Registration Flow**:
1. User fills registration form
2. POST to `/api/auth/register`
3. Auto-login (use returned token)
4. Redirect to `/workflows/create` (onboarding)

**Logout Flow**:
1. Clear token from storage
2. Call POST `/api/auth/logout` (optional)
3. Redirect to `/login`
4. Clear all cached data

---

## 📡 Backend API Integration

**Base URL**: `http://localhost:3000` (development)

### API Endpoints Reference

#### Authentication
```typescript
// Register
POST /api/auth/register
Body: { email, password, name, learning_preferences }
Response: { token, user }

// Login
POST /api/auth/login
Body: { email, password }
Response: { token, user }

// Get Current User
GET /api/auth/me
Headers: { Authorization: "Bearer {token}" }
Response: { user }

// Update Profile
PUT /api/auth/profile
Body: { name?, learning_preferences? }
Response: { user }
```

#### Workflows
```typescript
// Generate Workflow with AI
POST /api/workflows/generate
Body: { 
  user_intent: string,
  preferences: {
    level: "beginner" | "intermediate" | "advanced",
    learning_style: "socratic" | "guided" | "direct",
    duration_weeks: number
  }
}
Response: { workflow, generation }

// List User Workflows
GET /api/workflows?page=1&limit=10
Response: { workflows: [], total, pages }

// Get Workflow Details
GET /api/workflows/:id
Response: { workflow, subtopics, progress }

// Start Workflow (generates roadmap)
POST /api/workflows/:id/start
Response: { workflow, subtopics }

// Get Workflow Status
GET /api/workflows/:id/status
Response: { status, current_node, completed_nodes }
```

#### Tutor Sessions
```typescript
// Create Tutor Session
POST /api/tutor/session
Body: { workflow_id, subtopic_id }
Response: { session, initial_prompt }

// Get Session
GET /api/tutor/session/:id
Response: { session }

// Update Session (send message)
PUT /api/tutor/session/:id
Body: { 
  messages: [{ role: "user", content: string }],
  understanding_level?: number
}
Response: { session, ai_response }

// Complete Subtopic
POST /api/tutor/session/:id/complete-subtopic
Response: { success, next_action }
```

#### Practice
```typescript
// Generate Practice Questions
POST /api/practice/generate
Body: {
  workflow_id,
  topic,
  covered_units: string[],
  test_mode: "quiz" | "practice",
  learning_depth,
  num_questions: number
}
Response: { questions, test_mode, type }

// Submit Practice Answers
POST /api/practice/submit
Body: {
  workflow_id,
  subtopic_id,
  questions,
  answers: string[],
  time_taken_seconds
}
Response: {
  score,
  percentage,
  results: [],
  overall_feedback,
  strengths,
  weaknesses,
  suggestions,
  mistake_analysis?, // if score < 70%
  remediation_plan?,
  remediation_session?
}

// Get Practice Attempts
GET /api/practice/attempts/:subtopic_id
Response: { attempts: [] }

// Get Evaluations
GET /api/practice/evaluations/:subtopic_id
Response: { evaluations: [] }

// Get Mistakes
GET /api/practice/mistakes/:subtopic_id
Response: { analyses: [] }
```

#### Progress
```typescript
// Get Workflow Progress
GET /api/progress/workflow/:workflow_id
Response: { progress: [], statistics }

// Get Subtopic Progress
GET /api/progress/subtopic/:subtopic_id
Response: {
  progress,
  tutor_sessions,
  practice_statistics,
  latest_evaluation,
  latest_mistake_analysis
}

// Update Progress
PUT /api/progress/subtopic/:subtopic_id
Body: { status?, confidence_score?, time_spent_seconds? }
Response: { progress }

// Get Summary
GET /api/progress/summary
Response: { workflows: [...] }
```

#### Remediation
```typescript
// Check Readiness
POST /api/remediation/check-readiness/:subtopic_id
Response: {
  isReady,
  messagesReviewed,
  confidenceLevel,
  recommendation
}

// Retry Practice
POST /api/remediation/retry-practice/:subtopic_id
Response: { authorized, message }

// Get Remediation History
GET /api/remediation/history/:subtopic_id
Response: {
  mistake_analyses,
  remediation_sessions,
  practice_timeline,
  total_attempts,
  improvement_trend
}
```

---

## 🎨 UI/UX Design Principles

### Visual Design
1. **Modern & Clean**: Minimal clutter, lots of white space
2. **Gradient Accents**: Use subtle gradients for CTAs and highlights
3. **Consistent Iconography**: Use lucide-react icons throughout
4. **Depth with Shadows**: Subtle shadows for cards, avoid flat design
5. **Color-Coded Status**: 
   - Green: Completed, success
   - Blue: In progress, information
   - Amber: Warning, remediation needed
   - Red: Error, struggling
   - Gray: Not started, neutral
6. **Typography Hierarchy**: Clear heading levels, readable body text (16px+)

### Interaction Patterns
1. **Micro-interactions**: Button hover states, loading spinners, transitions
2. **Optimistic Updates**: Update UI immediately, sync in background
3. **Loading States**: Skeleton screens, not blank pages
4. **Error Handling**: Toast notifications for errors, inline validation
5. **Empty States**: Friendly illustrations + helpful CTAs
6. **Success Feedback**: Confetti, checkmarks, positive messaging
7. **Progressive Disclosure**: Show more details on demand, don't overwhelm

### Accessibility
1. **Keyboard Navigation**: Full keyboard support, focus indicators
2. **Screen Readers**: Semantic HTML, ARIA labels where needed
3. **Color Contrast**: WCAG AA minimum (4.5:1 for text)
4. **Focus Management**: Logical tab order, skip links
5. **Error Messages**: Clear, specific, actionable
6. **Alt Text**: Describe all images and icons

### Responsive Design
1. **Mobile First**: Design for mobile, enhance for desktop
2. **Breakpoints**: 
   - Mobile: < 640px
   - Tablet: 640px - 1024px
   - Desktop: > 1024px
3. **Touch Targets**: Minimum 44x44px on mobile
4. **Collapsible Navigation**: Hamburger menu on mobile
5. **Stacked Layouts**: Single column on mobile, grid on desktop
6. **Readable Text**: Larger font sizes on mobile

---

## 🧩 Key Components to Build

### Reusable Components

#### `<WorkflowCard>`
**Props**: workflow, onView, onContinue
**Design**:
- Card with hover effect
- Status badge
- Title + description
- Progress bar
- Stats row
- Action button

#### `<SubtopicListItem>`
**Props**: subtopic, progress, onClick
**Design**:
- Checkbox (status)
- Title
- Status badge (color-coded)
- Confidence score
- Action button

#### `<ChatMessage>`
**Props**: message, type (ai/user/system)
**Design**:
- Avatar
- Message bubble (gradient for AI, solid for user)
- Markdown rendering
- Timestamp

#### `<QuestionCard>`
**Props**: question, answer, onAnswer, showResult
**Design**:
- Question number
- Question text
- Multiple choice options (if applicable)
- Input field (if short answer)
- Code editor (if code)
- Feedback section (after submission)

#### `<ProgressChart>`
**Props**: data, type (line/bar/donut)
**Design**:
- Responsive chart
- Interactive tooltips
- Legend
- Axis labels

#### `<StatCard>`
**Props**: title, value, icon, trend, color
**Design**:
- Icon (top-left)
- Value (large, bold)
- Title (below value)
- Trend indicator (arrow + percentage)
- Gradient background

#### `<StatusBadge>`
**Props**: status, variant
**Design**:
- Color-coded pill
- Icon + text
- Variants: success, warning, error, info, neutral

#### `<LoadingState>`
**Props**: type (spinner/skeleton/pulse)
**Design**:
- Appropriate loading indicator
- Smooth animations
- Matches container size

#### `<EmptyState>`
**Props**: title, description, action, illustration
**Design**:
- Centered layout
- Illustration/icon
- Heading + description
- Call-to-action button

---

## 📱 User Flows to Implement

### 1. New User Onboarding
```
Register → (Auto-login) → Create First Workflow Wizard → 
Generate Roadmap (loading) → View Roadmap → Start First Subtopic
```

### 2. Daily Learning Session
```
Login → Dashboard → Continue Learning (from card) → 
Tutor Chat → (3+ messages) → Mark Complete → 
Practice Quiz → Submit Answers → View Results → 
(If score < 70%: Remediation Session) → Back to Dashboard
```

### 3. Practice & Remediation Loop
```
Select Subtopic → Generate Practice → Answer Questions → 
Submit → View Score (66%) → Mistake Analysis Auto-triggers → 
Remediation Plan Created → Review Session → 
Check Readiness → Retry Practice → Pass (80%) → 
Continue to Next Topic
```

### 4. Progress Monitoring
```
Dashboard → View Progress Tab → See All Workflows → 
Select Workflow → View Detailed Stats → 
Identify Struggling Topic → Resume Learning
```

---

## 🎯 State Management Strategy

### Global State (Context/Zustand)
- **Auth State**: user, token, isAuthenticated
- **Theme State**: theme (light/dark)
- **Workflows State**: workflows list, active workflow
- **UI State**: sidebar collapsed, toast notifications

### Local State (useState/useReducer)
- Form inputs
- Modal open/closed
- Accordion expanded/collapsed
- Current question index in quiz
- Chat messages

### Server State (React Query/SWR)
- API data fetching
- Caching
- Automatic refetching
- Optimistic updates

---

## 🚀 Performance Requirements

1. **Fast Initial Load**: < 3 seconds to interactive
2. **Optimized Images**: Next.js Image component, WebP format
3. **Code Splitting**: Dynamic imports for heavy components
4. **Lazy Loading**: Load components as needed
5. **Debounced Inputs**: Search, autocomplete (300ms delay)
6. **Infinite Scroll**: For long lists (workflows, messages)
7. **Virtualization**: For very long lists (react-window)
8. **Memoization**: useMemo/useCallback for expensive computations

---

## ✨ Advanced Features (Nice to Have)

1. **Real-time Updates**: WebSocket for chat
2. **Offline Support**: Service worker, cache API data
3. **Voice Input**: Speech-to-text for chat
4. **Code Playground**: Embedded code editor with preview
5. **Gamification**: Points, badges, leaderboards
6. **Social Features**: Share progress, invite friends
7. **Export Reports**: PDF progress reports
8. **Calendar Integration**: Schedule learning sessions
9. **Mobile App**: React Native version
10. **AI Avatar**: Animated tutor character

---

## 📋 Implementation Checklist

### Phase 1: Foundation
- [ ] Next.js project setup with App Router
- [ ] Install shadcn/ui components
- [ ] Configure Tailwind CSS
- [ ] Set up axios with interceptors
- [ ] Create authentication context
- [ ] Build login/register pages
- [ ] Implement protected route wrapper
- [ ] Set up theme provider (light/dark)

### Phase 2: Core Features
- [ ] Dashboard layout with sidebar
- [ ] Dashboard overview page
- [ ] Workflows list page
- [ ] Create workflow wizard (3 steps)
- [ ] Workflow details page with tabs
- [ ] Learning interface (tutor chat)
- [ ] Practice interface (questions)
- [ ] Results page

### Phase 3: Advanced Features
- [ ] Remediation session UI
- [ ] Progress analytics page
- [ ] Settings page
- [ ] All reusable components
- [ ] Toast notification system
- [ ] Loading states everywhere
- [ ] Error boundaries

### Phase 4: Polish
- [ ] Responsive design (all breakpoints)
- [ ] Animations and transitions
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Dark mode refinement
- [ ] Empty states
- [ ] Error handling

---

## 🎨 Design Inspiration & References

**Similar Platforms**:
- Khan Academy (learning structure)
- Duolingo (gamification, progress)
- Notion (clean UI, cards)
- Linear (modern design, gradients)
- Vercel Dashboard (stats, analytics)
- ChatGPT (chat interface)

**Component Libraries**:
- shadcn/ui (primary)
- Magic UI (animations)
- Aceternity UI (advanced effects)

**Color Palettes**:
- Primary: Vercel-style blue-purple gradient
- Success: GitHub green
- Warning: Tailwind amber
- Error: Tailwind rose

---

## 📝 Code Structure Example

```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx
│   └── register/
│       └── page.tsx
├── (marketing)/
│   └── page.tsx (landing)
├── (dashboard)/
│   ├── layout.tsx (sidebar)
│   ├── dashboard/
│   │   └── page.tsx
│   ├── workflows/
│   │   ├── page.tsx (list)
│   │   ├── create/
│   │   │   └── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── learn/
│   │   └── [subtopic_id]/
│   │       └── page.tsx
│   ├── remediation/
│   │   └── [subtopic_id]/
│   │       └── page.tsx
│   ├── progress/
│   │   └── page.tsx
│   └── settings/
│       └── page.tsx
├── api/ (if needed for server actions)
└── globals.css

components/
├── ui/ (shadcn components)
├── layout/
│   ├── Sidebar.tsx
│   ├── Header.tsx
│   └── Footer.tsx
├── workflow/
│   ├── WorkflowCard.tsx
│   ├── SubtopicList.tsx
│   └── CreateWorkflowWizard.tsx
├── learning/
│   ├── ChatMessage.tsx
│   ├── ChatInput.tsx
│   └── TutorInterface.tsx
├── practice/
│   ├── QuestionCard.tsx
│   ├── QuizInterface.tsx
│   └── ResultsDisplay.tsx
├── progress/
│   ├── ProgressChart.tsx
│   ├── StatCard.tsx
│   └── ProgressTable.tsx
└── common/
    ├── LoadingState.tsx
    ├── EmptyState.tsx
    ├── StatusBadge.tsx
    └── ErrorBoundary.tsx

lib/
├── api/
│   ├── auth.ts
│   ├── workflows.ts
│   ├── tutor.ts
│   ├── practice.ts
│   └── progress.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useWorkflows.ts
│   └── useToast.ts
├── utils/
│   ├── axios-instance.ts
│   ├── format.ts
│   └── constants.ts
└── contexts/
    ├── AuthContext.tsx
    └── ThemeContext.tsx

types/
├── api.ts
├── workflow.ts
├── practice.ts
└── user.ts
```

---

## 🚦 Getting Started

### For AI Code Generators (v0, Lovable, Replit)

**Step 1**: Set up the project foundation
```bash
npx create-next-app@latest learning-platform --typescript --tailwind --app
cd learning-platform
npx shadcn-ui@latest init
```

**Step 2**: Install dependencies
```bash
npm install axios zustand react-hook-form zod date-fns lucide-react
npm install recharts framer-motion sonner
npm install @hookform/resolvers
```

**Step 3**: Create the base layout
- Build the authentication pages first (login, register)
- Implement auth context and protected routes
- Create the dashboard layout with sidebar

**Step 4**: Build core features in order
1. Dashboard overview
2. Workflows list and creation
3. Workflow details
4. Learning interface
5. Practice interface
6. Progress tracking

**Step 5**: Add polish
- Responsive design
- Loading states
- Error handling
- Animations
- Dark mode

---

## 🎯 Success Criteria

**Must Have**:
- ✅ All authentication flows working
- ✅ Create and view workflows
- ✅ Tutor chat interface functional
- ✅ Practice quiz interface working
- ✅ Progress tracking displaying correctly
- ✅ Responsive on mobile and desktop
- ✅ Dark mode support
- ✅ Loading and error states

**Should Have**:
- ✅ Remediation flow UI
- ✅ Advanced charts and analytics
- ✅ Smooth animations
- ✅ Keyboard navigation
- ✅ Toast notifications
- ✅ Settings page

**Nice to Have**:
- Voice input
- Real-time updates
- Offline support
- Export functionality
- Gamification elements

---

## 📞 API Base Configuration

```typescript
// lib/utils/axios-instance.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 🎨 Design Tokens

```typescript
// tailwind.config.ts additions
{
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          // ... full scale
          900: '#312e81',
          DEFAULT: '#4F46E5',
        },
        success: {
          DEFAULT: '#10B981',
          light: '#D1FAE5',
          dark: '#065F46',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          dark: '#92400E',
        },
        error: {
          DEFAULT: '#EF4444',
          light: '#FEE2E2',
          dark: '#991B1B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.12)',
        'hard': '0 8px 24px rgba(0, 0, 0, 0.16)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
}
```

---

## 🔥 Priority Features for MVP

**Week 1** (Must Complete):
1. Authentication (login/register)
2. Dashboard layout
3. Workflow creation wizard
4. Workflow list and details

**Week 2** (High Priority):
5. Tutor chat interface
6. Practice quiz interface
7. Results and feedback display
8. Basic progress tracking

**Week 3** (Medium Priority):
9. Remediation UI
10. Advanced progress analytics
11. Settings page
12. Polish and responsive design

---

This comprehensive prompt contains everything needed to build a production-ready frontend for the adaptive learning platform. Use this as the complete specification for AI code generators or development teams.

**Key Advantages**:
- 🎯 Clear requirements for every page
- 🎨 Detailed design specifications
- 📡 Complete API integration guide
- 🧩 Reusable component library
- ✨ Modern UI/UX patterns
- 📱 Mobile-first responsive design
- ♿ Accessibility built-in
- 🚀 Performance optimized

Generate the frontend with confidence! 🚀
