"use client";

import { useEffect, useRef } from "react";

const SCAN_EVENT = "apexspecs:reveal-scan";
// Uma página pode hidratar antes do runtime (efeitos de filhos rodam primeiro): o pedido fica pendente.
const pending: Element[] = [];

/**
 * Colocado dentro de cada página: seu efeito só roda depois que a página hidrata,
 * então o runtime nunca altera nós que o React ainda vai hidratar.
 */
export function RevealScan() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const scope = ref.current?.parentElement;
    if (!scope) return;
    pending.push(scope);
    window.dispatchEvent(new Event(SCAN_EVENT));
  }, []);
  // Varre apenas o próprio container: partes ainda não hidratadas da página ficam intocadas.
  return <span ref={ref} hidden />;
}

/**
 * Runtime de movimento único e leve para todo o site:
 * - `[data-reveal]`  → entra em cena ao aparecer na viewport (IntersectionObserver);
 * - `[data-spot]`    → recebe --mx/--my com a posição do ponteiro (luz que segue o cursor);
 * - `[data-tilt]`    → inclinação 3D sutil seguindo o ponteiro;
 * - `--scroll` no <html> com o progresso de rolagem (barra no cabeçalho).
 * Tudo é delegado no documento: nenhum listener por elemento, nenhum re-render React.
 */
export default function MotionRuntime() {
  // Reveal — cada <RevealScan /> montado pede uma varredura.
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supported = "IntersectionObserver" in window;
    const armed = new Set<HTMLElement>();
    const show = (el: HTMLElement) => {
      el.classList.add("is-in");
      armed.delete(el);
      io?.unobserve(el);
    };
    const io = supported
      ? new IntersectionObserver(
          (entries) => entries.forEach((e) => e.isIntersecting && show(e.target as HTMLElement)),
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
        )
      : null;

    const scan = () => {
      const scopes = pending.splice(0).filter((el) => el.isConnected);
      const els = scopes
        .flatMap((scope) => Array.from(scope.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")))
        .filter((el) => !armed.has(el));
      if (reduce || !io) {
        els.forEach((el) => el.classList.add("is-in"));
        return;
      }
      // Marca o que já está visível antes de habilitar o estado oculto: evita flicker.
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.95 && r.bottom > 0) el.classList.add("is-in");
        else {
          armed.add(el);
          io.observe(el);
        }
      });
      root.classList.add("reveal-ready");
    };

    // Saltos (âncoras, Home/End) podem pular elementos sem que cruzem a viewport: revela os que ficaram acima.
    let sFrame = 0;
    const sweep = () => {
      sFrame = 0;
      armed.forEach((el) => {
        if (!el.isConnected) armed.delete(el);
        else if (el.getBoundingClientRect().bottom < 0) show(el);
      });
    };
    const onScroll = () => {
      if (!sFrame && armed.size) sFrame = requestAnimationFrame(sweep);
    };
    window.addEventListener(SCAN_EVENT, scan);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (pending.length) scan();
    return () => {
      io?.disconnect();
      cancelAnimationFrame(sFrame);
      window.removeEventListener(SCAN_EVENT, scan);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Progresso de rolagem, ponteiro e inclinação.
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--scroll", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pFrame = 0;
    let last: PointerEvent | null = null;
    let tilted: HTMLElement | null = null;

    const apply = () => {
      pFrame = 0;
      const e = last;
      if (!e || !(e.target instanceof Element)) return;
      const spot = e.target.closest<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const tilt = reduce ? null : e.target.closest<HTMLElement>("[data-tilt]");
      if (tilted && tilted !== tilt) {
        tilted.style.setProperty("--rx", "0deg");
        tilted.style.setProperty("--ry", "0deg");
      }
      tilted = tilt;
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const k = Number(tilt.dataset.tilt) || 6;
        tilt.style.setProperty("--rx", `${(-y * k).toFixed(2)}deg`);
        tilt.style.setProperty("--ry", `${(x * k).toFixed(2)}deg`);
      }
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!pFrame) pFrame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      if (tilted) {
        tilted.style.setProperty("--rx", "0deg");
        tilted.style.setProperty("--ry", "0deg");
        tilted = null;
      }
    };
    if (fine) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
