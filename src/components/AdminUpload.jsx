import { useState } from "react";
import { pdfToBase64 } from "../utils/pdfToBase64";

const ADMIN_PASSWORD = "studyadmin";

export default function AdminUpload({ pdfs, onUpload, onDelete }) {
  const [authed, setAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleLogin = () => {
    if (passInput === ADMIN_PASSWORD) { setAuthed(true); setPassError(false); }
    else { setPassError(true); }
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const base64 = await pdfToBase64(file);
      onUpload({ name: title.trim(), base64, uploadedAt: new Date().toLocaleDateString() });
      setTitle(""); setFile(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert("Failed to process PDF. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  if (!authed) {
    return (
      <div className="admin-login">
        <div className="admin-card">
          <h2>Admin Access</h2>
          <p>Enter the admin password to upload PDFs.</p>
          <input
            type="password"
            placeholder="Password"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            className={passError ? "input-error" : ""}
          />
          {passError && <span className="error-msg">Incorrect password</span>}
          <button className="btn-primary" onClick={handleLogin}>Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-card">
        <h2>Upload PDF</h2>
        <p>PDFs uploaded here will appear in the public study page for all students.</p>

        <div className="form-group">
          <label>Document title</label>
          <input
            type="text"
            placeholder="e.g. Chapter 3 — Photosynthesis"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>PDF file</label>
          <div className="file-drop">
            <input
              type="file"
              accept=".pdf"
              id="pdf-input"
              style={{ display: "none" }}
              onChange={(e) => setFile(e.target.files[0])}
            />
            <label htmlFor="pdf-input" className="file-label">
              {file ? file.name : "Click to choose a PDF"}
            </label>
          </div>
        </div>

        {success && <div className="success-banner">PDF uploaded successfully!</div>}

        <button
          className="btn-primary"
          onClick={handleUpload}
          disabled={!file || !title.trim() || uploading}
        >
          {uploading ? "Uploading..." : "Upload PDF"}
        </button>
      </div>

      {pdfs.length > 0 && (
        <div className="admin-card" style={{ marginTop: "1.5rem" }}>
          <h3>Uploaded PDFs ({pdfs.length})</h3>
          <div className="pdf-list">
            {pdfs.map((pdf, i) => (
              <div className="pdf-item" key={i}>
                <div>
                  <div className="pdf-name">{pdf.name}</div>
                  <div className="pdf-date">Uploaded {pdf.uploadedAt}</div>
                </div>
                <button className="delete-btn" onClick={() => onDelete(i)}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
