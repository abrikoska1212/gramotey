import { useState, useEffect } from "react";
import { useProgress } from "../context/AuthContext";
import { achievements as allAchievements, motivationalQuotes, type AchievementIcon } from "../data/russianTasks";
import { Sprout, Flame, Zap, Gem, Target, Medal, Crown, Calendar, CalendarDays, Star, Trophy, Lock } from "lucide-react";

const iconMap: Record<AchievementIcon, React.ComponentType<{ size?: number }>> = {
  Sprout, Flame, Zap, Gem, Target, Medal, Crown, Calendar, CalendarDays, Star, Trophy,
};

const achCategories = [
  { id: "all", label: "Все" },
  { id: "streak", label: "Серии" },
  { id: "result", label: "Результаты" },
  { id: "level", label: "Уровни" },
];

const achCategoryMap: Record<string, string[]> = {
  streak: ["first-streak", "week-streak", "month-streak"],
  result: ["first-perfect", "speed-demon", "accuracy-master"],
  level: ["level-5", "level-10"],
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

interface Toast {
  id: string;
  title: string;
}

export default function AchievementsPage() {
  const { earnedAchievements, achievementDates } = useProgress();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

  const progress = allAchievements.length > 0 ? Math.round((earnedAchievements.length / allAchievements.length) * 100) : 0;

  const filteredAchievements = activeCategory === "all"
    ? allAchievements
    : allAchievements.filter((a) => (achCategoryMap[activeCategory] || []).includes(a.id));

  useEffect(() => {
    const lastCount = parseInt(localStorage.getItem("gramotey-toast-count") || "0", 10);
    if (earnedAchievements.length > lastCount && lastCount > 0) {
      const newAchievement = allAchievements.find((a) => earnedAchievements.includes(a.id) && !localStorage.getItem(`gramotey-toast-${a.id}`));
      if (newAchievement) {
        const toast: Toast = { id: newAchievement.id, title: newAchievement.title };
        setToasts((prev) => [...prev, toast]);
        localStorage.setItem(`gramotey-toast-${newAchievement.id}`, "1");
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== toast.id)), 3500);
      }
    }
    localStorage.setItem("gramotey-toast-count", String(earnedAchievements.length));
  }, [earnedAchievements]);

  return (
    <div className="achievements-page">
      <div className="achievements-header">
        <h1 className="page-title">Достижения</h1>
        <p className="page-subtitle">{randomQuote}</p>
      </div>

      <div className="achievements-stats">
        <div className="achievement-stat">
          <div className="achievement-stat-value">{earnedAchievements.length}</div>
          <div className="achievement-stat-label">из {allAchievements.length}</div>
        </div>
      </div>

      <div className="achievements-progress-bar">
        <div className="achievements-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="filter-tabs" style={{ marginBottom: 24 }}>
        {achCategories.map((cat) => (
          <button key={cat.id} className={`filter-tab ${activeCategory === cat.id ? "active" : ""}`} onClick={() => setActiveCategory(cat.id)}>{cat.label}</button>
        ))}
      </div>

      <div className="achievements-grid">
        {filteredAchievements.map((achievement) => {
          const isEarned = earnedAchievements.includes(achievement.id);
          const earnedDate = isEarned ? (achievementDates as Record<string, string>)[achievement.id] : undefined;
          return (
            <div key={achievement.id} className={`achievement-card ${isEarned ? "earned" : "locked"}`}>
              <div className="achievement-icon">
                {isEarned ? (() => { const IconComponent = iconMap[achievement.icon]; return IconComponent ? <IconComponent size={36} /> : null; })() : <Lock size={36} />}
              </div>
              <h3 className="achievement-title">{achievement.title}</h3>
              <p className="achievement-description">{achievement.description}</p>
              {isEarned && (
                <>
                  <div className="achievement-badge">Получено!</div>
                  {earnedDate && <div className="achievement-date">{formatDate(earnedDate)}</div>}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast toast-achievement">
            <Trophy className="toast-icon" size={20} color="var(--warning)" />
            <span className="toast-text">{toast.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
