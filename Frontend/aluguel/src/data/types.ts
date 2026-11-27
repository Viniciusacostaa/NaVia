import type { StaticImageData } from "next/image";

/** Silhueta usada pelo render de estúdio quando não há fotografia. */
export type BodyStyle = "rear-coupe" | "front-coupe" | "mid-coupe" | "sedan" | "suv" | "hyper";

/** Arquitetura do motor — controla o diagrama técnico gerado. */
export type EngineLayout =
  | "flat-6"
  | "inline-6"
  | "inline-4"
  | "v6"
  | "v8"
  | "v10"
  | "v12"
  | "electric";

export type Powertrain = "aspirado" | "turbo" | "hibrido" | "eletrico";
export type Drivetrain = "RWD" | "AWD";

export interface VehicleSlide {
  src: StaticImageData | null;
  alt: string;
  placeholderLabel?: string;
}

export interface VehicleEngine {
  architecture: string;
  layout: EngineLayout;
  /** Cilindrada em litros. `null` para elétricos. */
  displacement: number | null;
  induction: string;
  description: string[];
  blueprint: StaticImageData | null;
}

export interface VehiclePerformance {
  /** Potência máxima (sistema, quando híbrido) em cv. */
  powerCv: number;
  /** Torque máximo em N·m — `null` quando o fabricante não divulga um valor único. */
  torqueNm: number | null;
  /** 0–100 km/h em segundos. */
  zeroToHundred: number;
  /** Velocidade máxima em km/h. */
  topSpeed: number;
  /** Indica que a velocidade máxima é "acima de" (ex.: >340). */
  topSpeedIsMinimum?: boolean;
}

export interface Vehicle {
  slug: string;
  brand: BrandId;
  model: string;
  /** Família de modelos (agrupa versões e gerações). */
  family: string;
  generation: string;
  year: number;
  tagline: string;
  introduction: string;
  body: BodyStyle;
  powertrain: Powertrain;
  drivetrain: Drivetrain;
  transmission: string;
  performance: VehiclePerformance;
  engine: VehicleEngine;
  /** Cor de pintura usada no render de estúdio. */
  paint: string;
  slides: VehicleSlide[];
  highlights: string[];
  featured?: boolean;
}

export type BrandId = "porsche" | "bmw" | "mercedes-amg" | "ferrari" | "mclaren" | "lamborghini";

export interface Brand {
  id: BrandId;
  name: string;
  country: string;
  founded: number;
  /** Cor de destaque da marca, usada em detalhes de interface. */
  accent: string;
  motto: string;
  description: string;
}
