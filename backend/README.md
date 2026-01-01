# LangChain AI Agent with Google Gemini

A production-ready LangChain-powered AI agent using Google Gemini API, built with Next.js and TypeScript.

## Features

- 🤖 **LangChain Integration**: Modern LangChain patterns with Google Gemini LLM
- 💬 **Conversation Continuity**: Session-based memory management
- 🔧 **Configurable**: JSON-based system prompts and environment configuration
- 🚀 **Production Ready**: Error handling, validation, and health checks
- 📝 **Type Safe**: Full TypeScript implementation
- 🔒 **Secure**: Environment-based API key management

## Project Structure

```
backend/
├── app/
│   └── api/
│       ├── chat/
│       │   └── route.ts          # Main chat API endpoint
│       └── health/
│           └── route.ts          # Health check endpoint
├── config/
│   └── system-prompt.json        # AI agent system prompt
├── lib/
│   ├── agent-setup.ts           # LangChain agent configuration
│   ├── memory-manager.ts        # Conversation memory management
│   └── prompt-loader.ts         # System prompt loader utility
├── .env.example                 # Environment variables template
├── next.config.js              # Next.js configuration
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
└── README.md                   # This file
```

## Quick Start

### 1. Environment Setup

Create a `.env.local` file with your configuration:

```bash
cp .env.example .env.local
```

Add your Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
SESSION_SECRET=your_secure_session_secret
GEMINI_MODEL=gemini-1.5-flash
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api/chat`

## API Endpoints

### Chat Endpoint

**POST** `/api/chat`

Send a message to the AI agent:

```json
{
  "message": "Hello, how are you?",
  "sessionId": "optional-session-id",
  "config": {
    "temperature": 0.7,
    "maxTokens": 1000
  }
}
```

Response:

```json
{
  "success": true,
  "data": {
    "content": "Hello! I'm doing well, thank you for asking...",
    "sessionId": "uuid-session-id",
    "messageCount": 2,
    "timestamp": "2026-01-02T10:00:00.000Z"
  },
  "sessionId": "uuid-session-id"
}
```

**GET** `/api/chat?action=history&sessionId={id}`

Retrieve conversation history:

```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-session-id",
    "history": [
      {
        "type": "human",
        "content": "Hello, how are you?",
        "timestamp": "2026-01-02T10:00:00.000Z"
      },
      {
        "type": "ai",
        "content": "Hello! I'm doing well, thank you for asking...",
        "timestamp": "2026-01-02T10:00:01.000Z"
      }
    ]
  }
}
```

**DELETE** `/api/chat?sessionId={id}`

Clear conversation history for a session.

### Health Check

**GET** `/api/health`

Check system status and configuration:

```json
{
  "status": "healthy",
  "timestamp": "2026-01-02T10:00:00.000Z",
  "responseTime": "45ms",
  "version": "1.0.0",
  "configuration": {
    "geminiApiKey": true,
    "geminiModel": "gemini-1.5-flash"
  },
  "agent": {
    "initialized": true,
    "error": null
  }
}
```

## System Prompt Configuration

The AI agent's behavior is defined in `config/system-prompt.json`:

```json
{
  "role": "system",
  "content": "You are an intelligent and helpful AI assistant...",
  "personality": {
    "traits": ["helpful", "knowledgeable", "friendly"],
    "tone": "conversational yet informative"
  },
  "capabilities": {
    "knowledge_areas": ["general knowledge", "programming"],
    "interaction_style": "adaptive to user needs"
  },
  "guidelines": [
    "Always be truthful and admit when you don't know something",
    "Provide clear, well-structured responses"
  ],
  "conversation_settings": {
    "max_context_length": 32000,
    "temperature": 0.7,
    "maintain_memory": true
  }
}
```

## Memory Management

The system uses in-memory storage for conversation sessions with automatic cleanup:

- **Session Timeout**: 24 hours of inactivity
- **Message Limit**: 50 messages per session (automatically truncated)
- **Memory Limit**: 1000 active sessions maximum
- **Auto Cleanup**: Expired sessions are automatically removed

## Configuration Options

### Environment Variables

| Variable | Description | Default |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | Required |
| `GEMINI_MODEL` | Gemini model to use | `gemini-1.5-flash` |
| `MAX_TOKENS` | Maximum tokens per response | `8192` |
| `TEMPERATURE` | Model temperature | `0.7` |
| `SESSION_SECRET` | Session encryption secret | Required |

### Runtime Configuration

You can override model settings per request:

```json
{
  "message": "Your message",
  "config": {
    "temperature": 0.5,
    "maxTokens": 2000
  }
}
```

## Error Handling

The API provides detailed error responses:

```json
{
  "success": false,
  "error": "Error description",
  "details": "Additional error context (if applicable)"
}
```

Common error scenarios:
- Missing or invalid API key
- Invalid request format
- Session not found
- Rate limiting
- Model connectivity issues

## Production Deployment

### Environment Setup

1. Set production environment variables
2. Configure proper session secrets
3. Set up monitoring and logging

### Scaling Considerations

- **Memory Storage**: Consider Redis or database for session storage
- **Rate Limiting**: Implement API rate limiting
- **Monitoring**: Add application monitoring
- **Security**: Implement authentication if needed

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

## Development

### Adding New Features

1. **Custom Tools**: Extend the agent with LangChain tools
2. **Persistent Memory**: Replace in-memory storage with database
3. **Authentication**: Add user authentication and session management
4. **Streaming**: Implement streaming responses

### Testing

Test the API endpoints:

```bash
# Health check
curl http://localhost:3000/api/health

# Send a message
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, world!"}'
```

## Troubleshooting

### Common Issues

1. **"GEMINI_API_KEY environment variable is required"**
   - Ensure your API key is properly set in `.env.local`

2. **Agent initialization failed**
   - Check your system prompt JSON file is valid
   - Verify file permissions

3. **Memory issues with large conversations**
   - Conversations are automatically truncated to 50 messages
   - Consider implementing database storage for production

### Debug Mode

Enable debug logging by setting `NODE_ENV=development`.

## License

MIT License - see LICENSE file for details.