import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, ProgressProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import SprintPage from "./pages/SprintPage";
import TasksPage from "./pages/TasksPage";
import AchievementsPage from "./pages/AchievementsPage";
import SettingsPage from "./pages/SettingsPage";
import AuthorPage from "./pages/AuthorPage";
import "./styles/global.css";

function initTheme() {
  try {
    const saved = localStorage.getItem("gramotey-settings");
    if (saved) {
      const s = JSON.parse(saved);
      const root = document.documentElement;

      if (s.theme === "system") {
        const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.setAttribute("data-theme", isDark ? "forest" : "paper");
      } else if (s.theme === "light") {
        root.setAttribute("data-theme", "paper");
      } else if (s.theme === "dark") {
        root.setAttribute("data-theme", "forest");
      } else if (s.theme) {
        root.setAttribute("data-theme", s.theme);
      }

      if (s.fontSize === "large") {
        root.setAttribute("data-fontsize", "large");
      }

      if (s.accent && s.accent !== "green") {
        root.setAttribute("data-accent", s.accent);
      }
    }
  } catch {}
}

initTheme();

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProgressProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/sprint" element={<SprintPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/author" element={<AuthorPage />} />
            </Route>
          </Routes>
        </ProgressProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
