// components/dashboard/ventes/model.ts — Lecture d'une vente côté navigateur
//
// Pour chaque partie : où en sont ses cinq obligations (les cinq barres du K, dans
// l'ordre du site : identifier, évaluer, conserver, déclarer, justifier).
// Pour chaque vente : la prochaine chose à faire, en une phrase.
// Les données viennent du serveur (lib/ventes.ts) ; la marche à suivre d'un niveau
// est lue dans le navigateur (dossierStage.ts), d'où ce module côté client.

import { V1_TO_NIVEAU, type Niveau, type StatutKey } from "@/lib/tracfin";
import { nextAction, type NextAction } from "../dossierStage";

export type Partie = "vendeur" | "acquereur";
export type Suivi = "agence" | "confrere" | "externe";
export type VenteStatut = "en_cours" | "offre" | "compromis" | "vendue" | "abandonnee";

export interface PartieItem {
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
  kyc_status: string | null;
  niveau: Niveau | null;
  statut_v1: StatutKey | null;
  algo_version: "v1" | "v2" | null;
  dossier_updated_at: string | null;
}

export interface VenteItem {
  id: string;
  adresse: string;
  type_bien: string | null;
  prix: string | null;
  reference: string | null;
  statut: VenteStatut;
  created_at: string;
  updated_at: string;
  parties: PartieItem[];
}

export const STATUT_LABEL: Record<VenteStatut, string> = {
  en_cours: "En cours",
  offre: "Offre acceptée",
  compromis: "Compromis signé",
  vendue: "Vendue",
  abandonnee: "Abandonnée",
};
/** Les étapes d'une vente qui aboutit, dans l'ordre. */
export const STATUT_STEPS: VenteStatut[] = ["en_cours", "offre", "compromis", "vendue"];

/** Les cinq obligations, une barre du K chacune (mêmes couleurs que le site). */
export const OBLIGATIONS = [
  { key: "identifier", label: "Identifier", c: "#2F5BFF" },
  { key: "evaluer", label: "Évaluer le risque", c: "#5468FF" },
  { key: "conserver", label: "Conserver cinq ans", c: "#9A6BEB" },
  { key: "declarer", label: "Déclarer un soupçon", c: "#EC6A93" },
  { key: "justifier", label: "Justifier au contrôle", c: "#FF6A4D" },
] as const;

/** fait · à faire · alerte (à traiter) · sans objet · faite par une autre agence */
export type BarState = "done" | "todo" | "alert" | "na" | "ext";

export function partieNiveau(p: PartieItem): Niveau | null {
  if (p.algo_version === "v1") return p.statut_v1 ? V1_TO_NIVEAU[p.statut_v1] : null;
  return p.niveau;
}

export function isCritical(n: Niveau | null) {
  return n === "examen_renforce" || n === "interdiction";
}

/** L'action de la fiche liée, ou null (partie externe). */
export function partieAction(p: PartieItem): NextAction | null {
  if (!p.dossier_id) return null;
  return nextAction({ id: p.dossier_id, name: p.nom, partie: p.partie, kycReceived: p.kyc_status === "received", niveau: partieNiveau(p) });
}

export function partieBars(p: PartieItem, action: NextAction | null): BarState[] {
  if (p.suivi === "externe") return ["ext", "ext", "ext", "ext", "ext"];
  const received = p.kyc_status === "received";
  const n = partieNiveau(p);
  const declarer: BarState = isCritical(n) ? (action?.stage === "fait" ? "done" : "alert") : n ? "na" : "todo";
  return [
    received ? "done" : "todo",
    n ? "done" : "todo",
    received ? "done" : "todo",
    declarer,
    n ? "done" : "todo",
  ];
}

/** Une phrase courte sur l'état d'une partie. */
export function partieEtat(p: PartieItem, action: NextAction | null): { text: string; tone: Tone } {
  if (p.retiree_at) return { text: "Retirée de la vente", tone: "muted" };
  if (p.suivi === "externe") return { text: `Identifiée par ${p.agence_nom ?? "une autre agence"}`, tone: "muted" };
  const n = partieNiveau(p);
  if (p.kyc_status !== "received") return { text: p.suivi === "confrere" ? `Fiche attendue, via ${p.agence_nom ?? "le confrère"}` : "Fiche attendue", tone: "wait" };
  if (!n) return { text: "Analyse à vérifier", tone: "todo" };
  if (isCritical(n) && action?.stage !== "fait") return { text: n === "interdiction" ? "Interdiction" : "Examen renforcé", tone: "alert" };
  if (n === "vigilance_renforcee" && action?.stage === "suite") return { text: "Vigilance renforcée", tone: "todo" };
  return { text: n === "vigilance_standard" ? "Vigilance standard" : n === "vigilance_renforcee" ? "Vigilance renforcée" : "Suite donnée", tone: "ok" };
}

export type Tone = "alert" | "todo" | "wait" | "ok" | "muted";

export interface VenteNext {
  tone: Tone;
  label: string;
  /** La partie concernée, si l'action porte sur une personne. */
  partieId?: string;
  dossierId?: string | null;
}

const CLOSED: VenteStatut[] = ["vendue", "abandonnee"];

/** La prochaine chose à faire sur une vente, la plus urgente d'abord. */
export function venteNext(v: VenteItem): VenteNext {
  const active = v.parties.filter((p) => !p.retiree_at);
  const withAction = active.map((p) => ({ p, a: partieAction(p) }));

  const crit = withAction.find(({ p, a }) => isCritical(partieNiveau(p)) && a?.stage !== "fait");
  if (crit) return { tone: "alert", label: `${crit.a?.label ?? "Examen renforcé"} · ${crit.p.nom}`, partieId: crit.p.id, dossierId: crit.p.dossier_id };

  const todo = withAction.find(({ a }) => a?.stage === "verifier" || a?.stage === "suite");
  if (todo) return { tone: "todo", label: `${todo.a!.label} · ${todo.p.nom}`, partieId: todo.p.id, dossierId: todo.p.dossier_id };

  if (CLOSED.includes(v.statut)) {
    return { tone: "muted", label: v.statut === "vendue" ? "Vente conclue, dossiers conservés cinq ans" : "Vente abandonnée, dossiers conservés cinq ans" };
  }

  const vendeurs = active.filter((p) => p.partie === "vendeur");
  const acquereurs = active.filter((p) => p.partie === "acquereur");
  const engaged = v.statut === "offre" || v.statut === "compromis";

  if (vendeurs.length === 0) return { tone: "todo", label: "Ajouter le vendeur, ou l'agence qui le suit" };
  if (acquereurs.length === 0) {
    return engaged
      ? { tone: "todo", label: "Ajouter l'acquéreur de l'offre acceptée" }
      : { tone: "muted", label: "En attente d'une offre" };
  }

  const waiting = withAction.find(({ p }) => p.dossier_id && p.kyc_status !== "received");
  if (waiting) {
    return engaged
      ? { tone: "todo", label: `Avant le compromis : fiche de ${waiting.p.nom} à recevoir`, partieId: waiting.p.id, dossierId: waiting.p.dossier_id }
      : { tone: "wait", label: `Fiche attendue · ${waiting.p.nom}`, partieId: waiting.p.id, dossierId: waiting.p.dossier_id };
  }
  return { tone: "ok", label: "Les deux côtés sont identifiés" };
}

export function formatPrix(prix: string | null): string | null {
  if (!prix) return null;
  const n = Number(prix);
  if (!Number.isFinite(n)) return null;
  return n.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";
}

export function initials(name: string): string {
  if (!name?.trim()) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
