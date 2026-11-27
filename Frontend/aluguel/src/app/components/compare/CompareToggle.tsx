"use client";

import { useCompare } from "./store";

export default function CompareToggle({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const { has, toggle } = useCompare();
  const active = has(slug);
  return (
    <button
      type="button"
      className={`compare-toggle${compact ? " is-compact" : ""}`}
      aria-pressed={active}
      aria-label={active ? `Remover ${name} da comparação` : `Adicionar ${name} à comparação`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
    >
      <span className="compare-toggle-box" aria-hidden="true">
        <svg viewBox="0 0 12 12" width="10" height="10">
          <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && <span>{active ? "Comparando" : "Comparar"}</span>}
    </button>
  );
}
