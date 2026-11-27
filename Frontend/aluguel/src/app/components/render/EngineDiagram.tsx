import type { EngineLayout } from "@/data/types";

/**
 * Diagrama esquemático (vista superior) da arquitetura do motor.
 * Os cilindros pulsam em sequência para sugerir o ciclo de combustão — puramente ilustrativo.
 */
const layouts: Record<Exclude<EngineLayout, "electric">, { banks: number; perBank: number; angle: number; label: string }> = {
  "inline-4": { banks: 1, perBank: 4, angle: 0, label: "4 cilindros em linha" },
  "inline-6": { banks: 1, perBank: 6, angle: 0, label: "6 cilindros em linha" },
  "flat-6": { banks: 2, perBank: 3, angle: 180, label: "Boxer · 180°" },
  v6: { banks: 2, perBank: 3, angle: 120, label: "V6" },
  v8: { banks: 2, perBank: 4, angle: 90, label: "V8 · 90°" },
  v10: { banks: 2, perBank: 5, angle: 90, label: "V10" },
  v12: { banks: 2, perBank: 6, angle: 65, label: "V12" },
};

export default function EngineDiagram({ layout, title }: { layout: EngineLayout; title: string }) {
  const W = 560;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;

  if (layout === "electric") {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="engine-diagram" role="img" aria-label={`Diagrama ilustrativo: ${title}`}>
        <Grid W={W} H={H} />
        <rect x={150} y={120} width={260} height={120} rx={8} className="ed-block" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={162 + i * 31} y={132} width={24} height={96} rx={3} className="ed-cell" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
        {[70, 490].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={cy} r={42} className="ed-block" />
            <circle cx={x} cy={cy} r={26} className="ed-cyl" style={{ animationDelay: `${i * 400}ms` }} />
            <line x1={x + (i ? -42 : 42)} y1={cy} x2={i ? 410 : 150} y2={cy} className="ed-line" />
          </g>
        ))}
        <text x={cx} y={290} textAnchor="middle" className="ed-label">BATERIA · 800 V</text>
        <text x={70} y={250} textAnchor="middle" className="ed-label">MOTOR DIANT.</text>
        <text x={490} y={250} textAnchor="middle" className="ed-label">MOTOR TRAS.</text>
      </svg>
    );
  }

  const cfg = layouts[layout];
  const bore = cfg.perBank > 5 ? 30 : cfg.perBank > 4 ? 34 : 38;
  const pitch = bore * 2 + 10;
  const len = pitch * cfg.perBank;
  const x0 = cx - len / 2 + pitch / 2;
  const spread = cfg.banks === 1 ? 0 : cfg.angle >= 180 ? 92 : 30 + (cfg.angle / 180) * 70;
  const order = (b: number, i: number) => (b * 3 + i * 2) % (cfg.banks * cfg.perBank);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="engine-diagram" role="img" aria-label={`Diagrama ilustrativo: ${title}`}>
      <Grid W={W} H={H} />
      {/* virabrequim */}
      <line x1={x0 - pitch / 2 - 20} y1={cy} x2={x0 + len - pitch / 2 + 20} y2={cy} className="ed-crank" />
      {Array.from({ length: cfg.banks }, (_, b) => {
        const dir = cfg.banks === 1 ? 0 : b === 0 ? -1 : 1;
        const y = cy + dir * spread;
        return (
          <g key={b}>
            <rect x={x0 - pitch / 2 + 4} y={y - bore - 10} width={len - 8} height={bore * 2 + 20} rx={10} className="ed-block" />
            {Array.from({ length: cfg.perBank }, (_, i) => {
              const x = x0 + i * pitch + (cfg.banks === 2 && b === 1 && cfg.angle < 180 ? pitch * 0.12 : 0);
              return (
                <g key={i}>
                  {dir !== 0 && <line x1={x} y1={cy} x2={x} y2={y} className="ed-line" />}
                  <circle cx={x} cy={y} r={bore} className="ed-cyl" style={{ animationDelay: `${order(b, i) * 140}ms` }} />
                  <circle cx={x} cy={y} r={bore * 0.35} className="ed-piston" />
                </g>
              );
            })}
          </g>
        );
      })}
      {(layout === "v6" || layout === "v8") && cfg.angle <= 120 && (
        <g className="ed-turbo">
          <circle cx={x0 - pitch / 2 - 40} cy={cy - 24} r={16} />
          <circle cx={x0 - pitch / 2 - 40} cy={cy + 24} r={16} />
        </g>
      )}
      <text x={24} y={H - 22} className="ed-label">{cfg.label.toUpperCase()}</text>
      <text x={W - 24} y={H - 22} textAnchor="end" className="ed-label">VISTA SUPERIOR · ESQUEMÁTICO</text>
    </svg>
  );
}

function Grid({ W, H }: { W: number; H: number }) {
  return (
    <g className="ed-grid" aria-hidden="true">
      {Array.from({ length: Math.floor(W / 28) + 1 }, (_, i) => (
        <line key={`v${i}`} x1={i * 28} y1={0} x2={i * 28} y2={H} />
      ))}
      {Array.from({ length: Math.floor(H / 28) + 1 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 28} x2={W} y2={i * 28} />
      ))}
    </g>
  );
}
