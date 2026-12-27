/** Line drawings for the year report. Vector, so they stay sharp in the PDF and add almost nothing to its size. */

type Star = [x: number, y: number, size: number];

/** Kept to the outer edge, where no page has text. */
const EDGE_STARS: Star[] = [
  [7, 7, 0.35], [23, 5, 0.25], [77, 4.5, 0.3], [97, 9, 0.35], [3.5, 24, 0.3], [101.5, 27, 0.25], [5, 47, 0.35],
  [100, 52, 0.3], [3.5, 71, 0.25], [101.5, 80, 0.35], [4.5, 104, 0.3], [100.5, 112, 0.25], [3.5, 133, 0.35],
  [101.5, 146, 0.3], [5, 163, 0.25], [99, 171, 0.35], [14, 183, 0.3], [71, 184, 0.25],
];
const EDGE_SPARKLES: Star[] = [
  [14, 11, 1.5], [90, 6, 1.3], [4.5, 36, 1.2], [100.5, 40, 1.5], [4.5, 57, 1.4], [100.5, 66, 1.2], [4.5, 149, 1.3],
  [100.5, 159, 1.4],
];
/** More of the sky, for the pages that are mostly empty. */
const OPEN_STARS: Star[] = [
  [31, 17, 0.3], [71, 15, 0.35], [20, 28, 0.25], [86, 24, 0.3], [16, 58, 0.3], [90, 64, 0.35], [13, 92, 0.25],
  [94, 122, 0.3], [18, 172, 0.35], [47, 178, 0.25], [84, 176, 0.3],
];
const OPEN_SPARKLES: Star[] = [[24, 22, 1.7], [82, 34, 1.5], [17, 104, 1.4], [89, 170, 1.6]];

const CRESCENT = "M 7.2 0.6 A 9.4 9.4 0 1 0 17.6 13.4 A 7.6 7.6 0 1 1 7.2 0.6 Z";

/** Stars over a whole page, drawn in millimetres. */
export function NightSky({ open }: { open: boolean }) {
  const stars = open ? [...EDGE_STARS, ...OPEN_STARS] : EDGE_STARS;
  const sparkles = open ? [...EDGE_SPARKLES, ...OPEN_SPARKLES] : EDGE_SPARKLES;
  return (
    <svg className="yr-sky" viewBox="0 0 105 187" aria-hidden="true">
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#f5eedc" opacity={0.75} />
      ))}
      {sparkles.map(([x, y, s]) => (
        <path
          key={`${x}-${y}`}
          d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`}
          fill="#d6b062"
        />
      ))}
    </svg>
  );
}

export function Crescent({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-3 0 21 20" aria-hidden="true">
      <path d={CRESCENT} fill="#d6b062" />
    </svg>
  );
}

/** A sealed letter: cream paper, gold edges, pink wax with a moon pressed into it. */
export function Envelope({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 104" aria-hidden="true">
      <g stroke="#d6b062" strokeWidth="1.4" strokeLinejoin="round">
        <rect x="1" y="1" width="158" height="102" rx="4" fill="#f5eedc" />
        <path d="M 2.5 101.5 L 62 53 M 157.5 101.5 L 98 53" fill="none" />
        <path d="M 2 3 L 74 61 Q 80 65.5 86 61 L 158 3" fill="#fbf6ea" />
      </g>
      <circle cx="80" cy="58" r="13" fill="#f2a6be" />
      <circle cx="80" cy="58" r="10" fill="none" stroke="#131932" strokeWidth="0.7" opacity="0.45" />
      <path d={CRESCENT} transform="translate(74.4 51.6) scale(0.64)" fill="#131932" />
    </svg>
  );
}
