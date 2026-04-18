import { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../utils/claudeApi";

// ── Inline parser: handle **bold** ────────────────────────────────────────
function inlineParse(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
}

// ── Block-level markdown renderer ─────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split("\n");
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("## ")) {
      elements.push(<h2 key={i} className="md-h2">{inlineParse(line.slice(3))}</h2>);
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={i} className="md-h3">{inlineParse(line.slice(4))}</h3>);
    } else if (line.startsWith("# ")) {
      elements.push(<h1 key={i} className="md-h1">{inlineParse(line.slice(2))}</h1>);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      // Collect consecutive list items
      const listItems = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("* "))) {
        listItems.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`list-${i}`} className="md-list">
          {listItems.map((item, j) => <li key={j}>{inlineParse(item)}</li>)}
        </ul>
      );
      continue;
    } else if (line.trim() !== "") {
      elements.push(<p key={i} className="md-p">{inlineParse(line)}</p>);
    }

    i++;
  }

  return elements;
}

// ── Learn component ────────────────────────────────────────────────────────
export default function Learn({ explanation, context }) {
  const [chatHistory, setChatHistory] = useState([]); // [{role, content}, ...]
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, sending]);

  const handleSend = async () => {
    const q = question.trim();
    if (!q || sending) return;

    setQuestion("");
    setSending(true);
    setChatError("");

    // Optimistically add user message
    const updatedHistory = [...chatHistory, { role: "user", content: q }];
    setChatHistory(updatedHistory);

    try {
      const answer = await sendChatMessage(context, chatHistory, q);
      setChatHistory([...updatedHistory, { role: "assistant", content: answer }]);
    } catch (err) {
      setChatError("Failed to get a response. Please try again.");
      // Roll back optimistic update
      setChatHistory(chatHistory);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="learn-container">
      {/* ── AI Explanation ── */}
      <div className="learn-explanation">
        <div className="learn-header">
          <span className="learn-badge">In-Depth Explanation</span>
          <span className="learn-powered">Powered by Claude AI</span>
        </div>
        <div className="markdown-body">
          {renderMarkdown(explanation)}
        </div>
      </div>

      {/* ── Ask the AI Tutor ── */}
      <div className="learn-chat">
        <div className="chat-header">
          <div className="chat-header-icon">💬</div>
          <div className="chat-header-text">
            <div className="chat-title">Ask the AI Tutor</div>
            <div className="chat-subtitle">
              Not sure about something? Ask a follow-up question below.
            </div>
          </div>
        </div>

        {chatHistory.length > 0 && (
          <div className="chat-messages">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === "user" ? "You" : "AI"}
                </div>
                <div className="message-bubble">
                  {msg.role === "assistant" ? (
                    <div className="message-markdown">{renderMarkdown(msg.content)}</div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="chat-message assistant">
                <div className="message-avatar">AI</div>
                <div className="message-bubble typing">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}

            {chatError && (
              <div className="chat-error">{chatError}</div>
            )}

            <div ref={chatEndRef} />
          </div>
        )}

        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Ask anything about the content... (Enter to send, Shift+Enter for new line)"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={sending}
          />
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={!question.trim() || sending}
          >
            {sending ? <span className="spinner-sm" /> : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
