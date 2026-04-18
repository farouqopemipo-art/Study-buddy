import { useState } from "react";
import {
  generateSummary,
  generateFlashcards,
  generateQuiz,
  generateLearn,
} from "../utils/claudeApi";
import { pdfToBase64 } from "../utils/pdfToBase64";
import Flashcards from "../components/Flashcards";
import Quiz from "../components/Quiz";
import Summary from "../components/Summary";
import Learn from "../components/Learn";

export default function PublicStudy() {
  const [inputMode, setInputMode] = useState("pdf"); // "pdf" | "text"
  const [textInput, setTextInput] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfBase64, setPdfBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("summary");

  const [summary, setSummary] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [quiz, setQuiz] = useState([]);
  const [learn, setLearn] = useState("");
  const [generated, setGenerated] = useState(false);

  const handlePdfSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("PDF file must be under 20MB.");
      return;
    }
    setError("");
    setPdfFile(file);
    try {
      const base64 = await pdfToBase64(file);
      setPdfBase64(base64);
    } catch {
      setError("Failed to read the PDF. Please try a different file.");
    }
  };

  const handleGenerate = async () => {
    setError("");
    setLoading(true);
    setGenerated(false);

    try {
      let text = null;
      let pdf = null;

      if (inputMode === "pdf") {
        if (!pdfBase64) {
          setError("Please upload a PDF file first.");
          setLoading(false);
          return;
        }
        pdf = pdfBase64;
      } else {
        if (!textInput.trim()) {
          setError("Please paste some text or notes to study.");
          setLoading(false);
          return;
        }
        if (textInput.trim().length < 50) {
          setError("Please paste at least a few sentences for better results.");
          setLoading(false);
          return;
        }
        text = textInput;
      }

      const [sum, cards, questions, explanation] = await Promise.all([
        generateSummary(text, pdf),
        generateFlashcards(text, pdf),
        generateQuiz(text, pdf),
        generateLearn(text, pdf),
      ]);

      setSummary(sum);
      setFlashcards(cards);
      setQuiz(questions);
      setLearn(explanation);
      setGenerated(true);
      setActiveTab("summary");
    } catch (err) {
      setError(`Generation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "summary", label: "Summary", icon: "📋" },
    { id: "learn", label: "Learn", icon: "🎓" },
    { id: "flashcards", label: "Flashcards", count: flashcards.length, icon: "🃏" },
    { id: "quiz", label: "Quiz", count: quiz.length, icon: "✅" },
  ];

  return (
    <div className="study-page">
      {/* Hero */}
      <div className="hero">
        <div className="hero-badge">AI Study Assistant</div>
        <h1 className="hero-title">Learn Anything, Faster</h1>
        <p className="hero-subtitle">
          Upload a PDF or paste your notes — get an instant summary, in-depth explanation,
          flashcards, and a quiz.
        </p>
      </div>

      {/* Input Card */}
      <div className="input-card">
        <div className="input-tabs">
          <button
            className={`input-tab ${inputMode === "pdf" ? "active" : ""}`}
            onClick={() => { setInputMode("pdf"); setError(""); }}
          >
            <span className="tab-icon">📄</span> Upload PDF
          </button>
          <button
            className={`input-tab ${inputMode === "text" ? "active" : ""}`}
            onClick={() => { setInputMode("text"); setError(""); }}
          >
            <span className="tab-icon">✏️</span> Paste Text
          </button>
        </div>

        {inputMode === "pdf" ? (
          <div className="upload-area">
            <input
              type="file"
              accept=".pdf"
              id="pdf-upload"
              className="file-input-hidden"
              onChange={handlePdfSelect}
            />
            <label htmlFor="pdf-upload" className={`upload-label ${pdfFile ? "has-file" : ""}`}>
              {pdfFile ? (
                <div className="file-selected">
                  <span className="file-icon">📄</span>
                  <div>
                    <div className="file-name">{pdfFile.name}</div>
                    <div className="file-meta">
                      {(pdfFile.size / 1024).toFixed(0)} KB · Click to change file
                    </div>
                  </div>
                </div>
              ) : (
                <div className="upload-prompt">
                  <div className="upload-icon-wrap">⬆</div>
                  <div className="upload-text">Click to upload your PDF</div>
                  <div className="upload-hint">Supports PDF files up to 20 MB</div>
                </div>
              )}
            </label>
          </div>
        ) : (
          <textarea
            className="text-input"
            placeholder="Paste your notes, textbook excerpt, lecture slides, or any study material here..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows={9}
          />
        )}

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠</span>
            {error}
          </div>
        )}

        <button className="btn-generate" onClick={handleGenerate} disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              Generating with Claude AI...
            </>
          ) : (
            "Generate Study Materials"
          )}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-card">
          <p className="loading-title">Claude is analysing your content...</p>
          <div className="loading-steps">
            {[
              "Reading and understanding the content",
              "Writing a concise summary",
              "Building 8 flashcards",
              "Creating 5 quiz questions",
              "Preparing an in-depth explanation",
            ].map((step, i) => (
              <div key={i} className="loading-step" style={{ animationDelay: `${i * 0.15}s` }}>
                <span className="step-dot" style={{ animationDelay: `${i * 0.25}s` }} />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {generated && (
        <div className="results-card">
          <div className="results-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`results-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="results-tab-icon">{tab.icon}</span>
                {tab.label}
                {tab.count !== undefined && (
                  <span className="tab-count">{tab.count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="tab-content">
            {activeTab === "summary" && <Summary text={summary} />}
            {activeTab === "learn" && (
              <Learn explanation={learn} context={learn} />
            )}
            {activeTab === "flashcards" && <Flashcards cards={flashcards} />}
            {activeTab === "quiz" && <Quiz questions={quiz} />}
          </div>
        </div>
      )}
    </div>
  );
}
