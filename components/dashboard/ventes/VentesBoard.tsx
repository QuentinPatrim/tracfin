// components/dashboard/ventes/VentesBoard.tsx — L'écran principal : vos ventes
//
// La question à laquelle l'écran répond : « quelle vente me demande quoi ? ».
// En haut, la liste « À faire » (le plus urgent d'abord, ventes et fiches seules
// confondues). Dessous, une ligne par vente : l'adresse, l'étape, puis les deux
// côtés (vendeurs, acquéreurs) avec le K de chaque personne.

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Plus, Building2 } from "lucide-react";
import KDossier from "./KDossier";
import {
  STATUT_LABEL, formatPrix, partieAction, partieBars, partieEtat, venteNext,
  type PartieItem, type Tone, type VenteItem,
} from "./model";
import "./ventes.css";

export interface TodoItem {
  key: string;
  tone: Tone;
  title: string;
  label: string;
  href: string;
}

type Seg = "cours" | "vendues" | "abandonnees";

export default function VentesBoard({
  ventes, extraTodos, query, newHref, canCreate, demo = false,
}: {
  ventes: VenteItem[];
  /** Visite guidée : données d'exemple, liens inactifs. */
  demo?: boolean;
  /** Actions des fiches qui ne sont dans aucune vente. */
  extraTodos: TodoItem[];
  query: string;
  newHref: string;
  canCreate: boolean;
}) {
  const [seg, setSeg] = useState<Seg>("cours");
  const nexts = useMemo(() => Object.fromEntries(ventes.map((v) => [v.id, venteNext(v)])), [ventes]);

  const todos: TodoItem[] = useMemo(() => {
    const rank: Record<Tone, number> = { alert: 0, todo: 1, wait: 2, ok: 3, muted: 4 };
    const fromVentes = ventes
      .map((v) => ({ v, n: nexts[v.id] }))
      .filter(({ n }) => n.tone === "alert" || n.tone === "todo")
      .map(({ v, n }) => ({ key: v.id, tone: n.tone, title: v.adresse, label: n.label, href: `/dashboard/ventes/${v.id}` }));
    return [...fromVentes, ...extraTodos].sort((a, b) => rank[a.tone] - rank[b.tone]);
  }, [ventes, nexts, extraTodos]);

  const q = query.trim().toLowerCase();
  const counts = {
    cours: ventes.filter((v) => v.statut !== "vendue" && v.statut !== "abandonnee").length,
    vendues: ventes.filter((v) => v.statut === "vendue").length,
    abandonnees: ventes.filter((v) => v.statut === "abandonnee").length,
  };
  const shown = ventes.filter((v) => {
    const inSeg = seg === "cours" ? v.statut !== "vendue" && v.statut !== "abandonnee" : seg === "vendues" ? v.statut === "vendue" : v.statut === "abandonnee";
    if (!inSeg) return false;
    if (!q) return true;
    return v.adresse.toLowerCase().includes(q) || v.parties.some((p) => p.nom.toLowerCase().includes(q)) || (v.reference ?? "").toLowerCase().includes(q);
  });

  return (
    <div className="vb">
      <section className="vb-todo" aria-labelledby="vb-todo-h" data-tour="todo">
        <h2 id="vb-todo-h" className="vb-h">
          À faire <span className="vb-count">{todos.length}</span>
        </h2>
        {todos.length === 0 ? (
          <p className="vb-calm">Rien en attente de votre part. Les fiches envoyées reviennent ici dès que vos clients les remplissent.</p>
        ) : (
          <ol className="vb-todo-list">
            {todos.slice(0, 6).map((t) => (
              <li key={t.key}>
                <Link href={demo ? "#" : t.href} onClick={demo ? (e) => e.preventDefault() : undefined} className="vb-todo-item" data-tone={t.tone}>
                  <span className="vb-todo-mark" aria-hidden="true" />
                  <span className="vb-todo-txt">
                    <b>{t.label}</b>
                    <span>{t.title}</span>
                  </span>
                  <ArrowRight width={15} height={15} className="vb-todo-go" />
                </Link>
              </li>
            ))}
          </ol>
        )}
        {todos.length > 6 && <p className="vb-more">Et {todos.length - 6} autre{todos.length - 6 > 1 ? "s" : ""} plus bas.</p>}
      </section>

      <section className="vb-list" aria-labelledby="vb-list-h" data-tour="ventes">
        <div className="vb-list-h">
          <h2 id="vb-list-h" className="vb-h">Ventes</h2>
          <div className="seg" role="tablist" aria-label="Étape des ventes">
            {([["cours", "En cours"], ["vendues", "Vendues"], ["abandonnees", "Abandonnées"]] as Array<[Seg, string]>).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={seg === id} className={`seg-btn ${seg === id ? "active" : ""}`} onClick={() => setSeg(id)}>
                {label}<span className="seg-count">{counts[id]}</span>
              </button>
            ))}
          </div>
        </div>

        {ventes.length === 0 ? (
          <div className="vb-empty">
            <Building2 width={22} height={22} />
            <div>
              <b>Ouvrez votre première vente</b>
              <p>Une vente, c&apos;est un bien : vous y ajoutez le vendeur, puis l&apos;acquéreur quand une offre arrive. Même si l&apos;un des deux passe par une autre agence.</p>
            </div>
            <Link href={newHref} className="btn-grad small"><Plus width={14} height={14} />{canCreate ? "Nouvelle vente" : "Voir les tarifs"}</Link>
          </div>
        ) : shown.length === 0 ? (
          <p className="vb-calm">Aucune vente ne correspond.</p>
        ) : (
          <ul className="vb-rows">
            {shown.map((v) => <VenteRow key={v.id} v={v} demo={demo} />)}
          </ul>
        )}
      </section>
    </div>
  );
}

function VenteRow({ v, demo }: { v: VenteItem; demo: boolean }) {
  const n = venteNext(v);
  const prix = formatPrix(v.prix);
  const side = (partie: "vendeur" | "acquereur") => v.parties.filter((p) => p.partie === partie);
  return (
    <li>
      <Link href={demo ? "#" : `/dashboard/ventes/${v.id}`} onClick={demo ? (e) => e.preventDefault() : undefined} className="vb-row" data-statut={v.statut}>
        <div className="vb-bien">
          <span className="vb-step">{STATUT_LABEL[v.statut]}</span>
          <b className="vb-adr">{v.adresse}</b>
          <span className="vb-meta">{[v.type_bien, prix, v.reference ? `Réf. ${v.reference}` : null].filter(Boolean).join(" · ")}</span>
        </div>
        <Side title="Vendeur" parties={side("vendeur")} />
        <Side title="Acquéreur" parties={side("acquereur")} />
        <div className="vb-next" data-tone={n.tone}>
          <span>{n.label}</span>
          <ArrowRight width={14} height={14} />
        </div>
      </Link>
    </li>
  );
}

function Side({ title, parties }: { title: string; parties: PartieItem[] }) {
  const active = parties.filter((p) => !p.retiree_at);
  const retirees = parties.length - active.length;
  return (
    <div className="vb-side">
      <span className="vb-side-t">{title}{active.length > 1 ? "s" : ""}</span>
      {active.length === 0 ? (
        <span className="vb-none">Personne pour l&apos;instant</span>
      ) : (
        active.map((p) => {
          const a = partieAction(p);
          const e = partieEtat(p, a);
          return (
            <span key={p.id} className="vb-party">
              <KDossier bars={partieBars(p, a)} size={34} />
              <span className="vb-party-txt">
                <b>{p.nom}</b>
                <span data-tone={e.tone}>{e.text}</span>
              </span>
            </span>
          );
        })
      )}
      {retirees > 0 && <span className="vb-retire">{retirees} offre{retirees > 1 ? "s" : ""} retirée{retirees > 1 ? "s" : ""}</span>}
    </div>
  );
}
