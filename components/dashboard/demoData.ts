// components/dashboard/demoData.ts — Données fictives pour le mode tutoriel
//
// Affichées uniquement pendant la visite guidée (clairement étiquetées
// « Mode démonstration »). Permettent à un nouvel utilisateur — qui n'a encore
// aucun dossier — de voir l'app « en situation » : KPIs remplis, dossiers de
// tous niveaux, pièces, etc. Aucune donnée réelle, rien en base.

import type { DossierItem } from "./DashboardClient";
import type { DossierFile } from "@/lib/dossier-files";
import type { VenteItem, PartieItem } from "./ventes/model";

const now = "2026-05-20T10:00:00.000Z";

export const DEMO_DOSSIERS: DossierItem[] = [
  {
    id: "demo-1", nom_prenom: "Camille Rousseau", type_client: "physique", partie: "acquereur",
    algo_version: "v2", niveau: "vigilance_standard", statut: null, score_pct: 92,
    created_at: now, updated_at: now, kyc_status: "received",
  },
  {
    id: "demo-2", nom_prenom: "SCI Les Tilleuls", type_client: "morale", partie: "acquereur",
    algo_version: "v2", niveau: "vigilance_renforcee", statut: null, score_pct: 64,
    created_at: now, updated_at: now, kyc_status: "received",
  },
  {
    id: "demo-3", nom_prenom: "Marc Lefèvre", type_client: "physique", partie: "vendeur",
    algo_version: "v2", niveau: null, statut: null, score_pct: 0,
    created_at: now, updated_at: now, kyc_status: "received",
  },
  {
    id: "demo-4", nom_prenom: "Nadia Benali", type_client: "physique", partie: "acquereur",
    algo_version: "v2", niveau: "examen_renforce", statut: null, score_pct: 38,
    created_at: now, updated_at: now, kyc_status: "received",
  },
  {
    id: "demo-5", nom_prenom: "Holding Varteg Ltd", type_client: "morale", partie: "acquereur",
    algo_version: "v2", niveau: "interdiction", statut: null, score_pct: 12,
    created_at: now, updated_at: now, kyc_status: "received",
  },
  {
    id: "demo-6", nom_prenom: "Julien Mercier", type_client: "physique", partie: "acquereur",
    algo_version: "v2", niveau: null, statut: null, score_pct: 0,
    created_at: now, updated_at: now, kyc_status: "sent",
  },
];

export const DEMO_COUNTS = {
  total: DEMO_DOSSIERS.length,
  conformes: 1,   // Camille (Marc : fiche reçue, analyse à vérifier)
  vigilance: 1,   // SCI Les Tilleuls
  critique: 2,    // Nadia (examen) + Holding (interdiction)
};

function file(key: string, label: string, ext: string): DossierFile {
  return { key, label, url: "#", storageKey: null, ext, filename: `${key.toLowerCase()}.${ext}` };
}

// Pièces fictives par dossier (le panneau de droite les affiche).
export const DEMO_FILES: Record<string, DossierFile[]> = {
  "demo-1": [file("PIECE_IDENTITE", "Pièce d'identité", "jpg"), file("JUSTIF_DOMICILE", "Justificatif de domicile", "pdf")],
  "demo-2": [file("KBIS", "Extrait Kbis", "pdf"), file("STATUTS", "Statuts de la société", "pdf"), file("RBE", "Registre des bénéficiaires effectifs", "pdf")],
  "demo-3": [file("PIECE_IDENTITE", "Pièce d'identité", "jpg"), file("JUSTIF_DOMICILE", "Justificatif de domicile", "pdf")],
  "demo-4": [file("PIECE_IDENTITE", "Pièce d'identité", "jpg"), file("JUSTIF_ORIGINE_FONDS", "Justificatif d'origine des fonds", "pdf")],
  "demo-5": [file("KBIS", "Extrait Kbis", "pdf"), file("CNI_GERANT", "CNI du gérant", "jpg")],
  "demo-6": [],
};

/** ID du dossier sélectionné par défaut au lancement du tuto (un cas conforme). */
export const DEMO_DEFAULT_SELECTED = "demo-1";

// ─── Ventes fictives (visite guidée) ─────────────────────────────────────
// Elles reprennent les fiches ci-dessus : une vente où les deux côtés sont chez
// nous, une où l'acquéreur passe par un confrère, une où le vendeur est identifié
// par une autre agence, et une offre tombée.

function part(id: string, venteId: string, d: DossierItem | null, extra: Partial<PartieItem>): PartieItem {
  return {
    id, vente_id: venteId, partie: d?.partie === "vendeur" ? "vendeur" : "acquereur", suivi: "agence",
    dossier_id: d?.id ?? null, nom: d?.nom_prenom ?? "", type_client: d?.type_client ?? "physique",
    agence_nom: null, note: null, retiree_at: null, created_at: now,
    kyc_status: d?.kyc_status ?? null, niveau: d?.niveau ?? null, statut_v1: null,
    algo_version: d ? d.algo_version : null, dossier_updated_at: d ? now : null,
    ...extra,
  };
}
const D = (id: string) => DEMO_DOSSIERS.find((d) => d.id === id)!;

export const DEMO_VENTES: VenteItem[] = [
  {
    id: "demo-v1", adresse: "14 rue des Lois, Toulouse", type_bien: "Appartement", prix: "238000", reference: "2026-112",
    statut: "offre", created_at: now, updated_at: now,
    parties: [
      part("demo-p1", "demo-v1", D("demo-3"), {}),
      part("demo-p2", "demo-v1", D("demo-1"), {}),
      part("demo-p3", "demo-v1", D("demo-6"), { retiree_at: now }),
    ],
  },
  {
    id: "demo-v2", adresse: "8 allée des Platanes, Balma", type_bien: "Maison", prix: "455000", reference: null,
    statut: "en_cours", created_at: now, updated_at: now,
    parties: [
      part("demo-p4", "demo-v2", null, { partie: "vendeur", suivi: "externe", nom: "Hélène Garrigues", agence_nom: "Agence du Canal" }),
      part("demo-p5", "demo-v2", D("demo-4"), {}),
    ],
  },
  {
    id: "demo-v3", adresse: "Local, 3 place Arnaud-Bernard, Toulouse", type_bien: "Local commercial", prix: "310000", reference: "2026-098",
    statut: "compromis", created_at: now, updated_at: now,
    parties: [
      part("demo-p6", "demo-v3", null, { partie: "vendeur", nom: "Indivision Fabre", type_client: "physique", kyc_status: "received", niveau: "vigilance_standard", algo_version: "v2", dossier_id: "demo-x" }),
      part("demo-p7", "demo-v3", D("demo-2"), { suivi: "confrere", agence_nom: "Cabinet Saint-Cyprien" }),
    ],
  },
];
