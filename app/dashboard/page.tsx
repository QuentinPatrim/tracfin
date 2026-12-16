// app/dashboard/page.tsx — Dashboard Klaris (refonte selon design handoff)

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import type { Niveau } from "@/lib/tracfin";
import { V1_TO_NIVEAU } from "@/lib/tracfin";
import { getSubscriptionStatus, getSeenGuideAt } from "@/lib/subscription";
import { getScope } from "@/lib/scope";
import { batchPendingAlerts } from "@/lib/rescreening";
import DashboardClient, { type DossierItem } from "@/components/dashboard/DashboardClient";
import { listVentes, linkedDossierIds } from "@/lib/ventes";
import { listDossierFiles, type DossierFile, type KycFilesRow } from "@/lib/dossier-files";
import "./dashboard.css";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const scope = await getScope();
  if (!scope) redirect("/");

  // Abonnement du scope courant (perso ou org). Lazy-init essai 14j en perso.
  const sub = await getSubscriptionStatus({ userId: scope.userId, orgId: scope.orgId });

  // Guide pédagogique LCB-FT : vu ou pas (état stocké sur subscriptions perso —
  // l'onboarding reste lié au user, pas à l'org).
  const seenGuideAt = await getSeenGuideAt(scope.userId);
  const showGuide = seenGuideAt === null;

  // Compte des dossiers archivés du scope (pour le bouton "Archives" du dashboard).
  const archivedCountRows = scope.isOrgContext
    ? (await sql`
        SELECT COUNT(*)::int AS count FROM dossiers
        WHERE org_id = ${scope.orgId} AND archived_at IS NOT NULL
      `) as unknown as Array<{ count: number }>
    : (await sql`
        SELECT COUNT(*)::int AS count FROM dossiers
        WHERE user_id = ${scope.userId} AND org_id IS NULL AND archived_at IS NOT NULL
      `) as unknown as Array<{ count: number }>;
  const archivedCount = archivedCountRows[0]?.count ?? 0;

  // Dossiers du scope (org_id = orgId OU user_id = userId AND org_id IS NULL).
  const rows = scope.isOrgContext
    ? (await sql`
        SELECT id, nom_prenom, type_client, partie, algo_version, niveau, statut, score_pct,
               created_at, updated_at, kyc_status
        FROM dossiers
        WHERE org_id = ${scope.orgId} AND archived_at IS NULL
        ORDER BY created_at DESC
      `) as unknown as DossierItem[]
    : (await sql`
        SELECT id, nom_prenom, type_client, partie, algo_version, niveau, statut, score_pct,
               created_at, updated_at, kyc_status
        FROM dossiers
        WHERE user_id = ${scope.userId} AND org_id IS NULL AND archived_at IS NULL
        ORDER BY created_at DESC
      `) as unknown as DossierItem[];

  // Pièces justificatives — même filtre scope sur le JOIN.
  const filesRows = (rows.length > 0 ? (scope.isOrgContext
    ? await sql`
        SELECT DISTINCT ON (kr.dossier_id)
          kr.dossier_id,
          kr.url_piece_identite, kr.url_justif_domicile, kr.url_avis_imposition,
          kr.url_justif_revenus, kr.url_justif_origine_fonds,
          kr.url_kbis, kr.url_statuts, kr.url_cni_gerant, kr.url_bilans, kr.url_rbe
        FROM kyc_responses kr
        JOIN dossiers d ON d.id = kr.dossier_id
        WHERE d.org_id = ${scope.orgId}
        ORDER BY kr.dossier_id, kr.submitted_at DESC
      `
    : await sql`
        SELECT DISTINCT ON (kr.dossier_id)
          kr.dossier_id,
          kr.url_piece_identite, kr.url_justif_domicile, kr.url_avis_imposition,
          kr.url_justif_revenus, kr.url_justif_origine_fonds,
          kr.url_kbis, kr.url_statuts, kr.url_cni_gerant, kr.url_bilans, kr.url_rbe
        FROM kyc_responses kr
        JOIN dossiers d ON d.id = kr.dossier_id
        WHERE d.user_id = ${scope.userId} AND d.org_id IS NULL
        ORDER BY kr.dossier_id, kr.submitted_at DESC
      `) : []) as unknown as Array<KycFilesRow & { dossier_id: string }>;

  const filesByDossier: Record<string, DossierFile[]> = {};
  for (const fr of filesRows) {
    filesByDossier[fr.dossier_id] = listDossierFiles(fr);
  }

  // Dossiers en alerte re-screening non acquittée (badge "🚨" sur leur card).
  const alertIds = await batchPendingAlerts(rows.map((r) => r.id));
  const pendingAlertIds = Array.from(alertIds);

  // Ventes (bien, vendeurs, acquéreurs) et fiches qui y sont rattachées.
  // En cas de souci sur les tables des ventes, le tableau de bord reste utilisable
  // (fiches seules) plutôt que de tomber en erreur.
  let ventes: Awaited<ReturnType<typeof listVentes>> = [];
  let linkedIds: string[] = [];
  try {
    ventes = await listVentes(scope);
    linkedIds = Array.from(await linkedDossierIds(scope));
  } catch (e) {
    console.error("[dashboard] ventes indisponibles", e);
  }

  // Compteurs (résolution rétro-compat v1/v2)
  const resolveN = (d: DossierItem): Niveau | null => {
    if (d.algo_version === "v2") return d.niveau;
    if (d.statut) return V1_TO_NIVEAU[d.statut];
    return null;
  };
  const counts = {
    total: rows.length,
    conformes: rows.filter((d) => resolveN(d) === "vigilance_standard").length,
    vigilance: rows.filter((d) => resolveN(d) === "vigilance_renforcee").length,
    critique: rows.filter((d) => {
      const n = resolveN(d);
      return n === "examen_renforce" || n === "interdiction";
    }).length,
  };

  return (
    <div className="dashboard-root">
      <div className="app">
        <main className="main">
          <DashboardClient
            ventes={JSON.parse(JSON.stringify(ventes))}
            linkedIds={linkedIds}
            dossiers={rows}
            counts={counts}
            archivedCount={archivedCount}
            pendingAlertIds={pendingAlertIds}
            canCreate={sub.isActive}
            filesByDossier={filesByDossier}
            showGuide={showGuide}
            subscription={{
              isActive: sub.isActive,
              isTrialing: sub.isTrialing,
              state: sub.state,
              daysLeft: sub.daysLeft,
            }}
          />
        </main>
      </div>
    </div>
  );
}
