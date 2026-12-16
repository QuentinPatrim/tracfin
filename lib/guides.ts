// lib/guides.ts — Registre des guides publics (hub /guides, liens « À lire aussi », sitemap).
// Un guide = une question que se pose un agent immobilier, une page dédiée.

export interface GuideMeta {
  slug: string;
  /** Obligation traitée (index de la barre du K : 0 identifier · 1 évaluer · 2 conserver ·
      3 déclarer · 4 justifier), si le guide en traite une seule. */
  ob?: 0 | 1 | 2 | 3 | 4;
  tag: string;
  title: string;
  excerpt: string;
}

export const GUIDES: GuideMeta[] = [
  {
    slug: "obligations-lcb-ft-agent-immobilier",
    tag: "L’essentiel",
    title: "LCB-FT : les obligations de l’agent immobilier, une par une",
    excerpt:
      "Qui est concerné, ce qu’il faut faire avant chaque transaction, qui contrôle et ce que l’on risque. Le point de départ, avec les articles du Code monétaire et financier.",
  },
  {
    slug: "fiche-kyc-immobilier",
    ob: 0,
    tag: "Identifier",
    title: "Fiche KYC en agence immobilière : quelles informations et quelles pièces demander",
    excerpt:
      "Personne physique, SCI ou société : ce que la fiche client doit contenir, les justificatifs acceptés, le bénéficiaire effectif et la durée de conservation.",
  },
  {
    slug: "declaration-soupcon-tracfin-immobilier",
    ob: 3,
    tag: "Déclarer",
    title: "Déclaration de soupçon Tracfin : ce que doit faire l’agent immobilier",
    excerpt:
      "Quand déclarer, comment passer par ERMES, ce que vous ne devez pas dire au client et la protection dont vous bénéficiez quand vous déclarez de bonne foi.",
  },
  {
    slug: "decret-tracfin-2026",
    tag: "Réglementation",
    title: "Décret n° 2026-310 du 24 avril 2026 : la formation LCB-FT, ce qui change pour les agences",
    excerpt:
      "Le décret précise l’obligation de formation LCB-FT de tous les professionnels assujettis, dont les agents immobiliers. Ce que dit le texte, ce qu’il faut conserver, qui sanctionne.",
  },
];

export const guideHref = (slug: string) => `/guides/${slug}`;
