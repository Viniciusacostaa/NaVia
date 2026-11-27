"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useState } from "react";
import type { BrandId, Drivetrain, Powertrain, Vehicle } from "@/data/types";
import { brandName, brands, powertrainLabels, vehicles } from "@/data/catalog";
import "./catalog.css";

type SortKey = "power" | "accel" | "top" | "year" | "name";

const sorts: Record<SortKey, { label: string; fn: (a: Vehicle, b: Vehicle) => number }> = {
  power: { label: "Maior potência", fn: (a, b) => b.performance.powerCv - a.performance.powerCv },
  accel: { label: "Mais rápido 0–100", fn: (a, b) => a.performance.zeroToHundred - b.performance.zeroToHundred },
  top: { label: "Maior velocidade", fn: (a, b) => b.performance.topSpeed - a.performance.topSpeed },
  year: { label: "Mais recentes", fn: (a, b) => b.year - a.year },
  name: { label: "Nome (A–Z)", fn: (a, b) => `${brandName(a.brand)} ${a.model}`.localeCompare(`${brandName(b.brand)} ${b.model}`) },
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const powertrains = Object.keys(powertrainLabels) as Powertrain[];
const maxPower = Math.max(...vehicles.map((v) => v.performance.powerCv));

/**
 * Explorador do catálogo: busca, filtros combináveis, ordenação e modos grade/lista.
 * Os cartões chegam renderizados do servidor (`cards`) e aqui só são filtrados e reordenados.
 */
export default function CatalogExplorer({ cards }: { cards: Record<string, React.ReactNode> }) {
  const params = useSearchParams();
  const router = useRouter();
  const initialBrand = params.get("marca");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [brandSel, setBrandSel] = useState<BrandId[]>(
    initialBrand && brands.some((b) => b.id === initialBrand) ? [initialBrand as BrandId] : [],
  );
  const [ptSel, setPtSel] = useState<Powertrain[]>([]);
  const [drive, setDrive] = useState<Drivetrain | null>(null);
  const [minPower, setMinPower] = useState(0);
  const [sort, setSort] = useState<SortKey>((params.get("ordem") as SortKey) in sorts ? (params.get("ordem") as SortKey) : "power");
  const [view, setView] = useState<"grid" | "list">("grid");
  const query = useDeferredValue(q);

  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const list = vehicles
    .filter((v) => {
      if (brandSel.length && !brandSel.includes(v.brand)) return false;
      if (ptSel.length && !ptSel.includes(v.powertrain)) return false;
      if (drive && v.drivetrain !== drive) return false;
      if (v.performance.powerCv < minPower) return false;
      if (terms.length) {
        const hay = normalize(`${brandName(v.brand)} ${v.model} ${v.family} ${v.generation} ${v.engine.architecture} ${v.year}`);
        return terms.every((t) => hay.includes(t));
      }
      return true;
    })
    .sort(sorts[sort].fn);

  const toggle = <T,>(arr: T[], x: T) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
  const active = brandSel.length + ptSel.length + (drive ? 1 : 0) + (minPower ? 1 : 0) + (q ? 1 : 0);
  const reset = () => {
    setQ("");
    setBrandSel([]);
    setPtSel([]);
    setDrive(null);
    setMinPower(0);
    router.replace("/catalogo", { scroll: false });
  };

  return (
    <div className="explorer">
      <div className="explorer-bar">
        <label className="explorer-search">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Buscar no catálogo</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Modelo, motor, geração…" />
        </label>

        <label className="explorer-sort">
          <span className="eyebrow">Ordenar</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(sorts) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {sorts[k].label}
              </option>
            ))}
          </select>
        </label>

        <div className="explorer-view" role="group" aria-label="Modo de exibição">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grade">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
            </svg>
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="Lista">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <rect x="1" y="2" width="14" height="3" rx="1" fill="currentColor" />
              <rect x="1" y="7" width="14" height="3" rx="1" fill="currentColor" />
              <rect x="1" y="12" width="14" height="3" rx="1" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <div className="explorer-filters">
        <fieldset>
          <legend className="eyebrow">Marca</legend>
          <div className="chips">
            {brands.map((b) => (
              <button key={b.id} type="button" className="chip" aria-pressed={brandSel.includes(b.id)} onClick={() => setBrandSel((s) => toggle(s, b.id))}>
                {b.name}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="eyebrow">Propulsão</legend>
          <div className="chips">
            {powertrains.map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={ptSel.includes(p)} onClick={() => setPtSel((s) => toggle(s, p))}>
                {powertrainLabels[p]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="eyebrow">Tração</legend>
          <div className="chips">
            {(["RWD", "AWD"] as Drivetrain[]).map((d) => (
              <button key={d} type="button" className="chip" aria-pressed={drive === d} onClick={() => setDrive((x) => (x === d ? null : d))}>
                {d === "RWD" ? "Traseira" : "Integral"}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="explorer-range">
          <legend className="eyebrow">Potência mínima</legend>
          <div className="range-wrap">
            <input
              type="range"
              min={0}
              max={1000}
              step={50}
              value={minPower}
              onChange={(e) => setMinPower(Number(e.target.value))}
              aria-valuetext={`${minPower} cv`}
              style={{ "--v": `${(minPower / 1000) * 100}%` } as React.CSSProperties}
            />
            <output className="mono">{minPower ? `≥ ${minPower} cv` : "Qualquer"}</output>
          </div>
        </fieldset>
      </div>

      <div className="explorer-meta">
        <p className="mono" aria-live="polite">
          <b>{String(list.length).padStart(2, "0")}</b> de {vehicles.length} veículos
          {minPower > maxPower && " — nenhum chega a essa potência"}
        </p>
        {active > 0 && (
          <button type="button" className="chip" onClick={reset}>
            Limpar filtros ({active}) ×
          </button>
        )}
      </div>

      {list.length ? (
        <ul className={`explorer-results is-${view}`}>
          {list.map((v) => (
            <li key={v.slug} className="explorer-item">
              {cards[`${v.slug}:${view}`]}
            </li>
          ))}
        </ul>
      ) : (
        <div className="explorer-empty">
          <p className="display">
            Sem <em className="serif">resultados.</em>
          </p>
          <p className="lede">Nenhum veículo atende a todos os filtros. Tente remover algum critério.</p>
          <button type="button" className="btn" onClick={reset}>
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
