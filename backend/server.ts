import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, isDatabaseInitialized } from './database/init';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import workflowRoutes from './routes/workflow.routes';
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
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    name: 'MIC MVP Backend API',
    version: '1.0.0',
    description: 'AI-Driven Adaptive Learning Platform - Microsoft Imagine Cup',
    endpoints: {
      health: '/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        profile: 'PUT /api/auth/profile',
        logout: 'POST /api/auth/logout'
      },
      workflows: {
        create: 'POST /api/workflows',
        list: 'GET /api/workflows',
        summaries: 'GET /api/workflows/summaries',
        getById: 'GET /api/workflows/:id',
        progress: 'GET /api/workflows/:id/progress',
        nodes: 'GET /api/workflows/:id/nodes',
        update: 'PUT /api/workflows/:id',
        delete: 'DELETE /api/workflows/:id',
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
      console.log('🚀 MIC MVP Backend Server Started');
      console.log('='.repeat(50));
      console.log(`📍 Server: http://localhost:${PORT}`);
      console.log(`🏥 Health: http://localhost:${PORT}/health`);
      console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
      console.log(`📊 Workflows: http://localhost:${PORT}/api/workflows`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('='.repeat(50) + '\n');
      
      logger.info('Server started successfully', { port: PORT, env: process.env.NODE_ENV || 'development' });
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
