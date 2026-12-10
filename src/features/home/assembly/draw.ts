import { BRAND_LOGO } from '../../../shared/brand/logo';
import { DENSITY, type PartId, type PartSpec } from './parts';

/**
 * The faces of the widgets: each one a small, real interface drawn on a canvas at twice its size
 * (the site's own logo, title, buttons and type; icons as vector paths), so it stays sharp when
 * the camera comes close. Coordinates below are mock pixels.
 */

export interface FaceWords {
  label: string;
  title: [string, string, string];
  sub: string;
  primary: string;
  secondary: string;
  nav: [string, string, string, string];
  quoteCta: string;
  services: [string, string, string, string];
  statValue: string;
  statLabel: string;
}

const C = {
  ink: '#0b1a3a',
  body: '#33415c',
  muted: '#5b6b82',
  blue: '#0080ff',
  blueInk: '#0068d6',
  cyan: '#43CBEF',
  grey: '#DCE5EF',
  line: '#E3E9F1',
  soft: '#EEF3F9'
};

const DISPLAY = '"Schibsted Grotesk", Inter, system-ui, sans-serif';
const TEXT = 'Inter, system-ui, sans-serif';

/* lucide icon paths (ISC licence), 24 × 24 */
const ICON = {
  code: ['m18 16 4-4-4-4', 'm6 8-4 4 4 4', 'm14.5 4-5 16'],
  cloud: ['M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'],
  shield: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    'm9 12 2 2 4-4'
  ],
  wrench: [
    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'
  ],
  chart: ['M3 3v16a2 2 0 0 0 2 2h16', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
  arrow: ['M5 12h14', 'm12 5 7 7-7 7'],
  user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  play: ['M7 4.5v15a1 1 0 0 0 1.52.85l12.2-7.5a1 1 0 0 0 0-1.7L8.52 3.65A1 1 0 0 0 7 4.5Z']
};

type Ctx = CanvasRenderingContext2D;

function icon(ctx: Ctx, paths: string[], x: number, y: number, size: number, color: string, fill = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  for (const d of paths) {
    const p = new Path2D(d);
    if (fill) ctx.fill(p);
    else ctx.stroke(p);
  }
  ctx.restore();
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Text, with letter spacing done by hand (works in every browser). Returns the width drawn. */
function write(ctx: Ctx, str: string, x: number, y: number, font: string, color: string, tracking = 0, align: 'left' | 'center' | 'right' = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  if (!tracking) {
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    ctx.textAlign = 'left';
    return ctx.measureText(str).width;
  }
  const width = [...str].reduce((sum, ch) => sum + ctx.measureText(ch).width + tracking, -tracking);
  let cx = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  ctx.textAlign = 'left';
  for (const ch of str) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + tracking;
  }
  return width;
}

function measure(ctx: Ctx, str: string, font: string) {
  ctx.font = font;
  return ctx.measureText(str).width;
}

/** Word-wraps a paragraph into at most `lines` lines of `width`; the last one ends with an ellipsis if cut. */
function wrap(ctx: Ctx, str: string, font: string, width: number, lines: number) {
  ctx.font = font;
  const out: string[] = [];
  let line = '';
  const words = str.split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    out.push(line);
    line = words[i];
    if (out.length === lines) {
      const last = out[lines - 1];
      out[lines - 1] = `${last.replace(/[\s,.;:]+$/, '')}…`;
      return out;
    }
  }
  if (line) out.push(line);
  return out.slice(0, lines);
}

/** A face: rounded, filled, and finished with the hairline and top light of a glass panel. */
function panel(w: number, h: number, radius: number, paint: (ctx: Ctx) => void, ground?: (ctx: Ctx) => string | CanvasGradient) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * DENSITY);
  canvas.height = Math.round(h * DENSITY);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(DENSITY, DENSITY);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.clip();
  let fill: string | CanvasGradient;
  if (ground) fill = ground(ctx);
  else {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#f5f8fc');
    fill = g;
  }
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, w, h);
  paint(ctx);
  ctx.restore();
  // hairline edge and the light catching the top edge
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, w - 1, h - 1, radius - 0.5);
  ctx.strokeStyle = 'rgba(16, 29, 54, 0.09)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(radius, 1.2);
  ctx.lineTo(w - radius, 1.2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.stroke();
  return canvas;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Waits for the faces' fonts (already on the page) and pictures. */
export async function loadFaceAssets() {
  await Promise.all(
    [`700 26px ${DISPLAY}`, `600 9px ${DISPLAY}`, `400 11px ${TEXT}`, `500 12px ${TEXT}`, `600 12px ${TEXT}`, '700 34px Lora'].map((f) =>
      document.fonts.load(f).catch(() => undefined)
    )
  );
  const [logo, still] = await Promise.all([loadImage(BRAND_LOGO.src), loadImage('/images/dynesis-ai-poster.jpg')]);
  return { logo, still };
}

export type FaceAssets = Awaited<ReturnType<typeof loadFaceAssets>>;

const RADIUS: Record<PartId, number> = { window: 18, nav: 12, hero: 14, board: 14, services: 14, quote: 14, video: 14, stat: 14 };

export function drawFace(part: PartSpec, words: FaceWords, assets: FaceAssets): HTMLCanvasElement {
  const { w, h } = part;
  const r = RADIUS[part.id];

  switch (part.id) {
    case 'window':
      return panel(
        w,
        h,
        r,
        (ctx) => {
          box(ctx, 0, 0, w, 34, 0, '#fbfcfe');
          ctx.fillStyle = C.line;
          ctx.fillRect(0, 34, w, 1);
          [18, 32, 46].forEach((x) => box(ctx, x - 4.5, 12.5, 9, 9, 4.5, '#d9e0ea'));
          box(ctx, w / 2 - 130, 10, 260, 14, 7, '#eef2f7');
        },
        (ctx) => {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#f8fafd');
          g.addColorStop(1, '#eef3f9');
          return g;
        }
      );

    case 'nav':
      return panel(w, h, r, (ctx) => {
        if (assets.logo) ctx.drawImage(assets.logo, 16, 10, (26 * BRAND_LOGO.width) / BRAND_LOGO.height, 26);
        const font = `500 12.5px ${TEXT}`;
        let x = 300;
        words.nav.forEach((label) => {
          x += write(ctx, label, x, 16, font, C.body) + 26;
        });
        const cta = `600 11.5px ${TEXT}`;
        const cw = measure(ctx, words.quoteCta, cta) + 28;
        box(ctx, w - 14 - cw, 9, cw, 28, 9, C.blueInk);
        write(ctx, words.quoteCta, w - 14 - cw / 2, 16.5, cta, '#ffffff', 0, 'center');
      });

    case 'hero':
      return panel(w, h, r, (ctx) => {
        // the brand label: the logo's two bars, then the name
        ctx.save();
        ctx.translate(22, 22);
        ctx.fillStyle = C.blue;
        ctx.beginPath();
        ctx.moveTo(2.4, 0);
        ctx.lineTo(16, 0);
        ctx.lineTo(16, 3);
        ctx.lineTo(4.4, 3);
        ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(10, 5);
        ctx.lineTo(10, 8);
        ctx.lineTo(2, 8);
        ctx.fill();
        ctx.restore();
        write(ctx, words.label.toUpperCase(), 44, 21.5, `600 8.5px ${DISPLAY}`, C.blueInk, 1.3);

        const title = `700 26px ${DISPLAY}`;
        write(ctx, words.title[0], 21, 46, title, C.ink, -0.5);
        write(ctx, words.title[1], 21, 74, title, C.ink, -0.5);
        write(ctx, words.title[2], 21, 102, title, C.blue, -0.5);

        const subFont = `400 10.5px ${TEXT}`;
        wrap(ctx, words.sub, subFont, 390, 2).forEach((line, i) => write(ctx, line, 22, 140 + i * 15, subFont, C.body));

        const btn = `600 10.5px ${TEXT}`;
        const pw = measure(ctx, words.primary, btn) + 44;
        box(ctx, 22, 178, pw, 26, 8, C.blueInk);
        write(ctx, words.primary, 36, 185.5, btn, '#ffffff');
        icon(ctx, ICON.arrow, 22 + pw - 24, 185, 12, '#ffffff');
        const sw = measure(ctx, words.secondary, btn) + 28;
        ctx.beginPath();
        ctx.roundRect(22 + pw + 10.5, 178.5, sw, 25, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        write(ctx, words.secondary, 22 + pw + 10 + sw / 2, 185.5, btn, C.ink, 0, 'center');
      });

    case 'board':
      return panel(w, h, r, (ctx) => {
        box(ctx, 18, 18, 8, 8, 4, C.blue);
        box(ctx, 32, 18.5, 86, 7, 3.5, '#1f2d47');
        box(ctx, w - 58, 15, 40, 14, 7, C.soft);
        // a column chart
        const bars = [0.34, 0.5, 0.42, 0.66, 0.55, 0.78, 0.7, 0.92];
        const base = 158;
        bars.forEach((v, i) => {
          const bh = v * 96;
          const g = ctx.createLinearGradient(0, base - bh, 0, base);
          g.addColorStop(0, i >= bars.length - 3 ? C.blue : '#7fbcff');
          g.addColorStop(1, i >= bars.length - 3 ? '#3fa0ff' : '#cfe4fb');
          box(ctx, 20 + i * 25, base - bh, 16, bh, 3, g);
        });
        ctx.fillStyle = C.line;
        ctx.fillRect(18, base + 0.5, 200, 1);
        // a ring
        const cx = w - 68;
        const cy = 92;
        ctx.lineCap = 'round';
        ctx.lineWidth = 11;
        ctx.strokeStyle = '#e6eef8';
        ctx.beginPath();
        ctx.arc(cx, cy, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = C.blue;
        ctx.beginPath();
        ctx.arc(cx, cy, 32, -Math.PI / 2, Math.PI * 0.95);
        ctx.stroke();
        ctx.strokeStyle = C.cyan;
        ctx.beginPath();
        ctx.arc(cx, cy, 32, Math.PI * 1.05, Math.PI * 1.32);
        ctx.stroke();
        box(ctx, cx - 34, 142, 68, 6, 3, C.grey);
        box(ctx, cx - 34, 154, 46, 6, 3, C.grey);
        // two rows below
        box(ctx, 18, 178, 150, 7, 3.5, C.grey);
        box(ctx, 18, 192, 104, 7, 3.5, C.grey);
        box(ctx, w - 78, 180, 60, 18, 9, '#e8f2fe');
        box(ctx, w - 70, 186.5, 44, 5, 2.5, C.blue);
      });

    case 'services':
      return panel(w, h, r, (ctx) => {
        const icons = [ICON.code, ICON.cloud, ICON.shield, ICON.wrench];
        const col = w / 4;
        const font = `600 10.5px ${TEXT}`;
        words.services.forEach((label, i) => {
          const cx = col * i + col / 2;
          if (i) {
            ctx.fillStyle = C.line;
            ctx.fillRect(col * i, 16, 1, h - 32);
          }
          icon(ctx, icons[i], cx - 10, 15, 20, C.blue);
          write(ctx, label, cx, 46, font, '#1e2b45', 0, 'center');
        });
      });

    case 'quote':
      return panel(w, h, r, (ctx) => {
        write(ctx, '“', 16, 4, '700 40px Lora, Georgia, serif', C.blue);
        box(ctx, 52, 18, 300, 6, 3, '#dfe7f1');
        box(ctx, 52, 30, 262, 6, 3, '#dfe7f1');
        box(ctx, 52, 42, 196, 6, 3, '#dfe7f1');
        box(ctx, 52, 60, 24, 24, 12, '#e8f1fc');
        icon(ctx, ICON.user, 58, 66, 12, C.blueInk);
        box(ctx, 84, 64, 78, 7, 3.5, '#1f2d47');
        box(ctx, 84, 76, 52, 5, 2.5, C.grey);
      });

    case 'video':
      return panel(
        w,
        h,
        r,
        (ctx) => {
          if (assets.still) {
            // the picture, cover-fitted, darkened like a paused player
            const s = Math.max(w / assets.still.width, h / assets.still.height);
            const iw = assets.still.width * s;
            const ih = assets.still.height * s;
            ctx.drawImage(assets.still, (w - iw) / 2, (h - ih) / 2, iw, ih);
          }
          const shade = ctx.createLinearGradient(0, 0, 0, h);
          shade.addColorStop(0, 'rgba(8, 18, 36, 0.25)');
          shade.addColorStop(1, 'rgba(8, 18, 36, 0.62)');
          ctx.fillStyle = shade;
          ctx.fillRect(0, 0, w, h);
          box(ctx, w / 2 - 17, 23, 34, 34, 17, 'rgba(255, 255, 255, 0.94)');
          icon(ctx, ICON.play, w / 2 - 7.5, 32.5, 15, C.blueInk, true);
          box(ctx, 16, h - 14, w - 32, 3, 1.5, 'rgba(255, 255, 255, 0.3)');
          box(ctx, 16, h - 14, (w - 32) * 0.38, 3, 1.5, C.cyan);
        },
        (ctx) => {
          const g = ctx.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, '#0c1a33');
          g.addColorStop(1, '#14406f');
          return g;
        }
      );

    case 'stat':
      return panel(
        w,
        h,
        r,
        (ctx) => {
          icon(ctx, ICON.chart, 16, 14, 18, '#ffffff');
          write(ctx, words.statValue, 15, 38, `700 28px ${DISPLAY}`, '#ffffff', -0.5);
          write(ctx, words.statLabel, 16, 70, `500 10px ${TEXT}`, 'rgba(255, 255, 255, 0.86)');
        },
        (ctx) => {
          const g = ctx.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, '#0d2a63');
          g.addColorStop(1, '#0a6fd8');
          return g;
        }
      );
  }
}
