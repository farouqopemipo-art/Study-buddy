import { useState } from "react";

export default function Flashcards({ cards }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!cards || cards.length === 0) return null;

  const card = cards[index];

  const next = () => { setIndex((i) => (i + 1) % cards.length); setFlipped(false); };
  const prev = () => { setIndex((i) => (i - 1 + cards.length) % cards.length); setFlipped(false); };

  return (
    <div className="flashcards">
      <div className="card-counter">{index + 1} / {cards.length}</div>

      <div className={`flip-card ${flipped ? "flipped" : ""}`} onClick={() => setFlipped(!flipped)}>
        <div className="flip-inner">
          <div className="flip-front">
            <span className="card-tag">Question</span>
            <p>{card.question}</p>
            <span className="hint">Click to reveal answer</span>
          </div>
          <div className="flip-back">
            <span className="card-tag answer-tag">Answer</span>
            <p>{card.answer}</p>
          </div>
        </div>
      </div>

      <div className="card-nav">
        <button onClick={prev} className="nav-btn">← Prev</button>
        <div className="dots">
          {cards.map((_, i) => (
            <span
              key={i}
              className={`dot ${i === index ? "active" : ""}`}
              onClick={() => { setIndex(i); setFlipped(false); }}
            />
          ))}
        </div>
        <button onClick={next} className="nav-btn">Next →</button>
      </div>
    </div>
  );
}
