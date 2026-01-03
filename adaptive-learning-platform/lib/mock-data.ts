import type {
  Workflow,
  WorkflowProgress,
  ProgressSummary,
  TutorSession,
  GeneratePracticeResponse,
  SubmitPracticeResponse,
  SubtopicProgress,
} from "./api/types"

// ============ WORKFLOWS ============
export const mockWorkflows: Workflow[] = [
  {
    id: "wf-1",
    user_id: "user-1",
    user_intent: "Master TypeScript for React Development",
    status: "active",
    created_at: "2024-01-01T10:00:00Z",
    updated_at: "2024-01-03T15:30:00Z",
    topics: [
      {
        id: "topic-1",
        name: "TypeScript Fundamentals",
        description: "Core TypeScript concepts and syntax",
        order: 1,
        subtopics: [
          { id: "st-1", name: "Types & Interfaces", description: "Basic and advanced types", order: 1, estimated_time_minutes: 45 },
          { id: "st-2", name: "Generics", description: "Generic types and constraints", order: 2, estimated_time_minutes: 60 },
          { id: "st-3", name: "Utility Types", description: "Built-in utility types", order: 3, estimated_time_minutes: 30 },
        ],
      },
      {
        id: "topic-2",
        name: "TypeScript with React",
        description: "Using TypeScript in React applications",
        order: 2,
        subtopics: [
          { id: "st-4", name: "Component Props", description: "Typing React component props", order: 1, estimated_time_minutes: 40 },
          { id: "st-5", name: "Hooks Typing", description: "Type-safe React hooks", order: 2, estimated_time_minutes: 50 },
          { id: "st-6", name: "Context & Reducers", description: "Typed context and state management", order: 3, estimated_time_minutes: 55 },
        ],
      },
    ],
  },
  {
    id: "wf-2",
    user_id: "user-1",
    user_intent: "Learn Machine Learning with Python",
    status: "active",
    created_at: "2024-01-02T09:00:00Z",
    updated_at: "2024-01-03T12:00:00Z",
    topics: [
      {
        id: "topic-3",
        name: "Python Basics for ML",
        description: "Essential Python for machine learning",
        order: 1,
        subtopics: [
          { id: "st-7", name: "NumPy Fundamentals", description: "Array operations and linear algebra", order: 1, estimated_time_minutes: 60 },
          { id: "st-8", name: "Pandas DataFrames", description: "Data manipulation with Pandas", order: 2, estimated_time_minutes: 75 },
          { id: "st-9", name: "Matplotlib & Seaborn", description: "Data visualization", order: 3, estimated_time_minutes: 45 },
        ],
      },
      {
        id: "topic-4",
        name: "Supervised Learning",
        description: "Classification and regression algorithms",
        order: 2,
        subtopics: [
          { id: "st-10", name: "Linear Regression", description: "Simple and multiple regression", order: 1, estimated_time_minutes: 50 },
          { id: "st-11", name: "Decision Trees", description: "Tree-based models", order: 2, estimated_time_minutes: 55 },
          { id: "st-12", name: "Neural Networks Intro", description: "Basic neural network concepts", order: 3, estimated_time_minutes: 90 },
        ],
      },
    ],
  },
  {
    id: "wf-3",
    user_id: "user-1",
    user_intent: "Full-Stack Web Development with Next.js",
    status: "active",
    created_at: "2024-01-03T08:00:00Z",
    updated_at: "2024-01-03T16:00:00Z",
    topics: [
      {
        id: "topic-5",
        name: "Next.js Fundamentals",
        description: "Core Next.js concepts",
        order: 1,
        subtopics: [
          { id: "st-13", name: "App Router", description: "File-based routing system", order: 1, estimated_time_minutes: 40 },
          { id: "st-14", name: "Server Components", description: "React Server Components", order: 2, estimated_time_minutes: 55 },
          { id: "st-15", name: "Data Fetching", description: "SSR, SSG, and ISR", order: 3, estimated_time_minutes: 60 },
        ],
      },
      {
        id: "topic-6",
        name: "Database & APIs",
        description: "Backend development with Next.js",
        order: 2,
        subtopics: [
          { id: "st-16", name: "API Routes", description: "Building REST APIs", order: 1, estimated_time_minutes: 45 },
          { id: "st-17", name: "Prisma ORM", description: "Database operations", order: 2, estimated_time_minutes: 70 },
          { id: "st-18", name: "Authentication", description: "NextAuth.js setup", order: 3, estimated_time_minutes: 80 },
        ],
      },
    ],
  },
]

// ============ SUBTOPIC PROGRESS ============
export const mockSubtopicProgress: SubtopicProgress[] = [
  // TypeScript workflow
  { subtopic_id: "st-1", status: "completed", confidence: 92, time_spent_seconds: 2700, attempts: 2, last_accessed: "2024-01-02T10:00:00Z" },
  { subtopic_id: "st-2", status: "completed", confidence: 85, time_spent_seconds: 3600, attempts: 3, last_accessed: "2024-01-02T14:00:00Z" },
  { subtopic_id: "st-3", status: "in_progress", confidence: 65, time_spent_seconds: 1200, attempts: 1, last_accessed: "2024-01-03T09:00:00Z" },
  { subtopic_id: "st-4", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-5", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-6", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  // ML workflow
  { subtopic_id: "st-7", status: "completed", confidence: 88, time_spent_seconds: 3300, attempts: 2, last_accessed: "2024-01-02T16:00:00Z" },
  { subtopic_id: "st-8", status: "in_progress", confidence: 70, time_spent_seconds: 2400, attempts: 1, last_accessed: "2024-01-03T11:00:00Z" },
  { subtopic_id: "st-9", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-10", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-11", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-12", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  // Next.js workflow
  { subtopic_id: "st-13", status: "completed", confidence: 95, time_spent_seconds: 2100, attempts: 1, last_accessed: "2024-01-03T10:00:00Z" },
  { subtopic_id: "st-14", status: "completed", confidence: 82, time_spent_seconds: 3000, attempts: 2, last_accessed: "2024-01-03T14:00:00Z" },
  { subtopic_id: "st-15", status: "in_progress", confidence: 55, time_spent_seconds: 1800, attempts: 1, last_accessed: "2024-01-03T16:00:00Z" },
  { subtopic_id: "st-16", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-17", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
  { subtopic_id: "st-18", status: "not_started", confidence: 0, time_spent_seconds: 0, attempts: 0, last_accessed: null },
]

// ============ WORKFLOW PROGRESS ============
export const mockWorkflowProgress: WorkflowProgress[] = [
  {
    workflow: mockWorkflows[0],
    progress: mockSubtopicProgress.filter((p) => ["st-1", "st-2", "st-3", "st-4", "st-5", "st-6"].includes(p.subtopic_id)),
    completion_percentage: 42,
    average_confidence: 81,
    total_time_spent_seconds: 7500,
  },
  {
    workflow: mockWorkflows[1],
    progress: mockSubtopicProgress.filter((p) => ["st-7", "st-8", "st-9", "st-10", "st-11", "st-12"].includes(p.subtopic_id)),
    completion_percentage: 28,
    average_confidence: 79,
    total_time_spent_seconds: 5700,
  },
  {
    workflow: mockWorkflows[2],
    progress: mockSubtopicProgress.filter((p) => ["st-13", "st-14", "st-15", "st-16", "st-17", "st-18"].includes(p.subtopic_id)),
    completion_percentage: 45,
    average_confidence: 77,
    total_time_spent_seconds: 6900,
  },
]

// ============ PROGRESS SUMMARY ============
export const mockProgressSummary: ProgressSummary = {
  workflows: [
    {
      workflow: mockWorkflows[0],
      completion_percentage: 42,
      average_confidence: 81,
      total_time_spent_seconds: 7500,
      next_subtopic: mockWorkflows[0].topics[0].subtopics[2],
    },
    {
      workflow: mockWorkflows[1],
      completion_percentage: 28,
      average_confidence: 79,
      total_time_spent_seconds: 5700,
      next_subtopic: mockWorkflows[1].topics[0].subtopics[1],
    },
    {
      workflow: mockWorkflows[2],
      completion_percentage: 45,
      average_confidence: 77,
      total_time_spent_seconds: 6900,
      next_subtopic: mockWorkflows[2].topics[0].subtopics[2],
    },
  ],
  total_workflows: 3,
  overall_average_confidence: 79,
  total_time_spent_seconds: 20100,
}

// ============ TUTOR SESSIONS ============
export const mockTutorSessions: Record<string, TutorSession> = {
  "st-3": {
    id: "session-1",
    subtopic_id: "st-3",
    status: "active",
    created_at: "2024-01-03T09:00:00Z",
    updated_at: "2024-01-03T09:30:00Z",
    messages: [
      {
        id: "msg-1",
        role: "assistant",
        content: "Welcome! Today we'll explore TypeScript's **Utility Types**. These are built-in types that help you transform other types. Let's start with a question: What do you think `Partial<T>` does to a type?",
        timestamp: "2024-01-03T09:00:00Z",
      },
      {
        id: "msg-2",
        role: "user",
        content: "I think it makes all properties optional?",
        timestamp: "2024-01-03T09:01:30Z",
      },
      {
        id: "msg-3",
        role: "assistant",
        content: "Exactly right! 🎯 `Partial<T>` takes a type T and makes all its properties optional. For example:\n\n```typescript\ninterface User {\n  name: string;\n  age: number;\n}\n\ntype PartialUser = Partial<User>;\n// Result: { name?: string; age?: number; }\n```\n\nThis is incredibly useful for update functions where you only want to change some properties. Can you think of a real-world scenario where this would be helpful?",
        timestamp: "2024-01-03T09:02:00Z",
      },
      {
        id: "msg-4",
        role: "user",
        content: "Maybe when updating a user profile where they only want to change their email but not other fields?",
        timestamp: "2024-01-03T09:04:00Z",
      },
      {
        id: "msg-5",
        role: "assistant",
        content: "Perfect example! 💡 Here's how that might look:\n\n```typescript\nfunction updateUserProfile(userId: string, updates: Partial<User>) {\n  // Only the fields provided will be updated\n  return db.users.update(userId, updates);\n}\n\n// Usage - only update email\nupdateUserProfile('123', { email: 'new@email.com' });\n```\n\nNow let's explore `Required<T>` - it's the opposite of Partial. What do you think it does?",
        timestamp: "2024-01-03T09:05:00Z",
      },
    ],
    confidence_after: 65,
  },
  "st-8": {
    id: "session-2",
    subtopic_id: "st-8",
    status: "active",
    created_at: "2024-01-03T11:00:00Z",
    updated_at: "2024-01-03T11:45:00Z",
    messages: [
      {
        id: "msg-6",
        role: "assistant",
        content: "Let's dive into **Pandas DataFrames**! 🐼 A DataFrame is like a spreadsheet in Python - it's a 2D labeled data structure. Before we start, what experience do you have with data manipulation?",
        timestamp: "2024-01-03T11:00:00Z",
      },
      {
        id: "msg-7",
        role: "user",
        content: "I've used Excel a lot but I'm new to Pandas",
        timestamp: "2024-01-03T11:01:00Z",
      },
      {
        id: "msg-8",
        role: "assistant",
        content: "Great background! Think of Pandas as a programmable Excel. Let me show you how to create a DataFrame:\n\n```python\nimport pandas as pd\n\ndata = {\n    'Name': ['Alice', 'Bob', 'Charlie'],\n    'Age': [25, 30, 35],\n    'City': ['NYC', 'LA', 'Chicago']\n}\n\ndf = pd.DataFrame(data)\nprint(df)\n```\n\nOutput:\n```\n      Name  Age     City\n0    Alice   25      NYC\n1      Bob   30       LA\n2  Charlie   35  Chicago\n```\n\nNotice how it automatically adds row numbers (called 'index'). How would you select just the 'Name' column?",
        timestamp: "2024-01-03T11:02:30Z",
      },
    ],
    confidence_after: 70,
  },
}

// ============ PRACTICE QUESTIONS ============
export const mockPracticeQuestions: Record<string, GeneratePracticeResponse> = {
  "st-1": {
    session_id: "practice-1",
    questions: [
      {
        id: "q1",
        type: "multiple_choice",
        question: "What is the correct way to define an interface in TypeScript?",
        options: [
          "interface User { name: string }",
          "type User = interface { name: string }",
          "class User interface { name: string }",
          "def interface User { name: string }",
        ],
        correct_answer: "interface User { name: string }",
        explanation: "Interfaces are defined using the 'interface' keyword followed by the name and a block containing property definitions.",
      },
      {
        id: "q2",
        type: "multiple_choice",
        question: "Which type represents values that may be null or undefined?",
        options: ["any", "unknown", "void", "null | undefined"],
        correct_answer: "null | undefined",
        explanation: "Using union types (null | undefined) explicitly shows the possible values, which is more type-safe than 'any'.",
      },
      {
        id: "q3",
        type: "short_answer",
        question: "What keyword is used to make a property optional in a TypeScript interface?",
        correct_answer: "?",
        explanation: "The question mark (?) after a property name makes it optional: { name?: string }",
      },
      {
        id: "q4",
        type: "multiple_choice",
        question: "What is the difference between 'type' and 'interface' in TypeScript?",
        options: [
          "They are exactly the same",
          "Interfaces can be extended, types cannot",
          "Types can represent unions and intersections, interfaces are better for object shapes",
          "Types are faster at compile time",
        ],
        correct_answer: "Types can represent unions and intersections, interfaces are better for object shapes",
        explanation: "While both can define object shapes, types are more flexible for unions, intersections, and mapped types.",
      },
      {
        id: "q5",
        type: "multiple_choice",
        question: "Which is the correct syntax for a tuple type?",
        options: ["[string, number]", "tuple(string, number)", "Tuple<string, number>", "array(string, number)"],
        correct_answer: "[string, number]",
        explanation: "Tuple types use square brackets with the specific types in order: [string, number] represents a 2-element array.",
      },
    ],
  },
  "st-13": {
    session_id: "practice-2",
    questions: [
      {
        id: "q6",
        type: "multiple_choice",
        question: "In Next.js App Router, where should you place a page component?",
        options: [
          "pages/index.js",
          "app/page.tsx",
          "src/components/Page.tsx",
          "routes/home.tsx",
        ],
        correct_answer: "app/page.tsx",
        explanation: "The App Router uses the app directory with page.tsx files for routes.",
      },
      {
        id: "q7",
        type: "multiple_choice",
        question: "What directive makes a component a Client Component?",
        options: ["'use client'", "'client-side'", "'use browser'", "'client component'"],
        correct_answer: "'use client'",
        explanation: "The 'use client' directive at the top of a file marks it as a Client Component.",
      },
      {
        id: "q8",
        type: "short_answer",
        question: "What file name creates a loading UI in Next.js App Router?",
        correct_answer: "loading.tsx",
        explanation: "loading.tsx automatically wraps the page in a Suspense boundary.",
      },
    ],
  },
}

// ============ PRACTICE RESULTS ============
export const mockPracticeResults: SubmitPracticeResponse = {
  score: 4,
  total: 5,
  passed: true,
  confidence_after: 85,
  next_action: "continue",
  results: [
    { question_id: "q1", correct: true, correct_answer: "interface User { name: string }", explanation: "Correct! Interfaces use the 'interface' keyword." },
    { question_id: "q2", correct: true, correct_answer: "null | undefined", explanation: "Correct! Union types are type-safe." },
    { question_id: "q3", correct: true, correct_answer: "?", explanation: "Correct! The ? makes properties optional." },
    { question_id: "q4", correct: false, correct_answer: "Types can represent unions and intersections, interfaces are better for object shapes", explanation: "Types are more flexible for complex type operations." },
    { question_id: "q5", correct: true, correct_answer: "[string, number]", explanation: "Correct! Tuples use square bracket syntax." },
  ],
}

// ============ ACTIVE LESSONS ============
export const mockActiveLessons = [
  {
    id: "st-3",
    workflowId: "wf-1",
    title: "Master TypeScript for React Development",
    subtopic: "Utility Types",
    topic: "TypeScript Fundamentals",
    progress: 65,
    timeRemaining: "15 min",
    lastAccessed: "2024-01-03T09:30:00Z",
    confidence: 65,
  },
  {
    id: "st-8",
    workflowId: "wf-2",
    title: "Learn Machine Learning with Python",
    subtopic: "Pandas DataFrames",
    topic: "Python Basics for ML",
    progress: 45,
    timeRemaining: "30 min",
    lastAccessed: "2024-01-03T11:45:00Z",
    confidence: 70,
  },
  {
    id: "st-15",
    workflowId: "wf-3",
    title: "Full-Stack Web Development with Next.js",
    subtopic: "Data Fetching",
    topic: "Next.js Fundamentals",
    progress: 30,
    timeRemaining: "40 min",
    lastAccessed: "2024-01-03T16:00:00Z",
    confidence: 55,
  },
]

// ============ PRACTICE TOPICS ============
export const mockPracticeTopics = [
  {
    id: "st-1",
    title: "Types & Interfaces",
    workflow: "TypeScript for React",
    questionsAvailable: 15,
    lastScore: 85,
    mastery: 92,
    attempts: 3,
    bestScore: 92,
  },
  {
    id: "st-2",
    title: "Generics",
    workflow: "TypeScript for React",
    questionsAvailable: 12,
    lastScore: 78,
    mastery: 85,
    attempts: 2,
    bestScore: 85,
  },
  {
    id: "st-7",
    title: "NumPy Fundamentals",
    workflow: "Machine Learning with Python",
    questionsAvailable: 18,
    lastScore: 88,
    mastery: 88,
    attempts: 2,
    bestScore: 88,
  },
  {
    id: "st-13",
    title: "App Router",
    workflow: "Next.js Development",
    questionsAvailable: 10,
    lastScore: 95,
    mastery: 95,
    attempts: 1,
    bestScore: 95,
  },
  {
    id: "st-14",
    title: "Server Components",
    workflow: "Next.js Development",
    questionsAvailable: 14,
    lastScore: 72,
    mastery: 82,
    attempts: 3,
    bestScore: 82,
  },
  {
    id: "st-3",
    title: "Utility Types",
    workflow: "TypeScript for React",
    questionsAvailable: 8,
    lastScore: null,
    mastery: 0,
    attempts: 0,
    bestScore: null,
  },
]

// ============ STUDY STATS ============
export const mockStudyStats = {
  totalHoursThisWeek: 12.5,
  totalHoursLastWeek: 9.2,
  currentStreak: 7,
  longestStreak: 14,
  totalQuestionsAnswered: 156,
  correctAnswers: 128,
  topicsCompleted: 5,
  totalTopics: 18,
  weeklyGoalHours: 15,
  weeklyProgress: 83,
  dailyActivity: [
    { day: "Mon", hours: 2.5, lessons: 3 },
    { day: "Tue", hours: 1.8, lessons: 2 },
    { day: "Wed", hours: 3.2, lessons: 4 },
    { day: "Thu", hours: 2.0, lessons: 2 },
    { day: "Fri", hours: 1.5, lessons: 2 },
    { day: "Sat", hours: 0.8, lessons: 1 },
    { day: "Sun", hours: 0.7, lessons: 1 },
  ],
  recentAchievements: [
    { id: "a1", title: "Week Warrior", description: "Completed 7-day streak", earnedAt: "2024-01-03" },
    { id: "a2", title: "Quick Learner", description: "Scored 90%+ on first attempt", earnedAt: "2024-01-02" },
    { id: "a3", title: "Topic Master", description: "Completed a full topic", earnedAt: "2024-01-01" },
  ],
}
