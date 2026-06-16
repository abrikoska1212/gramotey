import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Header from "./Header";
import Cursor from "./Cursor";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

const pageTransition = {
  duration: 0.2,
  ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
};

export default function Layout() {
  const location = useLocation();

  return (
    <div className="app">
      <Cursor />
      <Header />
      <main className="main">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
            style={{ width: "100%" }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="footer">
        <span>Грамотей — подготовка к ЕГЭ</span>
        <span>© 2026 &nbsp;·&nbsp; <a href="https://t.me/zetixx" target="_blank" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); window.open("https://t.me/zetixx", "_blank", "noopener,noreferrer"); }}>Телеграм</a></span>
      </footer>
    </div>
  );
}
