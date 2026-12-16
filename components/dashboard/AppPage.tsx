// components/dashboard/AppPage.tsx — En-tête commun des écrans de l'application
//
// Même grammaire que « Vos ventes » : un petit repère (la référence du texte, en
// clair), un grand titre, une phrase, et les actions à droite. Pas de « Retour au
// tableau de bord » : la barre latérale (ou les onglets du bas) est toujours là.
// Styles dans app/dashboard/dashboard.css (.ap-*).

import type { ReactNode } from "react";

export function PageHead({ kicker, title, lede, actions }: { kicker?: ReactNode; title: ReactNode; lede?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="ap-head">
      <div className="ap-head-txt">
        {kicker && <p className="ap-kicker">{kicker}</p>}
        <h1 className="page-title">{title}</h1>
        {lede && <p className="ap-lede">{lede}</p>}
      </div>
      {actions && <div className="ap-actions">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="ap-sec-h">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/* L'étiquette de vigilance du portefeuille : quatre barres de plus en plus longues,
   comme sur le site (l'étiquette énergie), avec le nombre de dossiers à chaque niveau. */
const LEVELS = [
  { key: "vigilance_standard", label: "Vigilance standard", c: "#16A06A", w: 44 },
  { key: "vigilance_renforcee", label: "Vigilance renforcée", c: "#F2AE0A", w: 56 },
  { key: "examen_renforce", label: "Examen renforcé", c: "#F07A2B", w: 68 },
  { key: "interdiction", label: "Interdiction", c: "#E5483D", w: 80 },
] as const;

export function EtiquettePortefeuille({ counts, total, note }: { counts: Record<(typeof LEVELS)[number]["key"], number>; total: number; note?: ReactNode }) {
  return (
    <div className="ap-card ap-etq">
      <div className="ap-etq-h">
        <b>{total}</b>
        <span>dossier{total > 1 ? "s" : ""} actif{total > 1 ? "s" : ""}{note ? <> · {note}</> : null}</span>
      </div>
      <ul>
        {LEVELS.map((l, i) => {
          const n = counts[l.key] ?? 0;
          return (
            <li key={l.key} data-zero={n === 0 ? "" : undefined}>
              <span className="ap-etq-bar" style={{ width: `${l.w}%`, background: l.c }}>
                <i>{i + 1}</i>{l.label}
              </span>
              <span className="ap-etq-n">
                <b>{n}</b>
                <small>{total > 0 ? `${Math.round((n / total) * 100)} %` : "—"}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
