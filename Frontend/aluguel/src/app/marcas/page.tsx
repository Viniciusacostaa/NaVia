import type { Metadata } from "next";
import Link from "next/link";
import { brands, fmt, vehiclesByBrand } from "@/data/catalog";
import "../components/catalog/catalog.css";
import { RevealScan } from "../components/motion/MotionRuntime";

export const metadata: Metadata = {
  title: "Marcas",
  description: "Porsche, BMW M, Mercedes-AMG, Ferrari, McLaren e Lamborghini no ApexSpecs.",
};

export default function BrandsPage() {
  return (
    <main className="shell page-top page-enter" style={{ paddingBottom: "clamp(5rem, 10vw, 8rem)" }}>
      <header className="page-hero">
        <p className="eyebrow eyebrow--signal">Fabricantes · {brands.length}</p>
        <h1 className="display">
          <span className="line-mask">
            <span>
              As <em className="serif">casas</em>
            </span>
          </span>
        </h1>
      </header>
      <ul className="brands-index">
        {brands.map((b, i) => {
          const list = vehiclesByBrand(b.id);
          const peak = Math.max(...list.map((v) => v.performance.powerCv));
          return (
            <li key={b.id} data-reveal style={{ "--d": i, "--accent": b.accent } as React.CSSProperties}>
              <Link href={`/marcas/${b.id}`} className="brands-index-link">
                <span className="mono" style={{ color: "var(--accent)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="brands-index-name">
                  {b.name}
                  <small>{b.motto}</small>
                </span>
                <span className="brands-index-meta mono">
                  {list.length} modelos
                  <br />
                  até {fmt.int(peak)} cv
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <RevealScan />
    </main>
  );
}
