/**
 * The brand's cord: a coiled telephone cord seen side-on.
 *
 * Drawn as a prolate cycloid, x = a·t − b·sin t, y = c·cos t. With b > a the
 * curve folds back on itself once per turn, which is exactly how a handset
 * cord's loops overlap. The constants match the cord in the hero image and the
 * coil mark used as the section divider and favicon, so every cord on the
 * site is the same cord.
 */
export interface Coil {
  d: string;
  width: number;
  height: number;
}

export function coilPath(
  loops: number,
  { a = 1.15, b = 4.4, c = 5, step = 0.22, pad = 1.2 } = {},
): Coil {
  const pts: [number, number][] = [];
  const end = loops * Math.PI * 2;
  for (let t = 0; t <= end + 1e-9; t += step) {
    pts.push([a * t - b * Math.sin(t), c * Math.cos(t)]);
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const d =
    "M" +
    pts.map(([x, y]) => `${(x - minX + pad).toFixed(1)} ${(y - minY + pad).toFixed(1)}`).join(" L");

  return { d, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 };
}
