// app/guides/declaration-soupcon-tracfin-immobilier/page.tsx — Guide « Déclarer »
// Requêtes visées : déclaration de soupçon Tracfin agent immobilier, ERMES Tracfin,
// signalement blanchiment immobilier, confidentialité déclaration de soupçon.
// Sources : CMF art. L.561-15, L.561-16, L.561-18, L.561-22, L.561-25 ; pages Tracfin
// « Quand et comment déclarer un soupçon », « ERMES », « La confidentialité de la
// déclaration de soupçon » ; arrêté du 23 janvier 2025 (ERMES seul canal depuis le
// 1er février 2025) ; lignes directrices DGCCRF-Tracfin immobilier (novembre 2018).

import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ListChecks, Lock } from "lucide-react";
import {
  guideJsonLd, GuideHead, Sec, Para, B, Bullets, Bullet, Refs, Step, KlarisCard, FaqList, Sources, Related, type Faq,
} from "@/components/guides/GuideKit";
import { SITE_URL } from "@/lib/site";

const SLUG = "declaration-soupcon-tracfin-immobilier";
const TITLE = "Déclaration de soupçon Tracfin : ce que doit faire l’agent immobilier";
const DESC =
  "Déclaration de soupçon à Tracfin pour les agents immobiliers : quand déclarer, comment passer par ERMES, ce qu’il ne faut pas dire au client, la protection du déclarant de bonne foi et les situations à risque en immobilier.";

export const metadata: Metadata = {
  title: "Déclaration de soupçon Tracfin en immobilier : quand et comment | Klaris",
  description: DESC,
  alternates: { canonical: `/guides/${SLUG}` },
  openGraph: { type: "article", url: `${SITE_URL}/guides/${SLUG}`, title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

const FAQ: Faq[] = [
  {
    q: "Faut-il prévenir le client qu’on a fait une déclaration de soupçon ?",
    a: "Non, c’est interdit. La déclaration de soupçon est confidentielle (article L.561-18 du Code monétaire et financier) : le déclarant ne doit pas informer son client qu’il en a fait l’objet, ni évoquer son existence ou son contenu avec un tiers.",
  },
  {
    q: "Existe-t-il un montant à partir duquel il faut déclarer ?",
    a: "Non. Tracfin rappelle qu’il n’existe aucun seuil déclaratif. C’est le soupçon qui compte, quel que soit le montant.",
  },
  {
    q: "Peut-on encore envoyer une déclaration par courrier ?",
    a: "Depuis le 1er février 2025, la plateforme ERMES est le canal de transmission des déclarations de soupçon pour tous les professionnels assujettis. La déclaration papier est réservée aux situations d’urgence ou d’indisponibilité de la plateforme.",
  },
  {
    q: "Le client peut-il me reprocher d’avoir déclaré ?",
    a: "Lorsque la déclaration est faite de bonne foi, aucune poursuite pour dénonciation calomnieuse ou violation du secret professionnel ne peut être engagée contre le déclarant, et aucune action en responsabilité civile ne peut être intentée contre lui (article L.561-22).",
  },
];

const link = { color: "var(--lp-accent-text)" } as const;

export default function DeclarationSoupcon() {
  const jsonLd = guideJsonLd({ slug: SLUG, title: TITLE, desc: DESC, published: "2026-12-16", modified: "2026-12-16", faq: FAQ });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="max-w-3xl mx-auto px-5 sm:px-6 pb-20">
        <GuideHead crumb="Déclarer" eyebrow="Guide · Déclaration de soupçon" title={TITLE} updated="16 décembre 2026" minutes={7}>
          Un acquéreur qui veut payer une partie en espèces, une société dont personne ne sait qui la
          détient, un prix qui ne colle pas avec le bien : quand quelque chose ne va pas dans une vente,
          l’agent immobilier doit le signaler à <B>Tracfin</B>, le service de renseignement financier du
          ministère de l’Économie. Voici quand et comment.
        </GuideHead>

        <Sec title="Quand faut-il déclarer">
          <Para>
            Vous déclarez à Tracfin les sommes ou opérations dont vous <B>savez, soupçonnez ou avez de
            bonnes raisons de soupçonner</B> qu’elles proviennent d’une infraction passible d’une peine
            de prison de plus d’un an, ou qu’elles participent au financement du terrorisme. La fraude
            fiscale fait l’objet de règles particulières dans le même article.
          </Para>
          <Bullets>
            <Bullet><B>Aucun seuil</B> : il n’y a pas de montant minimum, c’est le soupçon qui déclenche la déclaration.</Bullet>
            <Bullet><B>Avant l’opération</B> : vous vous abstenez de réaliser l’opération tant que vous n’avez pas fait la déclaration. Tracfin peut ainsi, si besoin, s’opposer à son exécution.</Bullet>
            <Bullet><B>Après, si c’était impossible avant</B> : lorsque l’opération ne pouvait pas être reportée, ou que le soupçon est apparu après coup, vous informez Tracfin sans délai.</Bullet>
            <Bullet><B>Et ensuite</B> : tout élément nouveau qui confirme, infirme ou modifie votre déclaration est transmis à Tracfin sans délai.</Bullet>
          </Bullets>
          <Refs>CMF Art. L.561-15, L.561-16 et L.561-25</Refs>
        </Sec>

        <Sec title="Les situations à surveiller en immobilier">
          <Para>
            Les lignes directrices publiées par la DGCCRF et Tracfin pour les professionnels de
            l’immobilier (novembre 2018) illustrent des situations à risque par des cas concrets, parmi
            lesquels :
          </Para>
          <Bullets>
            <Bullet>l’achat d’un bien par une personne politiquement exposée ;</Bullet>
            <Bullet>un soupçon de fraude fiscale ou une suspicion sur l’origine illégale des fonds ;</Bullet>
            <Bullet>l’achat d’un bien pour le compte d’une personne tierce.</Bullet>
          </Bullets>
          <Para>
            Ces exemples ne forment pas une liste fermée. C’est votre connaissance du client, recueillie
            dans la{" "}
            <Link href="/guides/fiche-kyc-immobilier" className="underline underline-offset-2" style={link}>fiche KYC</Link>, qui permet de repérer ce qui ne colle pas.
          </Para>
        </Sec>

        <Sec title="Comment déclarer, étape par étape">
          <Step n={1} title="Désignez votre déclarant Tracfin">
            Avant toute déclaration, l’agence désigne la personne qui déclare à Tracfin et qui répond à
            ses demandes : le déclarant et le correspondant.
          </Step>
          <Step n={2} title="Inscrivez-vous sur ERMES">
            ERMES est la plateforme sécurisée de Tracfin. Il faut y être inscrit comme déclarant pour
            accéder au formulaire. Mieux vaut le faire à froid, avant d’en avoir besoin.
          </Step>
          <Step n={3} title="Rédigez une déclaration claire">
            Le formulaire demande qui sont les personnes en cause, ce qu’est l’opération, et surtout{" "}
            <B>les éléments d’analyse</B> qui vous ont conduit à déclarer. Lorsque l’opération n’a pas
            encore eu lieu, indiquez son délai d’exécution (la date prévue du compromis ou de l’acte, par
            exemple).
          </Step>
          <Step n={4} title="Conservez la trace">
            Gardez l’accusé de réception et les pièces de votre analyse, sans les mettre dans le dossier
            partagé avec le client ou le notaire.
          </Step>
          <Refs>Tracfin · ERMES · arrêté du 23 janvier 2025</Refs>
        </Sec>

        <Sec title="Ce que vous ne devez pas faire">
          <Para>
            La déclaration est <B>confidentielle</B>. Il est interdit d’informer le client qu’il fait
            l’objet d’une déclaration de soupçon, et d’évoquer son existence ou son contenu avec un tiers.
            Vous pouvez en revanche communiquer la déclaration à votre autorité de contrôle lorsque vous
            faites l’objet d’un contrôle.
          </Para>
          <Refs>CMF Art. L.561-18</Refs>
        </Sec>

        <Sec title="La protection du déclarant de bonne foi">
          <Para>
            Lorsque vous déclarez de bonne foi, aucune poursuite pour dénonciation calomnieuse ou pour
            violation du secret professionnel ne peut être engagée contre vous, et aucune action en
            responsabilité civile ne peut être intentée. Déclarer un soupçon qui ne se confirme pas n’est
            donc pas une faute.
          </Para>
          <Refs>CMF Art. L.561-22</Refs>
          <Para>
            Pour la vue d’ensemble de vos obligations, voir{" "}
            <Link href="/guides/obligations-lcb-ft-agent-immobilier" className="underline underline-offset-2" style={link}>les obligations LCB-FT de l’agent immobilier</Link>.
          </Para>
        </Sec>

        <KlarisCard
          intro="Klaris vous aide à préparer la déclaration à partir de ce que le dossier sait déjà. Le dépôt se fait ensuite sur ERMES, par vous."
          lines={[
            { icon: ListChecks, text: "Les points de vigilance relevés sur le dossier sont repris et classés par gravité." },
            { icon: FileText, text: "Un texte de déclaration rédigé en clair, que vous relisez et modifiez avant de le copier dans ERMES." },
            { icon: Lock, text: "Le suivi de la déclaration (brouillon, déposée, accusé de réception) reste dans votre espace, jamais dans ce que voit le client." },
          ]}
        />

        <FaqList items={FAQ} />

        <Sources>
          articles L.561-15, L.561-16, L.561-18, L.561-22 et L.561-25 du Code monétaire et financier ; Tracfin,
          « Quand et comment déclarer un soupçon », « ERMES, la plateforme de déclaration en ligne de Tracfin »
          et « La confidentialité de la déclaration de soupçon » ; arrêté du 23 janvier 2025 relatif aux
          modalités de transmission des déclarations ; lignes directrices conjointes DGCCRF-Tracfin pour les
          professionnels de l’immobilier (novembre 2018).
        </Sources>

        <Related current={SLUG} />
      </article>
    </>
  );
}
