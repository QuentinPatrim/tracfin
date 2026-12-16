// app/dashboard/cartographie/CartographyClient.tsx — UI de la cartographie risques

"use client";

import { downloadFile } from "@/components/dashboard/docs/download";
import Link from "next/link";
import { useState } from "react";
import { PageHead, EtiquettePortefeuille, SectionTitle } from "@/components/dashboard/AppPage";
import { FileDown, ShieldAlert, MapPin, AlertTriangle, Users, Building2, Activity, ArrowRight, ArrowLeft } from "lucide-react";
import type { Cartography } from "@/lib/cartography";

interface Props {
  carto: Cartography;
}

function fmtPct(n: number, total: number): string {
  if (total === 0) return "0%";
  return `${Math.round((n / total) * 100)}%`;
}

function fmtRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleDateString("fr-FR", { month: "short", year: "numeric" })} → ${e.toLocaleDateString("fr-FR", { month: "short", year: "numeric" })}`;
}

export default function CartographyClient({ carto }: Props) {
  const [exporting, setExporting] = useState(false);

  const total = carto.totalActive;
  const nVigilance = carto.niveau.vigilance_renforcee;
  const nExamen = carto.niveau.examen_renforce;
  const nInterdiction = carto.niveau.interdiction;
  const flaggedDossiers = nVigilance + nExamen + nInterdiction;

  const exportPdf = async () => {
    setExporting(true);
    try {
      await downloadFile("/api/cartography/pdf", `cartographie-risques-klaris-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de l'export");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="ap">
      <PageHead
        kicker="Art. L.561-4-1 du CMF"
        title="Cartographie des risques"
        lede={<>Synthèse des risques de blanchiment et de financement du terrorisme du portefeuille, {fmtRange(carto.rangeStart, carto.rangeEnd)}. C&apos;est souvent le premier document demandé lors d&apos;un contrôle DGCCRF.</>}
        actions={<>
          {total > 0 && <Link href="/dashboard/document?d=cartographie" className="ghost-btn">Voir le document</Link>}
          <button type="button" onClick={exportPdf} disabled={exporting || total === 0} className="btn-grad">
            <FileDown size={15} />{exporting ? "Génération…" : "Exporter en PDF"}
          </button>
        </>}
      />

      <EtiquettePortefeuille
        counts={carto.niveau}
        total={total}
        note={carto.totalArchived > 0 ? `${carto.totalArchived} archivé${carto.totalArchived > 1 ? "s" : ""}, conservé${carto.totalArchived > 1 ? "s" : ""} cinq ans` : undefined}
      />

      {/* ─── Risques transverses détectés ───────────────────────────── */}
      <Section title="Risques transverses détectés" sub="Cumul des signaux sur la période">
        {carto.topRiskTypologies.length === 0 ? (
          <EmptyState text="Aucun signal de risque significatif détecté sur la période." />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
            {carto.topRiskTypologies.map((t) => (
              <TypologyCard key={t.key} label={t.key} count={t.count} />
            ))}
          </div>
        )}
      </Section>

      {/* ─── Géographie ─────────────────────────────────────────────── */}
      <Section title="Exposition géographique" sub="Pays en liste grise / noire GAFI flaggés en rouge">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          <CountTable
            icon={MapPin}
            heading="Résidence fiscale du client"
            rows={carto.geographieResidence}
          />
          <CountTable
            icon={MapPin}
            heading="Lieu du bien"
            rows={carto.geographieLieuBien}
          />
        </div>
      </Section>

      {/* ─── Origine fonds & opérations ────────────────────────────── */}
      <Section title="Origine des fonds et opérations" sub="Distribution des modalités rencontrées">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <CountTable icon={Activity} heading="Origine des fonds" rows={carto.origineFonds} />
          <CountTable icon={Activity} heading="Mode de paiement" rows={carto.modePaiement} />
          <CountTable icon={Building2} heading="Type de bien" rows={carto.typeBien} />
        </div>
      </Section>

      {/* ─── Tendance mensuelle ─────────────────────────────────────── */}
      <Section title="Tendance mensuelle" sub="Évolution sur 12 mois — utile pour démontrer l'amélioration continue">
        <MonthlyChart monthly={carto.monthly} />
      </Section>

      {/* ─── Dossiers à examiner ────────────────────────────────────── */}
      <Section
        title="Dossiers nécessitant une attention"
        sub="Vigilance examen renforcé ou interdiction (action requise)"
      >
        {carto.dossiersAtRisk.length === 0 ? (
          <EmptyState text="Aucun dossier actif en examen renforcé ou interdiction." />
        ) : (
          <div style={{ background: "#fff", boxShadow: "0 0 0 1px rgba(11,20,53,0.07)", borderRadius: 20, overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: 520, borderCollapse: "collapse", fontSize: 13 }}>
              <thead style={{ background: "#F5F7FF" }}>
                <tr>
                  <Th>Client</Th>
                  <Th>Type</Th>
                  <Th>Niveau</Th>
                  <Th>Maj.</Th>
                  <Th style={{ width: 50 }} />
                </tr>
              </thead>
              <tbody>
                {carto.dossiersAtRisk.map((d) => (
                  <tr key={d.id} style={{ borderTop: "1px solid rgba(11,20,53,0.05)" }}>
                    <Td style={{ fontWeight: 500, color: "#0B1435" }}>{d.nom_prenom}</Td>
                    <Td style={{ color: "#5B6487" }}>{d.type_client === "morale" ? "Personne morale" : "Personne physique"}</Td>
                    <Td><NiveauBadge n={d.niveau} /></Td>
                    <Td style={{ color: "#5B6487" }}>
                      {new Date(d.updated_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                    </Td>
                    <Td>
                      <Link
                        href={`/dashboard/${d.id}`}
                        style={{ color: "#2F5BFF", display: "inline-flex", alignItems: "center", gap: 3 }}
                      >
                        Ouvrir <ArrowRight size={12} />
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* ─── Stats screening sanctions ──────────────────────────────── */}
      {carto.screening.runsTotal > 0 && (
        <Section
          title="Activité screening sanctions"
          sub="Appels au service de vérification automatique (OpenSanctions)"
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            <KpiCard icon={Activity} label="Vérifications" value={carto.screening.runsTotal.toString()} sub="Sur la période" tone="info" />
            <KpiCard
              icon={ShieldAlert}
              label="Correspondances"
              value={carto.screening.runsWithMatches.toString()}
              sub={`${fmtPct(carto.screening.runsWithMatches, carto.screening.runsTotal)} des vérifications`}
              tone={carto.screening.runsWithMatches > 0 ? "warn" : "info"}
            />
            {carto.screening.topScore !== null && (
              <KpiCard
                icon={AlertTriangle}
                label="Top score atteint"
                value={`${Math.round(carto.screening.topScore * 100)}%`}
                sub="Sur l'ensemble des vérifications"
                tone={carto.screening.topScore >= 0.85 ? "critical" : carto.screening.topScore >= 0.7 ? "warn" : "info"}
              />
            )}
          </div>
        </Section>
      )}

      {/* ─── Note méthodologique ─────────────────────────────────────── */}
      <div
        style={{
          padding: "14px 16px",
          background: "#F5F7FF",
          borderRadius: 18,
          fontSize: 12.5,
          color: "#2A3459",
          lineHeight: 1.55,
        }}
      >
        <strong style={{ color: "#0B1435" }}>Méthodologie.</strong>{" "}
        Cette cartographie est générée automatiquement à partir des dossiers KYC ayant été instruits dans Klaris sur la période indiquée.
        Les pays sont rapportés contre la liste grise/noire GAFI maintenue dans l&apos;application.
        Les critères de classification s&apos;appuient sur l&apos;algorithme propriétaire Klaris v2, versionné et déterministe (cf. attestations).
        Les lignes directrices conjointes DGCCRF–Tracfin (6 novembre 2018) prévoient une actualisation <strong>régulière</strong> de l&apos;évaluation des risques.
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────── */

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section>
      <SectionTitle title={title} sub={sub} />
      {children}
    </section>
  );
}

function TypologyCard({ label, count }: { label: string; count: number }) {
  return (
    <div
      style={{
        padding: 12,
        background: "white",
        border: "1px solid rgba(11,20,53,0.08)",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <span style={{ fontSize: 12.5, color: "#0B1435" }}>{label}</span>
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          padding: "3px 8px",
          background: "#EEF2FF",
          color: "#1F45E0",
          borderRadius: 999,
        }}
      >
        {count}
      </span>
    </div>
  );
}

function CountTable({
  icon: Icon, heading, rows,
}: {
  icon: React.ComponentType<{ size?: number }>;
  heading: string;
  rows: Array<{ key: string; count: number; flagged?: boolean }>;
}) {
  return (
    <div style={{ background: "white", borderRadius: 20, padding: 16, boxShadow: "0 0 0 1px rgba(11,20,53,0.07), 0 10px 30px -22px rgba(11,20,53,0.3)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#0B1435", marginBottom: 10 }}>
        <Icon size={12} /> {heading}
      </div>
      {rows.length === 0 ? (
        <div style={{ fontSize: 12, color: "#98A0BD" }}>Aucune donnée sur la période.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {rows.slice(0, 8).map((r) => (
            <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 0", fontSize: 12.5 }}>
              <span style={{ color: r.flagged ? "#B3322D" : "#0B1435", fontWeight: r.flagged ? 700 : 500 }}>
                {r.key}{r.flagged && " · liste GAFI"}
              </span>
              <span style={{ color: "#5B6487", fontWeight: 500 }}>{r.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MonthlyChart({ monthly }: { monthly: Cartography["monthly"] }) {
  const maxTotal = Math.max(...monthly.map((m) => m.total), 1);

  return (
    <div style={{ background: "white", borderRadius: 20, padding: 18, boxShadow: "0 0 0 1px rgba(11,20,53,0.07), 0 10px 30px -22px rgba(11,20,53,0.3)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120, marginBottom: 8 }}>
        {monthly.map((m) => {
          const flagHeight = ((m.renforcee + m.examen + m.interdiction) / maxTotal) * 100;
          const totalHeight = (m.total / maxTotal) * 100;
          return (
            <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", position: "relative" }}>
              <div
                style={{
                  height: `${totalHeight}%`,
                  background: "#DDE3F7",
                  borderRadius: 4,
                  position: "relative",
                  minHeight: m.total > 0 ? 2 : 0,
                }}
                title={`${m.month} : ${m.total} dossiers (${m.renforcee + m.examen + m.interdiction} à risque)`}
              >
                {flagHeight > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: `${(flagHeight / totalHeight) * 100}%`,
                      background: "#F07A2B",
                      borderRadius: 4,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 6, fontSize: 10, color: "#98A0BD" }}>
        {monthly.map((m) => (
          <div key={m.month} style={{ flex: 1, textAlign: "center" }}>
            {m.month.slice(5)}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 11, color: "#5B6487" }}>
        <Legend color="#DDE3F7" label="Total dossiers" />
        <Legend color="#F07A2B" label="Dossiers à risque (renforcée et plus)" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 10, height: 10, background: color, borderRadius: 2, display: "inline-block" }} />
      {label}
    </span>
  );
}

function NiveauBadge({ n }: { n: string }) {
  const cfg = {
    vigilance_standard: { color: "#0F7A4F", bg: "#EAF7F1", label: "Standard" },
    vigilance_renforcee: { color: "#8F5A00", bg: "#FFF6E0", label: "Renforcée" },
    examen_renforce: { color: "#B4501A", bg: "#FDEFE6", label: "Examen renforcé" },
    interdiction: { color: "white", bg: "#E5483D", label: "Interdiction" },
  }[n] ?? { color: "#5B6487", bg: "rgba(151,146,180,0.10)", label: n };

  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 600,
        padding: "3px 8px",
        borderRadius: 999,
        background: cfg.bg,
        color: cfg.color,
        whiteSpace: "nowrap",
      }}
    >
      {cfg.label}
    </span>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div
      style={{
        padding: 22,
        background: "#fff",
        boxShadow: "0 0 0 1px rgba(11,20,53,0.07)",
        borderRadius: 20,
        fontSize: 13.5,
        color: "#0F7A4F",
        textAlign: "center",
      }}
    >
      ✓ {text}
    </div>
  );
}

function Th({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th
      style={{
        textAlign: "left",
        padding: "10px 14px",
        fontSize: 10.5,
        fontWeight: 700,
        color: "#5B6487",
        ...style,
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <td style={{ padding: "10px 14px", ...style }}>{children}</td>;
}

/* Chiffre simple : carte blanche, le ton ne colore qu'un point. */
function KpiCard({ icon: Icon, label, value, sub, tone }: {
  icon: React.ComponentType<{ size?: number }>; label: string; value: string; sub: string; tone: "info" | "warn" | "critical";
}) {
  const dot = tone === "critical" ? "#E5483D" : tone === "warn" ? "#F2AE0A" : "#2F5BFF";
  return (
    <div style={{ background: "#fff", borderRadius: 20, padding: 16, boxShadow: "0 0 0 1px rgba(11,20,53,0.07)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 700, color: "#5B6487" }}>
        <span style={{ width: 8, height: 8, borderRadius: 99, background: dot }} />
        <Icon size={13} />{label}
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 6, color: "#0B1435" }}>{value}</div>
      <div style={{ fontSize: 12, color: "#5B6487", marginTop: 2 }}>{sub}</div>
    </div>
  );
}
