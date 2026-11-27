/**
 * Catálogo ApexSpecs.
 *
 * Para adicionar um veículo: inclua um objeto `Vehicle` no arquivo da marca.
 * Para adicionar uma marca: crie `src/data/catalog/<marca>.ts`, registre-a em
 * `brands` e no array `vehicles` abaixo, e adicione o id em `BrandId` (types.ts).
 *
 * Os números seguem dados divulgados publicamente pelos fabricantes no lançamento
 * de cada versão e podem variar conforme mercado, homologação e opcionais.
 */
import type { Brand, BrandId, Powertrain, Vehicle } from "../types";
import { porsche } from "./porsche";
import { bmw } from "./bmw";
import { mercedes } from "./mercedes";
import { ferrari } from "./ferrari";
import { mclaren } from "./mclaren";
import { lamborghini } from "./lamborghini";

export const brands: Brand[] = [
  {
    id: "porsche",
    name: "Porsche",
    country: "Alemanha",
    founded: 1931,
    accent: "#c9a45c",
    motto: "There is no substitute.",
    description:
      "De Zuffenhausen, a Porsche refina há décadas a ideia do esportivo utilizável: motores boxer, equilíbrio e uma herança de competição incomparável.",
  },
  {
    id: "bmw",
    name: "BMW",
    country: "Alemanha",
    founded: 1972,
    accent: "#2b6fb6",
    motto: "The most powerful letter in the world.",
    description:
      "A divisão M nasceu nas pistas e transformou sedãs e cupês em máquinas de precisão, com o seis em linha como assinatura.",
  },
  {
    id: "mercedes-amg",
    name: "Mercedes-AMG",
    country: "Alemanha",
    founded: 1967,
    accent: "#00a19b",
    motto: "One man, one engine.",
    description:
      "Em Affalterbach, motores são montados à mão por um único técnico. A AMG une luxo, torque abundante e caráter de competição.",
  },
  {
    id: "ferrari",
    name: "Ferrari",
    country: "Itália",
    founded: 1947,
    accent: "#e10600",
    motto: "Racing is in our DNA.",
    description:
      "Maranello traduz décadas de Fórmula 1 em carros de rua, do V12 aspirado dianteiro aos novos híbridos de motor central.",
  },
  {
    id: "mclaren",
    name: "McLaren",
    country: "Reino Unido",
    founded: 1985,
    accent: "#ff8000",
    motto: "Lightweight by design.",
    description:
      "Em Woking, a McLaren constrói cada carro ao redor de um monocoque de fibra de carbono, com a leveza como princípio de engenharia.",
  },
  {
    id: "lamborghini",
    name: "Lamborghini",
    country: "Itália",
    founded: 1963,
    accent: "#d4af37",
    motto: "Expect the unexpected.",
    description:
      "De Sant'Agata Bolognese, a Lamborghini combina design extremo e motores de grande cilindrada — agora rumo à eletrificação.",
  },
];

export const vehicles: Vehicle[] = [
  ...porsche,
  ...bmw,
  ...mercedes,
  ...ferrari,
  ...mclaren,
  ...lamborghini,
];

const bySlug = new Map(vehicles.map((v) => [v.slug, v]));
const byBrand = new Map(brands.map((b) => [b.id, b]));

export const getVehicle = (slug: string) => bySlug.get(slug);
export const getBrand = (id: BrandId | string) => byBrand.get(id as BrandId);
export const brandName = (id: BrandId) => byBrand.get(id)?.name ?? id;
export const vehiclesByBrand = (id: BrandId) => vehicles.filter((v) => v.brand === id);
export const featuredVehicles = () => vehicles.filter((v) => v.featured);

/** Outras versões e gerações da mesma família. */
export const familyOf = (vehicle: Vehicle) =>
  vehicles.filter((v) => v.family === vehicle.family && v.brand === vehicle.brand && v.slug !== vehicle.slug);

/** Rivais próximos em potência, de outras marcas. */
export const rivalsOf = (vehicle: Vehicle, count = 3) =>
  vehicles
    .filter((v) => v.brand !== vehicle.brand)
    .sort(
      (a, b) =>
        Math.abs(a.performance.powerCv - vehicle.performance.powerCv) -
        Math.abs(b.performance.powerCv - vehicle.performance.powerCv),
    )
    .slice(0, count);

export const powertrainLabels: Record<Powertrain, string> = {
  aspirado: "Aspirado",
  turbo: "Turbo",
  hibrido: "Híbrido",
  eletrico: "Elétrico",
};

export const drivetrainLabels = { RWD: "Traseira", AWD: "Integral" } as const;

export const bodyLabels = {
  "rear-coupe": "Cupê · motor traseiro",
  "front-coupe": "Cupê · motor dianteiro",
  "mid-coupe": "Cupê · motor central",
  sedan: "Sedã",
  suv: "SUV",
  hyper: "Hipercarro",
} as const;

const nf = new Intl.NumberFormat("pt-BR");
const nf1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

export const fmt = {
  int: (n: number) => nf.format(n),
  dec: (n: number) => nf1.format(n),
  power: (v: Vehicle) => `${nf.format(v.performance.powerCv)} cv`,
  torque: (v: Vehicle) => (v.performance.torqueNm ? `${nf.format(v.performance.torqueNm)} N·m` : "—"),
  accel: (v: Vehicle) => `${nf1.format(v.performance.zeroToHundred)} s`,
  top: (v: Vehicle) => `${v.performance.topSpeedIsMinimum ? ">" : ""}${nf.format(v.performance.topSpeed)} km/h`,
  displacement: (v: Vehicle) => (v.engine.displacement ? `${nf1.format(v.engine.displacement)} L` : "—"),
};

/** Faixas do catálogo, usadas para normalizar barras e gráficos. */
export const ranges = (() => {
  const p = vehicles.map((v) => v.performance);
  const torques = p.map((x) => x.torqueNm).filter((x): x is number => x !== null);
  return {
    power: { min: Math.min(...p.map((x) => x.powerCv)), max: Math.max(...p.map((x) => x.powerCv)) },
    torque: { min: Math.min(...torques), max: Math.max(...torques) },
    accel: { min: Math.min(...p.map((x) => x.zeroToHundred)), max: Math.max(...p.map((x) => x.zeroToHundred)) },
    top: { min: Math.min(...p.map((x) => x.topSpeed)), max: Math.max(...p.map((x) => x.topSpeed)) },
  };
})();

/** Normaliza para 0–1 (com piso de 8% para manter barras visíveis). */
export function score(metric: keyof typeof ranges, v: Vehicle): number {
  const r = ranges[metric];
  const raw =
    metric === "power"
      ? v.performance.powerCv
      : metric === "torque"
        ? (v.performance.torqueNm ?? r.min)
        : metric === "accel"
          ? v.performance.zeroToHundred
          : v.performance.topSpeed;
  let t = (raw - r.min) / (r.max - r.min || 1);
  if (metric === "accel") t = 1 - t; // menor é melhor
  return 0.08 + t * 0.92;
}

/** Posição do veículo no catálogo para uma métrica (1 = melhor). */
export function rank(metric: "power" | "accel" | "top", v: Vehicle) {
  const key = (x: Vehicle) =>
    metric === "power" ? -x.performance.powerCv : metric === "accel" ? x.performance.zeroToHundred : -x.performance.topSpeed;
  const sorted = [...vehicles].sort((a, b) => key(a) - key(b));
  return sorted.findIndex((x) => key(x) === key(v)) + 1;
}

export type { Vehicle, Brand, BrandId };
