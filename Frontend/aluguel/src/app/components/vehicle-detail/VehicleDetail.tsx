import Image from "next/image";
import Link from "next/link";
import type { Vehicle } from "@/data/types";
import {
  bodyLabels,
  brandName,
  drivetrainLabels,
  familyOf,
  fmt,
  getBrand,
  powertrainLabels,
  rank,
  ranges,
  rivalsOf,
  vehicles,
} from "@/data/catalog";
import VehicleGallery from "./VehicleGallery";
import PaintStudio from "./PaintStudio";
import EngineDiagram from "../render/EngineDiagram";
import { hasWing } from "../render/VehicleVisual";
import { VehicleCard } from "../cardCar/VehicleCard";
import CompareToggle from "../compare/CompareToggle";
import "./vehicle-detail.css";
import { RevealScan } from "../motion/MotionRuntime";

type StripMetric = {
  key: "power" | "accel" | "top";
  label: string;
  value: (v: Vehicle) => number;
  show: (v: Vehicle) => string;
  lowerIsBetter?: boolean;
};

const strip: StripMetric[] = [
  { key: "power", label: "Potência", value: (v) => v.performance.powerCv, show: fmt.power },
  { key: "accel", label: "0–100 km/h", value: (v) => v.performance.zeroToHundred, show: fmt.accel, lowerIsBetter: true },
  { key: "top", label: "Velocidade máxima", value: (v) => v.performance.topSpeed, show: fmt.top },
];

/** Posição 0–1 dentro da faixa do catálogo (1 = melhor). */
function position(m: StripMetric, v: Vehicle) {
  const r = m.key === "power" ? ranges.power : m.key === "accel" ? ranges.accel : ranges.top;
  const t = (m.value(v) - r.min) / (r.max - r.min || 1);
  return m.lowerIsBetter ? 1 - t : t;
}

export default function VehicleDetail({ vehicle }: { vehicle: Vehicle }) {
  const brand = getBrand(vehicle.brand)!;
  const name = `${brand.name} ${vehicle.model}`;
  const photos = vehicle.slides.filter((s) => s.src);
  const family = familyOf(vehicle);
  const rivals = rivalsOf(vehicle);
  const idx = vehicles.findIndex((v) => v.slug === vehicle.slug);
  const prev = vehicles[(idx - 1 + vehicles.length) % vehicles.length];
  const next = vehicles[(idx + 1) % vehicles.length];

  const sheet: [string, string][] = [
    ["Marca", brand.name],
    ["Família", vehicle.family],
    ["Geração", vehicle.generation],
    ["Ano-modelo", String(vehicle.year)],
    ["Carroceria", bodyLabels[vehicle.body]],
    ["Motor", vehicle.engine.architecture],
    ["Cilindrada", fmt.displacement(vehicle)],
    ["Indução", vehicle.engine.induction],
    ["Propulsão", powertrainLabels[vehicle.powertrain]],
    ["Potência", fmt.power(vehicle)],
    ["Torque", fmt.torque(vehicle)],
    ["0–100 km/h", fmt.accel(vehicle)],
    ["Velocidade máxima", fmt.top(vehicle)],
    ["Tração", drivetrainLabels[vehicle.drivetrain]],
    ["Câmbio", vehicle.transmission],
  ];

  return (
    <main className="vd page-enter" style={{ "--paint": vehicle.paint, "--accent": brand.accent } as React.CSSProperties}>
      {/* ───── Abertura ───── */}
      <section className="vd-intro shell">
        <nav className="vd-crumbs mono" aria-label="Trilha">
          <Link href="/catalogo">Catálogo</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/marcas/${brand.id}`}>{brand.name}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{vehicle.model}</span>
        </nav>

        <div className="vd-heading">
          <p className="eyebrow eyebrow--signal">
            {vehicle.generation} · {vehicle.year} · {powertrainLabels[vehicle.powertrain]}
          </p>
          <h1 className="display vd-title">
            <span className="line-mask" style={{ "--d": 0 } as React.CSSProperties}>
              <span className="vd-title-brand">{brand.name}</span>
            </span>
            <span className="line-mask" style={{ "--d": 1 } as React.CSSProperties}>
              <span>{vehicle.model}</span>
            </span>
          </h1>
          <div className="vd-lead">
            <p className="vd-tagline serif">{vehicle.tagline}</p>
            <p className="lede">{vehicle.introduction}</p>
            <div className="vd-actions">
              <CompareToggle slug={vehicle.slug} name={name} />
              <Link className="btn" href={`/comparar?v=${vehicle.slug},${rivals[0].slug}`}>
                Comparar com {rivals[0].model} <span className="arrow">→</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="vd-media">
          {photos.length ? (
            <VehicleGallery slides={photos} vehicleName={name} />
          ) : (
            <PaintStudio body={vehicle.body} paint={vehicle.paint} wing={hasWing(vehicle)} name={name} />
          )}
        </div>

        {/* ───── Números principais ───── */}
        <dl className="vd-kpis">
          {[
            { label: "Potência", value: fmt.int(vehicle.performance.powerCv), unit: "cv", r: rank("power", vehicle) },
            { label: "Torque", value: vehicle.performance.torqueNm ? fmt.int(vehicle.performance.torqueNm) : "—", unit: vehicle.performance.torqueNm ? "N·m" : "", r: 0 },
            { label: "0–100 km/h", value: fmt.dec(vehicle.performance.zeroToHundred), unit: "s", r: rank("accel", vehicle) },
            {
              label: "Vel. máxima",
              value: `${vehicle.performance.topSpeedIsMinimum ? ">" : ""}${fmt.int(vehicle.performance.topSpeed)}`,
              unit: "km/h",
              r: rank("top", vehicle),
            },
          ].map((k, i) => (
            <div key={k.label} className="vd-kpi" data-reveal style={{ "--d": i } as React.CSSProperties}>
              <dt>{k.label}</dt>
              <dd>
                <span className="vd-kpi-value">{k.value}</span>
                <span className="vd-kpi-unit">{k.unit}</span>
              </dd>
              {k.r > 0 && (
                <span className="vd-kpi-rank mono">
                  #{k.r} de {vehicles.length}
                </span>
              )}
            </div>
          ))}
        </dl>
      </section>

      {/* ───── Contexto no catálogo ───── */}
      <section className="section shell vd-context" aria-labelledby="ctx-title">
        <div className="vd-split">
          <div data-reveal>
            <p className="eyebrow eyebrow--signal">Posição no catálogo</p>
            <h2 id="ctx-title" className="section-title">
              Contra <em className="serif">todos</em> os outros.
            </h2>
            <p className="lede">
              Cada traço é um veículo do ApexSpecs. O marcador mostra onde o {vehicle.model} se encaixa — à direita é melhor.
            </p>
          </div>
          <div className="strips" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            {strip.map((m) => (
              <div key={m.key} className="strip">
                <div className="strip-head">
                  <span>{m.label}</span>
                  <b className="mono">{m.show(vehicle)}</b>
                </div>
                <div className="strip-track">
                  {vehicles
                    .filter((v) => v.slug !== vehicle.slug)
                    .map((v) => (
                      <Link
                        key={v.slug}
                        href={`/veiculos/${v.slug}`}
                        className="strip-tick"
                        style={{ left: `${(position(m, v) * 100).toFixed(2)}%` }}
                        aria-label={`${brandName(v.brand)} ${v.model}: ${m.show(v)}`}
                        title={`${v.model} · ${m.show(v)}`}
                        tabIndex={-1}
                      />
                    ))}
                  <span className="strip-me" style={{ left: `${(position(m, vehicle) * 100).toFixed(2)}%` }} aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Motor ───── */}
      <section className="section vd-engine" id="engenharia" aria-labelledby="engine-title">
        <div className="shell">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow eyebrow--signal">O coração da máquina</p>
              <h2 id="engine-title" className="section-title">
                Engenharia <em className="serif">de dentro para fora.</em>
              </h2>
            </div>
          </div>

          <div className="engine-layout">
            <figure className="engine-visual" data-reveal="clip">
              {vehicle.engine.blueprint ? (
                <Image src={vehicle.engine.blueprint} alt={`Blueprint do motor do ${name}`} sizes="(min-width: 1024px) 55vw, 100vw" placeholder="blur" />
              ) : (
                <EngineDiagram layout={vehicle.engine.layout} title={vehicle.engine.architecture} />
              )}
              <figcaption className="mono">{vehicle.engine.blueprint ? "Blueprint" : "Diagrama esquemático ilustrativo"}</figcaption>
            </figure>

            <article className="engine-copy" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
              <p className="eyebrow">Powertrain / 01</p>
              <h3>{vehicle.engine.architecture}</h3>
              <p className="engine-displacement">
                {fmt.displacement(vehicle)} <span>·</span> {vehicle.engine.induction}
              </p>
              <div className="engine-facts">
                {[
                  ["Arquitetura", vehicle.engine.architecture],
                  ["Cilindrada", fmt.displacement(vehicle)],
                  ["Indução", vehicle.engine.induction],
                  ["Potência", fmt.power(vehicle)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <div className="engine-description">
                {vehicle.engine.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ───── Ficha + destaques ───── */}
      <section className="section shell" aria-labelledby="sheet-title">
        <div className="vd-split vd-split--sheet">
          <div data-reveal>
            <p className="eyebrow eyebrow--signal">Ficha técnica</p>
            <h2 id="sheet-title" className="section-title">
              Tudo, <em className="serif">em detalhe.</em>
            </h2>
            <ul className="vd-highlights">
              {vehicle.highlights.map((h, i) => (
                <li key={h}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <dl className="sheet" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            {sheet.map(([k, v]) => (
              <div key={k} className="sheet-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="disclaimer">
          Dados de referência divulgados pelo fabricante no lançamento desta versão. Valores podem variar por mercado,
          homologação e opcionais; confirme sempre com a fonte oficial.
        </p>
      </section>

      {/* ───── Família e rivais ───── */}
      {family.length > 0 && (
        <section className="section shell vd-rail" aria-labelledby="family-title">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow eyebrow--signal">Versões &amp; gerações</p>
              <h2 id="family-title" className="section-title">
                Família <em className="serif">{vehicle.family}</em>
              </h2>
            </div>
          </div>
          <div className="rail">
            {family.map((v) => (
              <VehicleCard key={v.slug} vehicle={v} />
            ))}
          </div>
        </section>
      )}

      <section className="section shell vd-rail" aria-labelledby="rivals-title">
        <div className="section-head" data-reveal>
          <div>
            <p className="eyebrow eyebrow--signal">Rivais diretos</p>
            <h2 id="rivals-title" className="section-title">
              Na mesma <em className="serif">faixa de potência.</em>
            </h2>
          </div>
        </div>
        <div className="rail">
          {rivals.map((v) => (
            <VehicleCard key={v.slug} vehicle={v} />
          ))}
        </div>
      </section>

      <nav className="vd-pager shell" aria-label="Navegar entre veículos">
        <Link href={`/veiculos/${prev.slug}`} className="vd-pager-link" rel="prev">
          <span className="mono">← Anterior</span>
          <b>
            {brandName(prev.brand)} {prev.model}
          </b>
        </Link>
        <Link href={`/veiculos/${next.slug}`} className="vd-pager-link vd-pager-link--next" rel="next">
          <span className="mono">Próximo →</span>
          <b>
            {brandName(next.brand)} {next.model}
          </b>
        </Link>
      </nav>
      <RevealScan />
    </main>
  );
}
