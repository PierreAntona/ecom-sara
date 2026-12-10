import type { ReactNode } from "react";
import type { FabricGround, FabricMotif } from "@/lib/customization";
import type { FabricLook } from "@/lib/types";

/**
 * Motifs de tissu dessinés pour l'aperçu, volontairement schématiques (aplats, peu de
 * détails). Coordonnées en cm : le motif garde sa taille réelle quelle que soit la
 * pièce (`scale` = unités SVG par cm). Chaque motif tient dans un carreau de `size` cm
 * qui se raccorde à ses voisins sans couture. Trois couches : couleur de fond, fond à
 * motif facultatif (vichy, rayures, pois : carreau de GRID cm), motif principal (son
 * carreau est ajusté à un multiple de GRID pour que les deux couches se raccordent).
 */
const GRID = 1.2;
type Colors = { bg: string; c: string; a: string };
type Motif = { size: number; draw: (k: Colors) => ReactNode };

/** Fleur à cinq pétales ronds. */
const flower = (cx: number, cy: number, r: number, petals: string, heart: string, turn = 0) => (
  <g transform={`rotate(${turn} ${cx} ${cy})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const t = ((i * 72 - 90) * Math.PI) / 180;
      return <circle key={i} cx={cx + Math.cos(t) * r * 0.55} cy={cy + Math.sin(t) * r * 0.55} r={r * 0.45} fill={petals} />;
    })}
    <circle cx={cx} cy={cy} r={r * 0.3} fill={heart} />
  </g>
);

/** Feuille en amande, orientée de `turn` degrés. */
const leaf = (cx: number, cy: number, len: number, color: string, turn: number) => (
  <ellipse cx={cx} cy={cy} rx={len / 2} ry={len / 5} fill={color} transform={`rotate(${turn} ${cx} ${cy})`} />
);

const cherries = (x: number, y: number, k: Colors) => (
  <g>
    <path d={`M${x + 0.05} ${y + 0.75} Q${x + 0.1} ${y + 0.2} ${x + 0.32} ${y} M${x + 0.47} ${y + 0.8} Q${x + 0.42} ${y + 0.3} ${x + 0.32} ${y}`} stroke={k.a} strokeWidth={0.05} fill="none" />
    {leaf(x + 0.48, y + 0.06, 0.32, k.a, -20)}
    <circle cx={x + 0.05} cy={y + 0.85} r={0.19} fill={k.c} />
    <circle cx={x + 0.47} cy={y + 0.9} r={0.19} fill={k.c} />
  </g>
);

const strawberry = (x: number, y: number, s: number, k: Colors, turn: number) => (
  <g transform={`rotate(${turn} ${x} ${y})`}>
    <path
      d={`M${x} ${y + s * 0.6} C${x - s * 0.6} ${y + s * 0.1} ${x - s * 0.5} ${y - s * 0.38} ${x} ${y - s * 0.3} C${x + s * 0.5} ${y - s * 0.38} ${x + s * 0.6} ${y + s * 0.1} ${x} ${y + s * 0.6} Z`}
      fill={k.c}
    />
    {leaf(x - s * 0.15, y - s * 0.34, s * 0.4, k.a, -25)}
    {leaf(x + s * 0.15, y - s * 0.34, s * 0.4, k.a, 25)}
    {[
      [-0.15, 0],
      [0.15, 0],
      [0, 0.22],
    ].map(([dx, dy], i) => (
      <circle key={i} cx={x + dx * s} cy={y + dy * s} r={s * 0.04} fill={k.bg} />
    ))}
  </g>
);

const MOTIFS: Record<FabricMotif, Motif> = {
  plain: { size: GRID, draw: () => null },
  dots: {
    size: 1.2,
    draw: (k) => (
      <>
        <circle cx={0.3} cy={0.3} r={0.13} fill={k.c} />
        <circle cx={0.9} cy={0.9} r={0.13} fill={k.c} />
      </>
    ),
  },
  stripes: {
    size: 1.2,
    draw: (k) => (
      <>
        <rect x={0} y={0} width={0.5} height={1.2} fill={k.c} />
        <rect x={0.8} y={0} width={0.08} height={1.2} fill={k.a} />
      </>
    ),
  },
  gingham: {
    size: 1.2,
    draw: (k) => (
      <>
        <rect x={0} y={0} width={0.6} height={1.2} fill={k.c} opacity={0.5} />
        <rect x={0} y={0} width={1.2} height={0.6} fill={k.c} opacity={0.5} />
      </>
    ),
  },
  plaid: {
    size: 3,
    draw: (k) => (
      <>
        <rect x={0} y={0} width={1} height={3} fill={k.c} opacity={0.5} />
        <rect x={0} y={0} width={3} height={1} fill={k.c} opacity={0.5} />
        <rect x={1.6} y={0} width={0.4} height={3} fill={k.a} opacity={0.55} />
        <rect x={0} y={1.6} width={3} height={0.4} fill={k.a} opacity={0.55} />
        <rect x={2.45} y={0} width={0.08} height={3} fill={k.c} />
        <rect x={0} y={2.45} width={3} height={0.08} fill={k.c} />
      </>
    ),
  },
  smallFlowers: {
    size: 2,
    draw: (k) => (
      <>
        {flower(0.5, 0.5, 0.42, k.c, k.a)}
        {flower(1.5, 1.5, 0.42, k.c, k.a, 36)}
        <circle cx={1.5} cy={0.5} r={0.07} fill={k.a} />
        <circle cx={0.5} cy={1.5} r={0.07} fill={k.a} />
      </>
    ),
  },
  flowers: {
    size: 4,
    draw: (k) => (
      <>
        {leaf(1.75, 1.45, 0.8, k.a, 25)}
        {leaf(0.55, 1.75, 0.7, k.a, -50)}
        {leaf(3.05, 3.65, 0.8, k.a, -20)}
        {leaf(2.05, 2.75, 0.7, k.a, 40)}
        {flower(1.05, 1.15, 0.8, k.c, k.bg)}
        {flower(2.9, 2.85, 0.8, k.c, k.bg, 30)}
        {flower(3.2, 0.8, 0.38, k.c, k.bg, 12)}
        {flower(0.8, 3.2, 0.38, k.c, k.bg, 50)}
      </>
    ),
  },
  toile: {
    size: 4,
    draw: (k) => (
      <g fill="none" stroke={k.c} strokeWidth={0.06} strokeLinecap="round">
        <path d="M0.3 3.7 C1 3 1.3 2.1 2.2 1.3 S3.3 0.5 3.7 0.3" />
        <path d="M1.05 2.75 q-0.5 -0.1 -0.7 -0.5 q0.5 0 0.7 0.5 M1.6 1.95 q0.1 -0.5 0.5 -0.7 q0 0.5 -0.5 0.7 M2.6 1.05 q-0.45 -0.2 -0.55 -0.6 q0.45 0.1 0.55 0.6" />
        <circle cx={3} cy={2.9} r={0.38} />
        <path d="M3 2.52 v-0.3 M3.38 2.9 h0.3 M3 3.28 v0.3 M2.62 2.9 h-0.3 M3.27 2.63 l0.2 -0.2 M3.27 3.17 l0.2 0.2 M2.73 3.17 l-0.2 0.2 M2.73 2.63 l-0.2 -0.2" />
        <circle cx={0.8} cy={0.8} r={0.16} />
      </g>
    ),
  },
  cherries: {
    size: 2.4,
    draw: (k) => (
      <>
        {cherries(0.35, 0.15, k)}
        {cherries(1.55, 1.3, k)}
      </>
    ),
  },
  strawberries: {
    size: 2.4,
    draw: (k) => (
      <>
        {strawberry(0.65, 0.7, 0.75, k, -15)}
        {strawberry(1.8, 1.8, 0.75, k, 20)}
      </>
    ),
  },
};

/** Un carreau (GRID cm) de fond à motif. */
function groundCell(motif: Exclude<FabricGround, "plain">, color: string) {
  switch (motif) {
    case "gingham":
      return (
        <>
          <rect width={GRID / 2} height={GRID} fill={color} opacity={0.5} />
          <rect width={GRID} height={GRID / 2} fill={color} opacity={0.5} />
        </>
      );
    case "stripes":
      return <rect width={GRID * 0.4} height={GRID} fill={color} />;
    case "dots":
      return (
        <>
          <circle cx={GRID / 4} cy={GRID / 4} r={0.09} fill={color} />
          <circle cx={(GRID * 3) / 4} cy={(GRID * 3) / 4} r={0.09} fill={color} />
        </>
      );
  }
}

/** `<pattern>` d'un tissu : couleur de fond, fond à motif, puis le motif principal répété. */
export function FabricPattern({ id, look, scale }: { id: string; look: FabricLook; scale: number }) {
  const motif = MOTIFS[look.motif];
  const cells = Math.max(1, Math.round(motif.size / GRID));
  const tile = cells * GRID;
  const k = { bg: look.background, c: look.color, a: look.accent ?? look.color };
  const ground = look.ground;
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={tile} height={tile} patternTransform={`scale(${scale})`}>
      <rect width={tile} height={tile} fill={k.bg} />
      {ground &&
        Array.from({ length: cells * cells }, (_, n) => (
          <g key={n} transform={`translate(${(n % cells) * GRID} ${Math.floor(n / cells) * GRID})`}>
            {groundCell(ground.motif, ground.color)}
          </g>
        ))}
      <g transform={tile === motif.size ? undefined : `scale(${tile / motif.size})`}>{motif.draw(k)}</g>
    </pattern>
  );
}
