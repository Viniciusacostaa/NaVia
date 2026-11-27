import type { Metadata } from "next";
import { Suspense } from "react";
import CompareView from "../components/compare/CompareView";

export const metadata: Metadata = {
  title: "Comparador",
  description: "Compare até três esportivos lado a lado: potência, torque, aceleração, velocidade máxima e ficha técnica.",
};

export default function ComparePage() {
  return (
    <main className="shell page-top page-enter" style={{ paddingBottom: "clamp(5rem, 10vw, 8rem)" }}>
      <header className="page-hero">
        <p className="eyebrow eyebrow--signal">Comparador · até 3 veículos</p>
        <h1 className="display" style={{ fontSize: "clamp(3rem, 9vw, 8rem)" }}>
          <span className="line-mask">
            <span>
              Lado a <em className="serif">lado.</em>
            </span>
          </span>
        </h1>
        <p className="lede">
          Escolha os veículos em cada vaga. A seleção fica salva neste navegador e o endereço da página pode ser
          compartilhado.
        </p>
      </header>
      <Suspense fallback={<div style={{ minHeight: "70vh" }} />}>
        <CompareView />
      </Suspense>
    </main>
  );
}
