import Link from "next/link";
import type { Vehicle } from "@/data/types";
import { brandName, fmt, powertrainLabels } from "@/data/catalog";
import VehicleVisual from "../render/VehicleVisual";
import CompareToggle from "../compare/CompareToggle";
import "./car.css";

export const vehicleHref = (v: Vehicle) => `/veiculos/${v.slug}`;

/**
 * Cartão de veículo: palco com foto/render, inclinação 3D e luz que segue o cursor.
 * `layout="row"` gera a versão em lista do catálogo.
 */
export function VehicleCard({
  vehicle,
  priority = false,
  layout = "card",
  index,
  className = "",
}: {
  vehicle: Vehicle;
  priority?: boolean;
  layout?: "card" | "row";
  index?: number;
  className?: string;
}) {
  const name = `${brandName(vehicle.brand)} ${vehicle.model}`;
  const stats = [
    { label: "Potência", value: fmt.int(vehicle.performance.powerCv), unit: "cv" },
    { label: "0–100", value: fmt.dec(vehicle.performance.zeroToHundred), unit: "s" },
    {
      label: "Vel. máx.",
      value: `${vehicle.performance.topSpeedIsMinimum ? ">" : ""}${fmt.int(vehicle.performance.topSpeed)}`,
      unit: "km/h",
    },
  ];

  return (
    <article className={`vcard vcard--${layout} ${className}`} data-tilt="5" data-spot data-stage>
      <div className="vcard-tilt">
        <div className="vcard-media">
          <VehicleVisual
            vehicle={vehicle}
            priority={priority}
            sizes={layout === "row" ? "(min-width: 900px) 30vw, 100vw" : "(min-width: 1200px) 33vw, (min-width: 700px) 50vw, 100vw"}
          />
          {typeof index === "number" && <span className="vcard-index mono">{String(index + 1).padStart(2, "0")}</span>}
          <div className="vcard-compare">
            <CompareToggle slug={vehicle.slug} name={name} />
          </div>
        </div>

        <div className="vcard-body">
          <div className="vcard-title">
            <p className="eyebrow eyebrow--signal">{brandName(vehicle.brand)}</p>
            <h3 className="vcard-model">
              <Link href={vehicleHref(vehicle)} className="vcard-link">
                {vehicle.model}
              </Link>
            </h3>
            <p className="vcard-subtitle">
              {vehicle.generation} · {vehicle.year} · {powertrainLabels[vehicle.powertrain]}
            </p>
          </div>

          <dl className="vcard-stats">
            {stats.map((s) => (
              <div key={s.label} className="vcard-stat">
                <dt>{s.label}</dt>
                <dd>
                  <span className="vcard-stat-value">{s.value}</span>
                  <span className="vcard-stat-unit">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <span className="vcard-cta mono" aria-hidden="true">
            Ver ficha <span>→</span>
          </span>
        </div>
      </div>
    </article>
  );
}
