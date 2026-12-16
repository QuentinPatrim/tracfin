// app/api/ventes/[id]/parties/route.ts — Ajouter un vendeur ou un acquéreur
//
// Trois façons, selon qui identifie la partie (voir lib/ventes.ts) :
//   - suivi « agence »   : nouvelle fiche, le lien part au client ;
//   - suivi « confrere » : nouvelle fiche, le lien est transmis à l'agence qui suit
//                          cette partie ;
//   - suivi « externe »  : pas de fiche, on note l'agence qui a identifié la partie.
// Ou rattacher une fiche existante du même scope (dossierId).

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getScope, findScopedDossier } from "@/lib/scope";
import { logAudit } from "@/lib/audit";
import { getSubscriptionStatus } from "@/lib/subscription";
import { createDossierWithLink, getVente, isPartie, isSuivi } from "@/lib/ventes";

type RouteParams = { params: Promise<{ id: string }> };

interface Body {
  partie?: string;
  suivi?: string;
  typeClient?: string;
  nom?: string;
  email?: string;
  agenceNom?: string;
  note?: string;
  dossierId?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request, { params }: RouteParams) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const vente = await getVente(id, scope);
  if (!vente) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
  }

  // ─── Rattacher une fiche existante ───
  if (body.dossierId) {
    const d = await findScopedDossier<{ id: string; nom_prenom: string; partie: string | null; type_client: string; archived_at: string | null }>(
      body.dossierId, scope, "id, nom_prenom, partie, type_client, archived_at",
    );
    if (!d) return NextResponse.json({ error: "Fiche introuvable" }, { status: 404 });
    if (vente.parties.some((p) => p.dossier_id === d.id)) {
      return NextResponse.json({ error: "Cette fiche est déjà dans la vente" }, { status: 409 });
    }
    const partie = isPartie(body.partie) ? body.partie : d.partie === "vendeur" ? "vendeur" : "acquereur";
    const rows = await sql`
      INSERT INTO vente_parties (vente_id, partie, suivi, dossier_id, nom, type_client, created_by)
      VALUES (${id}, ${partie}, 'agence', ${d.id}, ${d.nom_prenom}, ${d.type_client === "morale" ? "morale" : "physique"}, ${scope.userId})
      RETURNING id`;
    await sql`UPDATE ventes SET updated_at = now() WHERE id = ${id}`;
    await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: d.id, action: "vente.partie.add", metadata: { vente_id: id, partie, suivi: "rattachement" }, req });
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  }

  // ─── Nouvelle partie ───
  if (!isPartie(body.partie)) return NextResponse.json({ error: "Choisissez vendeur ou acquéreur" }, { status: 400 });
  if (!isSuivi(body.suivi)) return NextResponse.json({ error: "Indiquez qui identifie cette partie" }, { status: 400 });
  const typeClient = body.typeClient === "morale" ? "morale" : "physique";
  const nom = body.nom?.trim();
  if (!nom) return NextResponse.json({ error: "Le nom est requis" }, { status: 400 });
  const agenceNom = body.agenceNom?.trim().slice(0, 120) || null;
  const note = body.note?.trim().slice(0, 500) || null;

  if (body.suivi === "externe") {
    if (!agenceNom) return NextResponse.json({ error: "Indiquez l'agence qui a identifié cette partie" }, { status: 400 });
    const rows = await sql`
      INSERT INTO vente_parties (vente_id, partie, suivi, nom, type_client, agence_nom, note, created_by)
      VALUES (${id}, ${body.partie}, 'externe', ${nom.slice(0, 200)}, ${typeClient}, ${agenceNom}, ${note}, ${scope.userId})
      RETURNING id`;
    await sql`UPDATE ventes SET updated_at = now() WHERE id = ${id}`;
    await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: null, action: "vente.partie.add", metadata: { vente_id: id, partie: body.partie, suivi: "externe" }, req });
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  }

  // agence / confrere : une fiche est créée, il faut un abonnement actif.
  const email = body.email?.trim() ?? "";
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: body.suivi === "confrere" ? "E-mail du confrère requis" : "E-mail du client requis" }, { status: 400 });
  }
  if (body.suivi === "confrere" && !agenceNom) {
    return NextResponse.json({ error: "Indiquez l'agence qui transmettra le lien" }, { status: 400 });
  }
  const sub = await getSubscriptionStatus({ userId: scope.userId, orgId: scope.orgId });
  if (!sub.isActive) {
    return NextResponse.json({ error: "subscription_required", message: "Un abonnement actif est requis pour créer une fiche client.", redirect: "/tarifs" }, { status: 402 });
  }

  const created = await createDossierWithLink(scope, {
    typeClient, partie: body.partie, nomPrenom: nom.slice(0, 200), emailContact: email,
    lieuBien: vente.adresse, typeBien: vente.type_bien,
  });
  const rows = await sql`
    INSERT INTO vente_parties (vente_id, partie, suivi, dossier_id, nom, type_client, agence_nom, note, created_by)
    VALUES (${id}, ${body.partie}, ${body.suivi}, ${created.id}, ${nom.slice(0, 200)}, ${typeClient}, ${agenceNom}, ${note}, ${scope.userId})
    RETURNING id`;
  await sql`UPDATE ventes SET updated_at = now() WHERE id = ${id}`;

  await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: created.id, action: "dossier.create", metadata: { type_client: typeClient, partie: body.partie, vente_id: id }, req });
  await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: created.id, action: "kyc.link.create", metadata: { expires_at: created.expiresAt }, req });
  await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: created.id, action: "vente.partie.add", metadata: { vente_id: id, partie: body.partie, suivi: body.suivi }, req });

  return NextResponse.json({ id: rows[0].id, dossierId: created.id, token: created.token }, { status: 201 });
}
