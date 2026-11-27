import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { brands, fmt, getBrand, vehiclesByBrand } from "@/data/catalog";
import { VehicleCard } from "../../components/cardCar/VehicleCard";
import "../../components/catalog/catalog.css";
import { RevealScan } from "../../components/motion/MotionRuntime";

export function generateStaticParams() {
  return brands.map((b) => ({ brand: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/marcas/[brand]">): Promise<Metadata> {
  const { brand } = await params;
  const b = getBrand(brand);
  return b ? { title: b.name, description: b.description } : { title: "Marca não encontrada" };
}

export default function BrandPage({ params }: PageProps<"/marcas/[brand]">) {
  return (
    <Suspense fallback={<div className="page-top" style={{ minHeight: "100svh" }} aria-busy="true" />}>
      <BrandContent params={params} />
    </Suspense>
  );
}

async function BrandContent({ params }: { params: PageProps<"/marcas/[brand]">["params"] }) {
  const { brand: id } = await params;
  const brand = getBrand(id);
  if (!brand) notFound();
  const list = vehiclesByBrand(brand.id);
  const timeline = [...list].sort((a, b) => a.year - b.year);
  const peak = list.reduce((m, v) => (v.performance.powerCv > m.performance.powerCv ? v : m), list[0]);
  const quickest = list.reduce((m, v) => (v.performance.zeroToHundred < m.performance.zeroToHundred ? v : m), list[0]);

  return (
    <main className="page-top page-enter" style={{ "--accent": brand.accent } as React.CSSProperties}>
      <header className="shell page-hero brand-hero">
        <p className="eyebrow" style={{ color: "var(--accent)" }}>
          {brand.country} · desde {brand.founded}
        </p>
        <h1 className="display">
          <span className="line-mask">
            <span>{brand.name}</span>
          </span>
        </h1>
        <p className="serif" style={{ margin: 0, fontSize: "clamp(1.4rem, 2.6vw, 2.2rem)" }}>
          “{brand.motto}”
        </p>
        <p className="lede">{brand.description}</p>
        <dl className="brand-facts">
          <div>
            <dt>Modelos</dt>
            <dd>{list.length}</dd>
          </div>
          <div>
            <dt>Mais potente</dt>
            <dd>
              {peak.model} · {fmt.power(peak)}
            </dd>
          </div>
          <div>
            <dt>Mais rápido 0–100</dt>
            <dd>
              {quickest.model} · {fmt.accel(quickest)}
            </dd>
          </div>
        </dl>
      </header>

      <section className="section shell" aria-labelledby="linha-title" style={{ paddingTop: "2rem" }}>
        <div className="section-head">
          <div data-reveal>
            <p className="eyebrow eyebrow--signal">Linha do tempo</p>
            <h2 id="linha-title" className="section-title">
              Gerações <em className="serif">em sequência.</em>
            </h2>
          </div>
          <Link href={`/catalogo?marca=${brand.id}`} className="btn" data-reveal>
            Filtrar no catálogo <span className="arrow">→</span>
          </Link>
        </div>
        <ol className="timeline" style={{ listStyle: "none", margin: 0 }}>
          {timeline.map((v, i) => (
            <li key={v.slug} className="timeline-item" data-reveal style={{ "--d": i } as React.CSSProperties}>
              <span className="timeline-year mono">{v.year}</span>
              <VehicleCard vehicle={v} priority={i < 2} />
            </li>
          ))}
        </ol>
      </section>
      <RevealScan />
    </main>
  );
}
