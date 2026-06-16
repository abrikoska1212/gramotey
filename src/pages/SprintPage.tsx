import { useState, useCallback } from "react";
import { useProgress } from "../context/AuthContext";
import { allTasks, type TaskVariant } from "../data/russianTasks";
import { Trophy, ThumbsUp, Heart, Flame, BookOpen, Check, X, ChevronRight } from "lucide-react";
import { useConfetti } from "../hooks/useConfetti";

interface SprintTask extends TaskVariant {
  taskNumber: number;
  maxScore: number;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function SprintPage() {
  const { addCorrect, addWrong, stats } = useProgress();
  const { spawnConfetti } = useConfetti();
  const [roundTasks] = useState<SprintTask[]>(() => {
    const allVariants = allTasks.flatMap((t) =>
      t.variants.map((v) => ({ ...v, taskNumber: t.taskNumber, maxScore: t.maxScore }))
    );
    return shuffleArray(allVariants).slice(0, 10);
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textInput, setTextInput] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set());
  const [matchingInputs, setMatchingInputs] = useState<Record<string, string>>({});
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [textExpanded, setTextExpanded] = useState(false);
  const [results, setResults] = useState<Array<{ taskNumber: number; correct: boolean }>>([]);

  const currentTask = roundTasks[currentIndex];

  const toggleOption = (val: string) => {
    setSelectedOptions((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  const checkAnswer = useCallback(() => {
    if (isAnswered) return;

    let correct = false;
    if (currentTask.answerType === "text-input") {
      const userAns = textInput.trim().toLowerCase();
      const expected = (typeof currentTask.correctAnswer === "string"
        ? currentTask.correctAnswer
        : currentTask.correctAnswer[0]
      ).toLowerCase();
      correct = userAns === expected;
    } else if (currentTask.answerType === "multi-select" || currentTask.answerType === "choice") {
      const expected = Array.isArray(currentTask.correctAnswer)
        ? currentTask.correctAnswer
        : [currentTask.correctAnswer];
      correct =
        expected.length === selectedOptions.size &&
        expected.every((e) => selectedOptions.has(e));
    } else if (currentTask.answerType === "matching") {
      const expected = (currentTask.correctAnswer as string);
      const letters = ["А", "Б", "В", "Г", "Д"];
      correct = letters.every((letter, i) => (matchingInputs[letter] || "") === expected[i]);
    }

    setIsCorrect(correct);
    setIsAnswered(true);
    setResults((prev) => [...prev, { taskNumber: currentTask.taskNumber, correct }]);

    if (correct) {
      addCorrect(currentTask.maxScore * 10);
      setScore((prev) => prev + currentTask.maxScore * 10);
      setCorrectCount((prev) => prev + 1);
      const el = document.querySelector(".task-card-full");
      if (el) {
        const rect = el.getBoundingClientRect();
        spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    } else {
      addWrong();
    }
  }, [isAnswered, currentTask, textInput, selectedOptions, matchingInputs, addCorrect, addWrong, spawnConfetti]);

  const handleNext = () => {
    if (currentIndex + 1 >= roundTasks.length) {
      setRoundFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setTextInput("");
      setSelectedOptions(new Set());
      setMatchingInputs({});
      setIsAnswered(false);
      setTextExpanded(false);
    }
  };

  const restart = () => {
    setCurrentIndex(0);
    setTextInput("");
    setSelectedOptions(new Set());
    setMatchingInputs({});
    setIsAnswered(false);
    setScore(0);
    setCorrectCount(0);
    setRoundFinished(false);
    setTextExpanded(false);
    setResults([]);
  };

  const hasSelection = currentTask?.answerType === "text-input"
    ? textInput.trim().length > 0
    : currentTask?.answerType === "matching"
    ? ["А", "Б", "В", "Г", "Д"].some(letter => matchingInputs[letter] && matchingInputs[letter].trim().length > 0)
    : selectedOptions.size > 0;

  if (roundFinished) {
    const accuracy = Math.round((correctCount / roundTasks.length) * 100);
    return (
      <div className="sprint-page">
        <div className="round-complete">
          <div className="round-complete-icon">
            {accuracy >= 80 ? <Trophy size={64} /> : accuracy >= 50 ? <ThumbsUp size={64} /> : <Heart size={64} />}
          </div>
          <h1>Спринт завершён!</h1>
          <div className="round-score">{score} XP</div>
          <p className="round-detail">
            {correctCount} из {roundTasks.length} правильных ({accuracy}%)
          </p>
          <div className="round-motivation">
            {accuracy >= 80 ? "Великолепный результат!" : accuracy >= 50 ? "Хорошая работа!" : "Каждый спринт делает вас сильнее!"}
          </div>
          <div className="mini-map" style={{ justifyContent: "center", marginBottom: 32 }}>
            {results.map((r, i) => (
              <div key={i} className={`mini-dot ${r.correct ? "correct" : "wrong"}`} title={`Задание #${r.taskNumber}`} />
            ))}
          </div>
          <div className="round-buttons">
            <button onClick={restart} className="btn btn-primary btn-lg">Пройти ещё раз</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sprint-page">
      <div className="sprint-header">
        <div className="sprint-progress">
          <div className="sprint-progress-text">{currentIndex + 1} / {roundTasks.length}</div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${((currentIndex + 1) / roundTasks.length) * 100}%` }} />
          </div>
        </div>
        <div className="sprint-score"><span className="score-value">{score} XP</span></div>
        {stats.streak > 0 && <span className="streak-badge"><Flame size={14} /> {stats.streak}</span>}
      </div>

      <div className="task-layout">
        <div className="task-left">
          <div className="task-card-full">
            <div className="task-meta"><span className="task-number">Задание #{currentTask.taskNumber}</span></div>

            {currentTask.text && (
              <div className="task-text-block">
                {!textExpanded ? (
                  <button className="btn btn-secondary btn-full" onClick={() => setTextExpanded(true)}>
                    <BookOpen size={16} /> Развернуть текст
                  </button>
                ) : (
                  <div className="task-text-content">
                    <div className="task-text" dangerouslySetInnerHTML={{ __html: currentTask.text }} />
                    <button className="btn btn-ghost btn-sm" onClick={() => setTextExpanded(false)}>Свернуть</button>
                  </div>
                )}
              </div>
            )}

            <h2 className="task-question" dangerouslySetInnerHTML={{ __html: currentTask.question.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />

            {currentTask.options && (currentTask.answerType === "multi-select" || currentTask.answerType === "choice") && (
              <div className="answer-rows">
                {currentTask.options.map((option, i) => {
                  const val = option.split(")")[0].replace(/\D/g, "");
                  const isSelected = selectedOptions.has(val);
                  const isCorrectOption = (Array.isArray(currentTask.correctAnswer) ? currentTask.correctAnswer : [currentTask.correctAnswer]).includes(val);
                  return (
                    <button
                      key={option}
                      className={`answer-row ${isSelected ? "selected" : ""} ${isAnswered ? isCorrectOption ? "correct" : isSelected ? "wrong" : "" : ""}`}
                      onClick={() => toggleOption(val)}
                      disabled={isAnswered}
                    >
                      <span className="answer-number">{i + 1}</span>
                      <span className="answer-dash" />
                      <span className="answer-text">{option}</span>
                      <span className="answer-icon">
                        {isAnswered && isCorrectOption && <Check size={16} color="var(--success)" />}
                        {isAnswered && isSelected && !isCorrectOption && <X size={16} color="var(--danger)" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentTask.options && currentTask.answerType === "text-input" && (
              <div className="task-options text-input-options">
                {currentTask.options.map((option) => (
                  <div key={option} className="task-option-text">{option}</div>
                ))}
              </div>
            )}

            {currentTask.answerType === "text-input" && (
              <div className="task-input-block">
                <label className="input-label">Ответ:</label>
                <input type="text" className="task-text-input" value={textInput} onChange={(e) => setTextInput(e.target.value)} disabled={isAnswered} placeholder="Введите ответ..." />
              </div>
            )}

            {currentTask.answerType === "matching" && currentTask.options && (
              <div className="task-options">
                {currentTask.options.map(option => (
                  <div key={option} className="task-option-text" style={{ whiteSpace: "pre-line" }}>{option}</div>
                ))}
                <div className="matching-inputs">
                  {["А", "Б", "В", "Г", "Д"].map(letter => (
                    <div key={letter} className="matching-input">
                      <label>{letter}</label>
                      <input
                        type="text"
                        className="matching-text-input"
                        value={matchingInputs[letter] || ""}
                        onChange={e => setMatchingInputs({ ...matchingInputs, [letter]: e.target.value.replace(/\D/g, "") })}
                        disabled={isAnswered}
                        placeholder="Цифра"
                        maxLength={1}
                      />
                      {isAnswered && (
                        <span className="matching-check">
                          {matchingInputs[letter] === currentTask.correctAnswer?.[["А", "Б", "В", "Г", "Д"].indexOf(letter)]
                            ? <Check size={16} color="var(--success)" />
                            : <X size={16} color="var(--danger)" />}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!isAnswered && (
              <button className="btn btn-primary btn-full check-btn" onClick={checkAnswer} disabled={!hasSelection}>
                Проверить
              </button>
            )}

            {isAnswered && (
              <div className={`task-explanation ${isCorrect ? "success" : "error"}`}>
                <div className="explanation-header">
                  {isCorrect ? <><Check size={20} /> Правильно! +{currentTask.maxScore * 10} XP</> : <><X size={20} /> Неправильно</>}
                </div>
                <p>{currentTask.explanation}</p>
                <button onClick={handleNext} className="btn btn-primary">
                  {currentIndex + 1 >= roundTasks.length ? "Завершить" : "Далее"} <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="task-right">
          <div style={{ marginBottom: 16 }}>
            <div className="task-number" style={{ marginBottom: 8, display: "inline-block" }}>Спринт</div>
            <div className="category-count">Задание {currentIndex + 1} / {roundTasks.length}</div>
          </div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Прогресс</span><span className="sidebar-stat-value">{Math.round(((currentIndex + 1) / roundTasks.length) * 100)}%</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Очки</span><span className="sidebar-stat-value">{score} XP</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Верных</span><span className="sidebar-stat-value">{correctCount}</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Точность</span><span className="sidebar-stat-value">{results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0}%</span></div>
          <div className="mini-map">
            {roundTasks.map((_, i) => (
              <div key={i} className={`mini-dot ${i === currentIndex ? "current" : results[i] ? results[i].correct ? "correct" : "wrong" : ""}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
