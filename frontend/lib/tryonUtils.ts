// Affine warp + EMA smoothing + arm occlusion utilities

export const EMA_ALPHA = 0.6;

export const L_SHOULDER = 11, R_SHOULDER = 12, L_HIP = 23, R_HIP = 24;

export interface LM { x: number; y: number; z: number; visibility?: number }

/** Exponential moving average over landmark arrays */
export function emaSmooth(prev: LM[] | null, curr: LM[]): LM[] {
  if (!prev || prev.length !== curr.length) return curr;
  return curr.map((lm, i) => ({
    x: prev[i].x * (1 - EMA_ALPHA) + lm.x * EMA_ALPHA,
    y: prev[i].y * (1 - EMA_ALPHA) + lm.y * EMA_ALPHA,
    z: prev[i].z * (1 - EMA_ALPHA) + lm.z * EMA_ALPHA,
    visibility: lm.visibility,
  }));
}

/** Inject a CDN <script> once, resolves when loaded */
export function loadScript(src: string): Promise<void> {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement('script');
    s.src = src; s.crossOrigin = 'anonymous';
    s.onload = () => res();
    s.onerror = () => rej(new Error(`Failed: ${src}`));
    document.head.appendChild(s);
  });
}

/**
 * Draw garment onto ctx using an affine warp derived from 4 torso points.
 * Points are in canvas pixel space (already mirrored).
 * TL=left-shoulder, TR=right-shoulder, BL=left-hip, BR=right-hip
 */
export function drawWarpedGarment(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  TL: {x:number,y:number},
  TR: {x:number,y:number},
  BL: {x:number,y:number},
  BR: {x:number,y:number},
  opacity: number,
  scale: number,
) {
  if (!img.naturalWidth) return;

  // Expand torso box slightly for realistic coverage
  const expand = 1.15 * scale;

  // Centre the expanded box on the torso centre
  const cx = (TL.x + TR.x + BL.x + BR.x) / 4;
  const cy = (TL.y + TR.y + BL.y + BR.y) / 4;

  const eTL = { x: cx + (TL.x - cx) * expand, y: cy + (TL.y - cy) * expand };
  const eTR = { x: cx + (TR.x - cx) * expand, y: cy + (TR.y - cy) * expand };
  const eBL = { x: cx + (BL.x - cx) * expand, y: cy + (BL.y - cy) * expand };

  const iW = img.naturalWidth;
  const iH = img.naturalHeight;

  // Affine from source rect (0,0,iW,iH) to target triangle TL,TR,BL
  const a = (eTR.x - eTL.x) / iW;
  const b = (eBL.x - eTL.x) / iH;
  const c = (eTR.y - eTL.y) / iW;
  const d = (eBL.y - eTL.y) / iH;
  const e = eTL.x;
  const f = eTL.y;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.setTransform(a, c, b, d, e, f);
  ctx.drawImage(img, 0, 0, iW, iH);
  ctx.restore();
}

/**
 * Composite the person's arms ON TOP of the garment.
 * Uses the segmentation mask (person=white) and erases the torso quad,
 * leaving only arms/hands visible over the shirt.
 */
export function drawArmOcclusion(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  segMask: HTMLCanvasElement,
  torsoPoints: { x: number; y: number }[],
  W: number, H: number,
) {
  // Create a temp canvas: person pixels only
  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  const t = tmp.getContext('2d')!;

  // Draw mirrored video
  t.save();
  t.translate(W, 0);
  t.scale(-1, 1);
  t.drawImage(video, 0, 0, W, H);
  t.restore();

  // Keep only person area (destination-in with mask)
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(segMask, 0, 0, W, H);
  t.globalCompositeOperation = 'source-over';

  // Erase torso quad so only arms remain
  t.globalCompositeOperation = 'destination-out';
  t.beginPath();
  torsoPoints.forEach((p, i) => i === 0 ? t.moveTo(p.x, p.y) : t.lineTo(p.x, p.y));
  t.closePath();
  t.fill();

  // Composite arms onto main canvas
  ctx.drawImage(tmp, 0, 0);
}
