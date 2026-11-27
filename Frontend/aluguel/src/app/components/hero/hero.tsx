"use client";

import "./hero.css";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Pistao from "@/assets/imagens/gemini-svg.svg";
import { useCompare } from "../compare/store";

const links = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/marcas", label: "Marcas" },
  { href: "/comparar", label: "Comparar" },
];

export const openPalette = () => window.dispatchEvent(new Event("apexspecs:palette"));

/** Cabeçalho global: vidro fosco, esconde ao rolar para baixo e reaparece ao subir. */
export default function SiteHeader() {
  const pathname = usePathname();
  const { list } = useCompare();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuOpen = menuFor === pathname;
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        setHidden(y > 320 && y > lastY.current + 4);
        if (y < lastY.current - 4 || y < 320) setHidden(false);
        lastY.current = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuFor(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const cls = ["site-header", scrolled && "is-scrolled", hidden && !menuOpen && "is-hidden", menuOpen && "is-open"]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={cls}>
      <div className="site-header-inner">
        <Link href="/" className="brandmark" aria-label="ApexSpecs — início">
          <span className="brandmark-icon">
            <Image alt="" src={Pistao} width={22} height={22} priority />
          </span>
          <span className="brandmark-word">
            Apex<b>Specs</b>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Principal" id="site-nav">
          {links.map((l, i) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className="site-nav-link"
                aria-current={active ? "page" : undefined}
                style={{ "--i": i } as React.CSSProperties}
                onClick={() => setMenuFor(null)}
              >
                <span className="site-nav-index mono">0{i + 1}</span>
                {l.label}
                {l.href === "/comparar" && list.length > 0 && (
                  <span className="site-nav-badge" aria-label={`${list.length} selecionados`}>
                    {list.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="site-actions">
          <button type="button" className="search-trigger" onClick={openPalette} aria-label="Buscar veículos (Ctrl+K)">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span className="search-trigger-label">Buscar</span>
            <kbd>⌘K</kbd>
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuFor(menuOpen ? null : pathname)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" />
    </header>
  );
}
