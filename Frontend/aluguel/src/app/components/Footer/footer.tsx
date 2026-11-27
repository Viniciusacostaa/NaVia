import Image from "next/image";
import Link from "next/link";
import Piston from "@/assets/imagens/gemini-svg.svg";
import { brands, vehicles } from "@/data/catalog";
import "./footer.css";
import { RevealScan } from "../motion/MotionRuntime";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer-hero" data-reveal>
          <p className="eyebrow">ApexSpecs · {vehicles.length} máquinas · {brands.length} marcas</p>
          <p className="site-footer-word display" aria-hidden="true">
            Apex<span className="serif">specs</span>
          </p>
        </div>

        <div className="site-footer-grid">
          <div>
            <Image className="site-footer-logo" src={Piston} alt="" aria-hidden />
            <p className="site-footer-tagline">The apex of motoring excellence.</p>
          </div>
          <nav aria-label="Explorar">
            <p className="eyebrow">Explorar</p>
            <Link href="/catalogo">Catálogo completo</Link>
            <Link href="/comparar">Comparador</Link>
            <Link href="/marcas">Marcas</Link>
          </nav>
          <nav aria-label="Marcas">
            <p className="eyebrow">Marcas</p>
            {brands.map((b) => (
              <Link key={b.id} href={`/marcas/${b.id}`}>
                {b.name}
              </Link>
            ))}
          </nav>
          <div>
            <p className="eyebrow">Sobre os dados</p>
            <p className="site-footer-note">
              Especificações baseadas em dados divulgados pelos fabricantes no lançamento de cada versão. Valores podem
              variar por mercado, homologação e opcionais. Renders vetoriais são ilustrativos.
            </p>
          </div>
        </div>
        <p className="site-footer-legal mono">
          © {2026} ApexSpecs — projeto independente, sem afiliação com os fabricantes citados.
        </p>
      </div>
      <RevealScan />
    </footer>
  );
}
