// app/api/ventes/[id]/parties/[pid]/route.ts — Retirer ou rétablir une partie
//
// Une offre qui tombe ne supprime rien : la partie est marquée « retirée », sa
// fiche reste conservée cinq ans (L.561-12) et reste visible dans la vente.

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getScope } from "@/lib/scope";
import { logAudit } from "@/lib/audit";
import { getVente } from "@/lib/ventes";

type RouteParams = { params: Promise<{ id: string; pid: string }> };

export async function PATCH(req: Request, { params }: RouteParams) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, pid } = await params;
  const vente = await getVente(id, scope);
  if (!vente) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const partie = vente.parties.find((p) => p.id === pid);
  if (!partie) return NextResponse.json({ error: "Partie introuvable" }, { status: 404 });

  let body: { retiree?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
  }
  const retiree = body.retiree === true;
  await sql`UPDATE vente_parties SET retiree_at = ${retiree ? new Date().toISOString() : null} WHERE id = ${pid} AND vente_id = ${id}`;
  await sql`UPDATE ventes SET updated_at = now() WHERE id = ${id}`;
  await logAudit({ userId: scope.userId, orgId: scope.orgId, dossierId: partie.dossier_id, action: "vente.partie.update", metadata: { vente_id: id, partie_id: pid, retiree }, req });
  return NextResponse.json({ ok: true });
}
