import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, useProgress } from "../context/AuthContext";
import { dailyRewards } from "../data/russianTasks";
import { ChevronDown, ChevronRight, Check, BookOpen, Target, Lightbulb, CheckCircle, Zap, Trophy, ArrowRight } from "lucide-react";

const demoTasks = [
  {
    badge: "Задание #5",
    question: "Замените пропуск подходящим словом:",
    options: ["благодушный", "благодарный", "благонравный"],
    correct: 0,
  },
  {
    badge: "Задание #1",
    question: "Определите предложения, в которых НЕ выделены слова, где пропущена буква:",
    options: ["Мы были свидетелями этого события.", "Вещи лежали на столе.", "Он вышел из-за угла."],
    correct: 0,
  },
  {
    badge: "Задание #6",
    question: "Укажите значение слова ВДОБАВОК:",
    options: ["кроме того", "напрасно", "вдобавок к другому"],
    correct: 0,
  },
];

function AutoDemoCard() {
  const [taskIndex, setTaskIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "showing" | "selecting" | "correct">("typing");
  const [typedChars, setTypedChars] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const task = demoTasks[taskIndex];

  useEffect(() => {
    if (phase === "typing") {
      if (typedChars < task.question.length) {
        const t = setTimeout(() => setTypedChars((c) => c + 1), 30);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setPhase("showing"), 400);
        return () => clearTimeout(t);
      }
    }
    if (phase === "showing") {
      const t = setTimeout(() => setPhase("selecting"), 600);
      return () => clearTimeout(t);
    }
    if (phase === "selecting") {
      const t = setTimeout(() => {
        setSelectedIdx(task.correct);
        setPhase("correct");
      }, 500);
      return () => clearTimeout(t);
    }
    if (phase === "correct") {
      const t = setTimeout(() => {
        setTaskIndex((i) => (i + 1) % demoTasks.length);
        setTypedChars(0);
        setSelectedIdx(-1);
        setPhase("typing");
      }, 2200);
      return () => clearTimeout(t);
    }
  }, [phase, typedChars, task, taskIndex]);

  return (
    <div className="floating-card">
      <div className="floating-card-badge">{task.badge}</div>
      <div className="floating-card-question">
        {task.question.slice(0, typedChars)}
        {phase === "typing" && <span style={{ borderRight: "2px solid var(--accent)", animation: "blink 1s step-end infinite" }}>&nbsp;</span>}
      </div>
      <div className="floating-card-options">
        {task.options.map((opt, i) => {
          let cls = "floating-card-option";
          if (i === selectedIdx && phase === "correct") cls += " correct";
          else if (i === selectedIdx) cls += " selected";
          return (
            <div key={i} className={cls}>
              {i + 1}) {opt}
              {i === selectedIdx && phase === "correct" && (
                <span className="floating-card-check"><Check size={16} color="var(--success)" /></span>
              )}
            </div>
          );
        })}
      </div>
      <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
    </div>
  );
}

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1000;
          const start = performance.now();
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="stat-big-number">
      {count}{suffix}
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { stats, earnedAchievements } = useProgress();
  const howRef = useRef<HTMLDivElement>(null);

  const today = new Date().toISOString().split("T")[0];
  const isPracticedToday = stats.lastPracticeDate === today;
  const accuracy = stats.totalAttempts > 0
    ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100)
    : 0;
  const xpForNextLevel = stats.level * 100;
  const xpProgress = ((stats.totalXP % 100) / 100) * 100;

  const howCards = [
    { number: "01", icon: BookOpen, title: "Словесный спринт", desc: "Быстрая нарешка с рандомными заданиями из бланка ФИПИ. Проверьте себя за пару минут!" },
    { number: "02", icon: Target, title: "Работа по темам", desc: "22 номера заданий из официального бланка. Выбирайте конкретную тему и оттачивайте навыки." },
    { number: "03", icon: Lightbulb, title: "Объяснения", desc: "Каждое задание с подробным разбором — учитесь на ошибках и запоминайте правила." },
  ];

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-grid" />
        <div className="hero-blob" />

        <div className="hero-left">
          <div className="hero-eyebrow">ЕГЭ · Русский язык · 2026</div>
          <h1 className="hero-title">
            Русский
            <br />язык.
            <span className="accent-line">ЕГЭ на максимум.</span>
          </h1>
          <p className="hero-subtitle">
            22 типа заданий. Реальные формулировки ФИПИ. Объяснения после каждого ответа.
          </p>

          <div className="hero-buttons">
            <Link to="/sprint" className="btn btn-primary btn-lg">
              Начать бесплатно
            </Link>
            <button onClick={() => howRef.current?.scrollIntoView({ behavior: "smooth" })} className="btn btn-ghost btn-lg">
              Как это работает <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="hero-right">
          <AutoDemoCard />
        </div>

        <div className="hero-scroll-indicator">
          <ChevronDown size={24} />
        </div>
      </section>

      {isAuthenticated && stats.totalAttempts > 0 && (
        <section className="stats-preview">
          <div className="dashboard-banner">
            <div>
              <div className="dashboard-greeting">Привет, {user?.name}</div>
              <div className="dashboard-xp-bar">
                <span style={{ fontSize: "var(--text-small)", color: "var(--text-secondary)" }}>Уровень {stats.level}</span>
                <div className="dashboard-xp-track">
                  <div className="dashboard-xp-fill" style={{ width: `${xpProgress}%` }} />
                </div>
                <span className="dashboard-xp-text">{stats.totalXP} / {xpForNextLevel} XP</span>
              </div>
            </div>
            <Link to="/sprint" className="btn btn-primary">Спринт <ArrowRight size={16} /></Link>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><CheckCircle size={24} /></div>
              <div className="stat-value">{stats.totalCorrect}</div>
              <div className="stat-label">верных</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Target size={24} /></div>
              <div className="stat-value">{accuracy}%</div>
              <div className="stat-label">точность</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Zap size={24} /></div>
              <div className="stat-value">{stats.streak}</div>
              <div className="stat-label">серия</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Trophy size={24} /></div>
              <div className="stat-value">{earnedAchievements.length}</div>
              <div className="stat-label">значков</div>
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <div className="daily-reward-card">
              <div className="daily-reward-info">
                <div className="daily-reward-title">День {Math.min(stats.streak + 1, 7)} из 7</div>
                <div className="daily-reward-progress">
                  <div className="daily-reward-progress-fill" style={{ width: `${(Math.min(stats.streak + 1, 7) / 7) * 100}%` }} />
                </div>
                <div className="daily-reward-xp">+{dailyRewards[Math.min(stats.streak, dailyRewards.length - 1)]?.xp || 10} XP за сегодня</div>
              </div>
              <button className="btn btn-primary btn-sm">{isPracticedToday ? "Забрано" : "Забрать"}</button>
            </div>
          </div>
        </section>
      )}

      <section ref={howRef} className="how-section">
        <h2 className="section-title" style={{ maxWidth: 1400, margin: "0 auto 32px", padding: "0 32px" }}>Как это работает</h2>
        <div className="how-track">
          {howCards.map((card) => (
            <div key={card.number} className="how-card">
              <div className="how-card-number">{card.number}</div>
              <card.icon className="how-card-icon" size={28} />
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="stats-section">
        <div className="stats-big">
          <div className="stat-big-item">
            <AnimatedCounter target={22} />
            <div className="stat-big-label">темы</div>
          </div>
          <div className="stat-big-item">
            <AnimatedCounter target={500} suffix="+" />
            <div className="stat-big-label">заданий</div>
          </div>
          <div className="stat-big-item">
            <div className="stat-big-number">0 ₽</div>
            <div className="stat-big-label">чтобы начать</div>
          </div>
        </div>
      </section>

      {!isAuthenticated && (
        <section className="cta-section">
          <div className="cta-card">
            <h2>Готовы начать?</h2>
            <p>Создайте аккаунт, чтобы сохранять прогресс и получать достижения</p>
            <Link to="/auth" className="btn btn-primary btn-lg">
              Зарегистрироваться <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
