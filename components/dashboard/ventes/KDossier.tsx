// components/dashboard/ventes/KDossier.tsx — Le K d'une personne
//
// Le logo Klaris, redessiné pour un dossier : le fût et les cinq barres, une par
// obligation. Une barre pleine = faite ; pâle = à faire ; contour rouge = à traiter ;
// grise = sans objet (pas de soupçon) ; pointillée = faite par une autre agence.
// Le K de la personne se remplit à mesure que son dossier avance.

import { OBLIGATIONS, type BarState } from "./model";

const X = [58, 46, 33, 46, 58];

export default function KDossier({ bars, size = 30, muted = false }: { bars: BarState[]; size?: number; muted?: boolean }) {
  const label = OBLIGATIONS.map((o, i) => `${o.label} : ${STATE_LABEL[bars[i]]}`).join(", ");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label} style={{ flex: "none", opacity: muted ? 0.45 : 1 }}>
      <title>{label}</title>
      <rect x="10" y="10" width="18" height="80" rx="9" fill={bars.every((b) => b === "ext") ? "none" : "#2F5BFF"}
        stroke={bars.every((b) => b === "ext") ? "#98A0BD" : "none"} strokeWidth="4" strokeDasharray="7 6" />
      {OBLIGATIONS.map((o, i) => {
        const s = bars[i];
        const common = { x: X[i] + 2, y: 12 + i * 16.5, width: 28, height: 11, rx: 5.5 } as const;
        if (s === "done") return <rect key={o.key} {...common} fill={o.c} />;
        if (s === "alert") return <rect key={o.key} {...common} fill="#fff" stroke="#E5483D" strokeWidth="4" />;
        if (s === "na") return <rect key={o.key} {...common} fill="#E6E9F4" />;
        if (s === "ext") return <rect key={o.key} {...common} fill="none" stroke="#98A0BD" strokeWidth="3.5" strokeDasharray="6 5" />;
        return <rect key={o.key} {...common} fill={o.c} opacity="0.2" />;
      })}
    </svg>
  );
}

export const STATE_LABEL: Record<BarState, string> = {
  done: "fait",
  todo: "à faire",
  alert: "à traiter",
  na: "sans objet",
  ext: "par l'autre agence",
};
