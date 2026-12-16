// app/dashboard/ventes/[id]/VenteClient.tsx — Fiche d'une vente
//
// En haut : l'adresse et l'étape (en cours → offre acceptée → compromis → vendue).
// Dessous, deux colonnes : vendeurs, acquéreurs. Chaque personne porte son K (ses
// cinq obligations). On ajoute une partie de trois façons, selon qui l'identifie :
// nous (le lien part au client), le confrère (le lien passe par lui), ou l'autre
// agence l'a déjà fait (on note laquelle). Une offre qui tombe se « retire » : rien
// n'est supprimé, la fiche reste conservée cinq ans.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Copy, Check, Mail, MessageCircle, Undo2, X } from "lucide-react";
import KDossier, { STATE_LABEL } from "@/components/dashboard/ventes/KDossier";
import {
  OBLIGATIONS, STATUT_LABEL, STATUT_STEPS, formatPrix, partieAction, partieBars, partieEtat,
  type PartieItem, type VenteItem, type VenteStatut, type Partie, type Suivi,
} from "@/components/dashboard/ventes/model";
import "@/components/dashboard/ventes/ventes.css";

export interface FicheLibre { id: string; nom_prenom: string; partie: string | null }

const SIDE_LABEL: Record<Partie, { one: string; many: string; add: string; empty: string }> = {
  vendeur: { one: "Vendeur", many: "Vendeurs", add: "Ajouter un vendeur", empty: "Aucun vendeur. Si le bien est vendu par une autre agence, ajoutez quand même le vendeur et notez l'agence qui le suit." },
  acquereur: { one: "Acquéreur", many: "Acquéreurs", add: "Offre reçue : ajouter l'acquéreur", empty: "Pas encore d'offre. Quand un acquéreur fait une offre, ajoutez-le ici : sa fiche lui est envoyée." },
};

export default function VenteClient({ vente, libres, canCreate, openAdd }: { vente: VenteItem; libres: FicheLibre[]; canCreate: boolean; openAdd: Partie | null }) {
  const router = useRouter();
  const [adding, setAdding] = useState<Partie | null>(openAdd);
  const [created, setCreated] = useState<{ token: string; nom: string; partie: Partie; suivi: Suivi; email: string; agence: string | null } | null>(null);
  const [busy, setBusy] = useState(false);

  const active = vente.parties.filter((p) => !p.retiree_at);
  const unidentified = (side: Partie) => {
    const ps = active.filter((p) => p.partie === side);
    return ps.length === 0 || ps.some((p) => p.dossier_id && p.kyc_status !== "received");
  };
  const engaged = vente.statut === "offre" || vente.statut === "compromis";
  const missing = (["vendeur", "acquereur"] as Partie[]).filter(unidentified);

  const setStatut = async (s: VenteStatut) => {
    if (s === vente.statut) return;
    setBusy(true);
    await fetch(`/api/ventes/${vente.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ statut: s }) }).catch(() => {});
    setBusy(false);
    router.refresh();
  };

  const toggleRetire = async (p: PartieItem) => {
    await fetch(`/api/ventes/${vente.id}/parties/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ retiree: !p.retiree_at }) }).catch(() => {});
    router.refresh();
  };

  const stepIdx = STATUT_STEPS.indexOf(vente.statut);
  const prix = formatPrix(vente.prix);

  return (
    <div className="screen vp" style={{ paddingTop: 26 }}>
      <Link href="/dashboard" className="vp-back"><ArrowLeft width={14} height={14} />Vos ventes</Link>

      <header className="vp-head">
        <div style={{ minWidth: 0 }}>
          <h1 className="vp-title">{vente.adresse}</h1>
          <p className="vp-meta">{[vente.type_bien, prix, vente.reference ? `Réf. ${vente.reference}` : null].filter(Boolean).join(" · ") || "Vente"}</p>
        </div>
      </header>

      <div className="vp-steps" role="group" aria-label="Étape de la vente">
        {STATUT_STEPS.map((s, i) => (
          <button key={s} type="button" className="vp-stepbtn" aria-pressed={vente.statut === s} data-past={stepIdx > i ? "" : undefined} disabled={busy} onClick={() => setStatut(s)}>
            <i>{stepIdx > i ? <Check width={11} height={11} strokeWidth={3} /> : i + 1}</i>{STATUT_LABEL[s]}
          </button>
        ))}
        <button type="button" className="vp-stepbtn vp-stepbtn--x" aria-pressed={vente.statut === "abandonnee"} disabled={busy} onClick={() => setStatut(vente.statut === "abandonnee" ? "en_cours" : "abandonnee")}>
          {vente.statut === "abandonnee" ? "Abandonnée · rouvrir" : "Abandonner la vente"}
        </button>
      </div>

      {engaged && missing.length > 0 && (
        <p className="vp-warn">
          <b>Avant le compromis, chaque partie doit être identifiée.</b>{" "}
          {missing.length === 2 ? "Les deux côtés ne le sont pas encore." : missing[0] === "vendeur" ? "Le côté vendeur ne l'est pas encore." : "Le côté acquéreur ne l'est pas encore."}{" "}
          Identifiez le vendeur comme l&apos;acquéreur, même quand l&apos;un d&apos;eux passe par une autre agence.
        </p>
      )}

      {created && <LinkCard created={created} adresse={vente.adresse} onClose={() => { setCreated(null); router.refresh(); }} />}

      <div className="vp-sides">
        {(["vendeur", "acquereur"] as Partie[]).map((side) => {
          const ps = vente.parties.filter((p) => p.partie === side);
          const L = SIDE_LABEL[side];
          return (
            <section key={side} className="vp-side" aria-labelledby={`vp-${side}`}>
              <div className="vp-side-h">
                <h2 id={`vp-${side}`}>{ps.filter((p) => !p.retiree_at).length > 1 ? L.many : L.one}</h2>
                {adding !== side && (
                  <button type="button" className="ghost-btn small" onClick={() => { setAdding(side); setCreated(null); }}>
                    <Plus width={13} height={13} />{L.add}
                  </button>
                )}
              </div>
              {adding === side && (
                <AddForm
                  venteId={vente.id} partie={side} libres={libres} canCreate={canCreate}
                  onCancel={() => setAdding(null)}
                  onDone={(c) => { setAdding(null); if (c) setCreated(c); else router.refresh(); }}
                />
              )}
              {ps.length === 0 && adding !== side && <p className="vp-empty">{L.empty}</p>}
              {ps.map((p) => <PartyCard key={p.id} p={p} onRetire={() => toggleRetire(p)} />)}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PartyCard({ p, onRetire }: { p: PartieItem; onRetire: () => void }) {
  const a = partieAction(p);
  const bars = partieBars(p, a);
  const e = partieEtat(p, a);
  const suivi = p.suivi === "agence" ? "Identifié par votre agence" : p.suivi === "confrere" ? `Lien transmis via ${p.agence_nom ?? "le confrère"}` : `Identifié par ${p.agence_nom ?? "une autre agence"}`;
  return (
    <article className="vp-party" data-retiree={p.retiree_at ? "" : undefined}>
      <div className="vp-party-top">
        <KDossier bars={bars} size={52} muted={!!p.retiree_at} />
        <div className="vp-party-id">
          <b>{p.nom}</b>
          <span>{p.type_client === "morale" ? "Personne morale" : "Personne physique"}{p.suivi !== "externe" ? ` · ${suivi}` : ""}</span>
          <span className="vp-etat" data-tone={e.tone}>{e.text}</span>
        </div>
      </div>
      {p.suivi !== "externe" && !p.retiree_at && (
        <ul className="vp-obl">
          {OBLIGATIONS.map((o, i) => (
            <li key={o.key} data-s={bars[i]}>
              <span><i style={{ background: bars[i] === "na" ? "#E6E9F4" : o.c, opacity: bars[i] === "todo" ? 0.25 : 1 }} />{o.label}</span>
              <span>{bars[i] === "na" ? "pas de soupçon" : o.key === "declarer" && bars[i] === "todo" ? "après l'analyse" : STATE_LABEL[bars[i]]}</span>
            </li>
          ))}
        </ul>
      )}
      {p.suivi === "externe" && (
        <p className="vp-note">
          Klaris garde la trace de qui a identifié cette personne. Conservez dans votre dossier ce que l&apos;agence vous a transmis.
        </p>
      )}
      {p.note && <p className="vp-note">{p.note}</p>}
      {a && !p.retiree_at && a.stage !== "fait" && <p className="vp-note"><b style={{ color: "var(--k-fg-2)" }}>{a.label}.</b> {a.hint}</p>}
      <div className="vp-party-act">
        {p.dossier_id && (
          <Link href={p.kyc_status === "received" ? `/dashboard/${p.dossier_id}` : `/dashboard/${p.dossier_id}/wait`} className="btn-grad small">
            {p.kyc_status === "received" ? "Ouvrir le dossier" : "Voir le lien"}<ArrowRight width={13} height={13} />
          </Link>
        )}
        <button type="button" className="ghost-btn small" onClick={onRetire} title={p.retiree_at ? "Remettre cette personne dans la vente" : "Offre retirée ou désistement : la fiche reste conservée cinq ans"}>
          {p.retiree_at ? <><Undo2 width={13} height={13} />Remettre dans la vente</> : <><X width={13} height={13} />Retirer de la vente</>}
        </button>
      </div>
    </article>
  );
}

const SUIVI_CHOICES: Array<{ id: Suivi; title: string; sub: string }> = [
  { id: "agence", title: "Nous l'identifions", sub: "Le lien de la fiche part à la personne, par e-mail ou WhatsApp." },
  { id: "confrere", title: "Via l'agence qui la suit", sub: "Le lien est envoyé au confrère, qui le transmet. La fiche revient chez vous." },
  { id: "externe", title: "Déjà identifiée par l'autre agence", sub: "Pas de fiche : Klaris note l'agence. Gardez ce qu'elle vous a transmis." },
];

function AddForm({ venteId, partie, libres, canCreate, onCancel, onDone }: {
  venteId: string; partie: Partie; libres: FicheLibre[]; canCreate: boolean;
  onCancel: () => void;
  onDone: (created: { token: string; nom: string; partie: Partie; suivi: Suivi; email: string; agence: string | null } | null) => void;
}) {
  const [suivi, setSuivi] = useState<Suivi>("agence");
  const [typeClient, setTypeClient] = useState<"physique" | "morale">("physique");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [agence, setAgence] = useState("");
  const [note, setNote] = useState("");
  const [attach, setAttach] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const needsSub = suivi !== "externe" && !canCreate;

  const submit = async (body: Record<string, unknown>) => {
    setErr(null);
    setSending(true);
    try {
      const res = await fetch(`/api/ventes/${venteId}/parties`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Erreur");
      onDone(data.token ? { token: data.token, nom, partie, suivi, email, agence: agence.trim() || null } : null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setSending(false);
    }
  };

  const libresSide = libres.filter((l) => !l.partie || l.partie === partie);

  return (
    <div className="vp-add">
      <h3>{partie === "vendeur" ? "Ajouter un vendeur" : "Ajouter l'acquéreur"}</h3>

      <div className="vp-field">
        <span>Qui identifie cette personne ?</span>
        <div className="vp-choices">
          {SUIVI_CHOICES.map((c) => (
            <button key={c.id} type="button" className="vp-choice" aria-pressed={suivi === c.id} onClick={() => setSuivi(c.id)}>
              <b>{c.title}</b><span>{c.sub}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="vp-field">
        <span>Type</span>
        <div className="vp-pair">
          {(["physique", "morale"] as const).map((t) => (
            <button key={t} type="button" className="vp-choice" aria-pressed={typeClient === t} onClick={() => setTypeClient(t)}>
              <b>{t === "physique" ? "Personne physique" : "Personne morale"}</b>
            </button>
          ))}
        </div>
      </div>

      <div className="vp-field">
        <label htmlFor="vp-nom">{typeClient === "morale" ? "Dénomination" : "Nom et prénom"}</label>
        <input id="vp-nom" className="vp-input" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="off" spellCheck={false} placeholder={typeClient === "morale" ? "SCI Les Tilleuls" : "Martin Claire"} />
      </div>

      {suivi !== "agence" && (
        <div className="vp-field">
          <label htmlFor="vp-agence">Agence qui suit cette personne</label>
          <input id="vp-agence" className="vp-input" value={agence} onChange={(e) => setAgence(e.target.value)} autoComplete="off" placeholder="Nom de l'agence" />
        </div>
      )}

      {suivi !== "externe" && (
        <div className="vp-field">
          <label htmlFor="vp-email">{suivi === "confrere" ? "E-mail du confrère" : "E-mail de la personne"}</label>
          <input id="vp-email" type="email" inputMode="email" autoCapitalize="none" className="vp-input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" spellCheck={false} placeholder={suivi === "confrere" ? "negociateur@agence.fr" : "client@email.fr"} />
          <small>{suivi === "confrere" ? "Le message prêt à envoyer s'adresse au confrère et lui demande de transmettre le lien." : "Il pré-remplit l'envoi par e-mail à l'écran suivant."}</small>
        </div>
      )}

      {suivi !== "agence" && (
        <div className="vp-field">
          <label htmlFor="vp-note">Note (facultatif)</label>
          <textarea id="vp-note" className="vp-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={suivi === "externe" ? "Ex. : pièce d'identité reçue de l'agence le 12 décembre" : "Ex. : interlocuteur, date d'envoi"} />
        </div>
      )}

      {err && <p className="vp-err">{err}</p>}

      <div className="vp-add-act">
        {needsSub ? (
          <Link href="/tarifs" className="btn-grad small">Souscrire pour envoyer une fiche</Link>
        ) : (
          <button type="button" className="btn-grad small" disabled={sending || !nom.trim()} onClick={() => submit({ partie, suivi, typeClient, nom, email, agenceNom: agence, note })}>
            {sending ? "Enregistrement…" : suivi === "externe" ? "Ajouter à la vente" : "Créer la fiche et le lien"}
          </button>
        )}
        <button type="button" className="ghost-btn small" onClick={onCancel}>Annuler</button>
      </div>

      {libresSide.length > 0 && (
        <div className="vp-or vp-field">
          <label htmlFor="vp-attach">Ou rattacher une fiche déjà créée</label>
          <div className="vp-add-act">
            <select id="vp-attach" className="vp-input" style={{ flex: 1, minWidth: 0 }} value={attach} onChange={(e) => setAttach(e.target.value)}>
              <option value="">Choisir une fiche…</option>
              {libresSide.map((l) => <option key={l.id} value={l.id}>{l.nom_prenom}</option>)}
            </select>
            <button type="button" className="ghost-btn small" disabled={!attach || sending} onClick={() => submit({ dossierId: attach, partie })}>Rattacher</button>
          </div>
        </div>
      )}
    </div>
  );
}

function LinkCard({ created, adresse, onClose }: {
  created: { token: string; nom: string; partie: Partie; suivi: Suivi; email: string; agence: string | null };
  adresse: string;
  onClose: () => void;
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const [copied, setCopied] = useState<"link" | "msg" | null>(null);
  const link = `${origin}/kyc/${created.token}`;
  const role = created.partie === "vendeur" ? "vendeur" : "acquéreur";
  const message = created.suivi === "confrere"
    ? `Bonjour,\n\nPour la vente du bien situé ${adresse}, nous devons identifier les deux parties (obligations LCB-FT). Pourriez-vous transmettre ce lien à ${created.nom}, ${role} ? Il permet de remplir sa fiche et de joindre ses pièces en ligne :\n\n${link}\n\nLe lien est valable 30 jours. Merci beaucoup.\n\nBien cordialement.`
    : `Bonjour ${created.nom},\n\nDans le cadre de votre projet immobilier (${adresse}), en qualité de ${role}, et conformément aux obligations légales LCB-FT, je vous invite à remplir le formulaire suivant en y joignant les pièces justificatives demandées :\n\n${link}\n\nCe lien est valable 30 jours. Vos données sont sécurisées et confidentielles.\n\nBien cordialement.`;
  const subject = created.suivi === "confrere" ? `Vente ${adresse} : fiche de ${created.nom}` : "Vérification d'identité — fiche client";
  const copy = async (what: "link" | "msg") => {
    await navigator.clipboard.writeText(what === "link" ? link : message).catch(() => {});
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };
  return (
    <section className="vp-link" aria-live="polite">
      <b>Fiche créée pour {created.nom}</b>
      <p>{created.suivi === "confrere" ? `Envoyez ce lien à ${created.agence ?? "l'agence"} : elle le transmet. La fiche remplie revient dans cette vente.` : "Envoyez ce lien : la fiche remplie revient dans cette vente."}</p>
      <div className="vp-link-row">
        <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Lien de la fiche" />
        <button type="button" className="btn-grad small" onClick={() => copy("link")}>
          {copied === "link" ? <Check width={13} height={13} /> : <Copy width={13} height={13} />}{copied === "link" ? "Copié" : "Copier"}
        </button>
      </div>
      <div className="vp-add-act">
        <a className="ghost-btn small" href={`mailto:${encodeURIComponent(created.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}><Mail width={13} height={13} />E-mail</a>
        <a className="ghost-btn small" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle width={13} height={13} />WhatsApp</a>
        <button type="button" className="ghost-btn small" onClick={() => copy("msg")}>{copied === "msg" ? <Check width={13} height={13} /> : <Copy width={13} height={13} />}Copier le message</button>
        <button type="button" className="ghost-btn small" onClick={onClose}>Terminé</button>
      </div>
    </section>
  );
}
