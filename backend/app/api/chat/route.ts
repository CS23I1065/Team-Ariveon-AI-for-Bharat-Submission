import { NextRequest, NextResponse } from 'next/server';
import { getAgent, AgentResponse } from '@/lib/agent-setup';
import { z } from 'zod';

/**
 * Request body validation schema
 */
const ChatRequestSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
  sessionId: z.string().optional(),
  config: z.object({
    temperature: z.number().min(0).max(2).optional(),
    maxTokens: z.number().min(1).max(32000).optional()
  }).optional()
});

/**
 * Response format for chat API
 */
interface ChatResponse {
  success: boolean;
  data?: AgentResponse;
  error?: string;
  sessionId?: string;
}

/**
 * POST /api/chat - Main chat endpoint
 * Accepts user messages and returns AI responses with conversation continuity
 */
export async function POST(request: NextRequest): Promise<NextResponse<ChatResponse>> {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = ChatRequestSchema.parse(body);
    
    const { message, sessionId, config } = validatedData;

    // Get agent instance with optional configuration
    const agent = await getAgent(config);
    
    // Process the message through the agent
    const response = await agent.processMessage(message, sessionId);
    
    // Return successful response
    return NextResponse.json({
      success: true,
      data: response,
      sessionId: response.sessionId
    }, { status: 200 });
    
  } catch (error) {
    console.error('Chat API error:', error);
    
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      } as any, { status: 400 });
    }
    
    // Handle agent initialization errors
    if (error instanceof Error && error.message.includes('GEMINI_API_KEY')) {
      return NextResponse.json({
        success: false,
        error: 'API configuration error'
      }, { status: 500 });
    }
    
    // Generic error response
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}

/**
 * GET /api/chat - Get conversation history and agent status
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const action = searchParams.get('action');
    
    const agent = await getAgent();
    
    // Handle different GET actions
    switch (action) {
      case 'history':
        if (!sessionId) {
          return NextResponse.json({
            success: false,
            error: 'Session ID required for history'
          }, { status: 400 });
        }
        
        const history = agent.getConversationHistory(sessionId, 50);
        return NextResponse.json({
          success: true,
          data: {
            sessionId,
            history: history.map(msg => ({
              type: msg._getType(),
              content: msg.content,
              timestamp: new Date().toISOString()
            }))
          }
        });
      
      case 'stats':
        const stats = agent.getStats();
        return NextResponse.json({
          success: true,
          data: stats
        });
      
      default:
        return NextResponse.json({
          success: true,
          message: 'Chat API is running',
          endpoints: {
            POST: '/api/chat - Send a message',
            'GET (stats)': '/api/chat?action=stats - Get agent statistics',
            'GET (history)': '/api/chat?action=history&sessionId={id} - Get conversation history'
          }
        });
    }
    
  } catch (error) {
    console.error('Chat API GET error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}

/**
 * DELETE /api/chat - Clear conversation history
 */
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
      return NextResponse.json({
        success: false,
        error: 'Session ID required'
      }, { status: 400 });
    }
    
    const agent = await getAgent();
    const cleared = agent.clearConversation(sessionId);
    
    return NextResponse.json({
      success: true,
      data: {
        sessionId,
        cleared
      }
    });
    
  } catch (error) {
    console.error('Chat API DELETE error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}

/**
 * OPTIONS /api/chat - Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return NextResponse.json(
    {},
    {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    }
  );
}