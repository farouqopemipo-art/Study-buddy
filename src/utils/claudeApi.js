const API_BASE = "http://localhost:3001/api";

const post = async (endpoint, body) => {
  const res = await fetch(`${API_BASE}/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
};

export const generateSummary = async (text, pdfBase64 = null) => {
  const data = await post("summary", { text, pdfBase64 });
  return data.summary;
};

export const generateFlashcards = async (text, pdfBase64 = null) => {
  const data = await post("flashcards", { text, pdfBase64 });
  return data.flashcards;
};

export const generateQuiz = async (text, pdfBase64 = null) => {
  const data = await post("quiz", { text, pdfBase64 });
  return data.quiz;
};

export const generateLearn = async (text, pdfBase64 = null) => {
  const data = await post("learn", { text, pdfBase64 });
  return data.explanation;
};

export const sendChatMessage = async (context, history, question) => {
  const data = await post("chat", { context, history, question });
  return data.answer;
};
