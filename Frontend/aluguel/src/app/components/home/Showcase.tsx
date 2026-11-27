"use client";

import { useEffect, useRef } from "react";

/**
 * Vitrine com rolagem horizontal vinculada ao scroll vertical.
 * Desktop: a seção fica "presa" e a trilha desliza lateralmente conforme a página rola —
 * funciona com roda do mouse, trackpad (inclusive gesto lateral), teclado e foco por Tab.
 * Mobile / movimento reduzido: vira um carrossel nativo com scroll-snap.
 */
export default function Showcase({
  children,
  title,
  eyebrow,
  count,
}: {
  children: React.ReactNode;
  title: React.ReactNode;
  eyebrow: string;
  count: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const mq = window.matchMedia("(min-width: 821px) and (prefers-reduced-motion: no-preference)");
    let distance = 0;
    let frame = 0;
    let pinned = false;
    const panels = () => Array.from(track.children) as HTMLElement[];

    const paint = () => {
      frame = 0;
      let progress: number;
      if (pinned) {
        const top = section.getBoundingClientRect().top;
        progress = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 0;
        track.style.transform = `translate3d(${(-progress * distance).toFixed(1)}px,0,0)`;
      } else {
        const max = track.scrollWidth - track.clientWidth;
        progress = max > 0 ? track.scrollLeft / max : 0;
      }
      const vw = window.innerWidth;
      for (const p of panels()) {
        const r = p.getBoundingClientRect();
        const o = (r.left + r.width / 2 - vw / 2) / vw;
        p.style.setProperty("--o", Math.max(-1.5, Math.min(1.5, o)).toFixed(3));
        p.classList.toggle("is-active", Math.abs(o) < 0.3);
      }
      const idx = Math.min(count, Math.round(progress * (count - 1)) + 1);
      if (counterRef.current) counterRef.current.textContent = String(idx).padStart(2, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(progress, 0.02)})`;
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const measure = () => {
      pinned = mq.matches;
      section.classList.toggle("is-pinned", pinned);
      if (pinned) {
        distance = Math.max(0, track.scrollWidth - window.innerWidth);
        section.style.height = `${distance + window.innerHeight}px`;
      } else {
        distance = 0;
        section.style.height = "";
        track.style.transform = "";
      }
      request();
    };

    // Gesto lateral do trackpad vira avanço vertical enquanto a seção está presa.
    const onWheel = (e: WheelEvent) => {
      if (!pinned || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const r = section.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
      e.preventDefault();
      window.scrollBy({ top: e.deltaX, behavior: "instant" as ScrollBehavior });
    };

    // Foco por teclado num painel fora de vista: rola até ele.
    const onFocus = (e: FocusEvent) => {
      if (!pinned) return;
      const panel = (e.target as HTMLElement).closest<HTMLElement>("[data-panel]");
      if (!panel) return;
      const target = Math.min(distance, Math.max(0, panel.offsetLeft - (window.innerWidth - panel.offsetWidth) / 2));
      const top = section.getBoundingClientRect().top + window.scrollY + target;
      window.scrollTo({ top, behavior: "smooth" });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(track);
    measure();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", measure);
    track.addEventListener("scroll", request, { passive: true });
    section.addEventListener("wheel", onWheel, { passive: false });
    section.addEventListener("focusin", onFocus);
    mq.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", measure);
      track.removeEventListener("scroll", request);
      section.removeEventListener("wheel", onWheel);
      section.removeEventListener("focusin", onFocus);
      mq.removeEventListener("change", measure);
    };
  }, [count]);

  return (
    <section ref={sectionRef} className="showcase" aria-label={eyebrow}>
      <div className="showcase-sticky">
        <div className="showcase-head shell">
          <div>
            <p className="eyebrow eyebrow--signal">{eyebrow}</p>
            <h2 className="section-title">{title}</h2>
          </div>
          <div className="showcase-meter mono" aria-hidden="true">
            <span ref={counterRef}>01</span>
            <span className="showcase-bar">
              <span ref={barRef} />
            </span>
            <span>{String(count).padStart(2, "0")}</span>
          </div>
        </div>
        <div ref={trackRef} className="showcase-track" tabIndex={-1}>
          {children}
        </div>
      </div>
    </section>
  );
}
