import Image from "next/image";
import type { Vehicle } from "@/data/types";
import { brandName } from "@/data/catalog";
import CarRender from "./CarRender";

/** Aerofólio fixo nas versões focadas em pista. */
export const hasWing = (v: Vehicle) => /GT3|GT4|\bRS\b|STO|Black Series|\bCS\b/.test(v.model);

/**
 * Exibe a fotografia principal do veículo ou, na falta dela,
 * o render de estúdio vetorial na cor de pintura cadastrada.
 */
export default function VehicleVisual({
  vehicle,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
  className = "",
  paint,
  showTag = true,
}: {
  vehicle: Vehicle;
  sizes?: string;
  priority?: boolean;
  className?: string;
  paint?: string;
  showTag?: boolean;
}) {
  const photo = vehicle.slides.find((s) => s.src)?.src;
  const name = `${brandName(vehicle.brand)} ${vehicle.model}`;
  const color = paint ?? vehicle.paint;

  return (
    <div className={`stage ${className}`} style={{ "--paint": color } as React.CSSProperties}>
      {photo ? (
        <div className="stage-photo">
          <Image src={photo} alt={vehicle.slides[0]?.alt ?? name} fill sizes={sizes} priority={priority} placeholder="blur" />
        </div>
      ) : (
        <>
          <div className="stage-car">
            <CarRender body={vehicle.body} paint={color} wing={hasWing(vehicle)} label={`Render de estúdio ilustrativo do ${name}`} />
          </div>
          {showTag && <span className="stage-tag">Render ilustrativo</span>}
        </>
      )}
    </div>
  );
}
