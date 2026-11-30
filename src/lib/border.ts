// Hand-painted frieze (spiral scrolls + bar clusters) drawn as a repeatable SVG tile.
// Returns a data: URI to use as a CSS background that repeats horizontally.

const W = 220; // tile width
const H = 100; // tile height
const f = (n: number) => n.toFixed(1);

/** Archimedean spiral from the centre outwards, as polyline points. */
function spiral(cx: number, cy: number, turns: number, rMax: number, startAngle: number, dir: 1 | -1) {
  const pts: [number, number][] = [];
  const steps = Math.round(turns * 48);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startAngle + dir * t * turns * Math.PI * 2;
    const r = 2 + t * (rMax - 2);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function tile(color: string) {
  const sw = 7.5; // stroke width
  const cy = 50;
  const r = 20;
  // Left spiral winds outward and leaves from its bottom; right spiral is entered from its top
  // (angle 90° = down, -90° = up in SVG coordinates).
  const left = spiral(38, cy, 2.25, r, Math.PI / 2 + 2.25 * Math.PI * 2, -1); // ends at bottom, heading right
  const right = spiral(118, cy, 2.25, r, -Math.PI / 2 + 2.25 * Math.PI * 2, -1).reverse(); // enters at top, heading right
  const [lx, ly] = left[left.length - 1];
  const [rx, ry] = right[0];
  const s =
    `M${left.map(([x, y]) => `${f(x)},${f(y)}`).join(' L')}` +
    ` C${f(lx + 26)},${f(ly)} ${f(rx - 26)},${f(ry)} ${f(rx)},${f(ry)}` +
    ` L${right.map(([x, y]) => `${f(x)},${f(y)}`).join(' L')}`;

  // Bar cluster: [x, top, bottom]
  const bars: [number, number, number][] = [
    [160, 30, 72], [168, 22, 80], [176, 13, 87], [184, 22, 80], [192, 30, 72],
  ];
  const barPaths = bars.map(([x, a, b]) => `M${x},${a} L${x},${b}`).join(' ');
  const knots = [168, 184].map((x) => `<ellipse cx="${x}" cy="${cy}" rx="4.6" ry="6" />`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><filter id="r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#r)" fill="${color}" stroke="${color}">
<rect x="-2" y="1" width="${W + 4}" height="9.5" stroke="none"/>
<rect x="-2" y="89.5" width="${W + 4}" height="9.5" stroke="none"/>
<g fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${s}"/><path d="${barPaths}" stroke-width="4.8"/></g>
${knots}
</g></svg>`;
}

export const borderUri = (color: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(tile(color).replace(/\n/g, ''))}")`;

export const BORDER_RATIO = W / H;
