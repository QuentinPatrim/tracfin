// app/dashboard/ventes/[id]/page.tsx — Une vente : le bien, ses vendeurs, ses acquéreurs

import { notFound, redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getScope } from "@/lib/scope";
import { getSubscriptionStatus } from "@/lib/subscription";
import { getVente, linkedDossierIds } from "@/lib/ventes";
import VenteClient, { type FicheLibre } from "./VenteClient";
import "../../dashboard.css";

export const dynamic = "force-dynamic";

export default async function VentePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ajout?: string }> }) {
  const scope = await getScope();
  if (!scope) redirect("/");
  const { id } = await params;
  const { ajout } = await searchParams;
  const vente = await getVente(id, scope);
  if (!vente) notFound();

  const sub = await getSubscriptionStatus({ userId: scope.userId, orgId: scope.orgId });

  // Fiches actives qui ne sont dans aucune vente : on peut les rattacher ici.
  const linked = await linkedDossierIds(scope);
  const all = (scope.isOrgContext
    ? await sql`SELECT id, nom_prenom, partie FROM dossiers WHERE org_id = ${scope.orgId} AND archived_at IS NULL ORDER BY created_at DESC LIMIT 200`
    : await sql`SELECT id, nom_prenom, partie FROM dossiers WHERE user_id = ${scope.userId} AND org_id IS NULL AND archived_at IS NULL ORDER BY created_at DESC LIMIT 200`) as unknown as FicheLibre[];
  const libres = all.filter((d) => !linked.has(d.id));

  return (
    <div className="dashboard-root">
      <div className="app"><main className="main">
        <VenteClient
          vente={JSON.parse(JSON.stringify(vente))}
          libres={libres}
          canCreate={sub.isActive}
          openAdd={ajout === "vendeur" || ajout === "acquereur" ? ajout : null}
        />
      </main></div>
    </div>
  );
}
