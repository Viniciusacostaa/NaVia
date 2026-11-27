"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brandName, brands, fmt, vehicles } from "@/data/catalog";
import "./palette.css";

type Item = { id: string; title: string; meta: string; href: string; kind: "Veículo" | "Marca" | "Página"; paint?: string };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const items: Item[] = [
  ...vehicles.map((v) => ({
    id: v.slug,
    title: `${brandName(v.brand)} ${v.model}`,
    meta: `${v.generation} · ${fmt.power(v)} · ${fmt.accel(v)}`,
    href: `/veiculos/${v.slug}`,
    kind: "Veículo" as const,
    paint: v.paint,
  })),
  ...brands.map((b) => ({ id: b.id, title: b.name, meta: `${b.country} · desde ${b.founded}`, href: `/marcas/${b.id}`, kind: "Marca" as const, paint: b.accent })),
  { id: "p-cat", title: "Catálogo completo", meta: "Filtrar e ordenar", href: "/catalogo", kind: "Página" },
  { id: "p-cmp", title: "Comparador", meta: "Até 3 veículos lado a lado", href: "/comparar", kind: "Página" },
];

const haystack = new Map(items.map((i) => [i.id, normalize(`${i.title} ${i.meta} ${i.kind}`)]));

/** Busca global (Ctrl/⌘ + K ou "/"): navegação por teclado completa. */
export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<Element | null>(null);

  const terms = normalize(q).split(/\s+/).filter(Boolean);
  const results = (terms.length ? items.filter((i) => terms.every((t) => haystack.get(i.id)!.includes(t))) : items).slice(0, 9);
  const active = Math.min(cursor, Math.max(results.length - 1, 0));

  useEffect(() => {
    const show = () => {
      lastFocus.current = document.activeElement;
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => {
          if (!o) lastFocus.current = document.activeElement;
          return !o;
        });
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("apexspecs:palette", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("apexspecs:palette", show);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(t);
      document.body.style.overflow = prev;
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
    };
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const close = () => {
    setOpen(false);
    setQ("");
    setCursor(0);
  };

  const go = (item?: Item) => {
    if (!item) return;
    close();
    router.push(item.href);
  };

  return (
    <div className={`palette${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <button type="button" className="palette-backdrop" tabIndex={-1} aria-label="Fechar busca" onClick={close} />
      <div className="palette-panel" role="dialog" aria-modal="true" aria-label="Buscar no ApexSpecs">
        <div className="palette-input">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            placeholder="Buscar modelo, marca, motor…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `pal-${results[active].id}` : undefined}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((active + 1) % Math.max(results.length, 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((active - 1 + results.length) % Math.max(results.length, 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(results[active]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="palette-results" id="palette-results" role="listbox" ref={listRef}>
          {results.length === 0 && <li className="palette-empty">Nada encontrado para “{q}”.</li>}
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`pal-${r.id}`}
              role="option"
              aria-selected={i === active}
              className="palette-item"
              onMouseMove={() => i !== active && setCursor(i)}
              onClick={() => go(r)}
            >
              <span className="palette-dot" style={{ background: r.paint ?? "var(--fg-3)" }} aria-hidden="true" />
              <span className="palette-title">
                {r.title}
                <small>{r.meta}</small>
              </span>
              <span className="palette-kind mono">{r.kind}</span>
            </li>
          ))}
        </ul>
        <p className="palette-foot mono">
          <span>↑↓ navegar</span>
          <span>↵ abrir</span>
          <span>Ctrl/⌘ K alternar</span>
        </p>
      </div>
    </div>
  );
}
