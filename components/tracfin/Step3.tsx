// components/tracfin/Step3.tsx — Étape 3 : Récap & validation

"use client";

import { OPTIONS, RISK_LABELS, type DossierForm, type Risk, type ScoreResult, type StatutKey } from "@/lib/tracfin";
import { inputStyle, Sect, Field } from "./primitives";

interface Props {
  form: DossierForm;
  set: <K extends keyof DossierForm>(key: K, value: DossierForm[K]) => void;
  score: ScoreResult;
}

// ─── Palette light contrastée pour Step3 (lisible sur fond blanc) ──
const RISK_LIGHT: Record<Risk, { color: string; bg: string; border: string; label: string }> = {
  green:  { color: "#0F7A4F", bg: "#fff", border: "rgba(11,20,53,0.08)", label: "Sans alerte" },
  orange: { color: "#8F5A00", bg: "#fff", border: "rgba(242,174,10,0.55)", label: "Vigilance" },
  red:    { color: "#B3322D", bg: "#fff", border: "rgba(229,72,61,0.55)", label: "Critique" },
};

interface StatusLight { color: string; bg: string; border: string; title: string; sub: string; }
const STATUS_LIGHT: Record<StatutKey, StatusLight> = {
  valid:    { color: "#0F7A4F", bg: "#EAF7F1", border: "#16A06A", title: "Vigilance standard", sub: "Traiter normalement. Archivage 5 ans (L561-12)." },
  vigilance:{ color: "#8F5A00", bg: "#FFF6E0", border: "#F2AE0A", title: "Vigilance renforcée requise", sub: "Justificatifs additionnels + validation correspondant LCB-FT." },
  stop:     { color: "#8F5A00", bg: "#FFF6E0", border: "#F2AE0A", title: "Vigilance renforcée requise", sub: "Justificatifs additionnels + validation correspondant LCB-FT." },
  critical: { color: "#B3322D", bg: "#FDECEA", border: "#E5483D", title: "Examen renforcé", sub: "Suspension immédiate de la transaction. Délibération formalisée." },
};

export default function Step3({ form, set, score }: Props) {
  const cfg = STATUS_LIGHT[score.statutKey];

  const labelFor = (key: keyof typeof OPTIONS, value: string) =>
    OPTIONS[key]?.find((o) => o.value === value)?.label ?? "—";

  return (
    <>
      {/* Verdict principal */}
      <div
        className="relative rounded-[22px] p-7 mb-7 overflow-hidden"
        style={{ background: "#fff", boxShadow: `0 0 0 1px rgba(11,20,53,0.08), inset 6px 0 0 ${cfg.border}` }}
      >
        <div className="text-[11.5px] mb-2 font-bold" style={{ color: cfg.color }}>
          Niveau de vigilance
        </div>
        <div className="text-3xl font-extrabold tracking-tight mb-2" style={{ color: "#0B1435" }}>
          {cfg.title}
        </div>
        <div className="text-sm max-w-lg" style={{ color: "#5B6487" }}>{cfg.sub}</div>
      </div>

      {/* Détail des risques */}
      <Sect title="Détail par critère">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(score.risks).map(([key, risk]) => {
            if (!risk) return null;
            const rcfg = RISK_LIGHT[risk];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border"
                style={{ background: rcfg.bg, borderColor: rcfg.border }}
              >
                <span className="text-xs font-medium" style={{ color: "#2A3459" }}>{RISK_LABELS[key]}</span>
                <span className="text-[11.5px] font-bold" style={{ color: rcfg.color }}>
                  {rcfg.label}
                </span>
              </div>
            );
          })}

          {score.gelCritique && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border md:col-span-2"
              style={{ background: RISK_LIGHT.red.bg, borderColor: RISK_LIGHT.red.border }}>
              <span className="text-xs font-medium" style={{ color: RISK_LIGHT.red.color }}>Gel des avoirs</span>
              <span className="text-[11.5px] font-bold" style={{ color: RISK_LIGHT.red.color }}>Critique</span>
            </div>
          )}
          {score.ppeVigilance && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border md:col-span-2"
              style={{ background: RISK_LIGHT.orange.bg, borderColor: RISK_LIGHT.orange.border }}>
              <span className="text-xs font-medium" style={{ color: RISK_LIGHT.orange.color }}>Personne politiquement exposée</span>
              <span className="text-[11.5px] font-bold" style={{ color: RISK_LIGHT.orange.color }}>Vigilance</span>
            </div>
          )}
        </div>
      </Sect>

      {/* Synthèse client */}
      <Sect title="Synthèse" sub="Données saisies">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-[11.5px] mb-1" style={{ color: "#98A0BD" }}>Type de client</div>
            <div style={{ color: "#0B1435" }}>{form.typeClient === "morale" ? "Personne Morale" : "Personne Physique"}</div>
          </div>
          <div>
            <div className="text-[11.5px] mb-1" style={{ color: "#98A0BD" }}>Nom</div>
            <div style={{ color: "#0B1435" }}>{form.nomPrenom || "—"}</div>
          </div>
          <div>
            <div className="text-[11.5px] mb-1" style={{ color: "#98A0BD" }}>Origine des fonds</div>
            <div style={{ color: "#0B1435" }}>{labelFor("origineFonds", form.origineFonds)}</div>
          </div>
          <div>
            <div className="text-[11.5px] mb-1" style={{ color: "#98A0BD" }}>Montage</div>
            <div style={{ color: "#0B1435" }}>{labelFor("montageFinancier", form.montageFinancier)}</div>
          </div>
        </div>
      </Sect>

      {/* Validation par l'employé */}
      <Sect title="Validation" sub="Agent en charge">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nom de l'employé">
            <input className={inputStyle} value={form.nomEmploye} onChange={(e) => set("nomEmploye", e.target.value)} placeholder="Votre nom" />
          </Field>
          <Field label="Responsable LCB-FT">
            <input className={inputStyle} value={form.responsableLCBFT} onChange={(e) => set("responsableLCBFT", e.target.value)} placeholder="Nom du responsable" />
          </Field>
        </div>

        <Field label="Formation Tracfin">
          <select
            value={form.formation}
            onChange={(e) => set("formation", e.target.value)}
            className={`${inputStyle} appearance-none cursor-pointer`}
          >
            <option value="">— Sélectionner —</option>
            {OPTIONS.formation.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </Sect>
    </>
  );
}