import { useState } from "react";
import { useProgress } from "../context/AuthContext";
import { allTasks, categories, type TaskVariant } from "../data/russianTasks";
import { Flame, ChevronRight, Check, X, BookOpen, ArrowLeft } from "lucide-react";
import { useConfetti } from "../hooks/useConfetti";

const categoryGroups = [
  { title: "Анализ текста", tasks: [1, 2, 3] },
  { title: "Лексика и грамматика", tasks: [4, 5, 6, 7, 8] },
  { title: "Орфография", tasks: [9, 10, 11, 12, 13, 14, 15] },
  { title: "Пунктуация", tasks: [16, 17, 18, 19, 20, 21] },
  { title: "Анализ текста (2)", tasks: [22] },
];

const difficultyMap: Record<number, "easy" | "medium" | "hard"> = {
  1: "easy", 2: "easy", 3: "easy", 4: "easy", 5: "easy",
  6: "medium", 7: "medium", 8: "hard",
  9: "medium", 10: "medium", 11: "medium", 12: "medium", 13: "medium", 14: "medium", 15: "medium",
  16: "medium", 17: "medium", 18: "medium", 19: "medium", 20: "medium", 21: "medium",
  22: "hard",
};

function pluralize(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

const filterTabs = ["Все", ...categoryGroups.map((g) => g.title)];

export default function TasksPage() {
  const { addCorrect, addWrong, stats } = useProgress();
  const { spawnConfetti } = useConfetti();
  const [activeFilter, setActiveFilter] = useState("Все");
  const [selectedTaskNumber, setSelectedTaskNumber] = useState<number | null>(null);
  const [currentVariantIndex, setCurrentVariantIndex] = useState(0);
  const [textInput, setTextInput] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set());
  const [matchingInputs, setMatchingInputs] = useState<Record<string, string>>({});
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [textExpanded, setTextExpanded] = useState(false);

  const selectedTask = selectedTaskNumber !== null ? allTasks.find((t) => t.taskNumber === selectedTaskNumber) : null;
  const variants = selectedTask?.variants || [];
  const currentVariant: TaskVariant | undefined = variants[currentVariantIndex];

  const filteredGroups = activeFilter === "Все" ? categoryGroups : categoryGroups.filter((g) => g.title === activeFilter);

  const toggleOption = (val: string) => {
    setSelectedOptions((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  const handleTaskSelect = (taskNumber: number) => {
    setSelectedTaskNumber(taskNumber);
    setCurrentVariantIndex(0);
    setTextInput("");
    setSelectedOptions(new Set());
    setMatchingInputs({});
    setIsAnswered(false);
    setTextExpanded(false);
  };

  const checkAnswer = () => {
    if (!currentVariant) return;
    let correct = false;
    if (currentVariant.answerType === "text-input") {
      const userAns = textInput.trim().toLowerCase();
      const expected = (typeof currentVariant.correctAnswer === "string" ? currentVariant.correctAnswer : currentVariant.correctAnswer[0]).toLowerCase();
      correct = userAns === expected;
    } else if (currentVariant.answerType === "multi-select") {
      const expected = Array.isArray(currentVariant.correctAnswer) ? currentVariant.correctAnswer : [currentVariant.correctAnswer];
      correct = expected.length === selectedOptions.size && expected.every((e) => selectedOptions.has(e));
    } else if (currentVariant.answerType === "matching") {
      const expected = currentVariant.correctAnswer as string;
      const letters = ["А", "Б", "В", "Г", "Д"];
      correct = letters.every((letter, i) => (matchingInputs[letter] || "") === expected[i]);
    }
    setIsCorrect(correct);
    setIsAnswered(true);
    if (correct) {
      addCorrect(selectedTask!.maxScore * 10);
      const el = document.querySelector(".task-card-full");
      if (el) {
        const rect = el.getBoundingClientRect();
        spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    } else {
      addWrong();
    }
  };

  const handleNext = () => {
    if (currentVariantIndex + 1 < variants.length) {
      setCurrentVariantIndex((prev) => prev + 1);
      setTextInput("");
      setSelectedOptions(new Set());
      setMatchingInputs({});
      setIsAnswered(false);
      setTextExpanded(false);
    }
  };

  const handleBack = () => {
    setSelectedTaskNumber(null);
    setCurrentVariantIndex(0);
    setTextInput("");
    setSelectedOptions(new Set());
    setMatchingInputs({});
    setIsAnswered(false);
    setTextExpanded(false);
  };

  if (!selectedTaskNumber) {
    return (
      <div className="tasks-page">
        <div className="tasks-header">
          <h1 className="page-title">Выбери тему</h1>
          <p className="page-subtitle">22 задания · ФИПИ 2026</p>
        </div>

        {stats.streak > 0 && (
          <div className="daily-streak-banner">
            <Flame className="streak-fire-big" size={40} />
            <div>
              <div className="streak-banner-text">Серия {stats.streak} дней!</div>
              <div className="streak-banner-sub">Решайте сегодня, чтобы не потерять</div>
            </div>
          </div>
        )}

        <div className="filter-tabs">
          {filterTabs.map((tab) => (
            <button key={tab} className={`filter-tab ${activeFilter === tab ? "active" : ""}`} onClick={() => setActiveFilter(tab)}>{tab}</button>
          ))}
        </div>

        {filteredGroups.map((group) => (
          <div key={group.title}>
            <div className="categories-group-title" style={{ fontFamily: "Unbounded, sans-serif", fontSize: "var(--text-small)", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12, marginTop: 24 }}>{group.title}</div>
            <div className="categories-grid">
              {group.tasks.map((taskNum) => {
                const cat = categories.find((c) => c.taskNumber === taskNum);
                if (!cat) return null;
                const diff = difficultyMap[taskNum] || "medium";
                return (
                  <button key={cat.taskNumber} className="category-card" onClick={() => handleTaskSelect(cat.taskNumber)}>
                    <div style={{ position: "absolute", top: 16, right: 16 }}>
                      <span className={`difficulty-dot difficulty-${diff}`} />
                    </div>
                    <div className="category-number">#{cat.taskNumber}</div>
                    <div className="category-name">{cat.category}</div>
                    <div className="category-count">{cat.variantCount} {pluralize(cat.variantCount, "задание", "задания", "заданий")}</div>
                    <ChevronRight size={16} className="category-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!currentVariant) {
    return (
      <div className="tasks-page">
        <button onClick={handleBack} className="btn btn-ghost"><ArrowLeft size={18} /> Назад к заданиям</button>
        <div className="no-tasks">
          <h2>Все варианты задания #{selectedTaskNumber} решены!</h2>
          <p>Молодец! Попробуй другой номер.</p>
          <button onClick={handleBack} className="btn btn-primary">Выбрать другое задание</button>
        </div>
      </div>
    );
  }

  const hasSelection = currentVariant.answerType === "text-input"
    ? textInput.trim().length > 0
    : currentVariant.answerType === "matching"
    ? ["А", "Б", "В", "Г", "Д"].some(letter => matchingInputs[letter] && matchingInputs[letter].trim().length > 0)
    : selectedOptions.size > 0;
  const accuracy = stats.totalAttempts > 0 ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100) : 0;

  return (
    <div className="tasks-page">
      <button onClick={handleBack} className="btn btn-ghost" style={{ marginBottom: 16 }}><ArrowLeft size={18} /> Назад к заданиям</button>

      <div className="task-layout">
        <div className="task-left">
          <div className="task-card-full">
            <div className="task-meta">
              <span className="task-number">Задание #{selectedTaskNumber}</span>
              <span className="task-category-label">{categories.find((c) => c.taskNumber === selectedTaskNumber)?.category}</span>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div className="sprint-progress-text">Вариант {currentVariantIndex + 1} из {variants.length}</div>
              <div className="progress-bar" style={{ marginTop: 8 }}>
                <div className="progress-fill" style={{ width: `${((currentVariantIndex + 1) / variants.length) * 100}%` }} />
              </div>
            </div>

            {currentVariant.text && (
              <div className="task-text-block">
                {!textExpanded ? (
                  <button className="btn btn-secondary btn-full" onClick={() => setTextExpanded(true)}><BookOpen size={16} /> Развернуть текст</button>
                ) : (
                  <div className="task-text-content">
                    <div className="task-text" dangerouslySetInnerHTML={{ __html: currentVariant.text }} />
                    <button className="btn btn-ghost btn-sm" onClick={() => setTextExpanded(false)}>Свернуть</button>
                  </div>
                )}
              </div>
            )}

            <h2 className="task-question" dangerouslySetInnerHTML={{ __html: currentVariant.question.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />

            {currentVariant.inputLabel && currentVariant.answerType === "matching" && (
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: 16 }}>{currentVariant.inputLabel}</p>
            )}

            {currentVariant.options && currentVariant.answerType === "multi-select" && (
              <div className="answer-rows">
                {currentVariant.options.map((option, i) => {
                  const val = option.split(")")[0].replace(/\D/g, "");
                  const isSelected = selectedOptions.has(val);
                  const isCorrectOption = currentVariant.correctAnswer.includes(val);
                  return (
                    <button key={option} className={`answer-row ${isSelected ? "selected" : ""} ${isAnswered ? isCorrectOption ? "correct" : isSelected ? "wrong" : "" : ""}`} onClick={() => toggleOption(val)} disabled={isAnswered}>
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

            {currentVariant.options && currentVariant.answerType === "choice" && (
              <div className="answer-rows">
                {currentVariant.options.map((option, i) => {
                  const val = option.split(")")[0].replace(/\D/g, "");
                  const isSelected = selectedOptions.has(val);
                  const isCorrectOption = currentVariant.correctAnswer === val;
                  return (
                    <button key={option} className={`answer-row ${isSelected ? "selected" : ""} ${isAnswered ? isCorrectOption ? "correct" : isSelected ? "wrong" : "" : ""}`} onClick={() => setSelectedOptions(new Set([val]))} disabled={isAnswered}>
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

            {currentVariant.options && currentVariant.answerType === "matching" && (
              <div className="task-options">
                {currentVariant.options.map(option => (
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
                        onChange={(e) => setMatchingInputs(prev => ({ ...prev, [letter]: e.target.value.replace(/\D/g, "") }))}
                        disabled={isAnswered}
                        placeholder="Цифра"
                        maxLength={1}
                      />
                      {isAnswered && (
                        <span className="matching-check">
                          {(matchingInputs[letter] || "") === (currentVariant.correctAnswer as string)[["А", "Б", "В", "Г", "Д"].indexOf(letter)]
                            ? <Check size={16} color="var(--success)" />
                            : <X size={16} color="var(--danger)" />}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentVariant.answerType === "text-input" && (
              <div className="task-input-block">
                <label className="input-label">Ответ:</label>
                <input type="text" className="task-text-input" value={textInput} onChange={(e) => setTextInput(e.target.value)} disabled={isAnswered} placeholder="Введите ответ..." />
              </div>
            )}

            {!isAnswered && (
              <button className="btn btn-primary btn-full check-btn" onClick={checkAnswer} disabled={!hasSelection}>Проверить</button>
            )}

            {isAnswered && (
              <div className={`task-explanation ${isCorrect ? "success" : "error"}`}>
                <div className="explanation-header">
                  {isCorrect ? <><Check size={20} /> Правильно! +{selectedTask!.maxScore * 10} XP</> : <><X size={20} /> Неправильно</>}
                </div>
                <p>{currentVariant.explanation}</p>
                <button onClick={handleNext} className="btn btn-primary">
                  {currentVariantIndex + 1 >= variants.length ? "Вернуться к заданиям" : "Далее"} <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="task-right">
          <div style={{ marginBottom: 16 }}>
            <div className="task-number" style={{ marginBottom: 4, display: "inline-block" }}>#{selectedTaskNumber}</div>
            <div className="category-name">{categories.find((c) => c.taskNumber === selectedTaskNumber)?.category}</div>
            <div className="category-count">Вариант {currentVariantIndex + 1} / {variants.length}</div>
          </div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Прогресс</span><span className="sidebar-stat-value">{Math.round(((currentVariantIndex + 1) / variants.length) * 100)}%</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Верных</span><span className="sidebar-stat-value">{stats.totalCorrect}</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Точность</span><span className="sidebar-stat-value">{accuracy}%</span></div>
          <div className="sidebar-stat"><span className="sidebar-stat-label">Уровень</span><span className="sidebar-stat-value">{stats.level}</span></div>
          <div className="mini-map">{variants.map((_, i) => <div key={i} className={`mini-dot ${i === currentVariantIndex ? "current" : ""}`} />)}</div>
        </div>
      </div>
    </div>
  );
}
