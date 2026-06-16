import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, useProgress } from "../context/AuthContext";
import { ChevronLeft, Monitor, Sun, Moon, Type } from "lucide-react";

const ACCENT_COLORS = [
  { id: "green", color: "#3D6B4F", label: "Зелёный" },
  { id: "blue", color: "#3B6FA0", label: "Синий" },
  { id: "purple", color: "#7C4FBF", label: "Фиолетовый" },
  { id: "orange", color: "#BF6A2F", label: "Оранжевый" },
  { id: "red", color: "#BF3B3B", label: "Красный" },
];

interface Settings {
  theme: "light" | "dark" | "system";
  fontSize: "normal" | "large";
  accent: string;
  sprintCount: number;
  explanationMode: "always" | "wrong" | "never";
  soundEnabled: boolean;
}

const defaultSettings: Settings = {
  theme: "light",
  fontSize: "normal",
  accent: "green",
  sprintCount: 10,
  explanationMode: "always",
  soundEnabled: true,
};

function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem("gramotey-settings");
    if (saved) return { ...defaultSettings, ...JSON.parse(saved) };
  } catch {}
  return defaultSettings;
}

function saveSettings(s: Settings) {
  localStorage.setItem("gramotey-settings", JSON.stringify(s));
  applySettings(s);
}

function applySettings(s: Settings) {
  const root = document.documentElement;

  if (s.theme === "system") {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", isDark ? "forest" : "paper");
  } else if (s.theme === "light") {
    root.setAttribute("data-theme", "paper");
  } else if (s.theme === "dark") {
    root.setAttribute("data-theme", "forest");
  }

  // Font size
  if (s.fontSize === "large") {
    root.setAttribute("data-fontsize", "large");
  } else {
    root.removeAttribute("data-fontsize");
  }

  // Accent
  if (s.accent === "green") {
    root.removeAttribute("data-accent");
  } else {
    root.setAttribute("data-accent", s.accent);
  }
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { stats } = useProgress();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    applySettings(settings);
  }, []);

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetProgress = () => {
    localStorage.removeItem("gramotey-stats");
    localStorage.removeItem("gramotey-achievements");
    window.location.reload();
  };

  const exportStats = () => {
    const data = {
      stats,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gramotey-stats-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="settings-page page-enter">
      <Link to="/" className="btn btn-ghost" style={{ marginBottom: "24px" }}>
        <ChevronLeft size={18} /> Назад
      </Link>
      <h1 className="page-title" style={{ marginBottom: "24px" }}>Настройки</h1>

      <div className="settings-section">
        <div className="settings-section-title">
          <Sun size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: "8px" }} />
          Внешний вид
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Тема</div>
            <div className="settings-desc">Светлая, тёмная или системная</div>
          </div>
          <div className="settings-options">
            {(["light", "dark", "system"] as const).map((t) => (
              <button
                key={t}
                className={`settings-option ${settings.theme === t ? "active" : ""}`}
                onClick={() => update("theme", t)}
              >
                {t === "light" && <Sun size={14} />}
                {t === "dark" && <Moon size={14} />}
                {t === "system" && <Monitor size={14} />}
                {" "}
                {t === "light" ? "Светлая" : t === "dark" ? "Тёмная" : "Системная"}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Размер шрифта</div>
            <div className="settings-desc">Для людей с плохим зрением</div>
          </div>
          <div className="settings-options">
            {(["normal", "large"] as const).map((f) => (
              <button
                key={f}
                className={`settings-option ${settings.fontSize === f ? "active" : ""}`}
                onClick={() => update("fontSize", f)}
              >
                <Type size={14} />
                {" "}
                {f === "normal" ? "Обычный" : "Крупный"}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Акцентный цвет</div>
            <div className="settings-desc">Меняет все акценты на сайте</div>
          </div>
          <div className="accent-presets">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.id}
                className={`accent-preset ${settings.accent === c.id ? "active" : ""}`}
                style={{ background: c.color }}
                title={c.label}
                onClick={() => update("accent", c.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">
          <Type size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: "8px" }} />
          Обучение
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Количество заданий в спринте</div>
          </div>
          <div className="settings-options">
            {[5, 10, 20].map((n) => (
              <button
                key={n}
                className={`settings-option ${settings.sprintCount === n ? "active" : ""}`}
                onClick={() => update("sprintCount", n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Показывать объяснение</div>
          </div>
          <div className="settings-options">
            {([
              { id: "always", label: "Сразу" },
              { id: "wrong", label: "При ошибке" },
              { id: "never", label: "Никогда" },
            ] as const).map((m) => (
              <button
                key={m.id}
                className={`settings-option ${settings.explanationMode === m.id ? "active" : ""}`}
                onClick={() => update("explanationMode", m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Звуковые эффекты</div>
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => update("soundEnabled", e.target.checked)}
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>

      {user && (
        <div className="settings-section">
          <div className="settings-section-title">Аккаунт</div>

          <div className="settings-row">
            <div>
              <div className="settings-label">Имя пользователя</div>
              <div className="settings-desc">{user.name}</div>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <div className="settings-label">Экспорт статистики</div>
              <div className="settings-desc">Скачать данные в JSON</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={exportStats}>
              Скачать
            </button>
          </div>

          <div className="settings-row">
            <div>
              <div className="settings-label" style={{ color: "var(--danger)" }}>Сброс прогресса</div>
              <div className="settings-desc">Удалить всю статистику</div>
            </div>
            {showResetConfirm ? (
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="btn btn-sm" style={{ background: "var(--danger)", color: "white" }} onClick={resetProgress}>
                  Да, сбросить
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowResetConfirm(false)}>
                  Отмена
                </button>
              </div>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={() => setShowResetConfirm(true)}>
                Сбросить
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
