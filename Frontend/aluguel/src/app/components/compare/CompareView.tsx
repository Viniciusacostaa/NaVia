"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Vehicle } from "@/data/types";
import {
  bodyLabels,
  brandName,
  brands,
  drivetrainLabels,
  fmt,
  getVehicle,
  powertrainLabels,
  score,
  vehicles,
} from "@/data/catalog";
import VehicleVisual from "../render/VehicleVisual";
import { COMPARE_LIMIT, readCompare, useCompare } from "./store";
import "./compare.css";

const SLOT_COLORS = ["#ef233c", "#f3f1ec", "#f2a541"];

type Metric = {
  key: string;
  label: string;
  value: (v: Vehicle) => number | null;
  show: (v: Vehicle) => string;
  better: "high" | "low";
  norm: (v: Vehicle) => number;
};

const metrics: Metric[] = [
  { key: "power", label: "Potência", value: (v) => v.performance.powerCv, show: fmt.power, better: "high", norm: (v) => score("power", v) },
  { key: "torque", label: "Torque", value: (v) => v.performance.torqueNm, show: fmt.torque, better: "high", norm: (v) => (v.performance.torqueNm ? score("torque", v) : 0) },
  { key: "accel", label: "0–100 km/h", value: (v) => v.performance.zeroToHundred, show: fmt.accel, better: "low", norm: (v) => score("accel", v) },
  { key: "top", label: "Velocidade máxima", value: (v) => v.performance.topSpeed, show: fmt.top, better: "high", norm: (v) => score("top", v) },
];

const facts: { label: string; show: (v: Vehicle) => string }[] = [
  { label: "Motor", show: (v) => v.engine.architecture },
  { label: "Cilindrada", show: fmt.displacement },
  { label: "Indução", show: (v) => v.engine.induction },
  { label: "Propulsão", show: (v) => powertrainLabels[v.powertrain] },
  { label: "Tração", show: (v) => drivetrainLabels[v.drivetrain] },
  { label: "Câmbio", show: (v) => v.transmission },
  { label: "Carroceria", show: (v) => bodyLabels[v.body] },
  { label: "Geração · ano", show: (v) => `${v.generation} · ${v.year}` },
];

function bestIndex(m: Metric, cars: (Vehicle | undefined)[]) {
  let best = -1;
  let bestVal = m.better === "high" ? -Infinity : Infinity;
  cars.forEach((c, i) => {
    const val = c ? m.value(c) : null;
    if (val === null || val === undefined) return;
    if (m.better === "high" ? val > bestVal : val < bestVal) {
      bestVal = val;
      best = i;
    }
  });
  const ties = cars.filter((c) => c && m.value(c) === bestVal).length;
  return ties > 1 ? -1 : best;
}

function Radar({ cars }: { cars: (Vehicle | undefined)[] }) {
  const size = 320;
  const c = size / 2;
  const R = 120;
  const axes = metrics.map((m, i) => ({ m, a: -Math.PI / 2 + (i * 2 * Math.PI) / metrics.length }));
  const pt = (a: number, r: number) => `${(c + Math.cos(a) * r).toFixed(1)},${(c + Math.sin(a) * r).toFixed(1)}`;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="radar" role="img" aria-label="Gráfico radar comparando desempenho normalizado no catálogo">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={axes.map(({ a }) => pt(a, R * k)).join(" ")} className="radar-ring" />
      ))}
      {axes.map(({ m, a }) => (
        <g key={m.key}>
          <line x1={c} y1={c} x2={c + Math.cos(a) * R} y2={c + Math.sin(a) * R} className="radar-axis" />
          <text x={c + Math.cos(a) * (R + 22)} y={c + Math.sin(a) * (R + 22) + 3} textAnchor="middle" className="radar-label">
            {m.label.replace(" km/h", "").replace("Velocidade máxima", "Vel. máx.")}
          </text>
        </g>
      ))}
      {cars.map((car, i) =>
        car ? (
          <polygon
            key={car.slug}
            points={axes.map(({ m, a }) => pt(a, R * m.norm(car))).join(" ")}
            className="radar-shape"
            style={{ "--c": SLOT_COLORS[i] } as React.CSSProperties}
          />
        ) : null,
      )}
    </svg>
  );
}

export default function CompareView() {
  const params = useSearchParams();
  const router = useRouter();
  const store = useCompare();
  const fromUrl = (params.get("v") ?? "").split(",").filter((s) => getVehicle(s));
  const [slots, setSlots] = useState<(string | null)[]>(() => {
    const seed = fromUrl.length ? fromUrl : [];
    return Array.from({ length: COMPARE_LIMIT }, (_, i) => seed[i] ?? null);
  });
  const [copied, setCopied] = useState(false);
  const hydrated = useRef(false);

  // Sem parâmetros na URL: usa a seleção salva (ou uma sugestão inicial).
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (fromUrl.length) return;
    const saved = readCompare();
    const seed = saved.length ? saved : ["porsche-911-gt3", "bmw-m4-cs", "mercedes-amg-gt-black-series"];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicialização a partir do localStorage
    setSlots(Array.from({ length: COMPARE_LIMIT }, (_, i) => seed[i] ?? null));
  }, [fromUrl.length]);

  const update = (next: (string | null)[]) => {
    setSlots(next);
    const chosen = next.filter((s): s is string => !!s);
    store.set(chosen);
    router.replace(`/comparar${chosen.length ? `?v=${chosen.join(",")}` : ""}`, { scroll: false });
  };

  const cars = slots.map((s) => (s ? getVehicle(s) : undefined));
  const active = cars.filter((c): c is Vehicle => !!c);

  const verdict = (() => {
    if (active.length < 2) return [];
    const out: string[] = [];
    const most = (m: Metric) => {
      const i = bestIndex(m, cars);
      return i >= 0 ? cars[i] : undefined;
    };
    const p = most(metrics[0]);
    const a = most(metrics[2]);
    const t = most(metrics[3]);
    if (p) out.push(`${p.model} entrega a maior potência do grupo (${fmt.power(p)}).`);
    if (a) out.push(`${a.model} é o mais rápido de 0 a 100 km/h (${fmt.accel(a)}).`);
    if (t) out.push(`${t.model} alcança a maior velocidade máxima (${fmt.top(t)}).`);
    const kinds = new Set(active.map((c) => c.powertrain));
    if (kinds.size > 1)
      out.push(`Filosofias diferentes em jogo: ${[...kinds].map((k) => powertrainLabels[k].toLowerCase()).join(", ")}.`);
    return out;
  })();

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* sem permissão de área de transferência */
    }
  };

  return (
    <div className="compare">
      <div className="compare-slots">
        {slots.map((slug, i) => {
          const car = cars[i];
          return (
            <div key={i} className={`compare-slot${car ? " has-car" : ""}`} style={{ "--c": SLOT_COLORS[i] } as React.CSSProperties} data-stage>
              <label className="compare-select">
                <span className="eyebrow">Vaga {i + 1}</span>
                <select
                  value={slug ?? ""}
                  onChange={(e) => {
                    const next = [...slots];
                    next[i] = e.target.value || null;
                    update(next);
                  }}
                >
                  <option value="">— Escolher veículo —</option>
                  {brands.map((b) => (
                    <optgroup key={b.id} label={b.name}>
                      {vehicles
                        .filter((v) => v.brand === b.id)
                        .map((v) => (
                          <option key={v.slug} value={v.slug} disabled={slots.includes(v.slug) && v.slug !== slug}>
                            {v.model} ({v.generation})
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              {car ? (
                <>
                  <VehicleVisual vehicle={car} className="compare-stage" sizes="(min-width: 900px) 33vw, 100vw" showTag={false} />
                  <div className="compare-slot-name">
                    <span className="compare-swatch" aria-hidden="true" />
                    <div>
                      <p className="eyebrow">{brandName(car.brand)}</p>
                      <Link href={`/veiculos/${car.slug}`} className="compare-slot-model">
                        {car.model}
                      </Link>
                    </div>
                    <button
                      type="button"
                      className="compare-remove"
                      aria-label={`Remover ${car.model}`}
                      onClick={() => {
                        const next = [...slots];
                        next[i] = null;
                        update(next);
                      }}
                    >
                      ×
                    </button>
                  </div>
                </>
              ) : (
                <div className="compare-empty">
                  <span aria-hidden="true">+</span>
                  <p>Escolha um veículo para esta vaga</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {active.length === 0 ? (
        <p className="lede compare-hint">Selecione ao menos um veículo para ver a ficha comparativa.</p>
      ) : (
        <>
          <div className="compare-grid">
            <section className="compare-metrics" aria-label="Desempenho">
              <div className="compare-section-head">
                <p className="eyebrow eyebrow--signal">Desempenho</p>
                <button type="button" className="chip" onClick={share}>
                  {copied ? "Link copiado ✓" : "Copiar link"}
                </button>
              </div>
              {metrics.map((m) => {
                const best = bestIndex(m, cars);
                return (
                  <div key={m.key} className="metric">
                    <p className="metric-label">
                      {m.label}
                      <small>{m.better === "low" ? "menor é melhor" : "maior é melhor"}</small>
                    </p>
                    {cars.map((car, i) =>
                      car ? (
                        <div key={car.slug} className={`metric-row${best === i ? " is-best" : ""}`} style={{ "--c": SLOT_COLORS[i] } as React.CSSProperties}>
                          <span className="metric-name">{car.model}</span>
                          <span className="metric-bar" aria-hidden="true">
                            <span style={{ transform: `scaleX(${m.value(car) === null ? 0 : m.norm(car)})` }} />
                          </span>
                          <span className="metric-value mono">
                            {m.show(car)}
                            {best === i && <b className="metric-best">Melhor</b>}
                          </span>
                        </div>
                      ) : null,
                    )}
                  </div>
                );
              })}
              <p className="disclaimer">Barras normalizadas entre o mínimo e o máximo do catálogo ApexSpecs. “—” indica valor não divulgado como número único.</p>
            </section>

            <section className="compare-radar" aria-label="Radar de desempenho">
              <Radar cars={cars} />
              {verdict.length > 0 && (
                <div className="verdict">
                  <p className="eyebrow">Leitura rápida</p>
                  <ul>
                    {verdict.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          <section className="compare-table-wrap" aria-label="Ficha técnica comparada">
            <p className="eyebrow eyebrow--signal">Ficha técnica</p>
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Item</span>
                  </th>
                  {cars.map((car, i) => (car ? <th key={car.slug} scope="col" style={{ "--c": SLOT_COLORS[i] } as React.CSSProperties}>{car.model}</th> : null))}
                </tr>
              </thead>
              <tbody>
                {facts.map((f) => (
                  <tr key={f.label}>
                    <th scope="row">{f.label}</th>
                    {cars.map((car) => (car ? <td key={car.slug}>{f.show(car)}</td> : null))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
