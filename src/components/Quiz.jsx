import { useState } from "react";

export default function Quiz({ questions }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions || questions.length === 0) return null;

  const q = questions[index];

  const handleSelect = (opt) => {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    if (opt.startsWith(q.answer)) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  const restart = () => {
    setIndex(0); setSelected(null);
    setAnswered(false); setScore(0); setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="quiz-result">
        <div className={`score-circle ${pct >= 70 ? "pass" : "fail"}`}>
          <span className="score-num">{score}/{questions.length}</span>
          <span className="score-pct">{pct}%</span>
        </div>
        <p className="result-msg">
          {pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good effort!" : "Keep studying!"}
        </p>
        <button className="btn-primary" onClick={restart}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="quiz">
      <div className="quiz-header">
        <span className="q-counter">Question {index + 1} of {questions.length}</span>
        <span className="q-score">Score: {score}</span>
      </div>

      <div className="q-progress">
        <div className="q-progress-fill" style={{ width: `${((index) / questions.length) * 100}%` }} />
      </div>

      <p className="question-text">{q.question}</p>

      <div className="options">
        {q.options.map((opt) => {
          let cls = "option";
          if (answered) {
            if (opt.startsWith(q.answer)) cls += " correct";
            else if (opt === selected) cls += " wrong";
          } else if (opt === selected) {
            cls += " selected";
          }
          return (
            <button key={opt} className={cls} onClick={() => handleSelect(opt)}>
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="explanation">
          <strong>Explanation:</strong> {q.explanation}
        </div>
      )}

      {answered && (
        <button className="btn-primary" onClick={handleNext}>
          {index + 1 >= questions.length ? "See Results" : "Next Question →"}
        </button>
      )}
    </div>
  );
}
