import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, isDatabaseInitialized } from './database/init';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware';
import workflowRoutes from './routes/workflow.routes';
import tutorRoutes from './routes/tutor.routes';
import practiceRoutes from './routes/practice.routes';
import progressRoutes from './routes/progress.routes';
import remediationRoutes from './routes/remediation.routes';
import logger from './utils/logger';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

/**
 * Middleware
 */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: (req as any).user?.userId || 'anonymous',
    });
  });
  
  next();
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'prototype',
    note: 'Database enabled, no authentication required',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

/**
 * API Routes
 */
app.use('/api/workflows', workflowRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/practice', practiceRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/remediation', remediationRoutes);

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    name: 'MIC MVP Backend API - Prototype Mode',
    version: '1.0.0',
    description: 'AI-Driven Adaptive Learning Platform - Microsoft Imagine Cup',
    mode: 'prototype',
    note: 'No authentication required. Database enabled. User ID defaults to demo-user.',
    demoUserId: 'demo-user',
    demoUserId: 'demo-user',
    endpoints: {
      health: '/health',
      workflows: {
        generate: 'POST /api/workflows/generate',
        templates: 'GET /api/workflows/templates',
        create: 'POST /api/workflows',
        list: 'GET /api/workflows',
        summaries: 'GET /api/workflows/summaries',
        getById: 'GET /api/workflows/:id',
        progress: 'GET /api/workflows/:id/progress',
        nodes: 'GET /api/workflows/:id/nodes',
        update: 'PUT /api/workflows/:id',
        delete: 'DELETE /api/workflows/:id',
        start: 'POST /api/workflows/:id/start',
        executeNode: 'POST /api/workflows/:id/nodes/:nodeId/execute',
        next: 'POST /api/workflows/:id/next',
        status: 'GET /api/workflows/:id/status',
      },
      tutor: {
        createSession: 'POST /api/tutor/session',
        getSession: 'GET /api/tutor/session/:id',
        updateSession: 'PUT /api/tutor/session/:id',
        completeSubtopic: 'POST /api/tutor/session/:id/complete-subtopic',
        listSessions: 'GET /api/tutor/sessions',
      },
      practice: {
        generate: 'POST /api/practice/generate',
        submit: 'POST /api/practice/submit',
        attempts: 'GET /api/practice/attempts/:subtopic_id',
        evaluations: 'GET /api/practice/evaluations/:subtopic_id',
        mistakes: 'GET /api/practice/mistakes/:subtopic_id',
      },
      progress: {
        workflow: 'GET /api/progress/workflow/:workflow_id',
        subtopic: 'GET /api/progress/subtopic/:subtopic_id',
        updateSubtopic: 'PUT /api/progress/subtopic/:subtopic_id',
        summary: 'GET /api/progress/summary',
      },
      remediation: {
        checkReadiness: 'POST /api/remediation/check-readiness/:subtopic_id',
        retryPractice: 'POST /api/remediation/retry-practice/:subtopic_id',
        history: 'GET /api/remediation/history/:subtopic_id',
      },
    },
  });
});

/**
 * 404 Handler
 */
app.use(notFoundMiddleware);

/**
 * Error Handler (must be last)
 */
app.use(errorMiddleware);

/**
 * Initialize and start server
 */
async function startServer() {
  try {
    // Initialize database if not already initialized
    if (!isDatabaseInitialized()) {
      logger.info('Database not initialized. Initializing...');
      await initializeDatabase();
      logger.info('Database initialized successfully');
    } else {
      logger.info('Database already initialized');
    }

    // Start server
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(50));
      console.log('🚀 MIC MVP Backend Server Started - PROTOTYPE MODE');
      console.log('='.repeat(50));
      console.log(`📍 Server: http://localhost:${PORT}`);
      console.log(`🏥 Health: http://localhost:${PORT}/health`);
      console.log(`📊 Workflows: http://localhost:${PORT}/api/workflows`);
      console.log(`🤖 Tutor: http://localhost:${PORT}/api/tutor`);
      console.log(`✏️  Practice: http://localhost:${PORT}/api/practice`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📝 Mode: Prototype (No Auth, Database Enabled)`);
      console.log(`👤 Demo User ID: demo-user`);
      console.log('='.repeat(50) + '\n');
      
      logger.info('Server started successfully', { port: PORT, env: process.env.NODE_ENV || 'development', mode: 'prototype' });
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start server
startServer();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
