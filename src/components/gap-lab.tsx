"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const tiers = [
  { name: "Minutes offline", text: "A straight line joins the last reading to the next one.", to: 25 },
  { name: "Hours offline", text: "LightGBM and Random Forest predict the missing readings.", to: 70 },
  { name: "Days offline", text: "Readings are copied from nearby stations. The closest one counts the most.", to: 100 },
];
const tierOf = (v: number) => tiers.findIndex((t) => v <= t.to);

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const wave = (u: number) => Math.sin(u * 11 + 0.6) * 0.62 + Math.sin(u * 27 + 2) * 0.26 + Math.sin(u * 61) * 0.1;
/** Nearby stations see similar weather, a little different the further away they are. */
const near = (s: number, u: number) => wave(u + s * 0.006) * (1 - s * 0.05) + Math.sin(u * (19 + s * 7) + s * 2) * 0.09 * s;
const weight = [0.6, 0.27, 0.13];

/** Drag (or scroll) to make the outage longer and see how the missing readings are filled. */
export function GapLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const value = useRef(6);
  const held = useRef(false);
  const [v, setV] = useState(6);
  const tier = tierOf(v);

  const set = (n: number) => { held.current = true; value.current = n; setV(n); };

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    if (still) { value.current = 88; held.current = true; setV(88); }
    let w = 0, h = 0, n = 0, raf = 0, shown = value.current;
    let fill = new Float32Array(0);

    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      n = Math.round(w / (w < 760 ? 5 : 7));
      fill = Float32Array.from({ length: n }, (_, i) => wave(i / n));
    };
    const dot = (x: number, y: number, r: number) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); };

    const draw = (now: number) => {
      if (!held.current) {
        // Until someone takes the slider, scrolling makes the outage longer.
        const top = c.getBoundingClientRect().top;
        const next = Math.round(4 + 94 * clamp((innerHeight * 0.62 - top) / (innerHeight * 0.62)));
        if (next !== value.current) { value.current = next; setV(next); }
      }
      shown += (value.current - shown) * (still ? 1 : 0.14);
      const k = tierOf(value.current), ink = getComputedStyle(c).color;
      const half = 0.016 + (shown / 100) * 0.3, mid = 0.54, a = mid - half, b = mid + half;
      const rowY = [0.2, 0.53, 0.72, 0.91].map((r) => r * h), amp = h * 0.072, r = w < 760 ? 1.7 : 2.3;
      const copying = clamp((shown - 68) / 8);

      g.clearRect(0, 0, w, h);
      // The outage.
      const gy = rowY[0] - amp * 1.5, gh = amp * 3 + copying * (h - rowY[0] - amp * 1.5 - 2), gw = (b - a) * w;
      const sheen = g.createLinearGradient(a * w, gy, a * w + gw * 0.5, gy + gh);
      sheen.addColorStop(0, "#ffffff52"); sheen.addColorStop(0.5, "#ffffff14"); sheen.addColorStop(1, "#ffffff3d");
      g.globalAlpha = 1; g.fillStyle = sheen; g.beginPath(); g.roundRect(a * w, gy, gw, gh, Math.min(26, gw / 2)); g.fill();
      const rim = g.createLinearGradient(0, gy, gw * 0.3, gy + gh);
      rim.addColorStop(0, "#ffffffe6"); rim.addColorStop(0.5, "#ffffff40"); rim.addColorStop(1, "#ffffffb3");
      g.strokeStyle = rim; g.lineWidth = 1.5; g.stroke();

      // Neighbour stations. The stretch being copied lights up.
      for (let s = 0; s < 3; s++) {
        for (const lit of [false, true]) {
          g.beginPath();
          for (let i = 0; i < n; i++) {
            const u = i / n;
            if ((u > a && u < b) === lit) dot(u * w, rowY[s + 1] + near(s + 1, u) * amp * 0.8, r * 0.85);
          }
          g.fillStyle = lit && copying > 0.5 ? "#ffe04a" : ink;
          g.globalAlpha = lit ? 0.34 + copying * (0.5 - s * 0.14) : 0.34;
          g.fill();
        }
      }

      // The station that went quiet.
      const ya = wave(a), yb = wave(b);
      g.beginPath();
      for (let i = 0; i < n; i++) { const u = i / n; if (u <= a || u >= b) { dot(u * w, rowY[0] + wave(u) * amp, r); fill[i] = ya + (yb - ya) * clamp((u - a) / (b - a)); } }
      g.fillStyle = ink; g.globalAlpha = 1; g.fill();
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const u = i / n;
        if (u <= a || u >= b) continue;
        const line = ya + (yb - ya) * ((u - a) / (b - a));
        const goal = k === 0 ? line : k === 1 ? wave(u) + Math.sin(u * 90) * 0.06 : weight[0] * near(1, u) + weight[1] * near(2, u) + weight[2] * near(3, u);
        fill[i] += (goal - fill[i]) * (still ? 1 : 0.12);
        dot(u * w, rowY[0] + fill[i] * amp, r * 1.25);
      }
      g.fillStyle = "#ffe04a"; g.fill();

      // Copies travelling up from the neighbours, most of them from the closest.
      if (copying > 0) {
        const m = w < 760 ? 70 : 150;
        for (let j = 0; j < m; j++) {
          const pick = (j * 0.6180339) % 1, s = pick < weight[0] ? 0 : pick < weight[0] + weight[1] ? 1 : 2;
          const u = a + (b - a) * ((j * 0.7548776) % 1), t = still ? ((j * 0.5698402) % 1) : (now / 2600 + j * 0.5698402) % 1;
          const e = t * t * (3 - 2 * t), y0 = rowY[s + 1] + near(s + 1, u) * amp * 0.8, y1 = rowY[0] + wave(u) * amp;
          g.beginPath(); dot(u * w, y0 + (y1 - y0) * e, r);
          g.globalAlpha = copying * Math.sin(t * Math.PI) * 0.95; g.fill();
        }
      }

      // Row names.
      g.fillStyle = ink; g.globalAlpha = 1; g.textAlign = "left";
      const x = Math.max(20, Math.min(80, w * 0.05));
      g.font = `600 ${w < 760 ? 13 : 16}px ${font}`;
      g.fillText("Station that went offline", x, rowY[0] - amp * 1.75);
      g.font = `500 ${w < 760 ? 12 : 14}px ${font}`;
      ["Closest station", "Second closest", "Third closest"].forEach((t, s) => g.fillText(t, x, rowY[s + 1] - amp * 1.12));
      if (!still) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    });
    const ro = new ResizeObserver(() => { if (c.clientWidth !== w || Math.abs(c.clientHeight - h) > 130) { size(); if (still) draw(0); } });
    size(); io.observe(c); ro.observe(c);
    const redraw = () => { if (still) draw(0); };
    c.addEventListener("gap", redraw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); c.removeEventListener("gap", redraw); };
  }, []);

  // With reduced motion there is no animation loop, so draw once per change.
  useEffect(() => { canvas.current?.dispatchEvent(new Event("gap")); }, [v]);

  return (
    <div className="lab">
      <div className="lab-head">
        <h3>What happens when a station goes quiet?</h3>
        <p>The longer the outage, the harder it is to guess. So the pipeline measures each gap and picks the method that fits. Drag the slider to try it.</p>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <input
        className="lab-range" type="range" min={2} max={100} value={v}
        onChange={(e) => set(+e.target.value)} onPointerDown={() => { held.current = true; }}
        aria-label="How long the station was offline" aria-valuetext={`${tiers[tier].name}. ${tiers[tier].text}`}
        style={{ "--v": `${((v - 2) / 98) * 100}%` } as CSSProperties}
      />
      <div className="lab-tiers">
        {tiers.map((t, i) => (
          <button key={t.name} type="button" aria-pressed={i === tier} onClick={() => set([12, 48, 90][i])}>
            <strong>{t.name}</strong>
            <span>{t.text}</span>
          </button>
        ))}
      </div>
      <p className="lab-note">A drawing of the method, not live readings.</p>
    </div>
  );
}
