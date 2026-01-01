import { NextRequest, NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-setup';

/**
 * GET /api/health - Health check endpoint for the AI agent
 * Returns system status, configuration, and connectivity information
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now();
  
  try {
    // Check environment configuration
    const envCheck = {
      geminiApiKey: !!process.env.GEMINI_API_KEY,
      geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      nodeEnv: process.env.NODE_ENV || 'development',
    };
    
    // Check agent initialization
    let agentStatus = {
      initialized: false,
      error: null as string | null
    };
    
    try {
      const agent = await getAgent();
      const stats = agent.getStats();
      agentStatus = {
        initialized: stats.initialized,
        error: null
      };
    } catch (error) {
      agentStatus = {
        initialized: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
    
    const responseTime = Date.now() - startTime;
    
    // Determine overall health status
    const isHealthy = envCheck.geminiApiKey && agentStatus.initialized;
    
    const healthData = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime}ms`,
      version: '1.0.0',
      environment: {
        node: process.version,
        platform: process.platform,
        uptime: `${Math.floor(process.uptime())}s`
      },
      configuration: envCheck,
      agent: agentStatus,
      endpoints: {
        chat: '/api/chat',
        health: '/api/health'
      }
    };
    
    return NextResponse.json(healthData, {
      status: isHealthy ? 200 : 503
    });
    
  } catch (error) {
    console.error('Health check error:', error);
    
    return NextResponse.json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Health check failed',
      responseTime: `${Date.now() - startTime}ms`
    }, { status: 503 });
  }
}