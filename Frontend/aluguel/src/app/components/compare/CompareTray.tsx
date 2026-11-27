"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brandName, getVehicle } from "@/data/catalog";
import { COMPARE_LIMIT, useCompare } from "./store";
import "./compare.css";

/** Bandeja flutuante com a seleção de comparação — visível em todo o site. */
export default function CompareTray() {
  const { list, toggle, clear } = useCompare();
  const pathname = usePathname();
  const items = list.map(getVehicle).filter((v) => v !== undefined);
  const visible = items.length > 0 && !pathname.startsWith("/comparar");

  return (
    <aside className={`compare-tray${visible ? " is-visible" : ""}`} aria-label="Seleção para comparação" aria-hidden={!visible} inert={!visible}>
      <div className="compare-tray-slots">
        {Array.from({ length: COMPARE_LIMIT }, (_, i) => {
          const v = items[i];
          return v ? (
            <button
              key={v.slug}
              type="button"
              className="compare-tray-item"
              onClick={() => toggle(v.slug)}
              aria-label={`Remover ${v.model}`}
              style={{ "--paint": v.paint } as React.CSSProperties}
            >
              <span className="compare-tray-dot" aria-hidden="true" />
              <span className="compare-tray-name">
                <small>{brandName(v.brand)}</small>
                {v.model}
              </span>
              <span className="compare-tray-x" aria-hidden="true">×</span>
            </button>
          ) : (
            <span key={`empty-${i}`} className="compare-tray-empty mono">
              Vaga {i + 1}
            </span>
          );
        })}
      </div>
      <div className="compare-tray-actions">
        <button type="button" className="compare-tray-clear mono" onClick={clear}>
          Limpar
        </button>
        <Link className="btn btn--signal" href={`/comparar?v=${items.map((v) => v.slug).join(",")}`}>
          Comparar {items.length} <span className="arrow">→</span>
        </Link>
      </div>
    </aside>
  );
}
