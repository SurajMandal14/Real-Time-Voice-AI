import React from "react";
import "./RAGPanel.css";

interface RAGSource {
  source: string;
  score: number;
  preview: string;
}

interface RAGPanelProps {
  sources: RAGSource[];
}

const RAGPanel: React.FC<RAGPanelProps> = ({ sources }) => {
  // Check if scores are suspiciously low (might indicate embedding issues)
  const hasLowScores = sources.some((s) => s.score < 0.05 && s.score !== 0);
  const allZeroScores =
    sources.length > 0 && sources.every((s) => s.score === 0);

  return (
    <div className="panel rag-panel">
      <h2>🔍 RAG Sources Used</h2>

      {allZeroScores && (
        <div
          className="empty-state"
          style={{ background: "#4a2020", border: "1px solid #ff6b6b" }}
        >
          <p>⚠️ All similarity scores are 0%</p>
          <p className="hint" style={{ color: "#ff6b6b" }}>
            Your Gemini API key may be invalid. Documents were embedded with
            fallback method. Try re-uploading your documents after fixing the
            API key.
          </p>
        </div>
      )}

      {hasLowScores && !allZeroScores && (
        <div
          className="empty-state"
          style={{ background: "#4a3820", border: "1px solid #ffaa00" }}
        >
          <p>⚠️ Low similarity scores detected</p>
          <p className="hint" style={{ color: "#ffaa00" }}>
            Using fallback embeddings. Consider checking your Gemini API key.
          </p>
        </div>
      )}

      {sources.length === 0 ? (
        <div className="empty-state">
          <p>No sources retrieved yet</p>
          <p className="hint">
            Sources will appear here when the agent answers using KB documents
          </p>
        </div>
      ) : (
        <div className="sources-list">
          {sources.map((source, index) => (
            <div key={index} className="source-item">
              <div className="source-header">
                <span className="source-title">{source.source}</span>
                <span
                  className="source-score"
                  style={{
                    background:
                      source.score === 0
                        ? "rgba(255, 107, 107, 0.2)"
                        : source.score < 0.3
                          ? "rgba(255, 170, 0, 0.2)"
                          : "rgba(74, 158, 255, 0.2)",
                    color:
                      source.score === 0
                        ? "#ff6b6b"
                        : source.score < 0.3
                          ? "#ffaa00"
                          : "#4a9eff",
                  }}
                >
                  {(source.score * 100).toFixed(0)}% match
                </span>
              </div>
              <div className="source-preview">{source.preview}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RAGPanel;
