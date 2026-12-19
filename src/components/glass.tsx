"use client";

import { useEffect, type RefObject } from "react";

const NS = "http://www.w3.org/2000/svg";

/**
 * Bends the page at the rim of a glass element, like a real lens.
 * Only Chromium can refract a backdrop; other browsers keep the frosted version from the CSS.
 */
export function useGlass(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("chrome" in window) || !CSS.supports("backdrop-filter", "url(#a)")) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0";
    svg.innerHTML = `<filter id="lens" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feImage x="0" y="0" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="-70" xChannelSelector="R" yChannelSelector="B"/></filter>`;
    document.body.append(svg);
    const image = svg.querySelector("feImage")!;

    // Red pushes sideways, blue pushes up and down, and the grey middle leaves things alone.
    const shape = () => {
      const w = el.offsetWidth, h = el.offsetHeight, r = h / 2;
      const map = `<svg xmlns="${NS}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="r" x1="1" x2="0"><stop stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient></defs><rect width="${w}" height="${h}"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#r)"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="${r - 5}" fill="#808080" fill-opacity=".94" style="filter:blur(6px)"/></svg>`;
      image.setAttribute("width", `${w}`);
      image.setAttribute("height", `${h}`);
      image.setAttribute("href", `data:image/svg+xml,${encodeURIComponent(map)}`);
    };
    const ro = new ResizeObserver(shape);
    ro.observe(el);
    shape();
    el.classList.add("lens");
    return () => { ro.disconnect(); svg.remove(); el.classList.remove("lens"); };
  }, [ref]);
}
