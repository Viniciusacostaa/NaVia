"use client";

import { useState } from "react";
import type { BodyStyle } from "@/data/types";
import CarRender from "../render/CarRender";

const presets = [
  { name: "Preto profundo", hex: "#15161a" },
  { name: "Prata metálico", hex: "#a9b0b8" },
  { name: "Branco giz", hex: "#e8e6df" },
  { name: "Vermelho corsa", hex: "#c8102e" },
  { name: "Azul elétrico", hex: "#2d6cdf" },
  { name: "Verde pista", hex: "#2f8f5b" },
];

/** Estúdio de pintura: troca a cor do render ilustrativo em tempo real. */
export default function PaintStudio({ body, paint, wing, name }: { body: BodyStyle; paint: string; wing: boolean; name: string }) {
  const swatches = [{ name: "Cor de destaque", hex: paint }, ...presets.filter((p) => p.hex !== paint)];
  const [color, setColor] = useState(paint);
  const current = swatches.find((s) => s.hex === color)?.name;

  return (
    <div className="studio stage" style={{ "--paint": color } as React.CSSProperties} data-stage>
      <div className="studio-car">
        <CarRender body={body} paint={color} wing={wing} label={`Render de estúdio ilustrativo do ${name}`} />
      </div>
      <span className="stage-tag">Render ilustrativo · sem foto oficial</span>
      <div className="studio-swatches" role="radiogroup" aria-label="Cor da pintura">
        {swatches.map((s) => (
          <button
            key={s.hex}
            type="button"
            role="radio"
            aria-checked={s.hex === color}
            aria-label={s.name}
            title={s.name}
            className="studio-swatch"
            style={{ background: s.hex }}
            onClick={() => setColor(s.hex)}
          />
        ))}
        <span className="studio-swatch-name mono" aria-live="polite">
          {current}
        </span>
      </div>
    </div>
  );
}
