import { arrivals, merged, nav, nifty, outlook, weeks } from "@/data/charts";
import type { SceneId } from "@/data/content";

/* Each formation places the same N dots somewhere different. */

export interface Box { x: number; y: number; w: number; h: number }
export interface Label { x: number; y: number; text: string; align: CanvasTextAlign }
export interface Formation {
  x: Float32Array;
  y: Float32Array;
  /** 1 = highlight colour. */
  hot: Uint8Array;
  /** Dot radius. */
  r: number;
  labels: Label[];
}

const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const blank = (n: number, r: number): Formation => ({ x: new Float32Array(n), y: new Float32Array(n), hot: new Uint8Array(n), r, labels: [] });

/** Noisy signal, edge to edge. */
export function noise(n: number, b: Box): Formation {
  const f = blank(n, 1.9), q = rand(7);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const spread = q() ** 2 * (q() > 0.5 ? 1 : -1);
    f.x[i] = b.x + t * b.w * 1.04 - b.w * 0.02;
    f.y[i] = b.y + b.h * (0.5 + Math.sin(t * 13) * 0.14 + Math.sin(t * 31 + 1) * 0.08 + spread * 0.42);
    f.hot[i] = q() > 0.9 ? 1 : 0;
  }
  return f;
}

/** Columns of stacked dots. `isHot` decides the highlight per column. */
function columns(values: number[], n: number, b: Box, isHot: (i: number) => boolean): Formation {
  const total = values.reduce((a, v) => a + v, 0), max = Math.max(...values);
  const col = b.w / values.length;
  const cell = Math.sqrt((b.w * b.h * (total / values.length / max)) / n);
  const per = Math.max(1, Math.round(col / cell));
  const step = (b.h * per * total) / (max * n);
  const f = blank(n, Math.max(1.2, Math.min(4, Math.min(col / per, step) * 0.36)));
  let k = 0, acc = 0;
  values.forEach((v, i) => {
    acc += v;
    const end = i === values.length - 1 ? n : Math.round((acc / total) * n);
    const count = end - k;
    const top = (v / max) * b.h;
    for (let j = 0; k < end; k++, j++) {
      const row = Math.floor(j / per), rows = Math.ceil(count / per);
      f.x[k] = b.x + i * col + ((j % per) + 0.5) * (col / per) * 0.86;
      f.y[k] = b.y + b.h - ((row + 0.5) / rows) * top;
      f.hot[k] = isHot(i) ? 1 : 0;
    }
  });
  return f;
}

function telemetry(n: number, b: Box): Formation {
  const f = blank(n, 2), rows = 6, per = Math.floor(n / rows);
  const gaps = [[0.55, 0.7], [0.18, 0.27], [0.74, 0.8], [0.36, 0.56], [0.08, 0.13], [0.62, 0.78]];
  for (let i = 0; i < n; i++) {
    const s = Math.min(rows - 1, Math.floor(i / per)), t = (i - s * per) / (i >= per * rows ? n : per);
    const u = Math.min(1, t), amp = (b.h / rows) * 0.3;
    f.x[i] = b.x + u * b.w;
    f.y[i] = b.y + ((s + 0.5) / rows) * b.h + (Math.sin(u * 15 + s * 1.7) * 0.6 + Math.sin(u * 37 + s * 4) * 0.28 + Math.sin(u * 83 + s) * 0.12) * amp;
    f.hot[i] = u > gaps[s][0] && u < gaps[s][1] ? 1 : 0;
  }
  return f;
}

function inventory(n: number, b: Box): Formation {
  const cols = b.w > b.h * 1.1 ? 9 : 8, rows = Math.ceil(merged.length / cols);
  const cw = b.w / cols, ch = Math.min(b.h / rows, cw), per = Math.floor(n / merged.length);
  const side = Math.ceil(Math.sqrt(per)), gap = (Math.min(cw, ch) * 0.74) / side;
  const f = blank(n, Math.max(1.3, gap * 0.36));
  const top = b.y + (b.h - ch * rows) / 2;
  for (let i = 0; i < n; i++) {
    const t = i % merged.length, j = Math.floor(i / merged.length);
    f.x[i] = b.x + (t % cols) * cw + ((j % side) + 0.5) * gap;
    f.y[i] = top + Math.floor(t / cols) * ch + (Math.floor(j / side) + 0.5) * gap;
    f.hot[i] = j < merged[t] ? 1 : 0;
  }
  // Make each merged duplicate easy to see: one full row of white per duplicate.
  for (let i = 0; i < n; i++) {
    const t = i % merged.length, j = Math.floor(i / merged.length);
    if (Math.floor(j / side) < merged[t]) f.hot[i] = 1;
  }
  return f;
}

/** Each week hangs a short tail of dots from its sales value, so the top edge is the chart. */
function walmart(n: number, b: Box): Formation {
  const f = blank(n, Math.max(1.5, Math.min(2.6, b.w / 330)));
  const peak = Math.max(...weeks), top = [...weeks].sort((a, z) => z - a)[5];
  const gap = Math.max(6, b.h * 0.0165);
  const at = (i: number) => b.x + ((i + 0.5) / weeks.length) * b.w;
  for (let i = 0; i < n; i++) {
    const k = i % weeks.length, j = Math.floor(i / weeks.length);
    f.x[i] = at(k);
    f.y[i] = b.y + b.h - (weeks[k] / peak) * b.h + j * gap;
    f.hot[i] = weeks[k] >= top ? 1 : 0;
  }
  // Use the spare dots as the zero line.
  const spare = n % weeks.length;
  for (let j = 0; j < spare; j++) {
    const i = n - spare + j;
    f.x[i] = b.x + ((j + 0.5) / spare) * b.w; f.y[i] = b.y + b.h; f.hot[i] = 0;
  }
  const y = b.y + b.h + 22;
  f.labels = [
    { x: b.x, y, text: "2010", align: "left" },
    { x: at(48), y, text: "2011", align: "center" },
    { x: at(100), y, text: "2012", align: "center" },
    { x: at(46) - 10, y: b.y + 6, text: b.w < 420 ? "$81 million" : "Christmas, $81 million", align: "right" },
    { x: at(98) + 10, y: b.y + b.h * (1 - 77 / peak) + 6, text: "$77 million", align: "left" },
  ];
  return f;
}

function risk(n: number, b: Box): Formation {
  const f = blank(n, 2.1), lo = 8, hi = 18, split = Math.round(n * 0.62);
  const room = b.w < 420 ? 74 : 104; // space for the end labels
  const X = (u: number) => b.x + u * (b.w - room), Y = (v: number) => b.y + b.h - ((v - lo) / (hi - lo)) * b.h;
  const val = (s: number[], u: number) => {
    const p = u * (s.length - 1), i = Math.min(s.length - 2, Math.floor(p));
    return s[i] + (s[i + 1] - s[i]) * (p - i);
  };
  for (let i = 0; i < n; i++) {
    const mine = i < split, m = mine ? split : n - split, j = mine ? i : i - split;
    const band = mine ? 3 : 1, u = Math.floor(j / band) / Math.max(1, Math.ceil(m / band) - 1);
    f.x[i] = X(Math.min(1, u));
    f.y[i] = Y(val(mine ? nav : nifty, Math.min(1, u))) + (j % band) * 5;
    f.hot[i] = mine ? 1 : 0;
  }
  const right = b.x + b.w - room;
  f.labels = [
    { x: right + 12, y: Y(nav[nav.length - 1]) + 9, text: "₹16.75 lakh", align: "left" },
    { x: right + 12, y: Y(nifty[nifty.length - 1]) + 5, text: "₹13.88 lakh", align: "left" },
    { x: b.x, y: Y(10) - 22, text: "₹10 lakh", align: "left" },
    { x: b.x, y: b.y + b.h + 22, text: "2021", align: "left" },
    { x: right, y: b.y + b.h + 22, text: "2026", align: "right" },
  ];
  return f;
}

function tourism(n: number, b: Box): Formation {
  // The bars stand on the section edge, so the years sit above them instead of below.
  const v = [...arrivals, ...outlook], f = columns(v, n, { ...b, y: b.y + 34, h: b.h - 34 }, (i) => i >= arrivals.length);
  const at = (i: number) => b.x + ((i + 0.5) / v.length) * b.w, peak = Math.max(...v);
  const over = (i: number) => b.y + 34 + (b.h - 34) * (1 - v[i] / peak) - 12;
  f.labels = [
    { x: at(5), y: over(5), text: "June 2023", align: "center" },
    { x: at(17), y: over(17), text: "June 2024", align: "center" },
    { x: at(29), y: over(29), text: "June 2025 outlook", align: "center" },
  ];
  return f;
}

export const scenesByName: Record<SceneId, (n: number, b: Box) => Formation> = { telemetry, inventory, walmart, risk, tourism };

/** Dots that spell a word, sampled from an off-screen canvas. */
export function word(text: string, n: number, b: Box, font: string): Formation {
  const f = blank(n, 2.2), c = document.createElement("canvas"), H = 240;
  const face = `700 260px ${font}`;
  let g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = face;
  const W = Math.ceil(g.measureText(text).width) + 8;
  c.width = W; c.height = H;
  g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = face; g.textBaseline = "alphabetic"; g.textAlign = "center";
  g.fillText(text, W / 2, H - 18);
  const d = g.getImageData(0, 0, W, H).data;
  let pts: [number, number][] = [], gap = 12;
  for (; gap >= 3; gap -= 0.5) {
    pts = [];
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) if (d[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 128) pts.push([x, y]);
    if (pts.length >= n * 0.96) break;
  }
  const k = Math.min(b.w / W, b.h / H), oy = b.y + (b.h - H * k) / 2;
  f.r = Math.max(1.1, gap * k * 0.4);
  for (let i = 0; i < n; i++) {
    const q = pts[pts.length > n ? Math.floor((i / n) * pts.length) : i % pts.length];
    f.x[i] = b.x + q[0] * k; f.y[i] = oy + q[1] * k;
  }
  return f;
}
