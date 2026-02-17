import React, { useState } from "react";
import "./PromptEditor.css";

interface PromptEditorProps {
  prompt: string;
  onUpdate: (prompt: string) => void;
}

const PromptEditor: React.FC<PromptEditorProps> = ({ prompt, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempPrompt, setTempPrompt] = useState(prompt);

  const handleSave = () => {
    onUpdate(tempPrompt);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempPrompt(prompt);
    setIsEditing(false);
  };

  return (
    <div className="panel prompt-editor">
      <h2>System Prompt</h2>

      {!isEditing ? (
        <>
          <div className="prompt-display">{prompt}</div>
          <button className="btn-primary" onClick={() => setIsEditing(true)}>
            ✏️ Edit Prompt
          </button>
        </>
      ) : (
        <>
          <textarea
            className="prompt-textarea"
            value={tempPrompt}
            onChange={(e) => setTempPrompt(e.target.value)}
            rows={10}
            placeholder="Enter your system prompt..."
          />
          <div className="button-group">
            <button className="btn-success" onClick={handleSave}>
              ✓ Save
            </button>
            <button className="btn-secondary" onClick={handleCancel}>
              ✕ Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default PromptEditor;
