import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  type UserStats,
  achievements as allAchievements,
} from "../data/russianTasks";

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (name: string, email: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

interface ProgressContextType {
  stats: UserStats;
  earnedAchievements: string[];
  achievementDates: Record<string, string>;
  addCorrect: (taskXP?: number) => void;
  addWrong: () => void;
  resetStreak: () => void;
  checkDailyStreak: () => void;
  getXPForLevel: (level: number) => number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("gramotei-user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("gramotei-user", JSON.stringify(user));
    } else {
      localStorage.removeItem("gramotei-user");
    }
  }, [user]);

  const login = (name: string, email: string) => setUser({ name, email });
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("gramotei-stats");
    return saved
      ? JSON.parse(saved)
      : {
          totalCorrect: 0,
          totalAttempts: 0,
          streak: 0,
          maxStreak: 0,
          tasksSolved: 0,
          perfectRounds: 0,
          totalXP: 0,
          level: 1,
          lastPracticeDate: null,
          dailyTasksSolved: 0,
        };
  });

  const [earnedAchievements, setEarnedAchievements] = useState<string[]>(() => {
    const saved = localStorage.getItem("gramotei-achievements");
    return saved ? JSON.parse(saved) : [];
  });

  const [achievementDates, setAchievementDates] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem("gramotei-achievement-dates");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("gramotei-stats", JSON.stringify(stats));
    localStorage.setItem("gramotei-achievements", JSON.stringify(earnedAchievements));
    localStorage.setItem("gramotei-achievement-dates", JSON.stringify(achievementDates));
  }, [stats, earnedAchievements, achievementDates]);

  useEffect(() => {
    const newAchievements = allAchievements
      .filter((a) => !earnedAchievements.includes(a.id) && a.condition(stats))
      .map((a) => a.id);
    if (newAchievements.length > 0) {
      setEarnedAchievements((prev) => [...prev, ...newAchievements]);
      const today = new Date().toISOString().split("T")[0];
      setAchievementDates((prev) => {
        const next = { ...prev };
        newAchievements.forEach((id) => { next[id] = today; });
        return next;
      });
    }
  }, [stats, earnedAchievements]);

  const getXPForLevel = (level: number) => level * 100;

  const addCorrect = (taskXP: number = 10) =>
    setStats((prev) => {
      const newXP = prev.totalXP + taskXP;
      const newLevel = Math.floor(newXP / 100) + 1;
      const today = new Date().toISOString().split("T")[0];
      const isNewDay = prev.lastPracticeDate !== today;

      return {
        ...prev,
        totalCorrect: prev.totalCorrect + 1,
        totalAttempts: prev.totalAttempts + 1,
        streak: prev.streak + 1,
        maxStreak: Math.max(prev.maxStreak, prev.streak + 1),
        tasksSolved: prev.tasksSolved + 1,
        totalXP: newXP,
        level: newLevel,
        lastPracticeDate: today,
        dailyTasksSolved: isNewDay ? 1 : prev.dailyTasksSolved + 1,
      };
    });

  const addWrong = () =>
    setStats((prev) => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      streak: 0,
    }));

  const resetStreak = () => setStats((prev) => ({ ...prev, streak: 0 }));

  const checkDailyStreak = () => {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    setStats((prev) => {
      if (prev.lastPracticeDate === today) return prev;
      if (prev.lastPracticeDate === yesterday) {
        return { ...prev, streak: prev.streak };
      }
      if (prev.lastPracticeDate !== today) {
        return { ...prev, streak: 0 };
      }
      return prev;
    });
  };

  return (
    <ProgressContext.Provider
      value={{ stats, earnedAchievements, achievementDates, addCorrect, addWrong, resetStreak, checkDailyStreak, getXPForLevel }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
