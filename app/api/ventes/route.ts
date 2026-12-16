// app/api/ventes/route.ts — GET liste des ventes + POST ouverture d'une vente
//
// Une vente = un bien. Les parties (vendeurs, acquéreurs) s'ajoutent ensuite via
// /api/ventes/[id]/parties. Portée multi-tenant identique aux dossiers (lib/scope.ts).

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getScope } from "@/lib/scope";
import { logAudit } from "@/lib/audit";
import { ensureVentesTables, listVentes, parsePrix } from "@/lib/ventes";

export async function GET() {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await listVentes(scope));
}

interface CreateBody {
  adresse?: string;
  typeBien?: string;
  prix?: string | number;
  reference?: string;
}

export async function POST(req: Request) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: CreateBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
  }
  const adresse = body.adresse?.trim();
  if (!adresse) return NextResponse.json({ error: "L'adresse du bien est requise" }, { status: 400 });

  await ensureVentesTables();
  const rows = await sql`
    INSERT INTO ventes (user_id, org_id, adresse, type_bien, prix, reference)
    VALUES (${scope.userId}, ${scope.orgId}, ${adresse.slice(0, 300)},
            ${body.typeBien?.trim() || null}, ${parsePrix(body.prix)}, ${body.reference?.trim().slice(0, 80) || null})
    RETURNING id`;
  const id = rows[0].id as string;

  await logAudit({
    userId: scope.userId,
    orgId: scope.orgId,
    dossierId: null,
    action: "vente.create",
    metadata: { vente_id: id },
    req,
  });

  return NextResponse.json({ id }, { status: 201 });
}
