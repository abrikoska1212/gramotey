import { useEffect, useRef } from "react";

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    dot.style.opacity = "0";
    ring.style.opacity = "0";

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let started = false;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      if (!started) {
        started = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
        ringX = mouseX;
        ringY = mouseY;
      }
    };

    const onMouseDown = () => {
      dot.classList.add("clicking");
      ring.style.transform = "translate(-50%, -50%) scale(0.85)";
    };
    const onMouseUp = () => {
      dot.classList.remove("clicking");
      ring.style.transform = "translate(-50%, -50%) scale(1)";
    };

    const updateRingState = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      ring.classList.remove("on-text", "on-button", "on-answer");

      if (target.closest(".answer-row, .task-option")) {
        ring.classList.add("on-answer");
      } else if (target.closest("a, button, input, textarea, select, [role='button'], .filter-tab, .category-card, .toggle, .settings-option, .onboarding-option")) {
        ring.classList.add("on-button");
      } else if (target.closest("p, h1, h2, h3, h4, span, .hero-subtitle, .task-question")) {
        ring.classList.add("on-text");
      }
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.1;
      ringY += (mouseY - ringY) * 0.1;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(animate);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mousemove", updateRingState);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mouseup", onMouseUp);
    requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mousemove", updateRingState);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
