// components/dashboard/DeclarationSection.tsx — Section déclaration de soupçon TRACFIN
//
// Visible uniquement sur les dossiers en examen_renforce ou interdiction.
// Workflow :
//   1. Bouton "Préparer une déclaration de soupçon"
//   2. Brouillon (POST /api/.../declaration) → l'agent voit les faits pré-remplis
//   3. PATCH avec faits édités → toujours en draft
//   4. Bouton "Télécharger PDF + soumettre à ERMES" → passe en `submitted`
//      (l'agent va sur ERMES, upload le PDF, récupère un n° d'AR)
//   5. Saisie du n° ERMES → PATCH statut=acknowledged

"use client";

import { downloadFile } from "./docs/download";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileWarning, FileDown, CheckCircle2, AlertTriangle, Loader2, X } from "lucide-react";
import { cleanFaits } from "@/lib/declaration-text";

interface Declaration {
  id: string;
  dossier_id: string;
  statut: "draft" | "submitted" | "acknowledged" | "closed";
  faits: string;
  ermes_ref: string | null;
  ermes_note: string | null;
  content_hash: string | null;
  submitted_at: string | null;
  acknowledged_at: string | null;
  created_at: string;
  updated_at: string;
}

interface Props {
  dossierId: string;
  niveau: string | null;
  /** Désactive complètement la section si le dossier ne justifie pas une DS. */
  isArchived?: boolean;
}

const STATUT_CFG: Record<Declaration["statut"], { label: string; color: string; bg: string; border: string }> = {
  draft:        { label: "Brouillon",         color: "#47507A", bg: "#EEF1F8", border: "transparent" },
  submitted:    { label: "À déposer sur ERMES", color: "#1F45E0", bg: "#EEF2FF", border: "transparent" },
  acknowledged: { label: "Accusé de réception reçu", color: "#0F7A4F", bg: "#EAF7F1", border: "transparent" },
  closed:       { label: "Clôturée",          color: "#0B1435", bg: "rgba(11,20,53,0.08)",    border: "rgba(11,20,53,0.20)" },
};

export default function DeclarationSection({ dossierId, niveau, isArchived }: Props) {
  const [declarations, setDeclarations] = useState<Declaration[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const concerned = niveau === "examen_renforce" || niveau === "interdiction";

  useEffect(() => {
    if (!concerned) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/dossiers/${dossierId}/declaration`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setDeclarations(data.declarations ?? []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Erreur de chargement");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [dossierId, concerned]);

  const createDraft = async () => {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch(`/api/dossiers/${dossierId}/declaration`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      // Recharge la liste pour avoir la row complète
      const list = await fetch(`/api/dossiers/${dossierId}/declaration`).then((r) => r.json());
      setDeclarations(list.declarations ?? []);
      setEditingId(data.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur lors de la création");
    } finally {
      setCreating(false);
    }
  };

  if (!concerned) return null;

  return (
    <section
      style={{
        padding: 22,
        background: "#fff",
        borderRadius: 24,
        boxShadow: `0 0 0 1px rgba(11,20,53,0.07), inset 5px 0 0 ${niveau === "interdiction" ? "#E5483D" : "#F07A2B"}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
        <div
          style={{
            width: 44, height: 44, borderRadius: 14,
            background: niveau === "interdiction" ? "#FDECEA" : "#FDEFE6",
            display: "grid", placeItems: "center",
            color: niveau === "interdiction" ? "#B3322D" : "#B4501A",
            flexShrink: 0,
          }}
        >
          <FileWarning size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 750, color: niveau === "interdiction" ? "#B3322D" : "#B4501A", marginBottom: 4 }}>
            Déclaration de soupçon · L.561-15 CMF
          </div>
          <h2 style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.03em", margin: 0, color: "#0B1435" }}>
            {niveau === "interdiction"
              ? "Une déclaration TRACFIN est obligatoire pour ce dossier"
              : "Le niveau de vigilance recommande une déclaration TRACFIN"}
          </h2>
          <p style={{ fontSize: 13, color: "#5B6487", margin: "4px 0 0", lineHeight: 1.5 }}>
            {niveau === "interdiction"
              ? "La déclaration se fait avant l'exécution de l'opération, ou sans délai si elle a déjà été réalisée (CMF L.561-16). Klaris pré-remplit le dossier ERMES avec toutes les données déjà saisies."
              : "Si vos vérifications complémentaires n'ont pas levé le soupçon, vous devez déclarer à TRACFIN. Klaris prépare le dossier pour vous."}
          </p>
        </div>
      </div>

      {loading && (
        <div style={{ padding: 12, textAlign: "center", color: "#98A0BD", fontSize: 13 }}>
          <Loader2 className="animate-spin inline" size={14} /> Chargement…
        </div>
      )}

      {error && (
        <div style={{ padding: 10, background: "rgba(197,48,44,0.10)", border: "1px solid rgba(197,48,44,0.30)", borderRadius: 8, color: "#B3322D", fontSize: 12.5 }}>
          ⚠️ {error}
        </div>
      )}

      {!loading && !error && declarations.length === 0 && !isArchived && (
        <button
          type="button"
          onClick={createDraft}
          disabled={creating}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            borderRadius: 999,
            background: creating
              ? "rgba(47,91,255,0.45)"
              : "#2F5BFF",
            color: "white",
            fontWeight: 600,
            fontSize: 13,
            border: 0,
            cursor: creating ? "wait" : "pointer",
            boxShadow: "none",
          }}
        >
          {creating ? <Loader2 size={14} className="animate-spin" /> : <FileWarning size={14} />}
          {creating ? "Préparation…" : "Préparer une déclaration de soupçon"}
        </button>
      )}

      {!loading && declarations.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {declarations.map((d) => (
            <DeclarationCard
              key={d.id}
              declaration={d}
              dossierId={dossierId}
              isEditing={editingId === d.id}
              onEdit={() => setEditingId(d.id)}
              onClose={() => setEditingId(null)}
              onUpdate={(updated) => {
                setDeclarations((prev) => prev.map((x) => x.id === updated.id ? updated : x));
              }}
              isArchived={!!isArchived}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────── */

function DeclarationCard({
  declaration, dossierId, isEditing, onEdit, onClose, onUpdate, isArchived,
}: {
  declaration: Declaration;
  dossierId: string;
  isEditing: boolean;
  onEdit: () => void;
  onClose: () => void;
  onUpdate: (d: Declaration) => void;
  isArchived: boolean;
}) {
  const cfg = STATUT_CFG[declaration.statut];
  const [faits, setFaits] = useState(cleanFaits(declaration.faits));
  const [ermesRef, setErmesRef] = useState(declaration.ermes_ref ?? "");
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Si l'agent modifie la déclaration et que statut=draft → save les faits.
  const saveFaits = async () => {
    setSaving(true);
    setLocalError(null);
    try {
      const res = await fetch(`/api/dossiers/${dossierId}/declaration/${declaration.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ faits }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      onUpdate({ ...declaration, faits, updated_at: new Date().toISOString() });
      onClose();
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Erreur de sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = async () => {
    setDownloadingPdf(true);
    setLocalError(null);
    try {
      await downloadFile(`/api/dossiers/${dossierId}/declaration/${declaration.id}/pdf`, `declaration-soupcon-${dossierId.slice(0, 8)}.pdf`);

      // Si la DS était en draft, on la marque "submitted"
      if (declaration.statut === "draft") {
        await fetch(`/api/dossiers/${dossierId}/declaration/${declaration.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statut: "submitted" }),
        });
        onUpdate({ ...declaration, statut: "submitted", submitted_at: new Date().toISOString() });
      }
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Erreur d'export");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const setAcknowledged = async () => {
    if (!ermesRef.trim()) {
      setLocalError("Saisissez le numéro d'AR ERMES");
      return;
    }
    setSaving(true);
    setLocalError(null);
    try {
      const res = await fetch(`/api/dossiers/${dossierId}/declaration/${declaration.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: "acknowledged", ermesRef: ermesRef.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      onUpdate({
        ...declaration,
        statut: "acknowledged",
        ermes_ref: ermesRef.trim(),
        acknowledged_at: new Date().toISOString(),
      });
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Erreur de mise à jour");
    } finally {
      setSaving(false);
    }
  };

  const texte = cleanFaits(declaration.faits);
  return (
    <div className="ds">
      <div className="ds-head">
        <span className="ds-chip" data-s={declaration.statut}>{cfg.label}</span>
        <span className="ds-date">
          Créée le {new Date(declaration.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
        </span>
        <span className="ds-id">N° {declaration.id.slice(0, 8).toUpperCase()}</span>
      </div>

      {localError && <p className="ds-err">{localError}</p>}

      {/* Exposé des faits : modifiable tant que la déclaration est un brouillon */}
      {isEditing ? (
        <div className="ds-edit">
          <label htmlFor={`ds-faits-${declaration.id}`}>Exposé des faits</label>
          <textarea
            id={`ds-faits-${declaration.id}`}
            value={faits}
            onChange={(e) => setFaits(e.target.value)}
            disabled={saving}
            rows={14}
          />
          <small>Texte brut : il est repris tel quel dans le PDF et à recopier dans ERMES.</small>
          <div className="ds-actions">
            <button type="button" className="ghost-btn small" onClick={onClose} disabled={saving}>Annuler</button>
            <button type="button" className="btn-grad small" onClick={saveFaits} disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer le texte"}
            </button>
          </div>
        </div>
      ) : (
        <div className="ds-text">
          <span className="ds-text-t">Exposé des faits</span>
          <div className="ds-text-b">{texte}</div>
        </div>
      )}

      {!isEditing && (
        <div className="ds-actions">
          {(declaration.statut === "draft" || declaration.statut === "submitted") && (
            <button type="button" className="btn-grad small" onClick={exportPdf} disabled={downloadingPdf}>
              {downloadingPdf ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
              {declaration.statut === "draft" ? "Télécharger le PDF pour ERMES" : "Télécharger le PDF"}
            </button>
          )}
          <Link href={`/dashboard/document?d=declaration&id=${dossierId}&did=${declaration.id}`} className="ghost-btn small">
            Voir le document
          </Link>
          {declaration.statut === "draft" && !isArchived && (
            <button type="button" className="ghost-btn small" onClick={() => { setFaits(texte); onEdit(); }}>Modifier le texte</button>
          )}
        </div>
      )}

      {/* Après l'envoi : reporter le numéro d'accusé de réception ERMES */}
      {declaration.statut === "submitted" && !isArchived && (
        <div className="ds-next">
          <b>Étape suivante : l&apos;accusé de réception</b>
          <ol>
            <li>Connectez-vous à <a href="https://tracfin.minefi.gouv.fr/ermes/" target="_blank" rel="noreferrer noopener">ERMES, le portail de Tracfin</a>.</li>
            <li>Créez la déclaration et joignez le PDF Klaris.</li>
            <li>Reportez ici le numéro d&apos;accusé de réception.</li>
          </ol>
          <div className="ds-ar">
            <input
              type="text"
              value={ermesRef}
              onChange={(e) => setErmesRef(e.target.value)}
              placeholder="Numéro d'accusé de réception"
              disabled={saving}
              aria-label="Numéro d'accusé de réception ERMES"
            />
            <button type="button" className="btn-grad small" onClick={setAcknowledged} disabled={saving || !ermesRef.trim()}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              Enregistrer
            </button>
          </div>
        </div>
      )}

      {declaration.statut === "acknowledged" && declaration.ermes_ref && (
        <div className="ds-ok">
          <CheckCircle2 size={18} />
          <div>
            <b>Accusé de réception enregistré</b>
            <span>N° ERMES {declaration.ermes_ref}{declaration.acknowledged_at && ` · ${new Date(declaration.acknowledged_at).toLocaleDateString("fr-FR")}`}</span>
          </div>
        </div>
      )}
    </div>
  );
}
