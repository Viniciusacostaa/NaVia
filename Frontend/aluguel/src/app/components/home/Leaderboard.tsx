"use client";

import Link from "next/link";
import { useState } from "react";

export interface BoardRow {
  slug: string;
  brand: string;
  model: string;
  value: string;
  ratio: number;
  paint: string;
}

export interface Board {
  id: string;
  label: string;
  hint: string;
  rows: BoardRow[];
}

/** Ranking do catálogo com abas acessíveis (setas do teclado alternam). */
export default function Leaderboard({ boards }: { boards: Board[] }) {
  const [tab, setTab] = useState(0);
  const board = boards[tab];

  return (
    <div className="board">
      <div className="board-tabs" role="tablist" aria-label="Rankings">
        {boards.map((b, i) => (
          <button
            key={b.id}
            id={`tab-${b.id}`}
            role="tab"
            type="button"
            className="board-tab"
            aria-selected={i === tab}
            aria-controls={`panel-${b.id}`}
            tabIndex={i === tab ? 0 : -1}
            onClick={() => setTab(i)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const next = (tab + (e.key === "ArrowRight" ? 1 : -1) + boards.length) % boards.length;
              setTab(next);
              document.getElementById(`tab-${boards[next].id}`)?.focus();
            }}
          >
            {b.label}
          </button>
        ))}
      </div>
      <p className="board-hint mono">{board.hint}</p>
      <ol className="board-list" id={`panel-${board.id}`} role="tabpanel" aria-labelledby={`tab-${board.id}`} key={board.id}>
        {board.rows.map((r, i) => (
          <li key={r.slug} style={{ "--i": i, "--paint": r.paint, "--w": r.ratio } as React.CSSProperties}>
            <Link href={`/veiculos/${r.slug}`} className="board-row">
              <span className="board-pos mono">{String(i + 1).padStart(2, "0")}</span>
              <span className="board-name">
                <small>{r.brand}</small>
                {r.model}
              </span>
              <span className="board-bar" aria-hidden="true">
                <span />
              </span>
              <span className="board-value mono">{r.value}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
