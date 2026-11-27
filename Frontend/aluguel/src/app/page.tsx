import Image from "next/image";
import Link from "next/link";
import HeroPhoto from "@/assets/imagens/911 GT3 (2027).jpg";
import { brandName, brands, featuredVehicles, fmt, getVehicle, vehicles, vehiclesByBrand } from "@/data/catalog";
import type { Vehicle } from "@/data/types";
import Showcase from "./components/home/Showcase";
import Leaderboard, { type Board } from "./components/home/Leaderboard";
import Duel from "./components/home/Duel";
import VehicleVisual from "./components/render/VehicleVisual";
import CompareToggle from "./components/compare/CompareToggle";
import "./components/home/home.css";
import { RevealScan } from "./components/motion/MotionRuntime";

const showcaseSlugs = [
  ...featuredVehicles().map((v) => v.slug),
  "ferrari-sf90-stradale",
  "mclaren-750s",
  "lamborghini-revuelto",
  "porsche-taycan-turbo-gt",
  "mercedes-amg-one",
];

function board(id: string, label: string, hint: string, sort: (a: Vehicle, b: Vehicle) => number, value: (v: Vehicle) => string, ratio: (v: Vehicle) => number): Board {
  const rows = [...vehicles].sort(sort).slice(0, 6);
  return {
    id,
    label,
    hint,
    rows: rows.map((v) => ({ slug: v.slug, brand: brandName(v.brand), model: v.model, value: value(v), ratio: ratio(v), paint: v.paint })),
  };
}

export default function Home() {
  const showcase = showcaseSlugs.map(getVehicle).filter((v): v is Vehicle => !!v);
  const maxPower = Math.max(...vehicles.map((v) => v.performance.powerCv));
  const maxTop = Math.max(...vehicles.map((v) => v.performance.topSpeed));
  const minAccel = Math.min(...vehicles.map((v) => v.performance.zeroToHundred));

  const boards: Board[] = [
    board("power", "Potência", "Potência máxima combinada, em cv", (a, b) => b.performance.powerCv - a.performance.powerCv, fmt.power, (v) => v.performance.powerCv / maxPower),
    board("accel", "0–100 km/h", "Aceleração declarada pelo fabricante", (a, b) => a.performance.zeroToHundred - b.performance.zeroToHundred, fmt.accel, (v) => minAccel / v.performance.zeroToHundred),
    board("top", "Velocidade máxima", "Velocidade final declarada", (a, b) => b.performance.topSpeed - a.performance.topSpeed, fmt.top, (v) => v.performance.topSpeed / maxTop),
  ];

  const ticker = vehicles.map((v) => `${v.model} — ${fmt.power(v)}`);

  return (
    <main className="home page-enter">
      {/* ───── Hero ───── */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-media" aria-hidden="true">
          <Image src={HeroPhoto} alt="" fill priority sizes="100vw" placeholder="blur" className="hero-img" />
          <div className="hero-shade" />
          <div className="hero-sweep" />
        </div>

        <div className="hero-content shell">
          <p className="eyebrow hero-eyebrow">
            <span className="hero-dot" aria-hidden="true" /> Catálogo de alta performance · Edição 2026
          </p>
          <h1 id="hero-title" className="display hero-title">
            <span className="line-mask" style={{ "--d": 0 } as React.CSSProperties}>
              <span>Engineered</span>
            </span>
            <span className="line-mask" style={{ "--d": 1 } as React.CSSProperties}>
              <span>
                <em className="serif">for</em> <span className="apex">Apex</span>
              </span>
            </span>
          </h1>
          <div className="hero-foot">
            <p className="lede hero-lede">
              Fichas técnicas transformadas em experiência. Explore {vehicles.length} máquinas de {brands.length} marcas lendárias,
              compare lado a lado e descubra a engenharia por trás de cada número.
            </p>
            <div className="hero-ctas">
              <Link href="/catalogo" className="btn btn--signal">
                Explorar catálogo <span className="arrow">→</span>
              </Link>
              <Link href="/comparar" className="btn">
                Comparar
              </Link>
            </div>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>Modelos</dt>
              <dd>{vehicles.length}</dd>
            </div>
            <div>
              <dt>Pico de potência</dt>
              <dd>
                {fmt.int(maxPower)}
                <small>cv</small>
              </dd>
            </div>
            <div>
              <dt>Melhor 0–100</dt>
              <dd>
                {fmt.dec(minAccel)}
                <small>s</small>
              </dd>
            </div>
            <div>
              <dt>Vel. máxima</dt>
              <dd>
                {maxTop}
                <small>km/h</small>
              </dd>
            </div>
          </dl>
        </div>

        <a href="#vitrine" className="hero-cue mono">
          <span>Role</span>
          <i aria-hidden="true" />
        </a>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <div key={k} className="ticker-group">
              {ticker.map((t) => (
                <span key={t}>
                  {t} <b>✦</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───── Vitrine horizontal ───── */}
      <div id="vitrine">
        <Showcase
          eyebrow="A garagem · seleção"
          title={
            <>
              Máquinas que <em className="serif">definem</em> categorias.
            </>
          }
          count={showcase.length}
        >
          {showcase.map((v, i) => (
            <article key={v.slug} className="panel" data-panel style={{ "--paint": v.paint } as React.CSSProperties}>
              <div className="panel-visual" data-stage data-tilt="4">
                <VehicleVisual vehicle={v} priority={i < 2} sizes="(min-width: 821px) 60vw, 90vw" className="panel-stage" />
              </div>
              <div className="panel-copy">
                <span className="panel-num mono">{String(i + 1).padStart(2, "0")}</span>
                <p className="eyebrow eyebrow--signal">
                  {brandName(v.brand)} · {v.generation}
                </p>
                <h3 className="panel-model">{v.model}</h3>
                <p className="panel-tagline serif">{v.tagline}</p>
                <dl className="panel-stats">
                  <div>
                    <dt>Potência</dt>
                    <dd>{fmt.power(v)}</dd>
                  </div>
                  <div>
                    <dt>0–100</dt>
                    <dd>{fmt.accel(v)}</dd>
                  </div>
                  <div>
                    <dt>Vel. máx.</dt>
                    <dd>{fmt.top(v)}</dd>
                  </div>
                </dl>
                <div className="panel-actions">
                  <Link href={`/veiculos/${v.slug}`} className="btn">
                    Ver ficha <span className="arrow">→</span>
                  </Link>
                  <CompareToggle slug={v.slug} name={`${brandName(v.brand)} ${v.model}`} />
                </div>
              </div>
            </article>
          ))}
          <article className="panel panel--end" data-panel>
            <div className="panel-end">
              <p className="eyebrow">E mais {vehicles.length - showcase.length} modelos</p>
              <p className="panel-end-title display">
                Todo o <em className="serif">catálogo</em>
              </p>
              <Link href="/catalogo" className="btn btn--signal">
                Abrir catálogo <span className="arrow">→</span>
              </Link>
            </div>
          </article>
        </Showcase>
      </div>

      {/* ───── Marcas ───── */}
      <section className="section shell" aria-labelledby="marcas-title">
        <div className="section-head">
          <div data-reveal>
            <p className="eyebrow eyebrow--signal">Fabricantes</p>
            <h2 id="marcas-title" className="section-title">
              Seis casas, <em className="serif">uma obsessão.</em>
            </h2>
          </div>
          <Link href="/marcas" className="btn" data-reveal>
            Todas as marcas <span className="arrow">→</span>
          </Link>
        </div>
        <ul className="brand-grid">
          {brands.map((b, i) => {
            const list = vehiclesByBrand(b.id);
            const top = list.reduce((m, v) => (v.performance.powerCv > m.performance.powerCv ? v : m), list[0]);
            return (
              <li key={b.id} data-reveal style={{ "--d": i, "--accent": b.accent } as React.CSSProperties}>
                <Link href={`/marcas/${b.id}`} className="brand-tile" data-spot>
                  <span className="brand-tile-count mono">{String(list.length).padStart(2, "0")} modelos</span>
                  <span className="brand-tile-name">{b.name}</span>
                  <span className="brand-tile-meta">
                    {b.country} · {b.founded}
                  </span>
                  <span className="brand-tile-top mono">
                    Topo: {top.model} · {fmt.power(top)}
                  </span>
                  <span className="brand-tile-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ───── Ranking ───── */}
      <section className="section section--ink" aria-labelledby="rank-title">
        <div className="shell rank-layout">
          <div data-reveal>
            <p className="eyebrow eyebrow--signal">Recordes do catálogo</p>
            <h2 id="rank-title" className="section-title">
              Os números <em className="serif">não mentem.</em>
            </h2>
            <p className="lede">
              Rankings calculados em tempo real a partir de todas as fichas do ApexSpecs. Cada novo modelo cadastrado
              entra automaticamente na disputa.
            </p>
          </div>
          <div data-reveal style={{ "--d": 2 } as React.CSSProperties}>
            <Leaderboard boards={boards} />
          </div>
        </div>
      </section>

      {/* ───── Duelo ───── */}
      <section className="section shell" aria-labelledby="duel-title">
        <div className="section-head" data-reveal>
          <div>
            <p className="eyebrow eyebrow--signal">Duelo</p>
            <h2 id="duel-title" className="section-title">
              Escolha dois. <em className="serif">Veja quem vence.</em>
            </h2>
          </div>
        </div>
        <div data-reveal style={{ "--d": 1 } as React.CSSProperties}>
          <Duel />
        </div>
      </section>
      <RevealScan />
    </main>
  );
}
