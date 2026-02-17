import React from "react";
import "./TranscriptPanel.css";

interface TranscriptEntry {
  timestamp: string;
  speaker: string;
  text: string;
  isFinal: boolean;
}

interface TranscriptPanelProps {
  transcripts: TranscriptEntry[];
}

const TranscriptPanel: React.FC<TranscriptPanelProps> = ({ transcripts }) => {
  return (
    <div className="panel transcript-panel">
      <h2>💬 Live Transcript</h2>

      {transcripts.length === 0 ? (
        <div className="empty-state">
          <p>No conversation yet</p>
          <p className="hint">Start a call to see the live transcript</p>
        </div>
      ) : (
        <div className="transcript-list">
          {transcripts.map((entry, index) => (
            <div
              key={index}
              className={`transcript-entry ${entry.speaker.toLowerCase()} ${!entry.isFinal ? "partial" : ""}`}
            >
              <div className="transcript-header">
                <span className="speaker">{entry.speaker}</span>
                <span className="timestamp">{entry.timestamp}</span>
              </div>
              <div className="transcript-text">
                {entry.text}
                {!entry.isFinal && (
                  <span className="partial-indicator">...</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TranscriptPanel;
