# 🎙️ Real-Time Voice AI Agent with LiveKit & RAG

A production-ready voice AI agent that combines **LiveKit WebRTC**, **Speech-to-Text (STT)**, **Large Language Models (LLM)**, **Text-to-Speech (TTS)**, and **Retrieval-Augmented Generation (RAG)** to create an intelligent conversational assistant that can answer questions using uploaded knowledge base documents.

## 🆓 FREE Version Available!

**NEW**: This project now uses **Google Gemini** which has a generous FREE tier!

- ✅ **Google Gemini**: 60 requests/minute FREE
- ✅ **LiveKit**: 50 GB/month FREE
- ✅ **Browser STT/TTS**: Unlimited FREE (built-in)
- ✅ **In-memory Vector Store**: FREE

**See [FREE_SETUP_GUIDE.md](FREE_SETUP_GUIDE.md) for 100% free setup!**

## 🎯 Features

- **Real-time Voice Interaction**: Speak naturally and receive voice responses
- **LiveKit Integration**: Professional WebRTC audio streaming
- **RAG-Powered Responses**: Upload documents (PDF, DOCX, TXT) and get accurate answers with source citations
- **Editable System Prompt**: Customize the agent's behavior and personality
- **Live Transcripts**: See real-time conversation history
- **Source Visualization**: View which KB documents were used to answer each question
- **Multi-Provider Support**:
  - STT: Browser Speech API or OpenAI Whisper
  - LLM: Google Gemini (FREE)
  - TTS: Browser Speech Synthesis or OpenAI/ElevenLabs
  - Vector Store: In-memory (FREE) or Pinecone
  - Embeddings: Google Gemini (FREE)

## 📸 Screenshots

### Main Interface

![Main Interface](screenshots/main-interface.png)
_Complete voice AI interface showing all panels: Voice Controls, System Prompt Editor, Knowledge Base Upload, Live Transcript, and RAG Sources_

### Voice Call in Action

![Voice Call Active](screenshots/voice-call-active.png)
_Active voice call with real-time speech recognition showing "Listening..." status and live transcript updates_

### Knowledge Base Management

![Document Upload](screenshots/kb-upload.png)
_Upload interface showing successful document ingestion with chunk counts and document metadata_

### RAG Sources Visualization

![RAG Sources](screenshots/rag-sources.png)
_RAG panel displaying retrieved document chunks with similarity scores and source citations_

### Live Transcript Panel

![Transcript Panel](screenshots/transcript.png)
_Real-time conversation history with timestamps showing User and Agent interactions_

### System Prompt Editor

![Prompt Editor](screenshots/prompt_editor.png)
_Editable system prompt interface for customizing agent behavior and personality_

---

## 🏗️ System Architecture

```
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │ Frontend │◄────►│ Backend │◄────►│ LiveKit │
    │ React + TS │ │ Node + TS │ │ Server │
    └──────────────┘ └──────────────┘ └──────────────┘
    │
    ├──► STT Service (Whisper)
    ├──► LLM Service (GPT-4o)
    ├──► TTS Service (OpenAI/ElevenLabs)
    └──► Vector Store (Pinecone/Local)

```

### Component Breakdown

**Frontend** (`/frontend`)

- LiveKit room connection & audio controls
- Document upload interface
- Editable system prompt editor
- Live transcript display
- RAG sources visualization panel

**Backend** (`/backend`)

- Express.js REST API
- LiveKit orchestration (token generation, room management)
- STT: Audio transcription using OpenAI Whisper
- LLM: Response generation with RAG context injection
- TTS: Speech synthesis (OpenAI TTS or ElevenLabs)
- KB Ingestion: Document chunking and embedding
- Vector Store: Similarity search for retrieval

## 📦 Project Structure

```

voice-ai-agent/
├── frontend/
│ ├── public/
│ │ └── index.html
│ ├── src/
│ │ ├── components/
│ │ │ ├── LiveKitClient.tsx # Voice interface
│ │ │ ├── PromptEditor.tsx # System prompt editor
│ │ │ ├── UploadKB.tsx # Document upload
│ │ │ ├── RAGPanel.tsx # Source visualization
│ │ │ └── TranscriptPanel.tsx # Conversation history
│ │ ├── utils/
│ │ │ └── apiClient.ts # API wrapper
│ │ ├── App.tsx
│ │ └── index.tsx
│ ├── Dockerfile
│ ├── nginx.conf
│ └── package.json
│
├── backend/
│ ├── src/
│ │ ├── services/
│ │ │ ├── stt-service.ts # Speech-to-Text
│ │ │ ├── llm-service.ts # LLM with RAG
│ │ │ ├── tts-service.ts # Text-to-Speech
│ │ │ ├── kb-ingest.ts # Document ingestion
│ │ │ ├── vectorstore-client.ts # Vector DB client
│ │ │ └── livekit-orchestrator.ts # LiveKit management
│ │ ├── routes/
│ │ │ ├── livekit.ts # LiveKit endpoints
│ │ │ ├── stt.ts # STT endpoints
│ │ │ ├── llm.ts # LLM endpoints
│ │ │ ├── tts.ts # TTS endpoints
│ │ │ └── kb.ts # Knowledge base endpoints
│ │ ├── types/
│ │ │ └── index.ts # TypeScript interfaces
│ │ ├── utils/
│ │ │ └── logger.ts # Winston logger
│ │ └── server.ts # Express app entry
│ ├── Dockerfile
│ ├── tsconfig.json
│ └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md

```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **LiveKit** account and credentials ([livekit.io](https://livekit.io)) - **FREE tier available**
- **Google Gemini** API key ([aistudio.google.com](https://aistudio.google.com)) - **100% FREE**
- (Optional) **OpenAI** API key for Whisper STT ([platform.openai.com](https://platform.openai.com))
- (Optional) **Pinecone** for production vector storage
- (Optional) **ElevenLabs** for better TTS quality

**💡 Tip**: You can run this entire project with just LiveKit + Gemini (both FREE!)

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd CallDash_Assignment
   ```

````

2. **Set up environment variables**

   Create `backend/.env` file with your API credentials:

   ```env
   # Server Configuration
   PORT=3001
   NODE_ENV=development

   # LiveKit Configuration (REQUIRED - FREE tier at livekit.io)
   LIVEKIT_API_KEY=your_livekit_api_key
   LIVEKIT_API_SECRET=your_livekit_api_secret
   LIVEKIT_WS_URL=wss://your-project.livekit.cloud

   # Google Gemini (REQUIRED - FREE at aistudio.google.com)
   GOOGLE_API_KEY=your_google_gemini_api_key
   GEMINI_MODEL=gemini-1.5-pro

   # Groq (OPTIONAL - FREE fallback at console.groq.com)
   GROQ_API_KEY=your_groq_api_key

   # OpenAI (OPTIONAL - only for Whisper STT)
   # Leave empty to use browser speech recognition (FREE)
   OPENAI_API_KEY=

   # Pinecone (OPTIONAL - uses in-memory if not set)
   PINECONE_API_KEY=
   PINECONE_INDEX_NAME=voice-ai-kb

   # Storage Configuration
   UPLOAD_DIR=./uploads
   CHUNK_SIZE=500
   CHUNK_OVERLAP=100
   TOP_K_RETRIEVAL=3
   ```

   **💡 Minimum FREE Setup**: Only `LIVEKIT_*` and `GOOGLE_API_KEY` are required!

3. **Backend setup**

   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit backend/.env with the same credentials
   ```

4. **Frontend setup**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Edit frontend/.env if needed (default: http://localhost:3001/api)
   ```

### Running Locally

#### Option 1: Run services separately

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm start
```

The frontend will open at `http://localhost:3000`

#### Option 2: Docker Compose (One Command)

```bash
# From project root
docker-compose up --build
```

Access the app at `http://localhost`

## 🎬 Demo Script

Follow these steps to demonstrate the complete functionality:

### 1. **Prepare a Test Document**

Create a sample FAQ document (`sample-faq.txt`):

```
How do I reset my password?

To reset your password, go to the login page and click "Forgot Password".
Enter your email address and you'll receive a reset link within 5 minutes.
The link expires after 24 hours.

What is the refund policy?

Refunds are processed within 14 business days of receipt. To initiate a refund,
email support@company.com with your order number. Original shipping costs are
non-refundable.

How do I contact support?

You can reach our support team via:
- Email: support@company.com
- Phone: 1-800-SUPPORT (Mon-Fri 9am-5pm EST)
- Live chat on our website during business hours
```

### 2. **Start the Application**

```bash
# Using npm
cd backend && npm run dev
cd frontend && npm start

# OR using Docker
docker-compose up --build
```

### 3. **Upload the Document**

1. Open `http://localhost:3000`
2. In the **Knowledge Base** panel (left side)
3. Click "📤 Upload Documents"
4. Select your `sample-faq.txt` file
5. Wait for confirmation: "✓ Successfully uploaded 1 document(s)"

### 4. **Edit System Prompt (Optional)**

1. In the **System Prompt** panel (left side)
2. Click "✏️ Edit Prompt"
3. Customize the behavior (or leave default)
4. Click "✓ Save"

### 5. **Connect to LiveKit**

1. In the **Voice Interface** panel (center)
2. Enter your name (e.g., "Demo User")
3. Click "🔗 Connect to Room"
4. Wait for status: "🟢 Connected"

### 6. **Start Voice Interaction**

1. Click "🎤 Start Voice Interaction"
2. **Speak clearly**: "How do I reset my password?"
3. Wait for the agent to:
   - Transcribe your speech (see **Live Transcript** panel)
   - Retrieve relevant KB chunks (see **RAG Sources Used** panel)
   - Generate a voice response
   - Play the audio answer

### 7. **Verify RAG is Working**

Check the **RAG Sources Used** panel (right side):

- You should see `sample-faq.txt` with a high match percentage
- The preview text should show the relevant chunk about password reset

### 8. **Try Another Question**

Repeat step 6 with: "What is your refund policy?"

### 9. **Record Demo Video**

For submission, record a screen capture showing:

- Document upload process
- Connection to LiveKit
- Asking a question via voice
- Agent responding with voice
- RAG sources panel showing the document used

## 📚 API Documentation

### Knowledge Base Endpoints

#### `POST /api/kb/ingest`

Upload and ingest documents into the knowledge base.

**Request:**

```bash
curl -X POST http://localhost:3001/api/kb/ingest \
  -F "files=@document.pdf" \
  -F "files=@another.txt"
```

**Response:**

```json
{
  "status": "ok",
  "ingested": [
    {
      "status": "success",
      "docId": "uuid-123",
      "title": "document.pdf",
      "chunks": 15
    }
  ],
  "failed": []
}
```

#### `POST /api/kb/retrieve`

Retrieve relevant chunks for a query.

**Request:**

```json
{
  "query": "How do I reset my password?",
  "top_k": 3
}
```

**Response:**

```json
{
  "results": [
    {
      "docId": "uuid-123",
      "chunk": "To reset your password...",
      "score": 0.87,
      "source": "FAQ.pdf"
    }
  ]
}
```

### LLM Endpoints

#### `POST /api/llm/respond`

Generate a response with RAG.

**Request:**

```json
{
  "user_text": "How do I reset my password?",
  "system_prompt": "You are a helpful assistant...",
  "top_k": 3
}
```

**Response:**

```json
{
  "answer": "To reset your password, go to...",
  "sources_used": ["FAQ.pdf"],
  "speakable_ssml": "<speak>To reset your password...</speak>",
  "confidence": "high",
  "retrieved_chunks": [...]
}
```

### LiveKit Endpoints

#### `POST /api/livekit/token`

Generate an access token for a LiveKit room.

**Request:**

```json
{
  "roomName": "voice-ai-room",
  "participantName": "User123"
}
```

**Response:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "wsUrl": "wss://your-livekit-server.com"
}
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

### Manual API Testing

Test document ingestion:

```bash
curl -X POST http://localhost:3001/api/kb/ingest \
  -F "files=@sample.txt"
```

Test retrieval:

```bash
curl -X POST http://localhost:3001/api/kb/retrieve \
  -H "Content-Type: application/json" \
  -d '{"query":"password reset","top_k":3}'
```

Test LLM response:

```bash
curl -X POST http://localhost:3001/api/llm/respond \
  -H "Content-Type: application/json" \
  -d '{"user_text":"How do I reset my password?"}'
```

## 🔧 Configuration

### Environment Variables

**Backend** (`backend/.env`):

- `PORT`: Server port (default: 3001)
- `LIVEKIT_API_KEY`: LiveKit API key (required)
- `LIVEKIT_API_SECRET`: LiveKit API secret (required)
- `LIVEKIT_WS_URL`: LiveKit WebSocket URL (required)
- `OPENAI_API_KEY`: OpenAI API key (required)
- `OPENAI_MODEL`: Model to use (default: gpt-4o-mini)
- `PINECONE_API_KEY`: Pinecone API key (optional)
- `ELEVENLABS_API_KEY`: ElevenLabs API key (optional)
- `CHUNK_SIZE`: Document chunk size (default: 500 tokens)
- `CHUNK_OVERLAP`: Chunk overlap size (default: 100 tokens)
- `TOP_K_RETRIEVAL`: Number of chunks to retrieve (default: 3)

**Frontend** (`frontend/.env`):

- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:3001/api)

### Swapping Providers

The system is designed with adapter patterns for easy provider swapping:

**Vector Store**: Edit `backend/src/services/vectorstore-client.ts`

- Default: In-memory (no setup required)
- Pinecone: Set `PINECONE_API_KEY` env variable
- To add Weaviate/Milvus: Implement the same interface

**TTS Provider**: Edit `backend/src/services/tts-service.ts`

- Default: OpenAI TTS
- ElevenLabs: Set `ELEVENLABS_API_KEY` env variable

**LLM Provider**: Edit `backend/src/services/llm-service.ts`

- Default: OpenAI
- To use Anthropic/Llama: Swap the API client

## 📊 Known Limitations & Tradeoffs

### Current Implementation

1. **Browser Speech Recognition**:
   - Uses browser Web Speech API for STT (free but less accurate than Whisper)
   - Requires Chrome/Edge browser for best compatibility
   - May have delay in detecting end of speech (1.5s silence detection)

2. **Text-Based Embeddings**:
   - Falls back to text-based embeddings if Gemini embedding API fails
   - Provides ~30-70% similarity scores vs 70-95% with proper embeddings
   - Still functional but less accurate for semantic search

3. **Multi-Model LLM Fallback**:
   - Tries 5 different Gemini models before falling back to Groq
   - May have varying response quality between models
   - Groq provides good free alternative but region-dependent availability

4. **Real-time Streaming**:
   - Current implementation uses continuous speech recognition with silence detection
   - Not true streaming - processes after detecting pause in speech
   - Production would benefit from streaming Whisper + streaming LLM

5. **SSML Support**:
   - SSML tags generated but stripped for browser TTS compatibility
   - Full SSML requires provider-specific TTS implementations (OpenAI/ElevenLabs)

6. **Concurrent Users**:
   - LiveKit supports multiple participants
   - Current backend processes one interaction at a time per room
   - Production needs connection pooling and queue management

7. **Vector Store**:
   - In-memory mode loses data on restart
   - Use Pinecone for persistence in production
   - Current limit: 10MB per document

8. **Error Recovery**:
   - Basic error handling implemented
   - Production needs retry logic, circuit breakers, and graceful degradation

### LiveKit Setup Options

**Cloud (Recommended for Demo):**
- Sign up at [livekit.io](https://livekit.io)
- Create project → Get API Key, Secret, and WebSocket URL
- 50 GB/month FREE tier
- No installation required

**Local:**
- Install LiveKit server: [docs.livekit.io](https://docs.livekit.io/home/self-hosting/local/)
- Run: `livekit-server --dev`
- Use `ws://localhost:7880` as WebSocket URL
- Requires Redis for production use

## 🚀 Deployment

### Production Checklist

- [ ] Set up production LiveKit server
- [ ] Configure Pinecone for persistent vector storage
- [ ] Add authentication middleware
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure CORS properly for your domain
- [ ] Set up monitoring (logs, metrics)
- [ ] Add rate limiting
- [ ] Set up CDN for frontend assets
- [ ] Configure backup for uploaded documents
- [ ] Set up CI/CD pipeline

### Deploy with Docker

```bash
# Set production environment variables
cp .env.example .env
# Edit .env with production credentials

# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Scaling Considerations

- Use a load balancer for multiple backend instances
- Separate vector store on dedicated infrastructure
- Use CDN for static frontend assets
- Consider Redis for session management
- Implement queue system for document ingestion

## 🤝 Contributing

Contributions welcome! Areas for improvement:

- Add support for streaming STT/TTS
- Implement multi-language support
- Add conversation history persistence
- Create admin dashboard for analytics
- Add support for more document types (Excel, HTML, etc.)
- Implement user authentication

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- **Google Gemini** for free, powerful AI models
- **LiveKit** for excellent WebRTC infrastructure
- **OpenAI** for Whisper (optional STT)
- **Pinecone** for vector database (optional)
- **ElevenLabs** for high-quality TTS (optional)

## 📞 Support

For questions or issues:

- Check the demo script above
- Review API documentation
- Check backend logs: `backend/logs/`
- Open an issue on GitHub

---

**Built with ❤️ for CallDash Assignment**

Made by [Your Name] | [Date]
````
