// app/api/mail-models/route.ts — Modèles d'e-mails de l'agence
//   GET            → les modèles enregistrés du scope
//   PUT  {mailId, subject, body} → enregistre (ou remplace) un modèle
//   DELETE ?mailId=… → revient au texte proposé par Klaris

import { NextResponse } from "next/server";
import { getScope } from "@/lib/scope";
import { deleteMailModel, isMailId, listMailModels, saveMailModel } from "@/lib/mail-models";

export async function GET() {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await listMailModels(scope));
}

export async function PUT(req: Request) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: { mailId?: string; subject?: string; body?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 }); }
  if (!isMailId(body.mailId)) return NextResponse.json({ error: "Modèle inconnu" }, { status: 400 });
  const subject = (body.subject ?? "").trim().slice(0, 300);
  const text = (body.body ?? "").trim().slice(0, 8000);
  if (!subject || !text) return NextResponse.json({ error: "L'objet et le texte sont requis" }, { status: 400 });
  await saveMailModel(scope, body.mailId, subject, text);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const scope = await getScope();
  if (!scope) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("mailId");
  if (!isMailId(id)) return NextResponse.json({ error: "Modèle inconnu" }, { status: 400 });
  await deleteMailModel(scope, id);
  return NextResponse.json({ ok: true });
}
