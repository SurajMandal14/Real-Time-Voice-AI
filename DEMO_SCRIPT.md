# Demo Script for Voice AI Agent

Follow this step-by-step guide to demonstrate all features of the voice AI agent.

## Prerequisites Setup (5 minutes)

1. **Start the application**

   ```bash
   # Option 1: Local development
   cd backend && npm run dev &
   cd frontend && npm start

   # Option 2: Docker
   docker-compose up --build
   ```

2. **Prepare test document**

   Create `demo-faq.txt` with this content:

   ```
   Product Return Policy

   We accept returns within 30 days of purchase. Items must be in original
   condition with tags attached. To initiate a return, visit our returns
   portal at returns.company.com and enter your order number. Refunds are
   processed within 5-7 business days after we receive the item.

   Shipping Information

   Standard shipping takes 3-5 business days and costs $5.99. Express shipping
   is available for $12.99 and delivers in 1-2 business days. Free shipping
   on orders over $50. We ship Monday through Friday, orders placed after
   2pm EST will be processed the next business day.

   Customer Support Hours

   Our support team is available Monday through Friday, 9 AM to 6 PM EST.
   You can reach us by phone at 1-800-555-HELP, email at support@company.com,
   or through live chat on our website during business hours.
   ```

## Demo Flow (10-15 minutes)

### Part 1: Initial Setup (2 minutes)

1. **Open the application**
   - Navigate to `http://localhost:3000` (or `http://localhost` if using Docker)
   - Show the three-panel layout:
     - Left: System Prompt & Knowledge Base
     - Center: Voice Interface
     - Right: Transcript & RAG Sources

2. **Explain the interface**
   - Point out each component
   - Mention that this is a production-ready React + TypeScript app

### Part 2: Knowledge Base Upload (2 minutes)

1. **Upload the demo document**
   - Click "📤 Upload Documents" in the Knowledge Base panel
   - Select the `demo-faq.txt` file
   - Wait for success message: "✓ Successfully uploaded 1 document(s)"
   - Document appears in the "Uploaded Documents" list

2. **Explain what happened**
   - Document was parsed and extracted
   - Text was chunked into ~500 token pieces with 100 token overlap
   - Chunks were embedded using OpenAI embeddings
   - Stored in vector database (Pinecone or in-memory)

### Part 3: System Prompt Customization (1 minute)

1. **Edit the system prompt** (optional - can skip for time)
   - Click "✏️ Edit Prompt"
   - Show the default prompt
   - Explain: "This controls the agent's behavior and response style"
   - Click "✓ Save" (or cancel if not changing)

### Part 4: Voice Interaction - Test 1 (4 minutes)

1. **Connect to LiveKit**
   - Enter name: "Demo User"
   - Click "🔗 Connect to Room"
   - Wait for "🟢 Connected" status
   - Explain: "LiveKit manages the WebRTC audio streaming"

2. **First voice query**
   - Click "🎤 Start Voice Interaction"
   - Allow microphone access if prompted
   - **Say clearly**: "What is your return policy?"
   - Watch the status updates:
     - "Transcribing audio..."
     - "Generating response..."
     - "Synthesizing speech..."

3. **Show the results**
   - **Transcript Panel**: Shows "What is your return policy?" with timestamp
   - **RAG Sources Panel**: Shows `demo-faq.txt` with ~85-95% match score
   - **Audio**: Agent responds with voice (listen to the answer)
   - **Agent response** appears in transcript

### Part 5: Voice Interaction - Test 2 (3 minutes)

1. **Second voice query**
   - Click "🎤 Start Voice Interaction" again
   - **Say clearly**: "How long does shipping take?"
   - Watch the same pipeline execute

2. **Verify RAG accuracy**
   - Check RAG Sources panel
   - Should show different chunk from same document
   - Preview text should mention "3-5 business days"
   - Agent response should cite the correct information

### Part 6: Demonstrate RAG Working (2 minutes)

1. **Ask a question NOT in the KB**
   - Click "🎤 Start Voice Interaction"
   - **Say clearly**: "What is your company address?"
   - Show that RAG panel has low scores or no relevant sources
   - Agent responds: "I don't have that information" or similar

2. **Explain the difference**
   - When relevant docs exist → high scores → accurate answer with sources
   - When no relevant docs → no sources → agent admits lack of knowledge

## Key Points to Highlight

### Technical Architecture

- **Frontend**: React + TypeScript with LiveKit client SDK
- **Backend**: Node.js + Express with TypeScript
- **STT**: OpenAI Whisper (industry-standard)
- **LLM**: GPT-4o-mini with RAG context injection
- **TTS**: OpenAI TTS or ElevenLabs
- **Vector Store**: Pinecone (prod) or in-memory (dev)
- **WebRTC**: LiveKit for real-time audio streaming

### RAG Implementation

- Documents chunked with overlap for context preservation
- OpenAI embeddings (1536 dimensions)
- Cosine similarity search for retrieval
- Top-K chunks injected into LLM prompt
- Source citations returned in metadata

### Production Ready Features

- Docker containerization
- Environment-based configuration
- Logging with Winston
- Error handling and validation
- Modular, swappable service architecture
- TypeScript for type safety

## Troubleshooting During Demo

**If microphone doesn't work:**

- Check browser permissions
- Ensure HTTPS or localhost (required for getUserMedia)
- Try different browser (Chrome recommended)

**If connection fails:**

- Verify LiveKit credentials in `.env`
- Check backend logs: `backend/logs/combined.log`
- Ensure LiveKit server is accessible

**If upload fails:**

- Check file size (max 10MB)
- Verify file type (PDF, TXT, DOCX only)
- Check backend has write permissions for `uploads/` folder

**If no audio response:**

- Verify OpenAI API key has sufficient credits
- Check browser console for errors
- Ensure speakers/headphones are working

## Recording the Demo Video

### Recommended Tools

- **Windows**: OBS Studio or Game Bar (Win+G)
- **Mac**: QuickTime or ScreenFlow
- **Cross-platform**: Loom

### Video Outline (2-3 minutes)

1. **Intro** (15 seconds)
   - "This is a real-time voice AI agent with RAG capabilities..."
   - Show the application interface

2. **Upload Document** (20 seconds)
   - Upload demo-faq.txt
   - Show success message

3. **Voice Interaction 1** (45 seconds)
   - Connect to LiveKit
   - Ask about return policy
   - Show transcript and RAG sources
   - Play the voice response

4. **Voice Interaction 2** (30 seconds)
   - Ask about shipping
   - Show different RAG sources used

5. **Code Overview** (optional - 30 seconds)
   - Quick peek at project structure
   - Show docker-compose.yml
   - Mention tech stack

6. **Closing** (10 seconds)
   - "All code, docs, and setup are in the repository"
   - Show README file

### Video Upload

- Upload to Google Drive
- Set sharing to "Anyone with the link"
- Include link in submission

## After Demo

### Deliverables Checklist

- [ ] GitHub repository (or ZIP file)
- [ ] README.md with setup instructions
- [ ] Demo video (2-3 minutes)
- [ ] .env.example files with placeholders
- [ ] Docker setup working
- [ ] All source code documented

### Bonus Points

- [ ] Unit tests included
- [ ] CI/CD configuration
- [ ] Deployed live demo
- [ ] Additional features (multi-language, etc.)
- [ ] Architectural diagram
- [ ] API documentation (Swagger/Postman)

---

**Good luck with your demo! 🎤✨**
