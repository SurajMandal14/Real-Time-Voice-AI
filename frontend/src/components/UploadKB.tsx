import React, { useState } from "react";
import "./UploadKB.css";
import apiClient from "../utils/apiClient";

interface UploadKBProps {
  onDocumentUpload: (docName: string) => void;
  uploadedDocs: string[];
}

const UploadKB: React.FC<UploadKBProps> = ({
  onDocumentUpload,
  uploadedDocs,
}) => {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string>("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setStatus("Uploading and processing documents...");

    try {
      const result = await apiClient.uploadDocuments(files);

      if (result.ingested.length > 0) {
        result.ingested.forEach((doc) => {
          onDocumentUpload(doc.title);
        });
        setStatus(
          `✓ Successfully uploaded ${result.ingested.length} document(s)`,
        );
      }

      if (result.failed.length > 0) {
        setStatus(
          (prev) => prev + `\n⚠️ ${result.failed.length} document(s) failed`,
        );
      }

      // Clear status after 5 seconds
      setTimeout(() => setStatus(""), 5000);
    } catch (error: any) {
      setStatus(`✗ Error: ${error.message}`);
    } finally {
      setUploading(false);
      e.target.value = ""; // Reset file input
    }
  };

  return (
    <div className="panel upload-kb">
      <h2>📚 Knowledge Base</h2>

      <div className="upload-section">
        <label className="upload-btn" htmlFor="file-upload">
          {uploading ? "⏳ Uploading..." : "📤 Upload Documents"}
        </label>
        <input
          id="file-upload"
          type="file"
          multiple
          accept=".pdf,.txt,.docx"
          onChange={handleFileUpload}
          disabled={uploading}
          style={{ display: "none" }}
        />
        <p className="upload-hint">Supports: PDF, TXT, DOCX (Max 10MB each)</p>
      </div>

      {status && (
        <div
          className={`status-message ${status.includes("✗") ? "error" : "success"}`}
        >
          {status}
        </div>
      )}

      <div className="documents-list">
        <h3>Uploaded Documents ({uploadedDocs.length})</h3>
        {uploadedDocs.length === 0 ? (
          <p className="empty-message">No documents uploaded yet</p>
        ) : (
          <ul>
            {uploadedDocs.map((doc, index) => (
              <li key={index}>
                <span className="doc-icon">📄</span>
                {doc}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UploadKB;
