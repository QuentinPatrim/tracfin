// app/api/ventes/[id]/route.ts — GET (vente + parties) + PATCH (étape, adresse, prix)

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getScope } from "@/lib/scope";
import { logAudit } from "@/lib/audit";
import { getVente, isVenteStatut, parsePrix } from "@/lib/ventes";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteParams) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const vente = await getVente(id, scope);
  if (!vente) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(vente);
}

interface PatchBody {
  statut?: string;
  adresse?: string;
  typeBien?: string | null;
  prix?: string | number | null;
  reference?: string | null;
}

export async function PATCH(req: Request, { params }: RouteParams) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const vente = await getVente(id, scope);
  if (!vente) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: PatchBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
  }
  if (body.statut !== undefined && !isVenteStatut(body.statut)) {
    return NextResponse.json({ error: "Étape inconnue" }, { status: 400 });
  }
  if (body.adresse !== undefined && !body.adresse.trim()) {
    return NextResponse.json({ error: "L'adresse du bien est requise" }, { status: 400 });
  }

  const next = {
    statut: body.statut ?? vente.statut,
    adresse: body.adresse !== undefined ? body.adresse.trim().slice(0, 300) : vente.adresse,
    type_bien: body.typeBien !== undefined ? (body.typeBien?.trim() || null) : vente.type_bien,
    prix: body.prix !== undefined ? parsePrix(body.prix) : vente.prix,
    reference: body.reference !== undefined ? (body.reference?.trim().slice(0, 80) || null) : vente.reference,
  };

  await sql`
    UPDATE ventes SET statut = ${next.statut}, adresse = ${next.adresse}, type_bien = ${next.type_bien},
      prix = ${next.prix}, reference = ${next.reference}, updated_at = now()
    WHERE id = ${id}`;

  await logAudit({
    userId: scope.userId,
    orgId: scope.orgId,
    dossierId: null,
    action: "vente.update",
    metadata: { vente_id: id, statut: next.statut, previous_statut: vente.statut },
    req,
  });

  return NextResponse.json({ ok: true });
}
