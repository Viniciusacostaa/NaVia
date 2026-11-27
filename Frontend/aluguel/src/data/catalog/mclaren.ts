import type { Vehicle } from "../types";

export const mclaren: Vehicle[] = [
  {
    slug: "mclaren-750s",
    brand: "mclaren",
    model: "750S",
    family: "Super Series",
    generation: "750S",
    year: 2023,
    tagline: "Leveza como princípio de engenharia.",
    introduction:
      "Evolução do 720S, o 750S refina a fórmula McLaren: monocoque de carbono, V8 biturbo central e uma relação peso-potência excepcional.",
    body: "mid-coupe",
    powertrain: "turbo",
    drivetrain: "RWD",
    transmission: "SSG de 7 marchas",
    performance: { powerCv: 750, torqueNm: 800, zeroToHundred: 2.8, topSpeed: 332 },
    paint: "#ff8000",
    slides: [],
    highlights: [
      "Monocoque Monocage II em fibra de carbono",
      "Suspensão hidráulica interligada Proactive Chassis Control",
      "Versão Spider com capota rígida retrátil",
    ],
    engine: {
      architecture: "V8 biturbo M840T",
      layout: "v8",
      displacement: 4.0,
      induction: "Biturbo",
      blueprint: null,
      description: [
        "O V8 de 4,0 litros com virabrequim plano é montado baixo, atrás do cockpit, o que favorece a distribuição de massa e o centro de gravidade.",
        "Os dois turbocompressores de rolamento duplo garantem resposta rápida e uma subida de giro intensa até o limite.",
      ],
    },
  },
  {
    slug: "mclaren-artura",
    brand: "mclaren",
    model: "Artura",
    family: "Artura",
    generation: "MCLA",
    year: 2022,
    tagline: "O híbrido de alto desempenho da nova era.",
    introduction:
      "Primeiro McLaren híbrido de série com nova arquitetura de carbono, combinando um V6 biturbo compacto com um motor elétrico axial.",
    body: "mid-coupe",
    powertrain: "hibrido",
    drivetrain: "RWD",
    transmission: "DCT de 8 marchas",
    performance: { powerCv: 680, torqueNm: 720, zeroToHundred: 3.0, topSpeed: 330 },
    paint: "#2c8a8a",
    slides: [],
    highlights: [
      "Plataforma MCLA desenvolvida para híbridos",
      "Motor elétrico de fluxo axial integrado ao câmbio",
      "Modo elétrico para circulação urbana",
    ],
    engine: {
      architecture: "V6 120° biturbo + motor elétrico",
      layout: "v6",
      displacement: 3.0,
      induction: "Biturbo (hot-V) + E-motor axial",
      blueprint: null,
      description: [
        "O V6 de 3,0 litros com ângulo de 120° posiciona as turbinas entre as bancadas, resultando em um motor compacto e leve.",
        "O motor elétrico axial, de alta densidade de potência, fica dentro da carcaça da transmissão e complementa o torque nas saídas de curva.",
      ],
    },
  },
];
