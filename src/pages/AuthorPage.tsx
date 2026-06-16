import { Link } from "react-router-dom";
import { Code, Palette, GraduationCap, MessageCircle, ArrowRight, Sparkles } from "lucide-react";

export default function AuthorPage() {
  return (
    <div className="author-page">
      <section style={{ marginBottom: 64 }}>
        <div className="hero-eyebrow" style={{ marginBottom: 16 }}>Обо мне</div>
        <h1 className="page-title" style={{ marginBottom: 16 }}>
          Привет, я
          <span style={{ color: "var(--accent)" }}> ZETIXX</span>
        </h1>
        <p className="page-subtitle" style={{ maxWidth: 560, lineHeight: 1.7 }}>
          Разработчик, который превращает сложные вещи в простые и красивые продукты.
          «Грамотей» — мой личный проект, созданный с вниманием к каждой детали.
        </p>
      </section>

      <section style={{ marginBottom: 64 }}>
        <h2 className="section-title" style={{ fontSize: "var(--text-h3)" }}>Что я делаю</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          <div className="how-card">
            <Code className="how-card-icon" size={24} />
            <h3 style={{ fontSize: "var(--text-body)" }}>Веб-разработка</h3>
            <p style={{ fontSize: "var(--text-small)" }}>React, TypeScript, современный стек. От идеи до деплоя.</p>
          </div>
          <div className="how-card">
            <Palette className="how-card-icon" size={24} />
            <h3 style={{ fontSize: "var(--text-body)" }}>Дизайн</h3>
            <p style={{ fontSize: "var(--text-small)" }}>Интерфейсы, которые хочется использовать. Детали имеют значение.</p>
          </div>
          <div className="how-card">
            <GraduationCap className="how-card-icon" size={24} />
            <h3 style={{ fontSize: "var(--text-body)" }}>EdTech</h3>
            <p style={{ fontSize: "var(--text-small)" }}>Образовательные продукты с геймификацией и современным UX.</p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 64 }}>
        <h2 className="section-title" style={{ fontSize: "var(--text-h3)" }}>Работы на заказ</h2>
        <div style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 32,
          boxShadow: "var(--card-shadow)",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 24 }}>
            <div style={{
              width: 48, height: 48,
              background: "var(--accent-dim)",
              borderRadius: "var(--radius)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <Sparkles size={24} color="var(--accent)" />
            </div>
            <div>
              <h3 style={{ fontFamily: "Unbounded, sans-serif", fontSize: "var(--text-body)", fontWeight: 600, marginBottom: 4 }}>
                Беру работы на заказ
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-small)", lineHeight: 1.6 }}>
                Лендинги, веб-приложения, SPA, образовательные платформы, Telegram-боты.
                Работаю от прототипа до финального продукта. Чистый код, адаптив, анимации.
              </p>
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
            marginBottom: 24,
          }}>
            {[
              "Лендинги и корпоративные сайты",
              "Веб-приложения (React / Next.js)",
              "Telegram-боты и Mini Apps",
              "EdTech-платформы",
              "UI/UX дизайн интерфейсов",
              "Интеграция с API и базами данных",
            ].map((item) => (
              <div key={item} style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 14px",
                background: "var(--bg)",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                fontSize: "var(--text-small)",
                color: "var(--text-secondary)",
              }}>
                <span style={{ color: "var(--accent)", fontWeight: 700 }}>+</span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 64 }}>
        <h2 className="section-title" style={{ fontSize: "var(--text-h3)" }}>Связь</h2>
        <div style={{
          background: "linear-gradient(135deg, var(--accent-dim) 0%, var(--surface) 100%)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 48,
          textAlign: "center",
        }}>
          <MessageCircle size={32} color="var(--accent)" style={{ marginBottom: 16 }} />
          <h3 style={{ fontFamily: "Unbounded, sans-serif", fontSize: "var(--text-h2)", fontWeight: 700, marginBottom: 8 }}>
            Давайте работать вместе
          </h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24, maxWidth: 400, margin: "0 auto 24px" }}>
            Есть идея? Напишите мне в Telegram — обсудим детали, сроки и бюджет.
          </p>
          <a
            href="https://t.me/zetixx"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-lg"
            onClick={(e) => { e.preventDefault(); window.open("https://t.me/zetixx", "_blank", "noopener,noreferrer"); }}
          >
            <MessageCircle size={18} />
            Написать в Telegram
            <span style={{ opacity: 0.7, fontFamily: "JetBrains Mono, monospace", fontSize: "0.85em" }}>@zetixx</span>
          </a>
        </div>
      </section>

      <div style={{ textAlign: "center", paddingTop: 16 }}>
        <Link to="/" className="btn btn-ghost">
          <ArrowRight size={16} style={{ transform: "rotate(180deg)" }} />
          Вернуться на главную
        </Link>
      </div>
    </div>
  );
}
