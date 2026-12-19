"use client";

import { useEffect, useRef, useState } from "react";
import { githubUrl, siteConfig } from "@/config/site";
import { word, type Formation } from "./formations";

/** Contact: the dots gather once more and spell the name. */
export function Finale() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, n = 0, raf = 0, f: Formation | null = null, t = 0, on = false;
    let x = new Float32Array(0), y = new Float32Array(0);
    const mouse = { x: -999, y: -999 };
    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      n = w < 760 ? 900 : 1700;
      f = word("Vishal", n, { x: 0, y: 0, w, h }, getComputedStyle(c).fontFamily);
      if (x.length !== n) {
        x = Float32Array.from({ length: n }, (_, i) => (Math.sin(i * 41.3) * 0.5 + 0.5) * w);
        y = Float32Array.from({ length: n }, (_, i) => (Math.sin(i * 99.7) * 0.5 + 0.5) * h);
      }
      if (still) { x = Float32Array.from(f.x); y = Float32Array.from(f.y); }
    };
    const draw = () => {
      if (!f) return;
      t = Math.min(1, t + 0.012);
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#ffffff";
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d = Math.hypot(dx, dy) || 1;
        const push = d < 80 ? (80 - d) * 0.6 : 0;
        const k = 0.02 + 0.08 * t;
        x[i] += (f.x[i] + (dx / d) * push - x[i]) * k;
        y[i] += (f.y[i] + (dy / d) * push - y[i]) * k;
        g.moveTo(x[i] + f.r, y[i]);
        g.arc(x[i], y[i], f.r, 0, 6.2832);
      }
      g.fill();
      if (on && !still) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw); }, { threshold: 0.2 });
    const ro = new ResizeObserver(() => { if (c.clientWidth !== w) { build(); draw(); } });
    build(); io.observe(c); ro.observe(c);
    document.fonts?.ready.then(() => { build(); draw(); });
    addEventListener("pointermove", move, { passive: true });
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      location.href = `mailto:${siteConfig.email}`;
    }
  };

  return (
    <section id="contact" className="finale">
      <div className="wrap">
        <h2>Have a role or a messy dataset?</h2>
        <a className="mail" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        <div className="actions">
          <button type="button" className="btn solid" onClick={copy} aria-live="polite">{copied ? "Email copied" : "Copy email"}</button>
          <a className="btn" href={siteConfig.resumePath} download>Download resume</a>
          <a className="btn" href={siteConfig.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn" href={githubUrl} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </section>
  );
}
