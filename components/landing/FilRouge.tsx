// components/landing/FilRouge.tsx — Le fil rouge de la page d'accueil
//
// Les cinq barres du K deviennent cinq lignes qui accompagnent la lecture, comme dans
// les carrousels Klaris :
//  - dans la marge gauche, elles se dessinent au fil du défilement ; la ligne du chapitre
//    en cours s'épaissit, un point marque l'endroit où l'on lit et, si la marge le
//    permet, le nom du chapitre l'accompagne ;
//  - en bas de page, elles tournent vers la droite et rejoignent les barres d'un K
//    (élément marqué data-fil-end) : le fil reforme le logo ;
//  - la marge étroite d'un petit portable reçoit une version fine des lignes ;
//  - sans marge (téléphone), c'est le fil de lecture du menu (.kl-nav__prog) qui prend
//    le relais : un segment par chapitre, rempli au fil du chapitre.
//
// La page marque ses cinq chapitres avec data-chap="1" … "5" (et data-chap-name) et le
// K final avec data-fil-end. Aucune ligne ne passe sur le texte.
// Si l'utilisateur demande moins d'animations, tout est affiché d'emblée, sans mouvement.

"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#2F5BFF", "#5468FF", "#9A6BEB", "#EC6A93", "#FF6A4D"];
const TEXT = ["#1F45E0", "#3F50E6", "#7B4FD6", "#D2457A", "#E5502F"];
/* Bord gauche de chaque barre du K (repère 0-100 du logo). */
const BAR_X = [58, 46, 33, 46, 58];

type Mode = "full" | "compact" | "menu";
type Geo = {
  w: number; h: number; mode: Mode;
  paths: string[]; labelX: number | null;
  start: number; end: number;
  chaps: { top: number; bottom: number; name: string }[];
};

export default function FilRouge() {
  const [geo, setGeo] = useState<Geo | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  // Géométrie : au chargement, au redimensionnement et quand la page change de hauteur.
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const measure = () => {
      const mr = main.getBoundingClientRect();
      const oy = mr.top, ox = mr.left;
      const chapEls = Array.from(document.querySelectorAll<HTMLElement>("[data-chap]"))
        .sort((a, b) => Number(a.dataset.chap) - Number(b.dataset.chap));
      const endEl = document.querySelector<HTMLElement>("[data-fil-end]");
      const wrap = chapEls[0]?.querySelector<HTMLElement>(".kl-wrap");
      if (chapEls.length !== 5 || !endEl || !wrap) return;

      const chaps = chapEls.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top - oy, bottom: r.bottom - oy, name: el.dataset.chapName || "" };
      });
      const gutter = wrap.getBoundingClientRect().left - ox
        + parseFloat(getComputedStyle(wrap).paddingLeft);
      const mode: Mode = gutter >= 64 ? "full" : gutter >= 40 ? "compact" : "menu";

      const svgK = endEl.querySelector("svg");
      const kr = (svgK ?? endEl).getBoundingClientRect();
      const ks = kr.width;
      const rows = [0, 1, 2, 3, 4].map((i) => kr.top - oy + ((17 + i * 16.5) / 100) * ks);
      const barLeft = BAR_X.map((x) => kr.left - ox + (x / 100) * ks);

      // Cinq lignes dans la marge, au plus près du texte sans le toucher ;
      // la cobalt est la plus proche du texte (elle tourne la première vers le K).
      const sp = mode === "full" ? Math.min(9, Math.max(6, gutter / 12)) : 5;
      const right = mode === "full" ? gutter - 26 : gutter - 14;
      const xs = [0, 1, 2, 3, 4].map((i) => right - i * sp);
      const start = chaps[0].top + 24;
      const rad = mode === "full" ? 22 : 14;
      const paths = xs.map((x, i) => {
        const y0 = start + Math.abs(2 - i) * 14; // départ en escalier, comme les bras du K
        const yr = rows[i];
        return `M ${x.toFixed(1)} ${y0.toFixed(1)} V ${(yr - rad).toFixed(1)} `
          + `Q ${x.toFixed(1)} ${yr.toFixed(1)} ${(x + rad).toFixed(1)} ${yr.toFixed(1)} `
          + `H ${barLeft[i].toFixed(1)}`;
      });
      // Le nom du chapitre, à la verticale, à gauche des lignes (s'il y a la place).
      const labelX = mode === "full" && xs[4] >= 34 ? xs[4] - 22 : null;
      setGeo({ w: mr.width, h: mr.height, mode, paths, labelX, start, end: rows[4], chaps });
    };
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(main);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  // Défilement : tracé, chapitre en cours, point de lecture, fil du menu.
  useEffect(() => {
    if (!geo) return;
    const main = document.querySelector("main");
    const endEl = document.querySelector<HTMLElement>("[data-fil-end]");
    const navProg = document.querySelector<HTMLElement>(".kl-nav__prog");
    if (!main) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = geo.mode !== "menu";
    // Avec les lignes, le fil du menu ferait doublon : on le masque.
    navProg?.toggleAttribute("data-off", lines);
    navProg?.toggleAttribute("data-chap", !lines);

    let raf = 0;
    const update = () => {
      raf = 0;
      const oy = main.getBoundingClientRect().top;
      const y = window.innerHeight * 0.6 - oy; // le point de lecture
      const p = still ? 1 : Math.min(1, Math.max(0, (y - geo.start) / (geo.end - geo.start)));
      let active = -1;
      geo.chaps.forEach((c, i) => { if (y >= c.top && y < c.bottom) active = i; });

      const svg = svgRef.current;
      if (svg) {
        const paths = svg.querySelectorAll<SVGPathElement>("path");
        paths.forEach((el, i) => {
          el.style.strokeDashoffset = (1 - p).toFixed(4);
          el.dataset.on = i === active ? "1" : "0";
        });
        const dot = svg.querySelector<SVGCircleElement>("circle");
        if (dot) {
          const path = active >= 0 ? paths[active] : null;
          if (path && p > 0 && p < 1 && !still) {
            const pt = path.getPointAtLength(p * path.getTotalLength());
            dot.setAttribute("cx", pt.x.toFixed(1));
            dot.setAttribute("cy", pt.y.toFixed(1));
            dot.setAttribute("fill", COLORS[active]);
            dot.dataset.show = "1";
          } else dot.dataset.show = "0";
        }
      }
      const label = labelRef.current;
      if (label) {
        if (active >= 0) {
          label.textContent = `${String(active + 1).padStart(2, "0")} · ${geo.chaps[active].name}`;
          label.style.color = TEXT[active];
          label.style.transform = `translateY(${(y - 40).toFixed(0)}px) rotate(180deg)`;
          label.dataset.show = "1";
        } else label.dataset.show = "0";
      }
      endEl?.toggleAttribute("data-done", p >= 0.97);

      if (!lines && navProg) {
        navProg.querySelectorAll<HTMLElement>("i").forEach((seg, i) => {
          const c = geo.chaps[i];
          const f = Math.min(1, Math.max(0, (y - c.top) / (c.bottom - c.top)));
          seg.style.setProperty("--f", f.toFixed(3));
        });
      }
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (raf) cancelAnimationFrame(raf);
      navProg?.removeAttribute("data-off");
      navProg?.removeAttribute("data-chap");
    };
  }, [geo]);

  if (!geo || geo.mode === "menu") return null;
  return (
    <>
      <svg
        ref={svgRef}
        className="fil-lines"
        data-mode={geo.mode}
        width={geo.w}
        height={geo.h}
        viewBox={`0 0 ${geo.w} ${geo.h}`}
        aria-hidden="true"
      >
        {geo.paths.map((d, i) => (
          <path key={i} d={d} pathLength={1} stroke={COLORS[i]} />
        ))}
        <circle r={geo.mode === "full" ? 6 : 4} cx={0} cy={0} />
      </svg>
      {geo.labelX !== null && (
        <div ref={labelRef} className="fil-label" style={{ left: geo.labelX }} aria-hidden="true" />
      )}
    </>
  );
}
