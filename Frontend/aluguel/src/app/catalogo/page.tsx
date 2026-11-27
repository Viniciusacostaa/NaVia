import type { Metadata } from "next";
import { Suspense } from "react";
import { brands, vehicles } from "@/data/catalog";
import { VehicleCard } from "../components/cardCar/VehicleCard";
import CatalogExplorer from "../components/catalog/CatalogExplorer";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explore, filtre e ordene todos os esportivos do ApexSpecs por marca, propulsão, tração e desempenho.",
};

export default function CatalogPage() {
  // Cartões renderizados no servidor nos dois layouts; o cliente apenas filtra e ordena.
  const cards: Record<string, React.ReactNode> = {};
  vehicles.forEach((v, i) => {
    cards[`${v.slug}:grid`] = <VehicleCard vehicle={v} priority={i < 3} />;
    cards[`${v.slug}:list`] = <VehicleCard vehicle={v} layout="row" />;
  });

  return (
    <main className="shell page-top page-enter">
      <header className="page-hero">
        <p className="eyebrow eyebrow--signal">
          Catálogo · {vehicles.length} veículos · {brands.length} marcas
        </p>
        <h1 className="display">
          <span className="line-mask">
            <span>
              A <em className="serif">garagem</em>
            </span>
          </span>
        </h1>
        <p className="lede">
          Filtre por marca, propulsão e tração, ordene por desempenho e marque até três veículos para comparar lado a
          lado. Atalho: pressione <kbd className="mono">/</kbd> para buscar em qualquer página.
        </p>
      </header>
      <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
        <CatalogExplorer cards={cards} />
      </Suspense>
      <div style={{ height: "clamp(4rem, 8vw, 7rem)" }} />
    </main>
  );
}
