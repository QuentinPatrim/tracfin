// components/landing/FilRouge.tsx — Le fil rouge de la page d'accueil
//
// Les cinq barres du K deviennent cinq lignes qui accompagnent la lecture, comme dans
// les carrousels Klaris :
//  - sur un écran large, elles descendent dans la marge gauche et se dessinent au fil du
//    défilement ; la ligne du chapitre en cours s'épaissit ;
//  - en bas de page, elles tournent vers la droite et rejoignent les barres d'un K
//    (élément marqué data-fil-end) : le fil reforme le logo ;
//  - quand la marge est trop étroite (téléphone, petit portable), elles deviennent une
//    barre de progression en cinq segments, en haut de l'écran.
//
// La page marque ses cinq chapitres avec data-chap="1" … "5" et le K final avec
// data-fil-end. Aucune ligne ne passe sur le texte : elles restent dans la marge, puis
// dans l'espace vide autour du K final.
// Si l'utilisateur demande moins d'animations, tout est affiché d'emblée, sans mouvement.

"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#2F5BFF", "#5468FF", "#9A6BEB", "#EC6A93", "#FF6A4D"];
/* Position horizontale du bord gauche de chaque barre du K (repère 0-100 du logo). */
const BAR_X = [58, 46, 33, 46, 58];
/* Marge minimale (px) pour dessiner les lignes ; en dessous, barre de progression. */
const MIN_GUTTER = 56;

type Geo = {
  w: number; h: number;
  paths: string[];
  start: number; end: number;
  chaps: { top: number; bottom: number }[];
};

export default function FilRouge() {
  const [geo, setGeo] = useState<Geo | null>(null);
  const [mode, setMode] = useState<"lines" | "band">("band");
  const svgRef = useRef<SVGSVGElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);

  // Géométrie : recalculée au chargement, au redimensionnement et quand la page change de hauteur.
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
        return { top: r.top - oy, bottom: r.bottom - oy };
      });
      const gutter = wrap.getBoundingClientRect().left - ox
        + parseFloat(getComputedStyle(wrap).paddingLeft) - 8;
      const useLines = gutter >= MIN_GUTTER;
      setMode(useLines ? "lines" : "band");

      // Le K final : position des barres en coordonnées de la page.
      const svgK = endEl.querySelector("svg");
      const kr = (svgK ?? endEl).getBoundingClientRect();
      const ks = kr.width;
      const rows = [0, 1, 2, 3, 4].map((i) => kr.top - oy + ((17 + i * 16.5) / 100) * ks);
      const barLeft = BAR_X.map((x) => kr.left - ox + (x / 100) * ks);

      // Cinq lignes dans la marge : la cobalt au plus près du texte (elle tourne la première).
      const sp = Math.min(9, Math.max(6, gutter / 9));
      // Au plus près du texte, sans le toucher.
      const right = Math.max(4 * sp + 8, gutter - 18);
      const xs = [0, 1, 2, 3, 4].map((i) => right - i * sp);
      const start = chaps[0].top + 24;
      const rad = 22;
      const paths = xs.map((x, i) => {
        // Départ en escalier, comme les bras du K.
        const y0 = start + Math.abs(2 - i) * 14;
        const yr = rows[i];
        return `M ${x.toFixed(1)} ${y0.toFixed(1)} V ${(yr - rad).toFixed(1)} `
          + `Q ${x.toFixed(1)} ${yr.toFixed(1)} ${(x + rad).toFixed(1)} ${yr.toFixed(1)} `
          + `H ${barLeft[i].toFixed(1)}`;
      });
      setGeo({ w: mr.width, h: mr.height, paths, start, end: rows[4], chaps });
    };
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(main);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  // Défilement : avancement du tracé, chapitre en cours, barre de progression.
  useEffect(() => {
    if (!geo) return;
    const main = document.querySelector("main");
    const endEl = document.querySelector<HTMLElement>("[data-fil-end]");
    if (!main) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const oy = main.getBoundingClientRect().top;
      // Le point de lecture : 60 % de la hauteur de l'écran.
      const y = window.innerHeight * 0.6 - oy;
      const p = still ? 1 : Math.min(1, Math.max(0, (y - geo.start) / (geo.end - geo.start)));
      let active = -1;
      geo.chaps.forEach((c, i) => { if (y >= c.top && y < c.bottom) active = i; });

      const svg = svgRef.current;
      if (svg) {
        svg.querySelectorAll<SVGPathElement>("path").forEach((el, i) => {
          el.style.strokeDashoffset = (1 - p).toFixed(4);
          el.dataset.on = i === active ? "1" : "0";
        });
      }
      endEl?.toggleAttribute("data-done", p >= 0.97);

      const band = bandRef.current;
      if (band) {
        band.querySelectorAll<HTMLElement>("i").forEach((seg, i) => {
          const c = geo.chaps[i];
          const f = still ? 1 : Math.min(1, Math.max(0, (y - c.top) / (c.bottom - c.top)));
          seg.style.setProperty("--f", f.toFixed(3));
        });
        band.dataset.show = y > geo.chaps[0].top - window.innerHeight * 0.3 ? "1" : "0";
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
    };
  }, [geo, mode]);

  if (!geo) return null;
  return mode === "lines" ? (
    <svg
      ref={svgRef}
      className="fil-lines"
      width={geo.w}
      height={geo.h}
      viewBox={`0 0 ${geo.w} ${geo.h}`}
      aria-hidden="true"
    >
      {geo.paths.map((d, i) => (
        <path key={i} d={d} pathLength={1} stroke={COLORS[i]} />
      ))}
    </svg>
  ) : (
    <div ref={bandRef} className="fil-band" aria-hidden="true">
      {COLORS.map((c) => (
        <i key={c} style={{ "--c": c } as React.CSSProperties} />
      ))}
    </div>
  );
}
