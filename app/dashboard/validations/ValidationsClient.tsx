// app/dashboard/validations/ValidationsClient.tsx — Queue de validation + correspondants

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, UserCheck, ShieldCheck, Clock, Users, Loader2, Check, X } from "lucide-react";
import { PageHead } from "@/components/dashboard/AppPage";

interface PendingValidation {
  id: string;
  dossier_id: string;
  requested_by: string;
  requested_by_name: string;
  niveau_at_request: string | null;
  niveau: string | null;
  nom_prenom: string;
  type_client: string;
  requested_at: string;
}

interface Member {
  userId: string;
  name: string;
  email: string;
  role: string;
  isAdmin: boolean;
  isCorrespondant: boolean;
}

export default function ValidationsClient({ isOrgContext }: { isOrgContext: boolean }) {
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<PendingValidation[]>([]);
  const [canValidate, setCanValidate] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [canManage, setCanManage] = useState(false);

  const load = useCallback(async () => {
    const [q, c] = await Promise.all([
      fetch("/api/organisation/validations").then((r) => r.ok ? r.json() : null),
      fetch("/api/organisation/correspondants").then((r) => r.ok ? r.json() : null),
    ]);
    if (q) {
      setPending(q.pending ?? []);
      setCanValidate(q.canValidate);
      setCurrentUserId(q.currentUserId);
    }
    if (c?.members) {
      setMembers(c.members);
      setCanManage(c.canManage);
    }
  }, []);

  useEffect(() => {
    if (!isOrgContext) { setLoading(false); return; }
    (async () => { await load(); setLoading(false); })();
  }, [isOrgContext, load]);

  return (
    <div className="ap">
      <PageHead
        kicker="Art. L.561-32 du CMF"
        title="Validations à quatre yeux"
        lede="Les dossiers en examen renforcé ou en interdiction sont validés par un correspondant LCB-FT distinct de l'agent qui les a instruits."
      />

      {!isOrgContext && (
        <div className="ap-note">
          La validation à quatre yeux est une fonctionnalité <strong>organisation</strong> (plan Agence). En compte personnel, vous êtes votre propre correspondant LCB-FT — accepté pour les structures individuelles. Pour activer le workflow de validation, créez une organisation depuis le sélecteur en haut à droite.
        </div>
      )}

      {loading && isOrgContext && (
        <div style={{ padding: 24, textAlign: "center", color: "#98A0BD" }}><Loader2 size={16} className="animate-spin inline" /> Chargement…</div>
      )}

      {isOrgContext && !loading && (
        <>
          {/* File d'attente */}
          <section>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#0B1435", letterSpacing: "-0.02em", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <Clock size={12} /> En attente de validation ({pending.length})
            </div>

            {pending.length === 0 ? (
              <div style={{ padding: 24, background: "#F5F7FF", border: 0, borderRadius: 18, textAlign: "center", fontSize: 13.5, color: "#0F7A4F" }}>
                ✓ Aucun dossier en attente de validation.
              </div>
            ) : (
              <div style={{ background: "white", boxShadow: "0 0 0 1px rgba(11,20,53,0.07)", borderRadius: 20, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead style={{ background: "#F5F7FF" }}>
                    <tr>
                      <Th>Client</Th><Th>Niveau</Th><Th>Demandé par</Th><Th>Le</Th><Th style={{ width: 90 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((p) => {
                      const mine = p.requested_by === currentUserId;
                      return (
                        <tr key={p.id} style={{ borderTop: "1px solid rgba(11,20,53,0.05)" }}>
                          <Td style={{ fontWeight: 500, color: "#0B1435" }}>{p.nom_prenom}
                            <div style={{ fontSize: 11, color: "#98A0BD" }}>{p.type_client === "morale" ? "Personne morale" : "Personne physique"}</div>
                          </Td>
                          <Td><NiveauBadge n={p.niveau ?? p.niveau_at_request} /></Td>
                          <Td style={{ color: "#5B6487" }}>{p.requested_by_name}{mine && <span style={{ color: "#8F5A00" }}> (vous)</span>}</Td>
                          <Td style={{ color: "#5B6487" }}>{new Date(p.requested_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</Td>
                          <Td>
                            <Link href={`/dashboard/${p.dossier_id}`} style={{ color: "#2F5BFF", display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12.5 }}>
                              {canValidate && !mine ? "Examiner" : "Voir"} <ArrowRight size={12} />
                            </Link>
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {!canValidate && pending.length > 0 && (
              <div style={{ marginTop: 10, fontSize: 12, color: "#98A0BD" }}>
                Vous n&apos;êtes pas désigné correspondant LCB-FT : vous pouvez consulter mais pas statuer.
              </div>
            )}
          </section>

          {/* Gestion des correspondants */}
          <section style={{ marginTop: 32 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#0B1435", letterSpacing: "-0.02em", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <Users size={12} /> Correspondants LCB-FT désignés
            </div>
            {!canManage && (
              <div style={{ marginBottom: 10, fontSize: 12, color: "#98A0BD" }}>
                Seul un administrateur de l&apos;organisation peut modifier les désignations.
              </div>
            )}
            <div style={{ background: "white", boxShadow: "0 0 0 1px rgba(11,20,53,0.07)", borderRadius: 20, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead style={{ background: "#F5F7FF" }}>
                  <tr><Th>Membre</Th><Th>Rôle</Th><Th>Correspondant LCB-FT</Th></tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <MemberRow key={m.userId} member={m} canManage={canManage} onChanged={load} />
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: "#5B6487", lineHeight: 1.5 }}>
              Un correspondant peut valider les dossiers à risque des autres agents, mais jamais ceux qu&apos;il a lui-même instruits (principe des quatre yeux). Les administrateurs disposent également du droit de validation.
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function MemberRow({ member, canManage, onChanged }: { member: Member; canManage: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      if (member.isCorrespondant) {
        await fetch(`/api/organisation/correspondants?userId=${encodeURIComponent(member.userId)}`, { method: "DELETE" });
      } else {
        await fetch("/api/organisation/correspondants", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: member.userId }),
        });
      }
      await onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr style={{ borderTop: "1px solid rgba(11,20,53,0.05)" }}>
      <Td style={{ fontWeight: 500, color: "#0B1435" }}>{member.name}
        <div style={{ fontSize: 11, color: "#98A0BD" }}>{member.email}</div>
      </Td>
      <Td>
        <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: member.isAdmin ? "rgba(47,91,255,0.10)" : "rgba(151,146,180,0.12)", color: member.isAdmin ? "#1F45E0" : "#5B6487" }}>
          {member.isAdmin ? "Admin" : "Membre"}
        </span>
      </Td>
      <Td>
        {canManage ? (
          <button type="button" onClick={toggle} disabled={busy}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 8,
              border: `1px solid ${member.isCorrespondant ? "rgba(30,158,106,0.40)" : "rgba(11,20,53,0.15)"}`,
              background: member.isCorrespondant ? "rgba(30,158,106,0.10)" : "white",
              color: member.isCorrespondant ? "#0F7A4F" : "#47507A",
              fontSize: 12, fontWeight: 600, cursor: busy ? "wait" : "pointer",
            }}>
            {busy ? <Loader2 size={12} className="animate-spin" /> : member.isCorrespondant ? <Check size={12} /> : <X size={12} />}
            {member.isCorrespondant ? "Désigné" : "Non désigné"}
          </button>
        ) : (
          <span style={{ fontSize: 12, color: member.isCorrespondant ? "#0F7A4F" : "#98A0BD", display: "inline-flex", alignItems: "center", gap: 5 }}>
            {member.isCorrespondant ? <><ShieldCheck size={13} /> Désigné</> : "—"}
          </span>
        )}
      </Td>
    </tr>
  );
}

function NiveauBadge({ n }: { n: string | null }) {
  const cfg = {
    examen_renforce: { color: "#B3322D", bg: "rgba(197,48,44,0.10)", label: "Examen renforcé" },
    interdiction: { color: "white", bg: "#E5483D", label: "Interdiction" },
  }[n ?? ""] ?? { color: "#5B6487", bg: "rgba(151,146,180,0.12)", label: n ?? "—" };
  return <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: cfg.bg, color: cfg.color, whiteSpace: "nowrap" }}>{cfg.label}</span>;
}

function Th({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <th style={{ textAlign: "left", padding: "10px 14px", fontSize: 10.5, fontWeight: 700, color: "#5B6487", ...style }}>{children}</th>;
}
function Td({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <td style={{ padding: "12px 14px", verticalAlign: "top", ...style }}>{children}</td>;
}
