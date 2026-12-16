// app/guides/fiche-kyc-immobilier/page.tsx — Guide « Identifier » (cluster « Guides »)
// Requêtes visées : fiche KYC immobilier, fiche connaissance client agence immobilière,
// pièces d’identité LCB-FT, bénéficiaire effectif SCI, identification vendeur acquéreur.
// Sources : CMF art. L.561-5, L.561-5-1, L.561-8, L.561-10, L.561-12, R.561-1, R.561-5,
// R.561-5-1 (rédaction issue du décret n° 2018-284 du 18 avril 2018 et suivants).

import type { Metadata } from "next";
import Link from "next/link";
import { FileSearch, Smartphone, Users, Archive } from "lucide-react";
import {
  guideJsonLd, GuideHead, Sec, Para, B, Bullets, Bullet, Refs, Table, KlarisCard, FaqList, Sources, Related, type Faq,
} from "@/components/guides/GuideKit";
import { SITE_URL } from "@/lib/site";

const SLUG = "fiche-kyc-immobilier";
const TITLE = "Fiche KYC en agence immobilière : quelles informations et quelles pièces demander";
const DESC =
  "Fiche KYC (connaissance client) en immobilier : les informations à recueillir et les justificatifs à demander pour une personne physique, une SCI ou une société, le bénéficiaire effectif, les PPE et la durée de conservation. Avec les articles du Code monétaire et financier.";

export const metadata: Metadata = {
  title: "Fiche KYC immobilier : informations et pièces à demander | Klaris",
  description: DESC,
  alternates: { canonical: `/guides/${SLUG}` },
  openGraph: { type: "article", url: `${SITE_URL}/guides/${SLUG}`, title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

const FAQ: Faq[] = [
  {
    q: "Peut-on accepter une carte d’identité périmée ?",
    a: "Non. Pour une personne physique présente, le Code monétaire et financier demande la présentation de l’original d’un document officiel en cours de validité comportant sa photographie (article R.561-5-1). Un document expiré ne remplit pas cette condition.",
  },
  {
    q: "Qui est le bénéficiaire effectif d’une SCI ?",
    a: "C’est la ou les personnes physiques qui détiennent, directement ou indirectement, plus de 25 % du capital ou des droits de vote de la société, ou qui la contrôlent par un autre moyen. Si aucune personne ne répond à ces critères, c’est son représentant légal, par exemple le gérant (article R.561-1).",
  },
  {
    q: "Combien de temps garder la fiche KYC et les copies de pièces d’identité ?",
    a: "Cinq ans à compter de la fin de la relation avec le client. Les documents relatifs aux opérations sont conservés cinq ans à compter de leur exécution (article L.561-12).",
  },
  {
    q: "Le client refuse de fournir ses justificatifs : que faire ?",
    a: "Si vous ne pouvez pas l’identifier, vous n’établissez pas la relation d’affaires et n’exécutez pas l’opération (article L.561-8). Vous appréciez ensuite s’il y a lieu de faire une déclaration de soupçon à Tracfin.",
  },
];

const link = { color: "var(--lp-accent-text)" } as const;

export default function FicheKycImmobilier() {
  const jsonLd = guideJsonLd({ slug: SLUG, title: TITLE, desc: DESC, published: "2026-12-16", modified: "2026-12-16", faq: FAQ });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="max-w-3xl mx-auto px-5 sm:px-6 pb-20">
        <GuideHead crumb="Identifier" eyebrow="Guide · Connaissance client (KYC)" title={TITLE} updated="16 décembre 2026" minutes={7}>
          La fiche KYC (de l’anglais <em>Know Your Customer</em>, « connaissez votre client ») réunit ce
          que l’agence doit savoir et prouver sur chaque client avant la transaction, et qu’elle doit
          pouvoir présenter lors d’un contrôle LCB-FT. Voici ce qu’elle doit contenir.
        </GuideHead>

        <Sec title="Quand remplir la fiche KYC">
          <Para>
            <B>Avant d’entrer en relation d’affaires</B> avec le client, ou de l’assister dans la
            préparation ou la réalisation d’une transaction. Pour un vendeur, la relation commence en
            général à la signature du mandat ; pour un acquéreur, au plus tard quand vous l’aidez à
            préparer son offre.
          </Para>
          <Refs>CMF Art. L.561-5</Refs>
        </Sec>

        <Sec title="Client particulier : ce qu’il faut recueillir et vérifier">
          <Para>
            Le texte distingue deux étapes : <B>identifier</B> (noter qui est le client) et{" "}
            <B>vérifier</B> (s’assurer que c’est vrai, sur pièce).
          </Para>
          <Table
            head={["À recueillir", "Comment le vérifier"]}
            rows={[
              ["Nom et prénoms, date et lieu de naissance", "Présentation de l’original d’un document officiel en cours de validité comportant sa photographie (carte d’identité, passeport, titre de séjour), et copie de ce document."],
              ["Objet et nature de la relation (vente, achat, projet)", "Informations recueillies auprès du client et notées au dossier."],
              ["Le client est-il une personne politiquement exposée (PPE) ?", "Question posée au client et vérification selon vos procédures. Si oui, mesures de vigilance complémentaires."],
            ]}
          />
          <Para>
            Lorsque le client n’est pas physiquement présent pour la vérification, le Code prévoit
            d’autres modalités, plus exigeantes. Un simple scan reçu par e-mail, sans autre mesure, ne
            suffit pas.
          </Para>
          <Refs>CMF Art. R.561-5, R.561-5-1, L.561-5-1 et L.561-10</Refs>
        </Sec>

        <Sec title="SCI ou société : la personne morale et son bénéficiaire effectif">
          <Para>
            Quand votre client est une SCI ou une autre société, vous l’identifiez par sa forme juridique,
            sa dénomination, son numéro d’immatriculation et l’adresse de son siège social. La
            vérification se fait sur l’original ou la copie d’un <B>extrait de registre officiel datant
            de moins de trois mois</B> (l’extrait Kbis, par exemple).
          </Para>
          <Para>Vous identifiez aussi :</Para>
          <Bullets>
            <Bullet><B>la personne qui agit pour la société</B> (le gérant, un mandataire), avec sa pièce d’identité ;</Bullet>
            <Bullet><B>le bénéficiaire effectif</B> : la ou les personnes physiques qui détiennent, directement ou indirectement, plus de 25 % du capital ou des droits de vote, ou qui contrôlent la société par un autre moyen. À défaut, c’est le représentant légal.</Bullet>
          </Bullets>
          <Refs>CMF Art. R.561-1, R.561-5 et R.561-5-1</Refs>
        </Sec>

        <Sec title="Ensuite : évaluer le risque et le suivre">
          <Para>
            La fiche KYC ne s’arrête pas aux pièces. À partir de ce que vous savez du client et de
            l’opération, vous évaluez le niveau de risque et vous adaptez votre vigilance : une vente
            classique entre particuliers n’appelle pas les mêmes questions qu’un achat comptant par une
            société étrangère. Pendant toute la relation, vous tenez ces informations à jour et restez
            attentif aux opérations qui ne collent pas avec ce que vous savez du client.
          </Para>
          <Refs>CMF Art. L.561-6 et L.561-10-2</Refs>
        </Sec>

        <Sec title="Ce qu’il faut garder, et combien de temps">
          <Para>
            La fiche, la copie des pièces et les éléments de votre analyse sont conservés <B>cinq ans à
            compter de la fin de la relation</B> avec le client. Ils doivent pouvoir être présentés à la
            DGCCRF lors d’un contrôle.
          </Para>
          <Refs>CMF Art. L.561-12</Refs>
          <Para>
            Si un doute apparaît en remplissant la fiche, notre guide sur la{" "}
            <Link href="/guides/declaration-soupcon-tracfin-immobilier" className="underline underline-offset-2" style={link}>déclaration de soupçon Tracfin</Link>{" "}
            explique la marche à suivre. Pour la vue d’ensemble, voir{" "}
            <Link href="/guides/obligations-lcb-ft-agent-immobilier" className="underline underline-offset-2" style={link}>les obligations LCB-FT de l’agent immobilier</Link>.
          </Para>
        </Sec>

        <KlarisCard
          intro="Avec Klaris, la fiche KYC se remplit côté client et arrive complète dans le dossier de la vente."
          lines={[
            { icon: Smartphone, text: "Le client reçoit un lien, remplit sa fiche et photographie ses pièces depuis son téléphone, sans application à installer." },
            { icon: Users, text: "Vendeurs et acquéreurs sont regroupés par vente, y compris quand l’autre partie est suivie par une autre agence." },
            { icon: FileSearch, text: "Questions sur la personne politiquement exposée, le bénéficiaire effectif et l’origine des fonds intégrées au parcours." },
            { icon: Archive, text: "Dossiers conservés cinq ans, prêts à être présentés en cas de contrôle." },
          ]}
        />

        <FaqList items={FAQ} />

        <Sources>
          articles L.561-5, L.561-5-1, L.561-6, L.561-8, L.561-10, L.561-10-2, L.561-12, R.561-1, R.561-5 et
          R.561-5-1 du Code monétaire et financier (rédaction issue notamment du décret n° 2018-284 du 18 avril 2018).
        </Sources>

        <Related current={SLUG} />
      </article>
    </>
  );
}
