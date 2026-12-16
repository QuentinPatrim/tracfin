// lib/mail-models.ts — Les modèles d'e-mails de l'agence (ses propres textes)
//
// Par défaut, Klaris propose ses textes (components/dashboard/mail/templates.ts).
// L'agence peut les remplacer par les siens, un par type d'e-mail, partagés par
// tous les membres en contexte organisation. Les repères {client}, {bien},
// {votre nom} et {agence} sont remplacés à l'envoi.
// Table créée à la première utilisation (pas de migrations dans ce dépôt).

import { sql } from "@/lib/db";
import type { Scope } from "@/lib/scope";

export const MAIL_IDS = ["pieces", "validation", "infos", "convocation", "refus"] as const;
export type MailModelId = (typeof MAIL_IDS)[number];

export interface MailModel { mail_id: MailModelId; subject: string; body: string; updated_at: string }

let ready: Promise<unknown> | null = null;
function ensure() {
  if (!ready) {
    ready = sql`
      CREATE TABLE IF NOT EXISTS mail_models (
        scope_key text NOT NULL,
        mail_id text NOT NULL,
        subject text NOT NULL,
        body text NOT NULL,
        updated_by text NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (scope_key, mail_id)
      )`.catch((e) => { ready = null; throw e; });
  }
  return ready;
}

/** Une agence (organisation) partage ses modèles ; un compte perso a les siens. */
const keyOf = (scope: Scope) => (scope.orgId ? `org:${scope.orgId}` : `user:${scope.userId}`);

export async function listMailModels(scope: Scope): Promise<MailModel[]> {
  await ensure();
  return (await sql`SELECT mail_id, subject, body, updated_at FROM mail_models WHERE scope_key = ${keyOf(scope)}`) as unknown as MailModel[];
}

export async function saveMailModel(scope: Scope, mailId: MailModelId, subject: string, body: string) {
  await ensure();
  await sql`
    INSERT INTO mail_models (scope_key, mail_id, subject, body, updated_by)
    VALUES (${keyOf(scope)}, ${mailId}, ${subject}, ${body}, ${scope.userId})
    ON CONFLICT (scope_key, mail_id) DO UPDATE SET subject = EXCLUDED.subject, body = EXCLUDED.body,
      updated_by = EXCLUDED.updated_by, updated_at = now()`;
}

export async function deleteMailModel(scope: Scope, mailId: MailModelId) {
  await ensure();
  await sql`DELETE FROM mail_models WHERE scope_key = ${keyOf(scope)} AND mail_id = ${mailId}`;
}

export function isMailId(v: unknown): v is MailModelId {
  return typeof v === "string" && (MAIL_IDS as readonly string[]).includes(v);
}
