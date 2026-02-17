# 📸 How to Add Screenshots

## Quick Steps

1. **Take Screenshots** - Capture these key screens:
   - `![alt text](image.png)` - Full application view
   - `voice-call-active.png` - During active voice call
   - `![alt text](image.png).png` - After uploading documents
   - `![alt text](image.png).png` - RAG panel with similarity scores
   - `transcript.png` - Conversation transcript
   - `![alt text](image.png).png` - System prompt editor

2. **Save Images** - Save all screenshots to this `screenshots/` folder

3. **Screenshot Tips**:
   - Use 1920x1080 or higher resolution
   - Show the browser window (not just content)
   - Ensure good lighting/contrast
   - Capture complete UI without cut-offs

## Recommended Screenshots

### 1. Main Interface (`main-interface.png`)

**What to show:**

- Full browser window with http://localhost:3000
- All 5 panels visible:
  - Voice Controls (top left)
  - System Prompt (top right)
  - Knowledge Base (middle right)
  - Live Transcript (bottom left)
  - RAG Sources (bottom right)
- "Connected to room" status
- A few documents uploaded

### 2. Voice Call Active (`voice-call-active.png`)

**What to show:**

- "Start Call" button changed to "Stop Call"
- Status showing "Listening: [your speech]"
- Live transcript updating in real-time
- Microphone active indicator

### 3. Knowledge Base Upload (`kb-upload.png`)

**What to show:**

- "Uploaded Documents" list
- Your resume PDF visible
- Document details: filename, chunks count, upload time
- "Upload Documents" button visible

### 4. RAG Sources Panel (`rag-sources.png`)

**What to show:**

- Retrieved chunks with similarity percentages
- Multiple sources (ideally 20-70% similarity)
- Source preview text
- Document names clearly visible

### 5. Live Transcript (`transcript.png`)

**What to show:**

- Multiple exchanges (User and Agent)
- Timestamps visible
- Real conversation about your resume
- Agent providing detailed answers

### 6. System Prompt Editor (`prompt-editor.png`)

**What to show:**

- "Edit Prompt" button or editor interface
- Custom system prompt text
- "Save" button visible

## How to Take Screenshots

### Windows:

1. **Windows + Shift + S** - Select area to capture
2. Or use **Snipping Tool** from Start menu
3. Or press **PrtScn** for full screen

### After Capturing:

1. Paste into Paint or any image editor
2. Save as PNG format
3. Name according to the list above
4. Place in this `screenshots/` folder

## What Makes Good Screenshots:

✅ **DO:**

- Capture real working features
- Show actual data (your resume content)
- Include meaningful conversations
- Keep UI clean and organized
- Show realistic similarity scores

❌ **DON'T:**

- Use mock/fake data
- Include personal sensitive info
- Crop too tightly
- Use low resolution
- Show error states (unless intentional)

## Optional: Add Annotations

You can add arrows, highlights, or text to explain features:

- Use tools like: Paint, Snagit, Greenshot, ShareX
- Highlight key UI elements
- Add text boxes to explain features
- Draw arrows pointing to important parts

## After Adding Screenshots

The README is already configured to show your images at:

- Line ~32-60 in README.md

Images will display automatically once you:

1. Add the image files to `screenshots/` folder
2. Keep filenames matching the README references
3. Commit and push to repository

---

**Need Help?**

- Images must be exactly named as listed above
- PNG format recommended (JPG also works)
- Max size: ~2-3 MB per image
- All paths are relative: `screenshots/filename.png`
