# 🆓 FREE Setup Guide - Using Google Gemini

This guide will help you set up the Voice AI Agent using **100% FREE APIs**!

## 🎯 What You Need (All FREE!)

### 1. **Google Gemini API** (FREE) ✅

- **What**: AI model for text generation and embeddings
- **Free Tier**: 60 requests/minute, no credit card required
- **Get Key**: https://aistudio.google.com/app/apikey
- **Steps**:
  1. Go to Google AI Studio
  2. Click "Get API Key"
  3. Create new key
  4. Copy your API key

### 2. **LiveKit** (FREE) ✅

- **What**: WebRTC for voice streaming
- **Free Tier**: 50 GB/month bandwidth
- **Get Key**: https://livekit.io
- **Steps**:
  1. Sign up at livekit.io
  2. Create a new project
  3. Copy API Key and Secret
  4. Note your WebSocket URL (e.g., wss://yourproject.livekit.cloud)

### 3. **Optional: OpenAI Whisper** (for better STT)

- **Alternative**: Use browser's built-in speech recognition (free but less accurate)
- **Whisper Cost**: ~$0.006/minute (new accounts get $5 free credit)
- If you want to avoid this cost, we can use browser-based STT

## 🚀 Quick Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment

Create `backend/.env`:

```env
# Server
PORT=3001
NODE_ENV=development

# LiveKit (FREE tier)
LIVEKIT_API_KEY=your_livekit_key_here
LIVEKIT_API_SECRET=your_livekit_secret_here
LIVEKIT_WS_URL=wss://yourproject.livekit.cloud

# Google Gemini (FREE tier)
GOOGLE_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-pro

# Optional: OpenAI (only for Whisper STT)
# Leave empty to use browser speech recognition instead
OPENAI_API_KEY=

# Storage (leave as-is)
UPLOAD_DIR=./uploads
CHUNK_SIZE=500
CHUNK_OVERLAP=100
TOP_K_RETRIEVAL=3
```

### Step 3: Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm start
```

Open: http://localhost:3000

## 💰 Cost Breakdown

| Service               | Free Tier    | Cost After Free Tier       |
| --------------------- | ------------ | -------------------------- |
| **Gemini Pro**        | 60 req/min   | $0 (free tier is generous) |
| **Gemini Embeddings** | 1500 req/day | $0 (free tier is generous) |
| **LiveKit**           | 50 GB/month  | ~$0.02/GB after            |
| **Browser STT/TTS**   | Unlimited    | $0 (built into browser)    |

**Total for Demo**: $0 🎉

## 🎤 About STT/TTS Options

### Option 1: Browser-Based (100% FREE)

The frontend can use built-in browser APIs:

- **STT**: Web Speech API (works in Chrome/Edge)
- **TTS**: Web Speech Synthesis API (works in all browsers)
- **Pros**: Completely free, no setup
- **Cons**: Less accurate than Whisper, browser-dependent

### Option 2: OpenAI Whisper (Still Cheap)

- **Cost**: ~$0.006 per minute of audio
- **Free Credit**: New accounts get $5 (=833 minutes of transcription!)
- **Pros**: Very accurate, works everywhere
- **Cons**: Requires OpenAI account

## 📝 Example .env File (Copy-Paste Ready)

Here's a working example (replace with your actual keys):

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# LiveKit (get from livekit.io)
LIVEKIT_API_KEY=APIfbxyz123
LIVEKIT_API_SECRET=secret456abc
LIVEKIT_WS_URL=wss://myvoiceapp.livekit.cloud

# Google Gemini (get from aistudio.google.com)
GOOGLE_API_KEY=AIzaSyBXXXXXXXXXXXXXXXXXXXXXXXXXXXX
GEMINI_MODEL=gemini-pro

# Optional services (leave empty for free alternatives)
OPENAI_API_KEY=
PINECONE_API_KEY=
ELEVENLABS_API_KEY=

# Storage
UPLOAD_DIR=./uploads
CHUNK_SIZE=500
CHUNK_OVERLAP=100
TOP_K_RETRIEVAL=3
```

## ✅ Verification Steps

After setup, verify each service:

### 1. Test Gemini API

```bash
curl https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=YOUR_KEY \
  -H 'Content-Type: application/json' \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

### 2. Test Backend

```bash
cd backend
npm run dev
# Should see: "Server running on port 3001"
```

### 3. Test Frontend

```bash
cd frontend
npm start
# Should open browser at localhost:3000
```

### 4. Test Document Upload

1. Open http://localhost:3000
2. Upload `sample-faq.txt`
3. Should see success message

### 5. Test Voice Interaction

1. Connect to LiveKit room
2. Click "Start Voice Interaction"
3. Speak a question
4. Should receive voice response

## 🐛 Troubleshooting

### "Invalid API Key" Error

- Double-check your `GOOGLE_API_KEY` in `.env`
- Make sure there are no spaces or quotes around the key
- Verify the key at https://aistudio.google.com/app/apikey

### "LiveKit Connection Failed"

- Verify your `LIVEKIT_WS_URL` starts with `wss://`
- Check API Key and Secret are correct
- Ensure your LiveKit project is active

### "Backend won't start"

```bash
cd backend
npm install  # Make sure dependencies are installed
rm -rf node_modules package-lock.json
npm install  # Fresh install if needed
```

### Microphone Not Working

- Check browser permissions (click lock icon in address bar)
- Use Chrome or Edge for best compatibility
- Make sure you're on https:// or localhost

## 🎓 Learning Resources

- **Google Gemini Docs**: https://ai.google.dev/docs
- **LiveKit Docs**: https://docs.livekit.io
- **Project README**: See main README.md for full documentation

## 🆘 Need Help?

1. Check the main [README.md](../README.md) for detailed setup
2. Review [DEMO_SCRIPT.md](../DEMO_SCRIPT.md) for usage guide
3. Check backend logs: `backend/logs/combined.log`
4. Check browser console (F12) for frontend errors

---

**Enjoy your FREE Voice AI Agent! 🎉**

No credit card required, no surprise charges. Perfect for learning, demos, and small projects!
