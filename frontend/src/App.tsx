import React, { useState } from "react";
import "./App.css";
import LiveKitClient from "./components/LiveKitClient";
import PromptEditor from "./components/PromptEditor";
import UploadKB from "./components/UploadKB";
import RAGPanel from "./components/RAGPanel";
import TranscriptPanel from "./components/TranscriptPanel";

interface RAGSource {
  source: string;
  score: number;
  preview: string;
}

interface TranscriptEntry {
  timestamp: string;
  speaker: string;
  text: string;
  isFinal: boolean;
}

function App() {
  const [systemPrompt, setSystemPrompt] = useState<string>(
    `You are a helpful, concise, and friendly voice assistant for a product demo. 
Constraints:
- Keep voice responses short and clear (max 40 seconds).
- If you include facts from the knowledge base, add a "SOURCES:" section.
- When the user asks for procedural steps, number them.
- If the answer needs clarification, ask 1 short follow-up question.`,
  );

  const [ragSources, setRagSources] = useState<RAGSource[]>([]);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);

  const handlePromptUpdate = (newPrompt: string) => {
    setSystemPrompt(newPrompt);
  };

  const handleRAGUpdate = (sources: RAGSource[]) => {
    setRagSources(sources);
  };

  const handleTranscriptUpdate = (entry: TranscriptEntry) => {
    setTranscripts((prev) => [...prev, entry]);
  };

  const handleDocumentUpload = (docName: string) => {
    setUploadedDocs((prev) => [...prev, docName]);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🎙️ Voice AI Agent</h1>
        <p>Real-time voice agent with LiveKit, RAG, and Knowledge Base</p>
      </header>

      <div className="app-container">
        {/* Left Panel - Configuration */}
        <div className="left-panel">
          <PromptEditor prompt={systemPrompt} onUpdate={handlePromptUpdate} />
          <UploadKB
            onDocumentUpload={handleDocumentUpload}
            uploadedDocs={uploadedDocs}
          />
        </div>

        {/* Center Panel - LiveKit Client */}
        <div className="center-panel">
          <LiveKitClient
            systemPrompt={systemPrompt}
            onRAGUpdate={handleRAGUpdate}
            onTranscriptUpdate={handleTranscriptUpdate}
          />
        </div>

        {/* Right Panel - Transcripts and RAG Sources */}
        <div className="right-panel">
          <TranscriptPanel transcripts={transcripts} />
          <RAGPanel sources={ragSources} />
        </div>
      </div>
    </div>
  );
}

export default App;
