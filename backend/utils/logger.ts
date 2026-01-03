import winston from 'winston';
import path from 'path';
import fs from 'fs';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for console output
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Custom format for file output
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: fileFormat,
  transports: [
    // Write all logs to combined.log
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    // Write errors to error.log
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

// Helper functions for structured logging
export const logRequest = (method: string, url: string, userId?: string) => {
  logger.info('HTTP Request', {
    method,
    url,
    userId: userId || 'anonymous',
  });
};

export const logResponse = (
  method: string,
  url: string,
  statusCode: number,
  duration: number
) => {
  logger.info('HTTP Response', {
    method,
    url,
    statusCode,
    duration: `${duration}ms`,
  });
};

export const logError = (error: Error, context?: Record<string, any>) => {
  logger.error('Application Error', {
    message: error.message,
    stack: error.stack,
    ...context,
  });
};

export const logWorkflow = (action: string, workflowId: string, userId: string) => {
  logger.info('Workflow Action', {
    action,
    workflowId,
    userId,
  });
};

export const logNodeExecution = (
  nodeId: string,
  nodeType: string,
  status: string,
  duration?: number
) => {
  logger.info('Node Execution', {
    nodeId,
    nodeType,
    status,
    duration: duration ? `${duration}ms` : undefined,
  });
};

export const logTutorSession = (
  sessionId: string,
  action: string,
  metadata?: Record<string, any>
) => {
  logger.info('Tutor Session', {
    sessionId,
    action,
    ...metadata,
  });
};

export default logger;
