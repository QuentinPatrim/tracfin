// components/landing/FilRouge.tsx — Le fil rouge de la page d'accueil
//
// Les cinq barres du K deviennent cinq lignes qui accompagnent la lecture, comme dans
// les carrousels Klaris :
//  - elles sortent du bas du fût du grand K du haut de page (.hm-stem), se dessinent une
//    fois à l'arrivée sur la page, passent sous les boutons puis rejoignent la marge ;
//  - dans la marge gauche, elles se dessinent au fil du défilement ; la ligne du chapitre
//    en cours s'épaissit, un point marque l'endroit où l'on lit et, si la marge le
//    permet, le nom du chapitre l'accompagne ;
//  - en bas de page, elles tournent vers la droite et rejoignent les barres d'un K
//    (élément marqué data-fil-end) : le fil reforme le logo ; en continuant de
//    descendre, ce K glisse jusqu'à l'appel final (data-fil-dock) pendant que les fils
//    s'estompent ;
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

/** Position du K final sans le déplacement qu'on lui applique (coordonnées de l'écran). */
function kHome(endEl: HTMLElement) {
  const er = endEl.getBoundingClientRect();
  const k = endEl.querySelector<HTMLElement>(".lp-filk__k");
  if (!k) return { left: er.left, top: er.top, size: er.width };
  return { left: er.left + k.offsetLeft, top: er.top + k.offsetTop, size: k.offsetWidth };
}
type Geo = {
  w: number; h: number; mode: Mode;
  paths: string[]; intro: number[]; labelX: number | null;
  start: number; end: number;
  chaps: { top: number; bottom: number; name: string }[];
};

export default function FilRouge() {
  const [geo, setGeo] = useState<Geo | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  // Heure de départ de l'introduction : fixée une fois, pour ne pas la rejouer quand la
  // page change de hauteur (images chargées, fenêtre redimensionnée).
  const introStart = useRef<number | null>(null);

  // Géométrie : au chargement, au redimensionnement et quand la page change de hauteur.
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const measure = () => {
      const mr = main.getBoundingClientRect();
      const oy = mr.top, ox = mr.left;
      const chapEls = Array.from(document.querySelectorAll<HTMLElement>("div[data-chap]"))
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

      const kr = kHome(endEl);
      const ks = kr.size;
      const rows = [0, 1, 2, 3, 4].map((i) => kr.top - oy + ((17 + i * 16.5) / 100) * ks);
      const barLeft = BAR_X.map((x) => kr.left - ox + (x / 100) * ks);

      // Cinq lignes dans la marge, au plus près du texte sans le toucher ;
      // la cobalt est la plus proche du texte (elle tourne la première vers le K).
      const sp = mode === "full" ? Math.min(9, Math.max(6, gutter / 12)) : 5;
      const right = mode === "full" ? gutter - 26 : gutter - 14;
      const xs = [0, 1, 2, 3, 4].map((i) => right - i * sp);
      const rad = mode === "full" ? 22 : 14;
      const f = (n: number) => n.toFixed(1);
      // La fin : de la marge vers les barres du K final.
      const tail = (x: number, i: number) => `V ${f(rows[i] - rad)} Q ${f(x)} ${f(rows[i])} ${f(x + rad)} ${f(rows[i])} H ${f(barLeft[i])}`;

      // Le départ : le bas du fût du grand K, si le haut de page est sur deux colonnes.
      const stem = document.querySelector<HTMLElement>(".hm-stem");
      const under = document.querySelector<HTMLElement>(".lp-hero__by") ?? document.querySelector<HTMLElement>(".lp-hero__ctas");
      const stage = document.querySelector<HTMLElement>(".lp-hero .hs-window") ?? document.querySelector<HTMLElement>(".lp-hero .hs");
      let start = chaps[0].top + 24;
      let paths: string[];
      let intro: number[] = [0, 0, 0, 0, 0];
      const sr = stem?.getBoundingClientRect();
      const ur = under?.getBoundingClientRect();
      const tr = stage?.getBoundingClientRect();
      const twoCols = sr && ur && sr.left - ox > mr.width * 0.45;
      if (twoCols && sr && ur) {
        const sd = mode === "full" ? 7 : 5;
        const cx = sr.left - ox + sr.width / 2;
        const y0 = sr.bottom - oy + 2;
        const room = tr ? tr.top - ur.bottom : 60;
        const sb = Math.max(4, Math.min(sd, (room - 24) / 5));
        const top = ur.bottom - oy + Math.min(16, Math.max(8, (room - 5 * sb) / 2));
        const r = 16;
        paths = xs.map((xg, i) => {
          // Pas de croisement : la ligne la plus à gauche sous le fût (corail) tourne
          // la plus haut, puis la plus à gauche dans la marge.
          const x0 = cx + (2 - i) * sd;
          const yb = top + (4 - i) * sb;
          intro[i] = (yb - r - y0) + (Math.PI * r) / 2 + (x0 - r - (xg + r)) + (Math.PI * r) / 2;
          return `M ${f(x0)} ${f(y0)} V ${f(yb - r)} Q ${f(x0)} ${f(yb)} ${f(x0 - r)} ${f(yb)} `
            + `H ${f(xg + r)} Q ${f(xg)} ${f(yb)} ${f(xg)} ${f(yb + r)} ` + tail(xg, i);
        });
        start = top + 4 * sb + r;
      } else {
        intro = [0, 0, 0, 0, 0];
        paths = xs.map((x, i) => {
          const y0 = start + Math.abs(2 - i) * 14; // départ en escalier, comme les bras du K
          return `M ${f(x)} ${f(y0)} ` + tail(x, i);
        });
      }
      // Le nom du chapitre, à la verticale, à gauche des lignes (s'il y a la place).
      const labelX = mode === "full" && xs[4] >= 34 ? xs[4] - 22 : null;
      setGeo({ w: mr.width, h: mr.height, mode, paths, intro, labelX, start, end: rows[4], chaps });
    };
    measure();
    // Le haut de page entre en glissant : on remesure une fois ses animations finies.
    const late = window.setTimeout(measure, 1300);
    const ro = new ResizeObserver(() => measure());
    ro.observe(main);
    window.addEventListener("resize", measure);
    // Le défilement redemande une mesure si la page a bougé sans changer de taille.
    window.addEventListener("fil:measure", measure);
    return () => {
      window.clearTimeout(late); ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("fil:measure", measure);
    };
  }, []);

  // Défilement : tracé, chapitre en cours, point de lecture, fil du menu.
  useEffect(() => {
    if (!geo) return;
    const main = document.querySelector("main");
    const endEl = document.querySelector<HTMLElement>("[data-fil-end]");
    const navProg = document.querySelector<HTMLElement>(".kl-nav__prog");
    const dock = document.querySelector<HTMLElement>("[data-fil-dock]");
    const kSpan = endEl?.querySelector<HTMLElement>(".lp-filk__k") ?? null;
    if (!main) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Sans animation, le K reste en place et la pastille de l'appel final montre le sien.
    dock?.toggleAttribute("data-wait", !still);
    const lines = geo.mode !== "menu";
    // Avec les lignes, le fil du menu ferait doublon : on le masque.
    navProg?.toggleAttribute("data-off", lines);
    navProg?.toggleAttribute("data-bychap", !lines);

    // Introduction : le fil se déroule du grand K, une seule fois, à l'arrivée sur la page.
    if (introStart.current === null) introStart.current = performance.now() + 1500;
    const t0 = introStart.current;
    const INTRO_MS = 1300;
    let introT = still ? 1 : 0;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (introT < 1) {
        const k = Math.min(1, Math.max(0, (performance.now() - t0) / INTRO_MS));
        introT = 1 - Math.pow(1 - k, 3);
        if (introT < 1) raf = requestAnimationFrame(update);
      }
      const oy = main.getBoundingClientRect().top;
      const y = window.innerHeight * 0.6 - oy; // le point de lecture
      // Garde-fou : si le K final n'est plus là où on l'avait mesuré, on remesure.
      const kNow = endEl ? kHome(endEl) : null;
      if (kNow && Math.abs(kNow.top - oy + (83 / 100) * kNow.size - geo.end) > 4) {
        window.dispatchEvent(new Event("fil:measure"));
      }
      const p = still ? 1 : Math.min(1, Math.max(0, (y - geo.start) / (geo.end - geo.start)));
      let active = -1;
      geo.chaps.forEach((c, i) => { if (y >= c.top && y < c.bottom) active = i; });

      const svg = svgRef.current;
      if (svg) {
        const paths = svg.querySelectorAll<SVGPathElement>("path");
        const drawn: number[] = [];
        paths.forEach((el, i) => {
          const total = el.getTotalLength();
          const a = geo.intro[i];
          const d = Math.max(a * introT, p > 0 ? a + (total - a) * p : 0);
          drawn[i] = d;
          el.style.strokeDashoffset = (1 - d / total).toFixed(4);
          el.dataset.on = i === active ? "1" : "0";
        });
        const dot = svg.querySelector<SVGCircleElement>("circle");
        if (dot) {
          const path = active >= 0 ? paths[active] : null;
          if (path && p > 0 && p < 1 && !still) {
            const pt = path.getPointAtLength(drawn[active]);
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

      // Le K du fil glisse vers la pastille de l'appel final, les fils s'estompent.
      if (!still && endEl && kSpan && dock) {
        const er = endEl.getBoundingClientRect();
        const kw = kSpan.offsetWidth;
        const hx = er.left + kSpan.offsetLeft + kw / 2;
        const hy = er.top + kSpan.offsetTop + kSpan.offsetHeight / 2;
        const dr = dock.getBoundingClientRect();
        const dx = dr.left + dr.width / 2 - hx;
        const dy = dr.top + dr.height / 2 - hy;
        const span = Math.max(240, dy); // le K arrive quand la pastille atteint sa place d'origine
        const q0 = Math.min(1, Math.max(0, (y - geo.end - 30) / span));
        const q = q0 * q0 * (3 - 2 * q0);
        const sc = 1 + (72 / 96 - 1) * q;
        kSpan.style.transform = q > 0 ? `translate(${(dx * q).toFixed(1)}px, ${(dy * q).toFixed(1)}px) scale(${sc.toFixed(3)})` : "";
        const arrived = q0 >= 0.999;
        kSpan.style.opacity = arrived ? "0" : "1";
        dock.toggleAttribute("data-arrived", arrived);
        if (svg) svg.style.opacity = (1 - q).toFixed(3);
        if (label) label.style.opacity = q > 0 ? "0" : "";
      }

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
      navProg?.removeAttribute("data-bychap");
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
