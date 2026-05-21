/**
 * perspectiveWarp.ts
 * 
 * True perspective warp on Canvas 2D using triangle subdivision.
 * Divides the image into an NxN grid; each cell gets its own affine
 * transform computed from source→destination triangle — this approximates
 * full homography with no WebGL needed.
 *
 * dstQuad order: [topLeft, topRight, bottomRight, bottomLeft]
 */

export interface Pt { x: number; y: number }
export type Quad = [Pt, Pt, Pt, Pt]; // TL, TR, BR, BL

const GRID = 10; // 10×10 → 200 triangles — good quality, still 60fps

/**
 * Draw `img` perspective-warped into `dstQuad` on `ctx`.
 * Smoothing value (0–1) pre-applied by caller.
 */
export function drawPerspective(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  dstQuad: Quad,
  opacity = 1,
): void {
  const iW = img instanceof HTMLImageElement ? img.naturalWidth  : img.width;
  const iH = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  if (!iW || !iH) return;

  ctx.save();
  ctx.globalAlpha = opacity;

  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const u0 = col / GRID,       u1 = (col + 1) / GRID;
      const v0 = row / GRID,       v1 = (row + 1) / GRID;

      // Destination corners via bilinear interp in the quad
      const p00 = bilerp(dstQuad, u0, v0);
      const p10 = bilerp(dstQuad, u1, v0);
      const p01 = bilerp(dstQuad, u0, v1);
      const p11 = bilerp(dstQuad, u1, v1);

      // Corresponding source (image-space) corners
      const s00: Pt = { x: u0 * iW, y: v0 * iH };
      const s10: Pt = { x: u1 * iW, y: v0 * iH };
      const s01: Pt = { x: u0 * iW, y: v1 * iH };
      const s11: Pt = { x: u1 * iW, y: v1 * iH };

      // Two triangles per cell
      _tri(ctx, img, s00, s10, s01, p00, p10, p01);
      _tri(ctx, img, s10, s11, s01, p10, p11, p01);
    }
  }

  ctx.restore();
}

/** Bilinear interpolation inside quad [TL,TR,BR,BL] */
function bilerp([TL, TR, BR, BL]: Quad, u: number, v: number): Pt {
  return {
    x: (1-u)*(1-v)*TL.x + u*(1-v)*TR.x + u*v*BR.x + (1-u)*v*BL.x,
    y: (1-u)*(1-v)*TL.y + u*(1-v)*TR.y + u*v*BR.y + (1-u)*v*BL.y,
  };
}

/**
 * Draw one textured triangle.
 * Computes affine matrix M mapping src triangle → dst triangle,
 * clips to dst triangle, applies setTransform, draws image.
 */
function _tri(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  s0: Pt, s1: Pt, s2: Pt,   // source (image space)
  d0: Pt, d1: Pt, d2: Pt,   // destination (canvas space)
): void {
  const x0 = s1.x - s0.x, x1 = s2.x - s0.x;
  const y0 = s1.y - s0.y, y1 = s2.y - s0.y;
  const det = x0 * y1 - x1 * y0;
  if (Math.abs(det) < 1e-8) return;

  const u0 = d1.x - d0.x, u1 = d2.x - d0.x;
  const v0 = d1.y - d0.y, v1 = d2.y - d0.y;

  const a  = ( y1*u0 - y0*u1) / det;
  const b  = (-x1*u0 + x0*u1) / det;
  const c  = ( y1*v0 - y0*v1) / det;
  const d  = (-x1*v0 + x0*v1) / det;
  const tx = d0.x - a*s0.x - b*s0.y;
  const ty = d0.y - c*s0.x - d*s0.y;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(d0.x, d0.y);
  ctx.lineTo(d1.x, d1.y);
  ctx.lineTo(d2.x, d2.y);
  ctx.closePath();
  ctx.clip();
  // Canvas setTransform(a, b, c, d, e, f) — note canvas param order
  ctx.setTransform(a, c, b, d, tx, ty);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/** Lerp scalar */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth a single landmark (x,y) toward target with alpha */
export function smoothPt(prev: Pt | null, curr: Pt, alpha = 0.5): Pt {
  if (!prev) return curr;
  return { x: lerp(prev.x, curr.x, alpha), y: lerp(prev.y, curr.y, alpha) };
}
