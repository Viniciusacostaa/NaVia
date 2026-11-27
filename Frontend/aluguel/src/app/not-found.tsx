import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell page-top" style={{ minHeight: "80svh", display: "grid", alignContent: "center", gap: "1.5rem" }}>
      <p className="eyebrow eyebrow--signal">Erro 404 · fora do traçado</p>
      <h1 className="display" style={{ fontSize: "clamp(3rem, 12vw, 10rem)" }}>
        Saída de <em className="serif">pista.</em>
      </h1>
      <p className="lede">A página que você procura não existe ou mudou de endereço.</p>
      <div>
        <Link href="/catalogo" className="btn btn--signal">
          Voltar ao catálogo <span className="arrow">→</span>
        </Link>
      </div>
    </main>
  );
}
