import { useId } from "react";
import type { Ruffle } from "@/lib/customization";
import type { CustomShape, FabricLook } from "@/lib/types";
import { FabricPattern } from "./fabric-motifs";

type Pt = [number, number];

type Props = {
  shape: CustomShape;
  /** Proportions du livre : hauteur / largeur et épaisseur / largeur. */
  ratio: number;
  thicknessRatio: number;
  /** Largeur réelle du livre (cm) : règle l'échelle des motifs. */
  widthCm: number;
  /** Rendu des tissus (absents tant qu'ils ne sont pas choisis). */
  exterior?: FabricLook;
  lining?: FabricLook;
  ruffle: Ruffle;
  embroidery?: { text: string; color?: string };
  /** Couverture : vue de face (extérieur) ou dépliée côté doublure (intérieur). */
  view?: PreviewView;
  /** Description de l'aperçu pour les lecteurs d'écran. */
  label: string;
};

export type PreviewView = "exterior" | "interior";

const VIEW_W = 400;
const VIEW_H = 480;
const MARGIN = 14;
/** Les motifs sont dessinés un peu plus grands que nature : l'aperçu est petit. */
const MOTIF_ZOOM = 1.4;
/** Pochette : doublure visible au-dessus de la face avant, puis livre qui dépasse (en part de la hauteur). */
const POUCH_LIP = 0.1;
const POUCH_BOOK_OUT = 0.3;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Aperçu dessiné d'une pièce personnalisée, mis à jour à chaque choix. Schématique :
 * silhouette du modèle aux proportions du livre, tissus en motifs dessinés à l'échelle
 * (fabric-motifs.tsx), bordure froufrou festonnée, broderie sur une pièce unie cousue.
 * - Couverture : de face, dos du livre à gauche, coin replié montrant la doublure,
 *   froufrou tout autour.
 * - Couverture, intérieur : dépliée à plat, doublure au centre, pli du dos, rabats aux
 *   deux bouts (tissu extérieur replié vers l'intérieur).
 * - Pochette : à l'horizontale, ouverte sur le grand côté du haut (biais et nœud), le
 *   livre glissé couché dépasse ; froufrou sur les côtés et en bas.
 */
export function PiecePreview(props: Props) {
  const { shape, ratio, thicknessRatio, widthCm, exterior, lining, ruffle, embroidery, view = "exterior", label } = props;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const withRuffle = ruffle !== "none";
  const frill = withRuffle ? 24 : 0;
  const ruffleOffset = frill * 0.45;
  const scallop = frill * 0.55;
  const pouch = shape === "pouch";
  if (!pouch && view === "interior") return <CoverInside {...props} uid={uid} frill={frill} />;

  // Dimensions dessinées : la pièce tient dans le cadre, bordure comprise
  let w: number, h: number, x: number, y: number, spine = 0, realWidthCm: number;
  let viewH = VIEW_H;
  if (pouch) {
    // Le livre entre couché : la pochette est plus large que haute ; le cadre s'ajuste à sa hauteur
    const pr = clamp(1 / ratio + 0.05, 0.45, 1.05);
    const stack = 1 + POUCH_LIP + POUCH_BOOK_OUT;
    w = Math.min(VIEW_W - 2 * MARGIN - 2 * frill, (VIEW_H - 2 * MARGIN - frill) / (pr * stack));
    h = w * pr;
    viewH = Math.max(VIEW_W * 0.8, h * stack + frill + 2 * MARGIN);
    x = (VIEW_W - w) / 2;
    y = (viewH - (h * stack + frill)) / 2 + h * (POUCH_LIP + POUCH_BOOK_OUT);
    realWidthCm = widthCm * ratio;
  } else {
    const spineFactor = 0.55 * thicknessRatio;
    w = Math.min((VIEW_W - 2 * MARGIN - 2 * frill) / (1 + spineFactor), (VIEW_H - 2 * MARGIN - 2 * frill) / ratio);
    h = w * ratio;
    spine = w * spineFactor;
    x = (VIEW_W - w + spine) / 2;
    y = (VIEW_H - h) / 2;
    realWidthCm = widthCm;
  }
  // Unités SVG par cm : motifs proportionnels à la pièce, grossis pour rester lisibles
  const scale = clamp((MOTIF_ZOOM * w) / realWidthCm, 14, 56);

  const fill = (look?: FabricLook, id = "") => (look ? `url(#${uid}-${id})` : undefined);
  const extFill = fill(exterior, "ext");
  const linFill = fill(lining, "lin");
  const ruffleFill = ruffle === "lining" ? linFill : extFill;
  /** Biais et nœud de la pochette : tissu de la bordure, sinon la doublure. */
  const trimFill = withRuffle ? ruffleFill : linFill;
  const empty = (f?: string) => (f ? "" : "fill-surface stroke-control-border");
  const dash = (f?: string) => (f ? undefined : "6 5");

  // Face avant (sens horaire). Couverture : coin haut droit replié.
  const fold = pouch ? 0 : Math.min(w, h) * 0.24;
  const face: Pt[] = pouch
    ? [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ]
    : [
        [x, y],
        [x + w - fold, y],
        [x + w, y + fold],
        [x + w, y + h],
        [x, y + h],
      ];
  // Contour de la bordure. Pochette : bord haut caché derrière la face (froufrou sur trois côtés).
  const ruffleEdge: Pt[] = pouch
    ? [
        [x - ruffleOffset, y + 2 * scallop],
        [x + w + ruffleOffset, y + 2 * scallop],
        [x + w + ruffleOffset, y + h + ruffleOffset],
        [x - ruffleOffset, y + h + ruffleOffset],
      ]
    : offset(face, ruffleOffset);
  const binding = Math.max(6, h * 0.07);

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${viewH.toFixed(0)}`} role="img" aria-label={label} className="block h-auto w-full">
      <defs>
        {exterior && <FabricPattern id={`${uid}-ext`} look={exterior} scale={scale} />}
        {lining && <FabricPattern id={`${uid}-lin`} look={lining} scale={scale} />}
      </defs>

      {/* Pochette : paroi arrière vue de l'intérieur (doublure), livre glissé couché */}
      {pouch && (
        <g>
          <rect x={x} y={y - h * POUCH_LIP} width={w} height={h * (1 + POUCH_LIP)} fill={linFill} className={empty(linFill)} strokeDasharray={dash(linFill)} />
          <Book x={x + w * 0.1} y={y - h * (POUCH_LIP + POUCH_BOOK_OUT)} w={w * 0.76} h={h} depth={clamp((0.5 * thicknessRatio * w * 0.76) / ratio, 5, 26)} />
          <rect x={x} y={y - 10} width={w} height={10} className="fill-foreground/20" />
        </g>
      )}

      {/* Couverture : le dos du livre, en perspective */}
      {!pouch && spine > 0.5 && (
        <g>
          {[extFill ? "" : "fill-surface stroke-control-border", "fill-foreground/25"].map((cls, i) => (
            <polygon
              key={i}
              points={pts([
                [x - spine, y + spine * 0.35],
                [x, y],
                [x, y + h],
                [x - spine, y + h - spine * 0.35],
              ])}
              fill={i === 0 ? extFill : undefined}
              className={cls}
              strokeDasharray={i === 0 ? dash(extFill) : undefined}
            />
          ))}
        </g>
      )}

      {/* Bordure froufrou : festons froncés */}
      {withRuffle && (
        <g>
          <path d={scallopPath(ruffleEdge, scallop)} fill={ruffleFill} className={ruffleFill ? "" : "fill-highlight"} />
          <path d={scallopPath(ruffleEdge, scallop)} className="fill-foreground/10" />
          {gathers(ruffleEdge, scallop, ruffleOffset).map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-foreground/25" strokeWidth={1} />
          ))}
        </g>
      )}

      {/* Face avant, tissu extérieur, et couture */}
      <polygon points={pts(face)} fill={extFill} className={empty(extFill)} strokeDasharray={dash(extFill)} />
      <polygon points={pts(offset(face, -8))} fill="none" className="stroke-foreground/40" strokeWidth={1.2} strokeDasharray="5 4" />

      {/* Pochette : biais le long de l'ouverture, et nœud */}
      {pouch && (
        <g>
          <rect x={x} y={y} width={w} height={binding} fill={trimFill} className={empty(trimFill)} />
          <line x1={x} x2={x + w} y1={y + binding} y2={y + binding} className="stroke-foreground/25" strokeWidth={1} />
          <Bow cx={x + w / 2} cy={y + binding / 2} size={w * 0.085} fill={trimFill} />
        </g>
      )}

      {/* Couverture : coin replié, revers en doublure */}
      {fold > 0 && (
        <g>
          <polygon
            points={pts([
              [x + w - fold, y],
              [x + w, y + fold],
              [x + w - fold + 4, y + fold + 4],
            ])}
            className="fill-foreground/15"
          />
          <polygon
            points={pts([
              [x + w - fold, y],
              [x + w, y + fold],
              [x + w - fold, y + fold],
            ])}
            fill={linFill}
            className={linFill ? "stroke-foreground/30" : "fill-surface stroke-control-border"}
            strokeWidth={1}
          />
        </g>
      )}

      {embroidery && embroidery.text && <EmbroideryPatch cx={x + w / 2} cy={pouch ? y + h * 0.58 : y + h * 0.3} maxWidth={w * 0.72} {...embroidery} />}
    </svg>
  );
}

/** Broderie sur une petite pièce unie cousue (comme sur les pièces de l'atelier), dans la couleur du fil. */
function EmbroideryPatch({ cx, cy, maxWidth, text, color }: { cx: number; cy: number; maxWidth: number; text: string; color?: string }) {
  const chars = Math.max(3, [...text].length);
  const fontSize = clamp(Math.min(maxWidth / (chars * 0.5 + 1.4), 24), 10, 24);
  const pw = Math.min(maxWidth, fontSize * (chars * 0.5 + 1.4));
  const ph = fontSize * 2;
  // Fil très clair sur une pièce claire : fin contour pour rester visible
  const light = color ? luminance(color) > 0.55 : false;
  return (
    <g>
      <rect x={cx - pw / 2 + 2} y={cy - ph / 2 + 2} width={pw} height={ph} rx={2} className="fill-foreground/15" />
      <rect x={cx - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={2} className="fill-surface" />
      <rect x={cx - pw / 2 + 3} y={cy - ph / 2 + 3} width={pw - 6} height={ph - 6} rx={1} fill="none" className="stroke-foreground/35" strokeWidth={1} strokeDasharray="3 3" />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fill={color}
        className={`font-serif italic ${color ? (light ? "stroke-foreground/50" : "") : "fill-foreground/45"}`}
        strokeWidth={light ? 0.8 : 0}
        textLength={[...text].length > 4 ? Math.min(pw - fontSize, fontSize * chars * 0.5) : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {text}
      </text>
    </g>
  );
}

/** Nœud de la pochette : deux boucles, le nœud et deux pans. */
function Bow({ cx, cy, size: s, fill }: { cx: number; cy: number; size: number; fill?: string }) {
  const cls = fill ? "stroke-foreground/35" : "fill-surface stroke-control-border";
  return (
    <g fill={fill} className={cls} strokeWidth={1}>
      <path d={`M${cx} ${cy + s * 0.15} L${cx - s * 0.55} ${cy + s * 1.5} L${cx - s * 0.15} ${cy + s * 1.4} Z`} />
      <path d={`M${cx} ${cy + s * 0.15} L${cx + s * 0.6} ${cy + s * 1.35} L${cx + s * 0.2} ${cy + s * 1.45} Z`} />
      <path d={`M${cx} ${cy} C${cx - s * 0.5} ${cy - s * 0.9} ${cx - s * 1.4} ${cy - s * 0.6} ${cx - s * 1.2} ${cy + s * 0.1} C${cx - s * 1.05} ${cy + s * 0.55} ${cx - s * 0.4} ${cy + s * 0.3} ${cx} ${cy} Z`} />
      <path d={`M${cx} ${cy} C${cx + s * 0.5} ${cy - s * 0.9} ${cx + s * 1.4} ${cy - s * 0.6} ${cx + s * 1.2} ${cy + s * 0.1} C${cx + s * 1.05} ${cy + s * 0.55} ${cx + s * 0.4} ${cy + s * 0.3} ${cx} ${cy} Z`} />
      <rect x={cx - s * 0.2} y={cy - s * 0.22} width={s * 0.4} height={s * 0.44} rx={s * 0.12} />
    </g>
  );
}

/**
 * Livre glissé couché dans la pochette, vu un peu de dessus : plat avant toilé avec
 * étiquette de titre, dessus du bloc de pages entre les deux plats (son épaisseur suit
 * celle du livre), tranche de côté dans l'ombre.
 */
function Book({ x, y, w, h, depth: d }: { x: number; y: number; w: number; h: number; depth: number }) {
  const dx = d * 0.75;
  // Point du dessus : s le long du livre (0 → w), t vers l'arrière (0 = plat avant, 1 = plat arrière)
  const top = (s: number, t: number): Pt => [x + s + dx * t, y + d - d * t];
  const board = Math.max(1.5, d * 0.14);
  return (
    <g>
      {/* Tranche de côté */}
      <polygon
        points={pts([
          [x + w, y + d],
          [x + w + dx, y],
          [x + w + dx, y + h],
          [x + w, y + h + d],
        ])}
        className="fill-accent"
      />
      <polygon
        points={pts([
          [x + w, y + d],
          [x + w + dx, y],
          [x + w + dx, y + h],
          [x + w, y + h + d],
        ])}
        className="fill-foreground/35"
      />
      {/* Dessus : les deux plats et le bloc de pages entre eux */}
      <polygon points={pts([top(0, 0), top(0, 1), top(w, 1), top(w, 0)])} className="fill-accent" />
      <polygon points={pts([top(board, 0.16), top(board, 0.84), top(w - board, 0.84), top(w - board, 0.16)])} className="fill-surface" />
      {[0.33, 0.5, 0.67].map((t) => {
        const [a, b] = [top(board + 1, t), top(w - board - 1, t)];
        return <line key={t} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-foreground/15" strokeWidth={0.7} />;
      })}
      {/* Plat avant : toile, mors près du dos, étiquette de titre */}
      <rect x={x} y={y + d} width={w} height={h} rx={2} className="fill-accent" />
      <rect x={x} y={y + d} width={w} height={2} className="fill-accent-foreground/20" />
      <line x1={x + w * 0.07} x2={x + w * 0.07} y1={y + d + 2} y2={y + d + h} className="stroke-foreground/25" strokeWidth={1.2} />
      <rect x={x + w * 0.32} y={y + d + h * 0.08} width={w * 0.44} height={h * 0.14} rx={1.5} className="fill-surface/90 stroke-heading/30" strokeWidth={0.8} />
      {[0.42, 0.6].map((t, i) => (
        <rect key={t} x={x + w * (i ? 0.43 : 0.38)} y={y + d + h * (0.08 + 0.14 * t) - 1} width={w * (i ? 0.22 : 0.32)} height={2} rx={1} className="fill-heading/40" />
      ))}
    </g>
  );
}

/** Couverture dépliée, vue de l'intérieur : rabat, plat, dos, plat, rabat. */
function CoverInside({ ratio, thicknessRatio, widthCm, exterior, lining, ruffle, label, uid, frill }: Props & { uid: string; frill: number }) {
  const withRuffle = ruffle !== "none";
  const spineFactor = clamp(thicknessRatio, 0.04, 0.4);
  // Deux plats de la largeur du livre et le dos entre eux, tenus dans la largeur du cadre
  const w = Math.min((VIEW_W - 2 * MARGIN - 2 * frill) / (2 + spineFactor), (VIEW_H - 2 * MARGIN - 2 * frill) / ratio);
  const h = w * ratio;
  const spine = w * spineFactor;
  const total = 2 * w + spine;
  const viewH = Math.max(VIEW_W * 0.7, h + 2 * frill + 2 * MARGIN);
  const x = (VIEW_W - total) / 2;
  const y = (viewH - h) / 2;
  const flap = w * 0.34;
  const scale = clamp((MOTIF_ZOOM * w) / widthCm, 14, 56);

  const fill = (look?: FabricLook, id = "") => (look ? `url(#${uid}-${id})` : undefined);
  const extFill = fill(exterior, "ext");
  const linFill = fill(lining, "lin");
  const ruffleFill = ruffle === "lining" ? linFill : extFill;
  const empty = (f?: string) => (f ? "" : "fill-surface stroke-control-border");
  const outline: Pt[] = [
    [x, y],
    [x + total, y],
    [x + total, y + h],
    [x, y + h],
  ];

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${viewH.toFixed(0)}`} role="img" aria-label={label} className="block h-auto w-full">
      <defs>
        {exterior && <FabricPattern id={`${uid}-ext`} look={exterior} scale={scale} />}
        {lining && <FabricPattern id={`${uid}-lin`} look={lining} scale={scale} />}
      </defs>
      {withRuffle && (
        <g>
          <path d={scallopPath(offset(outline, frill * 0.45), frill * 0.55)} fill={ruffleFill} className={ruffleFill ? "" : "fill-highlight"} />
          <path d={scallopPath(offset(outline, frill * 0.45), frill * 0.55)} className="fill-foreground/10" />
          {gathers(offset(outline, frill * 0.45), frill * 0.55, frill * 0.45).map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-foreground/25" strokeWidth={1} />
          ))}
        </g>
      )}
      {/* Doublure */}
      <polygon points={pts(outline)} fill={linFill} className={empty(linFill)} strokeDasharray={linFill ? undefined : "6 5"} />
      {/* Dos : légère ombre et plis */}
      <rect x={x + w} y={y} width={spine} height={h} className="fill-foreground/10" />
      {[x + w, x + w + spine].map((sx) => (
        <line key={sx} x1={sx} x2={sx} y1={y} y2={y + h} className="stroke-foreground/45" strokeWidth={1.4} />
      ))}
      {/* Rabats, repliés vers l'intérieur : on voit le tissu extérieur, ombre sur leur bord */}
      {[
        [x, x + flap],
        [x + total - flap, x + total - flap],
      ].map(([fx, edge]) => (
        <g key={fx}>
          <rect x={fx} y={y} width={flap} height={h} fill={extFill} className={empty(extFill)} />
          <rect x={edge === fx ? fx - 5 : edge} y={y} width={5} height={h} className="fill-foreground/15" />
          <line x1={edge} x2={edge} y1={y} y2={y + h} className="stroke-foreground/35" strokeWidth={1} />
        </g>
      ))}
      <polygon points={pts(offset(outline, -8))} fill="none" className="stroke-foreground/40" strokeWidth={1.2} strokeDasharray="5 4" />
    </svg>
  );
}

const pts = (p: Pt[]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

/** Polygone convexe (sens horaire) décalé vers l'extérieur de `d` (vers l'intérieur si négatif). */
function offset(poly: Pt[], d: number): Pt[] {
  const n = poly.length;
  const lines = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // Normale extérieure d'un polygone parcouru en sens horaire (y vers le bas)
    const nx = (q[1] - p[1]) / len;
    const ny = -(q[0] - p[0]) / len;
    return { p: [p[0] + nx * d, p[1] + ny * d] as Pt, dir: [q[0] - p[0], q[1] - p[1]] as Pt };
  });
  return lines.map((l, i) => intersect(lines[(i - 1 + n) % n], l));
}

function intersect(a: { p: Pt; dir: Pt }, b: { p: Pt; dir: Pt }): Pt {
  const det = a.dir[0] * b.dir[1] - a.dir[1] * b.dir[0];
  if (Math.abs(det) < 1e-9) return b.p;
  const t = ((b.p[0] - a.p[0]) * b.dir[1] - (b.p[1] - a.p[1]) * b.dir[0]) / det;
  return [a.p[0] + a.dir[0] * t, a.p[1] + a.dir[1] * t];
}

/** Points de chaque côté, espacés d'environ deux rayons de feston. */
function edgePoints(poly: Pt[], r: number) {
  return poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (2 * r)));
    return Array.from({ length: n + 1 }, (_, k): Pt => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  });
}

/** Contour festonné : un demi-cercle vers l'extérieur entre deux points voisins. */
function scallopPath(poly: Pt[], r: number) {
  let d = `M${poly[0][0].toFixed(1)},${poly[0][1].toFixed(1)}`;
  for (const side of edgePoints(poly, r)) {
    for (let k = 1; k < side.length; k++) {
      const [a, b] = side[k - 1];
      const [c, e] = side[k];
      const rad = Math.hypot(c - a, e - b) / 2;
      d += ` A${rad.toFixed(1)},${rad.toFixed(1)} 0 0 1 ${c.toFixed(1)},${e.toFixed(1)}`;
    }
  }
  return `${d} Z`;
}

/** Plis de fronce : petits traits entre deux festons, jusqu'au bord de la face. */
function gathers(poly: Pt[], r: number, depth: number): [Pt, Pt][] {
  return edgePoints(poly, r).flatMap((side) => {
    const [p, q] = [side[0], side[side.length - 1]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (q[1] - p[1]) / len;
    const ny = -(q[0] - p[0]) / len;
    return side.slice(1, -1).map((s): [Pt, Pt] => [
      [s[0] + nx * r * 0.6, s[1] + ny * r * 0.6],
      [s[0] - nx * depth, s[1] - ny * depth],
    ]);
  });
}

/** Luminance relative d'une couleur #rrggbb (0 = noir, 1 = blanc). */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
