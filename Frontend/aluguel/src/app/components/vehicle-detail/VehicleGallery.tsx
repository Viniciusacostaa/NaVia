"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { VehicleSlide } from "./vehicleTypes";

const DURATION = 6000;

/** Galeria cinematográfica: crossfade com Ken Burns, setas do teclado, gesto de swipe e miniaturas. */
export default function VehicleGallery({ slides, vehicleName }: { slides: VehicleSlide[]; vehicleName: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const show = (i: number) => {
    setActive(((i % count) + count) % count);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    if (count < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => {
      setActive((a) => (a + 1) % count);
      setCycle((c) => c + 1);
    }, DURATION);
    return () => window.clearTimeout(t);
  }, [active, paused, count, cycle]);

  return (
    <div
      className={`gallery${paused ? " is-paused" : ""}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label={`Galeria de fotos — ${vehicleName}`}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") show(active + 1);
        if (e.key === "ArrowLeft") show(active - 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) show(active + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="gallery-slides" data-stage>
        {slides.map((s, i) =>
          s.src ? (
            <Image
              key={s.alt}
              className={`gallery-image${i === active ? " is-active" : ""}`}
              src={s.src}
              alt={s.alt}
              fill
              priority={i === 0}
              placeholder="blur"
              sizes="(min-width: 1400px) 1320px, 100vw"
              aria-hidden={i !== active}
            />
          ) : null,
        )}
      </div>
      <div className="gallery-shade" aria-hidden="true" />

      <div className="gallery-hud">
        <span className="mono gallery-count" aria-live="polite">
          {String(active + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}
        </span>
        {count > 1 && (
          <div className="gallery-controls">
            <button type="button" className="gallery-arrow" aria-label="Foto anterior" onClick={() => show(active - 1)}>
              ←
            </button>
            <button type="button" className="gallery-arrow" aria-label="Próxima foto" onClick={() => show(active + 1)}>
              →
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Escolher foto">
          {slides.map((s, i) =>
            s.src ? (
              <button
                key={s.alt}
                type="button"
                className={`gallery-thumb${i === active ? " is-active" : ""}`}
                aria-label={`Mostrar foto ${i + 1}: ${s.alt}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => show(i)}
              >
                <Image src={s.src} alt="" fill sizes="120px" />
                {i === active && <span key={`${cycle}-${paused}`} className="gallery-progress" style={{ animationDuration: `${DURATION}ms` }} />}
              </button>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
