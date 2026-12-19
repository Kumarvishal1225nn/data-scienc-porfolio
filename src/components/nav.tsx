"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { useGlass } from "./glass";

const links = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
/** Every stop on the page: what the small menu says there, and which link it belongs to. */
const stops = [
  { id: "home", name: "Menu", link: "" },
  { id: "work", name: "Weather stations", link: "work" },
  { id: "inventory", name: "Inventory", link: "work" },
  { id: "walmart", name: "Walmart", link: "work" },
  { id: "risk", name: "Portfolio risk", link: "work" },
  { id: "tourism", name: "Himachal", link: "work" },
  { id: "more", name: "More projects", link: "work" },
  { id: "experience", name: "Experience", link: "experience" },
  { id: "skills", name: "Skills", link: "skills" },
  { id: "contact", name: "Contact", link: "contact" },
];

/** Shrinks to the current section while reading, opens on the way back up. */
export function Nav() {
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  useGlass(bar);
  const [stop, setStop] = useState(stops[0]);
  const [small, setSmall] = useState(false);
  const [over, setOver] = useState("story");

  // Slide the marker under a link, or hide it.
  const mark = useCallback((id: string) => {
    const box = list.current, a = box?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!box) return;
    box.style.setProperty("--on", a ? "1" : "0");
    box.querySelectorAll("[data-id]").forEach((l) => l.toggleAttribute("data-lit", l === a));
    if (a) { box.style.setProperty("--x", `${a.offsetLeft}px`); box.style.setProperty("--w", `${a.offsetWidth}px`); }
  }, []);

  useEffect(() => {
    let last = scrollY, turn = scrollY, frame = 0;
    const read = () => {
      frame = 0;
      const y = scrollY;
      if ((y > last) !== (last > turn)) turn = last;
      last = y;
      if (y < 160) setSmall(false);
      else if (y - turn > 60) setSmall(true);
      else if (turn - y > 60) setSmall(false);
      let now = stops[0];
      for (const s of stops) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) now = s;
      }
      if (y + innerHeight > document.documentElement.scrollHeight - 80) now = stops[stops.length - 1];
      setStop(now);
      // Glass takes its text colour from whatever is behind it.
      const past = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e6) < 44;
      setOver(past("contact") ? "dark" : past("more") ? "light" : "story");
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    const go = () => mark(stop.link);
    go();
    document.fonts?.ready.then(go);
    addEventListener("resize", go);
    return () => removeEventListener("resize", go);
  }, [stop, mark]);

  return (
    <header className="nav">
      <nav
        className="glass"
        ref={bar} aria-label="Main" data-small={small || undefined} data-over={over}
        onPointerEnter={(e) => e.pointerType === "mouse" && setSmall(false)}
        onPointerLeave={() => mark(stop.link)}
      >
        <a className="me" href="#home">Vishal</a>
        <button type="button" className="nav-now" tabIndex={small ? 0 : -1} aria-label={`Open menu. You are at ${stop.name}`} onClick={() => setSmall(false)}>
          <span key={stop.id}>{stop.name}</span>
        </button>
        <div className="nav-fold">
          <div className="nav-links" ref={list}>
            {links.map((l) => (
              <a
                key={l.id} data-id={l.id} href={`#${l.id}`} aria-current={stop.link === l.id ? "true" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && mark(l.id)} onFocus={() => mark(l.id)} onBlur={() => mark(stop.link)}
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <a className="resume" href={siteConfig.resumePath} download><span data-text="Resume">Resume</span></a>
      </nav>
    </header>
  );
}
