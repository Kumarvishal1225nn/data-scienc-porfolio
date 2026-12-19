"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { scenes, type Scene } from "@/data/content";
import { siteConfig } from "@/config/site";
import { noise, scenesByName, type Formation } from "./formations";
import { GapLab } from "./gap-lab";
import { ProjectDialog } from "./project-dialog";

const hero = { bg: "#1740e0", fg: "#ffffff", dot: "#9db4ff", hot: "#ffe04a" };
const looks = [hero, ...scenes];
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = rgb(a), y = rgb(b);
  return x.map((v, i) => Math.round(v + (y[i] - v) * t));
};
/** Yellow and blue turn muddy when mixed directly, so that fade passes through white. */
const blend = (a: string, b: string, t: number) => {
  const muddy = rgb(a)[2] < 120 || rgb(b)[2] < 120;
  if (!muddy) return mix(a, b, t);
  return t < 0.5 ? mix(a, "#ffffff", t * 2) : mix("#ffffff", b, t * 2 - 1);
};
const bright = (c: number[]) => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114 > 140;

/**
 * One canvas stays behind the page. Every chart has its own place in the
 * document, and the same dots pour down from each chart into the next.
 */
export function Story() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState<Scene | null>(null);

  useEffect(() => {
    const el = root.current!, c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const boxes = [...el.querySelectorAll<HTMLElement>("[data-chart]")];
    const heads = [...el.querySelectorAll<HTMLElement>("h2")];
    const font = getComputedStyle(document.body).fontFamily;
    let w = 0, h = 0, n = 0, raf = 0, on = true, forms: Formation[] = [];
    let jitter = new Float32Array(0), ox = new Float32Array(0), oy = new Float32Array(0);
    const born = performance.now(), mouse = { x: -999, y: -999 };

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      n = w < 760 ? 900 : 1560;
      forms = boxes.map((b, i) => {
        const r = b.getBoundingClientRect(), box = { x: r.left, y: 0, w: r.width, h: r.height };
        return i === 0 ? noise(n, box) : scenesByName[scenes[i - 1].id](n, box);
      });
      if (ox.length !== n) {
        ox = new Float32Array(n); oy = new Float32Array(n);
        jitter = Float32Array.from({ length: n }, (_, i) => ((i * 7919) % n) / n);
      }
    };

    const draw = (now: number) => {
      // The canvas slides away with the page at the end, so measure from its top.
      const lift = c.getBoundingClientRect().top;
      const tops = boxes.map((b) => b.getBoundingClientRect().top - lift);
      // The next chart starts filling as its space comes into view.
      let k = 0;
      for (let i = 1; i < tops.length; i++) if (tops[i] < h * 1.02) k = i;
      const reach = Math.min(h * 0.72, boxes[k].clientHeight * 0.55 + h * 0.3);
      const p = k ? clamp((h * 1.02 - tops[k]) / reach) : 0;
      const a = forms[Math.max(0, k - 1)], b = forms[k];
      const ya = tops[Math.max(0, k - 1)], yb = tops[k];
      const from = looks[Math.max(0, k - 1)], to = looks[k];
      const intro = still ? 1 : clamp((now - born) / 1700), time = still ? 0 : now / 1000;

      const tone = k ? blend(from.bg, to.bg, ease(p)) : rgb(hero.bg);
      const ink = bright(tone) ? "#081a5c" : "#ffffff", paper = `rgb(${tone.join(" ")})`;
      el.style.backgroundColor = paper;
      const top = document.documentElement.dataset;
      if (top.story !== (bright(tone) ? "light" : "dark")) top.story = bright(tone) ? "light" : "dark";
      el.style.setProperty("--ink", ink);
      el.style.setProperty("--paper", paper);
      g.clearRect(0, 0, w, h);
      const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < n; i++) {
        // Charts fill from left to right, with a little scatter.
        const wait = clamp((b.x[i] / w) * 0.7 + jitter[i] * 0.3);
        const t = !k ? 1 : still ? (p > 0.4 ? 1 : 0) : ease(clamp(p * 1.7 - wait * 0.7));
        let x = k ? a.x[i] + (b.x[i] - a.x[i]) * t : b.x[i];
        let y = k ? ya + a.y[i] + (yb + b.y[i] - ya - a.y[i]) * t : yb + b.y[i];
        const arc = k ? Math.sin(t * Math.PI) : 0;
        x += arc * Math.sin(i * 1.3) * 38;
        y += arc * Math.cos(i * 2.1) * 38;
        const loose = k === 0 ? 1 : k === 1 ? 1 - t : 0;
        if (loose) y += Math.sin(time * 1.1 + x * 0.011) * 9 * loose + Math.sin(time * 2.3 + i) * 2.5 * loose;
        if (intro < 1 && k === 0) {
          const e = 1 - (1 - clamp(intro * 1.5 - jitter[i] * 0.5)) ** 4;
          y = (Math.sin(i * 99.7) * 0.5 + 0.5) * h * (1 - e) + y * e;
          x = (Math.sin(i * 41.3) * 0.5 + 0.5) * w * (1 - e) + x * e;
        }
        // Dots step aside for the pointer, then spring back.
        const dx = x + ox[i] - mouse.x, dy = y + oy[i] + lift - mouse.y, d = Math.hypot(dx, dy);
        const push = !still && d < 80 && d > 0 ? (80 - d) / 80 : 0;
        ox[i] += (push * (dx / (d || 1)) * 46 - ox[i]) * 0.14;
        oy[i] += (push * (dy / (d || 1)) * 46 - oy[i]) * 0.14;
        x += ox[i]; y += oy[i];
        if (y < -8 || y > h + 8) continue;
        const r = k ? a.r + (b.r - a.r) * t : b.r;
        const late = t > 0.5 || !k;
        const path = paths[(late ? 2 : 0) + (late ? b : a).hot[i]];
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, 6.2832);
      }
      // Dots cross text on the way down, so they dim while they travel.
      const dim = k ? 1 - (w < 760 ? 0.7 : 0.6) * Math.sin(p * Math.PI) : 1;
      [from.dot, from.hot, to.dot, to.hot].forEach((colour, i) => {
        const raw = (i === 0 && k === 1) || (i === 2 && k === 0);
        g.globalAlpha = dim * (raw ? 0.6 : 1); g.fillStyle = colour; g.fill(paths[i]);
      });
      // Chart labels travel with their chart.
      g.fillStyle = ink; g.font = `500 ${w < 760 ? 12 : 14}px ${font}`;
      [k - 1, k].forEach((i) => {
        if (i < 1) return;
        g.globalAlpha = i === k ? clamp((p - 0.8) / 0.2) : clamp(1 - p * 3);
        if (g.globalAlpha > 0) for (const l of forms[i].labels) { g.textAlign = l.align; g.fillText(l.text, l.x, tops[i] + l.y); }
      });
      g.globalAlpha = 1;
      // Headlines widen as they rise up the screen.
      if (!still) heads.forEach((s) => s.style.setProperty("--in", clamp((h * 0.98 - s.getBoundingClientRect().top) / (h * 0.6)).toFixed(3)));
      if (on) raf = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX; mouse.y = e.clientY;
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      on = e.isIntersecting;
      if (on) raf = requestAnimationFrame(draw);
    });
    let width = 0;
    const ro = new ResizeObserver(() => {
      // Mobile browsers change height while scrolling; only rebuild for real changes.
      if (c.clientWidth === width && Math.abs(c.clientHeight - h) < 130) return;
      width = c.clientWidth;
      build();
    });
    build();
    width = w;
    io.observe(el);
    ro.observe(c);
    document.fonts?.ready.then(build);
    addEventListener("pointermove", move, { passive: true });
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); };
  }, []);

  return (
    <>
    <div ref={root} className="story" style={{ backgroundColor: hero.bg, "--ink": hero.fg, "--paper": hero.bg, "--cobalt": hero.hot } as React.CSSProperties}>
      <div className="story-stage" aria-hidden="true"><canvas ref={canvas} /></div>

      <section id="home" className="hero">
        <div className="hero-text">
          <h1>I turn messy data into decisions.</h1>
          <p>
            I&rsquo;m Kumar Vishal, studying MS Data Science &amp; Management at IIT Ropar and IIM Amritsar. Before that I ran
            hotel operations for 29 months, so I care about what the numbers change.
          </p>
          <div className="actions">
            <a className="btn solid" href="#work">See my work</a>
            <a className="btn" href={siteConfig.resumePath} download>Download resume</a>
          </div>
          <p className="open">Open to data analyst, business analyst and ML roles in 2027</p>
        </div>
        <div className="hero-photo">
          <Image src={siteConfig.profileImage} alt="Kumar Vishal" fill priority sizes="(min-width: 900px) 36vw, 60vw" />
        </div>
        <div className="hero-noise" data-chart />
      </section>

      {scenes.map((s, i) => <Work key={s.id} s={s} first={i === 0} onOpen={() => setOpen(s)} />)}
    </div>
    <ProjectDialog scene={open} onChange={setOpen} />
    </>
  );
}

function Work({ s, first, onOpen }: { s: Scene; first: boolean; onOpen: () => void }) {
  return (
    <section id={first ? "work" : s.id} className={`work work-${s.id}`}>
      <h2>{s.title}</h2>
      <figure>
        <div data-chart />
        <figcaption>{s.caption}</figcaption>
      </figure>
      <div className="detail">
        <p className="result">{s.result}</p>
        <dl>
          {s.facts.map((f) => (
            <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
          ))}
        </dl>
        <p className="tools">{s.tools}</p>
        <div className="actions">
          <button type="button" className="btn solid" onClick={onOpen}>Full project details</button>
          {s.repo && <a className="btn" href={s.repo} target="_blank" rel="noreferrer">View code</a>}
        </div>
      </div>
      {s.id === "telemetry" && <GapLab />}
    </section>
  );
}
