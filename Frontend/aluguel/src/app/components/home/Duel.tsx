"use client";

import Link from "next/link";
import { useState } from "react";
import { brands, fmt, getVehicle, score, vehicles } from "@/data/catalog";
import type { Vehicle } from "@/data/types";
import CarRender from "../render/CarRender";

const rows: { label: string; key: "power" | "accel" | "top"; show: (v: Vehicle) => string }[] = [
  { label: "Potência", key: "power", show: fmt.power },
  { label: "0–100 km/h", key: "accel", show: fmt.accel },
  { label: "Vel. máx.", key: "top", show: fmt.top },
];

function Picker({ value, onChange, label, other }: { value: string; onChange: (s: string) => void; label: string; other: string }) {
  return (
    <label className="duel-picker">
      <span className="eyebrow">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {brands.map((b) => (
          <optgroup key={b.id} label={b.name}>
            {vehicles
              .filter((v) => v.brand === b.id)
              .map((v) => (
                <option key={v.slug} value={v.slug} disabled={v.slug === other}>
                  {v.model}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

/** Duelo rápido entre dois veículos, com barras espelhadas. */
export default function Duel() {
  const [a, setA] = useState("ferrari-296-gtb");
  const [b, setB] = useState("mclaren-750s");
  const va = getVehicle(a)!;
  const vb = getVehicle(b)!;

  return (
    <div className="duel">
      <div className="duel-side duel-side--a" data-stage>
        <Picker value={a} onChange={setA} label="Desafiante" other={b} />
        <div className="duel-car duel-car--flip">
          <CarRender body={va.body} paint={va.paint} label={`Render ilustrativo do ${va.model}`} />
        </div>
      </div>

      <div className="duel-center">
        <span className="duel-vs serif">vs</span>
        {rows.map((r) => {
          const sa = score(r.key, va);
          const sb = score(r.key, vb);
          return (
            <div key={r.key} className="duel-row">
              <span className={`duel-val mono${sa > sb ? " is-win" : ""}`}>{r.show(va)}</span>
              <span className="duel-bars" aria-hidden="true">
                <span className="duel-bar duel-bar--a" style={{ transform: `scaleX(${sa})` }} />
                <span className="duel-bar duel-bar--b" style={{ transform: `scaleX(${sb})` }} />
              </span>
              <span className={`duel-val mono${sb > sa ? " is-win" : ""}`}>{r.show(vb)}</span>
              <span className="duel-label mono">{r.label}</span>
            </div>
          );
        })}
        <Link className="btn" href={`/comparar?v=${a},${b}`}>
          Comparação completa <span className="arrow">→</span>
        </Link>
      </div>

      <div className="duel-side duel-side--b" data-stage>
        <Picker value={b} onChange={setB} label="Rival" other={a} />
        <div className="duel-car">
          <CarRender body={vb.body} paint={vb.paint} label={`Render ilustrativo do ${vb.model}`} />
        </div>
      </div>
    </div>
  );
}
