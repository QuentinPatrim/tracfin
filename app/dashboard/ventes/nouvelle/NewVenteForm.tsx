// app/dashboard/ventes/nouvelle/NewVenteForm.tsx — Le bien d'abord, les personnes ensuite
//
// On ouvre une vente avec l'adresse du bien, puis on indique pour qui l'agence
// intervient : la fiche de vente s'ouvre sur l'ajout de ce côté-là.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

const TYPES = ["Appartement", "Maison", "Immeuble", "Terrain", "Local commercial", "Parking", "Autre"];

export default function NewVenteForm() {
  const router = useRouter();
  const [adresse, setAdresse] = useState("");
  const [typeBien, setTypeBien] = useState("Appartement");
  const [prix, setPrix] = useState("");
  const [reference, setReference] = useState("");
  const [cote, setCote] = useState<"vendeur" | "acquereur">("vendeur");
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setErr(null);
    setSending(true);
    try {
      const res = await fetch("/api/ventes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adresse, typeBien, prix, reference }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur");
      router.push(`/dashboard/ventes/${data.id}?ajout=${cote}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setSending(false);
    }
  };

  return (
    <div className="screen vp" style={{ paddingTop: 26, maxWidth: 720 }}>
      <Link href="/dashboard" className="vp-back"><ArrowLeft width={14} height={14} />Vos ventes</Link>
      <header>
        <h1 className="vp-title">Nouvelle vente</h1>
        <p className="vp-meta">Le bien d&apos;abord. Vous ajoutez ensuite le vendeur, puis l&apos;acquéreur quand une offre arrive.</p>
      </header>

      <form className="vp-add" style={{ boxShadow: "var(--k-shadow-glass)" }} onSubmit={(e) => { e.preventDefault(); if (adresse.trim()) submit(); }}>
        <div className="vp-field">
          <label htmlFor="nv-adr">Adresse du bien</label>
          <input id="nv-adr" className="vp-input" value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="12 boulevard de la Méditerranée, 31000 Toulouse" autoComplete="off" required />
        </div>

        <div className="vp-field">
          <span>Type de bien</span>
          <div className="vp-chips">
            {TYPES.map((t) => (
              <button key={t} type="button" className="vp-chip" aria-pressed={typeBien === t} onClick={() => setTypeBien(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="vp-pair">
          <div className="vp-field">
            <label htmlFor="nv-prix">Prix (facultatif)</label>
            <input id="nv-prix" className="vp-input" inputMode="numeric" value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="250 000" />
          </div>
          <div className="vp-field">
            <label htmlFor="nv-ref">N° de mandat (facultatif)</label>
            <input id="nv-ref" className="vp-input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Ex. : 2026-118" autoComplete="off" />
          </div>
        </div>

        <div className="vp-field">
          <span>Votre agence intervient pour</span>
          <div className="vp-pair">
            <button type="button" className="vp-choice" aria-pressed={cote === "vendeur"} onClick={() => setCote("vendeur")}>
              <b>Le vendeur</b><span>Vous avez le mandat de vente.</span>
            </button>
            <button type="button" className="vp-choice" aria-pressed={cote === "acquereur"} onClick={() => setCote("acquereur")}>
              <b>L&apos;acquéreur</b><span>Le bien est vendu par une autre agence ou par le propriétaire.</span>
            </button>
          </div>
          <small>Dans les deux cas, l&apos;autre côté s&apos;ajoute dans la même vente : par votre fiche, via son agence, ou en notant qui l&apos;a identifié.</small>
        </div>

        {err && <p className="vp-err">{err}</p>}
        <div className="vp-add-act">
          <button type="submit" className="btn-grad" disabled={sending || !adresse.trim()}>{sending ? "Ouverture…" : "Ouvrir la vente"}</button>
          <Link href="/dashboard" className="ghost-btn">Annuler</Link>
        </div>
      </form>
    </div>
  );
}
