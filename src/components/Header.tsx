import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, useProgress } from "../context/AuthContext";
import { Flame, Settings, Menu, X, MessageCircle } from "lucide-react";

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { stats } = useProgress();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shrunk, setShrunk] = useState(false);

  useEffect(() => {
    const onScroll = () => setShrunk(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: "/", label: "Главная" },
    { to: "/sprint", label: "Спринт" },
    { to: "/tasks", label: "По темам" },
    { to: "/achievements", label: "Достижения" },
  ];

  return (
    <header className={`header ${shrunk ? "shrunk" : ""}`}>
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">Г</span>
          <span className="logo-text">Грамотей</span>
        </Link>

        <nav className="nav">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? "active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/author"
            className={`nav-link ${location.pathname === "/author" ? "active" : ""}`}
          >
            <MessageCircle size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
            Автор
          </Link>
        </nav>

        <div className="header-right">
          {isAuthenticated && user ? (
            <div className="user-menu">
              {stats.streak > 0 && (
                <div className="streak-flame" title={`${stats.streak} дней подряд`}>
                  <Flame size={14} />
                  <span className="flame-count">{stats.streak}</span>
                </div>
              )}
              <div className="user-level" title={`${stats.totalXP} XP`}>
                <div className="level-badge">{stats.level}</div>
              </div>
              <span className="user-name">{user.name}</span>
              <Link to="/settings" className="btn btn-ghost btn-sm" title="Настройки">
                <Settings size={18} className="settings-icon" />
              </Link>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Выйти
              </button>
            </div>
          ) : (
            <>
              <Link to="/settings" className="btn btn-ghost btn-sm" title="Настройки">
                <Settings size={18} className="settings-icon" />
              </Link>
              <Link to="/auth" className="btn btn-primary btn-sm">
                Войти
              </Link>
            </>
          )}
          <button className="burger-btn" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${mobileOpen ? "open" : ""}`}>
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`nav-link ${location.pathname === link.to ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <Link
          to="/author"
          className="nav-link"
          onClick={() => setMobileOpen(false)}
        >
          <MessageCircle size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
          Автор
        </Link>
        <Link to="/settings" className="nav-link" onClick={() => setMobileOpen(false)}>
          Настройки
        </Link>
        {!isAuthenticated && (
          <Link to="/auth" className="nav-link" onClick={() => setMobileOpen(false)}>
            Войти
          </Link>
        )}
      </div>
    </header>
  );
}
