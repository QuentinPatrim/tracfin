// lib/ventes.ts — Les ventes : un bien, ses vendeurs et ses acquéreurs
//
// Une vente regroupe toutes les parties d'une même opération. Chaque partie est :
//   - « agence »   : identifiée par nous, le lien de la fiche part au client ;
//   - « confrere » : identifiée par nous, mais le lien passe par l'agence qui suit
//                    cette partie (le confrère le transmet) ;
//   - « externe »  : identifiée par une autre agence ; on note laquelle, sans fiche.
// Les deux premiers cas créent une fiche client (table dossiers, inchangée) ; la
// partie la référence. Une fiche peut aussi être rattachée après coup.
// Une partie « retirée » (offre tombée, acquéreur qui se désiste) reste visible :
// sa fiche est conservée cinq ans comme les autres.
//
// Les tables sont créées à la première utilisation (pas de migrations dans ce dépôt).

import { randomBytes } from "crypto";
import { sql } from "@/lib/db";
import type { Scope } from "@/lib/scope";
import type { Niveau, StatutKey } from "@/lib/tracfin";

export type Partie = "vendeur" | "acquereur";
export type Suivi = "agence" | "confrere" | "externe";
export type VenteStatut = "en_cours" | "offre" | "compromis" | "vendue" | "abandonnee";

export const VENTE_STATUTS: Array<{ id: VenteStatut; label: string }> = [
  { id: "en_cours", label: "En cours" },
  { id: "offre", label: "Offre acceptée" },
  { id: "compromis", label: "Compromis signé" },
  { id: "vendue", label: "Vendue" },
  { id: "abandonnee", label: "Abandonnée" },
];

export const TYPES_BIEN = ["Appartement", "Maison", "Immeuble", "Terrain", "Local commercial", "Parking", "Autre"];

let ready: Promise<unknown> | null = null;
export function ensureVentesTables() {
  if (!ready) {
    ready = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS ventes (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id text NOT NULL,
          org_id text,
          adresse text NOT NULL,
          type_bien text,
          prix numeric,
          reference text,
          statut text NOT NULL DEFAULT 'en_cours',
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          archived_at timestamptz
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS vente_parties (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          vente_id uuid NOT NULL REFERENCES ventes(id),
          partie text NOT NULL,
          suivi text NOT NULL DEFAULT 'agence',
          dossier_id uuid REFERENCES dossiers(id),
          nom text NOT NULL,
          type_client text NOT NULL DEFAULT 'physique',
          agence_nom text,
          note text,
          retiree_at timestamptz,
          created_by text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )`;
      await sql`CREATE INDEX IF NOT EXISTS ventes_scope_idx ON ventes (org_id, user_id)`;
      await sql`CREATE INDEX IF NOT EXISTS vente_parties_vente_idx ON vente_parties (vente_id)`;
      await sql`CREATE INDEX IF NOT EXISTS vente_parties_dossier_idx ON vente_parties (dossier_id)`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

export interface VenteRow {
  id: string;
  adresse: string;
  type_bien: string | null;
  prix: string | null;
  reference: string | null;
  statut: VenteStatut;
  created_at: string;
  updated_at: string;
}

export interface PartieRow {
  id: string;
  vente_id: string;
  partie: Partie;
  suivi: Suivi;
  dossier_id: string | null;
  nom: string;
  type_client: "physique" | "morale";
  agence_nom: string | null;
  note: string | null;
  retiree_at: string | null;
  created_at: string;
  // Fiche liée (null si partie « externe »)
  kyc_status: string | null;
  niveau: Niveau | null;
  statut_v1: StatutKey | null;
  algo_version: "v1" | "v2" | null;
  dossier_updated_at: string | null;
}

export interface VenteWithParties extends VenteRow {
  parties: PartieRow[];
}

/** Ventes actives du scope, avec leurs parties et l'état de chaque fiche. */
export async function listVentes(scope: Scope): Promise<VenteWithParties[]> {
  await ensureVentesTables();
  const ventes = (scope.isOrgContext
    ? await sql`
        SELECT id, adresse, type_bien, prix, reference, statut, created_at, updated_at
        FROM ventes WHERE org_id = ${scope.orgId} AND archived_at IS NULL
        ORDER BY updated_at DESC LIMIT 300`
    : await sql`
        SELECT id, adresse, type_bien, prix, reference, statut, created_at, updated_at
        FROM ventes WHERE user_id = ${scope.userId} AND org_id IS NULL AND archived_at IS NULL
        ORDER BY updated_at DESC LIMIT 300`) as unknown as VenteRow[];
  if (ventes.length === 0) return [];
  const parties = await partiesFor(ventes.map((v) => v.id));
  return ventes.map((v) => ({ ...v, parties: parties.filter((p) => p.vente_id === v.id) }));
}

/** Une vente du scope (null si elle n'existe pas ou n'est pas visible). */
export async function getVente(id: string, scope: Scope): Promise<VenteWithParties | null> {
  await ensureVentesTables();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = (scope.isOrgContext
    ? await sql`
        SELECT id, adresse, type_bien, prix, reference, statut, created_at, updated_at
        FROM ventes WHERE id = ${id} AND org_id = ${scope.orgId} AND archived_at IS NULL`
    : await sql`
        SELECT id, adresse, type_bien, prix, reference, statut, created_at, updated_at
        FROM ventes WHERE id = ${id} AND user_id = ${scope.userId} AND org_id IS NULL AND archived_at IS NULL`) as unknown as VenteRow[];
  if (!rows[0]) return null;
  return { ...rows[0], parties: await partiesFor([id]) };
}

async function partiesFor(venteIds: string[]): Promise<PartieRow[]> {
  return (await sql`
    SELECT p.id, p.vente_id, p.partie, p.suivi, p.dossier_id, p.nom, p.type_client,
           p.agence_nom, p.note, p.retiree_at, p.created_at,
           d.kyc_status, d.niveau, d.statut AS statut_v1, d.algo_version,
           d.updated_at AS dossier_updated_at
    FROM vente_parties p
    LEFT JOIN dossiers d ON d.id = p.dossier_id
    WHERE p.vente_id = ANY(${venteIds}::uuid[])
    ORDER BY p.created_at ASC`) as unknown as PartieRow[];
}

/** Fiches rattachées à au moins une vente active du scope. */
export async function linkedDossierIds(scope: Scope): Promise<Set<string>> {
  await ensureVentesTables();
  const rows = (scope.isOrgContext
    ? await sql`
        SELECT DISTINCT p.dossier_id FROM vente_parties p JOIN ventes v ON v.id = p.vente_id
        WHERE v.org_id = ${scope.orgId} AND v.archived_at IS NULL AND p.dossier_id IS NOT NULL`
    : await sql`
        SELECT DISTINCT p.dossier_id FROM vente_parties p JOIN ventes v ON v.id = p.vente_id
        WHERE v.user_id = ${scope.userId} AND v.org_id IS NULL AND v.archived_at IS NULL AND p.dossier_id IS NOT NULL`) as unknown as Array<{ dossier_id: string }>;
  return new Set(rows.map((r) => r.dossier_id));
}

/**
 * Crée une fiche client « en attente » et son lien (30 jours). Partagé par la
 * création seule (/api/dossiers) et l'ajout d'une partie à une vente.
 */
export async function createDossierWithLink(
  scope: Scope,
  input: { typeClient: "physique" | "morale"; partie: Partie; nomPrenom: string; emailContact: string; lieuBien?: string | null; typeBien?: string | null },
): Promise<{ id: string; token: string; expiresAt: string }> {
  const rows = await sql`
    INSERT INTO dossiers (user_id, org_id, type_client, partie, nom_prenom, email_contact, kyc_status, lieu_bien)
    VALUES (${scope.userId}, ${scope.orgId}, ${input.typeClient}, ${input.partie},
            ${input.nomPrenom}, ${input.emailContact}, 'sent', ${input.lieuBien ?? null})
    RETURNING id`;
  const id = rows[0].id as string;
  const token = randomBytes(18).toString("base64url");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await sql`
    INSERT INTO kyc_links (dossier_id, user_id, org_id, token, status, expires_at)
    VALUES (${id}, ${scope.userId}, ${scope.orgId}, ${token}, 'pending', ${expiresAt})`;
  return { id, token, expiresAt };
}

export function isPartie(v: unknown): v is Partie {
  return v === "vendeur" || v === "acquereur";
}
export function isSuivi(v: unknown): v is Suivi {
  return v === "agence" || v === "confrere" || v === "externe";
}
export function isVenteStatut(v: unknown): v is VenteStatut {
  return VENTE_STATUTS.some((s) => s.id === v);
}
export function parsePrix(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/[\s€ ]/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
