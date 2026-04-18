import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const ANTHROPIC_API_KEY = process.env.VITE_ANTHROPIC_API_KEY;

const callClaude = async (messages, maxTokens = 1500, pdfBeta = false) => {
  const headers = {
    "Content-Type": "application/json",
    "x-api-key": ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01",
  };
  if (pdfBeta) headers["anthropic-beta"] = "pdfs-2024-09-25";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      messages,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API error: ${res.status} - ${error}`);
  }
  const data = await res.json();
  return data.content.map((b) => (b.type === "text" ? b.text : "")).join("");
};

// Build message content: PDF document block + prompt, or plain text + prompt
const buildContent = (prompt, text, pdfBase64) => {
  if (pdfBase64) {
    return [
      {
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: pdfBase64 },
      },
      { type: "text", text: prompt },
    ];
  }
  return `${prompt}\n\nContent:\n${text}`;
};

app.post("/api/summary", async (req, res) => {
  try {
    const { text, pdfBase64 } = req.body;
    const prompt =
      "Summarize the following content in 3 clear paragraphs. Use simple language a high-school student can understand. Return plain text only, no markdown.";
    const content = buildContent(prompt, text, pdfBase64);
    const result = await callClaude([{ role: "user", content }], 1200, !!pdfBase64);
    res.json({ summary: result });
  } catch (err) {
    console.error("Summary error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/flashcards", async (req, res) => {
  try {
    const { text, pdfBase64 } = req.body;
    const prompt = `Generate 8 flashcards for studying the provided content.
Return ONLY a valid JSON array with no extra text, no markdown fences.
Format: [{ "question": "...", "answer": "..." }]`;
    const content = buildContent(prompt, text, pdfBase64);
    const raw = await callClaude([{ role: "user", content }], 1800, !!pdfBase64);
    const clean = raw.replace(/```json|```/g, "").trim();
    res.json({ flashcards: JSON.parse(clean) });
  } catch (err) {
    console.error("Flashcards error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/quiz", async (req, res) => {
  try {
    const { text, pdfBase64 } = req.body;
    const prompt = `Generate 5 multiple-choice quiz questions from the provided content.
Return ONLY a valid JSON array with no extra text, no markdown fences.
Format: [{ "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A", "explanation": "..." }]
The "answer" field must be just the letter: A, B, C, or D.`;
    const content = buildContent(prompt, text, pdfBase64);
    const raw = await callClaude([{ role: "user", content }], 1800, !!pdfBase64);
    const clean = raw.replace(/```json|```/g, "").trim();
    res.json({ quiz: JSON.parse(clean) });
  } catch (err) {
    console.error("Quiz error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/learn", async (req, res) => {
  try {
    const { text, pdfBase64 } = req.body;
    const prompt = `You are an expert educator. Provide a thorough, well-structured explanation of this content.

Structure your response with:
- A brief overview paragraph introducing the topic
- Key concepts broken down with ## headers for main sections
- ### subheadings for specific subtopics where needed
- **Bold** important terms and definitions
- Bullet points for lists of related ideas
- Real-world examples where helpful to aid understanding
- A "## Key Takeaways" section at the end listing the most important points

Write in an engaging, academic but accessible tone — as if you are a professor explaining this to a motivated student.`;
    const content = buildContent(prompt, text, pdfBase64);
    const result = await callClaude([{ role: "user", content }], 3500, !!pdfBase64);
    res.json({ explanation: result });
  } catch (err) {
    console.error("Learn error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { context, history, question } = req.body;
    // context = the learn explanation text (already generated, smaller payload)
    // history = [{role, content}, ...] previous exchanges
    // question = the new question being asked

    const systemPrefix = `You are a helpful study tutor. A student is studying the following material:\n\n---\n${context}\n---\n\nAnswer questions clearly and thoroughly, focused on the study material. Give examples when helpful. If something is unclear in the material, say so honestly.`;

    const messages = [];

    if (history.length === 0) {
      // First question — inject context into this single message
      messages.push({
        role: "user",
        content: `${systemPrefix}\n\nStudent's question: ${question}`,
      });
    } else {
      // Rebuild history with context embedded in first user message only
      for (let i = 0; i < history.length; i++) {
        const msg = history[i];
        if (i === 0 && msg.role === "user") {
          messages.push({
            role: "user",
            content: `${systemPrefix}\n\nStudent's question: ${msg.content}`,
          });
        } else {
          messages.push({ role: msg.role, content: msg.content });
        }
      }
      messages.push({ role: "user", content: question });
    }

    const result = await callClaude(messages, 1800);
    res.json({ answer: result });
  } catch (err) {
    console.error("Chat error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => console.log("Server running on http://localhost:3001"));
