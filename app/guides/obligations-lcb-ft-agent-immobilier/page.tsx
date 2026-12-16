// app/guides/obligations-lcb-ft-agent-immobilier/page.tsx — Guide pilier (cluster « Guides »)
// Requêtes visées : obligations LCB-FT agent immobilier, lutte contre le blanchiment
// d’argent et le financement du terrorisme en immobilier, Tracfin agent immobilier,
// contrôle DGCCRF agence immobilière. Chaque affirmation renvoie à un article du Code
// monétaire et financier (CMF) ou à une publication de Tracfin / de la DGCCRF.

import type { Metadata } from "next";
import Link from "next/link";
import { FileSearch, Gauge, ScrollText, FileText } from "lucide-react";
import {
  guideJsonLd, GuideHead, Sec, Para, B, Bullets, Bullet, Refs, Step, KlarisCard, FaqList, Sources, Related, type Faq,
} from "@/components/guides/GuideKit";
import { SITE_URL } from "@/lib/site";

const SLUG = "obligations-lcb-ft-agent-immobilier";
const TITLE = "LCB-FT : les obligations de l’agent immobilier, une par une";
const DESC =
  "Lutte contre le blanchiment d’argent et le financement du terrorisme (LCB-FT) : quelles obligations pour l’agent immobilier ? Identification du client, évaluation du risque, déclaration à Tracfin, conservation, formation, contrôle DGCCRF et sanctions.";

export const metadata: Metadata = {
  title: "Obligations LCB-FT de l’agent immobilier : le guide complet | Klaris",
  description: DESC,
  alternates: { canonical: `/guides/${SLUG}` },
  openGraph: { type: "article", url: `${SITE_URL}/guides/${SLUG}`, title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

const FAQ: Faq[] = [
  {
    q: "La gestion locative et le syndic sont-ils soumis à la LCB-FT ?",
    a: "Pour l’immobilier, le 8° de l’article L.561-2 du Code monétaire et financier vise les activités des 1°, 2°, 4°, 5° et 8° de l’article 1er de la loi Hoguet. La location n’y entre que sous mandat de transaction, lorsque le loyer mensuel est supérieur ou égal à 10 000 euros. La gestion immobilière et le syndic de copropriété n’y figurent pas.",
  },
  {
    q: "Qui contrôle les agences immobilières en matière de LCB-FT ?",
    a: "La DGCCRF contrôle le respect des obligations LCB-FT par les agents immobiliers. En cas de manquement, la Commission nationale des sanctions (CNS) peut être saisie.",
  },
  {
    q: "Y a-t-il un montant minimum pour faire une déclaration de soupçon ?",
    a: "Non. Tracfin rappelle qu’il n’existe aucun seuil : c’est le soupçon qui déclenche la déclaration, pas le montant de l’opération.",
  },
  {
    q: "Que faire si le client refuse de donner sa pièce d’identité ?",
    a: "Si vous ne parvenez pas à identifier votre client ou à obtenir les informations sur l’objet et la nature de la relation d’affaires, vous ne devez pas établir la relation, ni exécuter l’opération (article L.561-8 du CMF). Vous appréciez alors s’il y a lieu de faire une déclaration de soupçon.",
  },
];

export default function ObligationsLcbFt() {
  const jsonLd = guideJsonLd({ slug: SLUG, title: TITLE, desc: DESC, published: "2026-12-16", modified: "2026-12-16", faq: FAQ });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="max-w-3xl mx-auto px-5 sm:px-6 pb-20">
        <GuideHead crumb="L’essentiel" eyebrow="Guide · Obligations LCB-FT" title={TITLE} updated="16 décembre 2026" minutes={8}>
          Un agent immobilier qui vend ou achète pour le compte de ses clients participe, sans le
          vouloir, à des opérations qui peuvent servir à <B>blanchir de l’argent ou à financer le
          terrorisme</B>. La loi lui demande donc de connaître ses clients, de repérer ce qui ne va pas et
          de le signaler. Voici ces obligations, dans l’ordre où elles se présentent sur un dossier.
        </GuideHead>

        <Sec title="Qui est concerné">
          <Para>
            Le Code monétaire et financier dresse la liste des professionnels soumis à la lutte contre le
            blanchiment de capitaux et le financement du terrorisme (LCB-FT). Pour l’immobilier, le 8° de
            l’article L.561-2 vise les personnes qui exercent les activités de la loi Hoguet suivantes :
          </Para>
          <Bullets>
            <Bullet><B>la transaction</B> : achat, vente, recherche, échange de biens immobiliers ;</Bullet>
            <Bullet><B>la location</B>, mais seulement sous mandat de transaction et lorsque le loyer mensuel est d’au moins 10 000 euros ;</Bullet>
            <Bullet>les autres activités des 2°, 4°, 5° et 8° de l’article 1er de la loi Hoguet (notamment la vente de fonds de commerce et de parts de sociétés immobilières).</Bullet>
          </Bullets>
          <Para>
            La gestion locative et le syndic de copropriété ne figurent pas dans cette liste. Les
            obligations s’appliquent à l’agence, mais ses dirigeants et ses salariés peuvent aussi être
            sanctionnés personnellement (voir plus bas).
          </Para>
          <Refs>CMF Art. L.561-2, 8°</Refs>
        </Sec>

        <Sec title="Les six obligations, dans l’ordre d’un dossier">
          <Step n={1} title="Évaluer les risques de votre agence et écrire vos procédures">
            Avant même le premier client, l’agence identifie et évalue les risques de blanchiment
            auxquels son activité l’expose (type de biens, zone, clientèle, modes de paiement) : c’est la
            classification des risques. Elle met en place des procédures internes pour appliquer ses
            obligations au quotidien.
            <Refs>CMF Art. L.561-4-1 et L.561-32</Refs>
          </Step>
          <Step n={2} title="Identifier le client et vérifier son identité">
            Avant d’entrer en relation d’affaires avec un client, ou de l’assister dans la préparation
            ou la réalisation d’une transaction, vous l’identifiez et vérifiez son identité sur
            présentation d’un document probant. Quand le client est une société, vous identifiez aussi
            son bénéficiaire effectif, la personne physique qui la contrôle. C’est la{" "}
            <Link href="/guides/fiche-kyc-immobilier" className="underline underline-offset-2" style={{ color: "var(--lp-accent-text)" }}>fiche KYC</Link>.
            <Refs>CMF Art. L.561-5 et R.561-5 à R.561-7</Refs>
          </Step>
          <Step n={3} title="Évaluer le risque du client et adapter votre vigilance">
            Vous recueillez les informations sur l’objet et la nature de la relation, puis vous exercez
            une vigilance constante pendant toute sa durée. L’intensité de cette vigilance dépend du
            risque : elle est complémentaire, par exemple, lorsque le client est une personne
            politiquement exposée (PPE), et renforcée pour les opérations particulièrement complexes ou
            inhabituelles.
            <Refs>CMF Art. L.561-5-1, L.561-6, L.561-10 et L.561-10-2</Refs>
          </Step>
          <Step n={4} title="Déclarer vos soupçons à Tracfin">
            Lorsque vous savez, soupçonnez ou avez de bonnes raisons de soupçonner que des sommes
            proviennent d’une infraction ou servent à financer le terrorisme, vous le déclarez à Tracfin,
            en principe avant que l’opération se réalise. La déclaration se fait en ligne, sur la
            plateforme ERMES. Tout est expliqué dans notre guide sur la{" "}
            <Link href="/guides/declaration-soupcon-tracfin-immobilier" className="underline underline-offset-2" style={{ color: "var(--lp-accent-text)" }}>déclaration de soupçon</Link>.
            <Refs>CMF Art. L.561-15 et L.561-16</Refs>
          </Step>
          <Step n={5} title="Conserver les documents cinq ans">
            Les documents et informations relatifs à vos clients sont conservés cinq ans à compter de la
            fin de la relation. Les documents relatifs aux opérations sont conservés cinq ans à compter
            de leur exécution.
            <Refs>CMF Art. L.561-12</Refs>
          </Step>
          <Step n={6} title="Former votre équipe">
            Les personnes qui participent à ces obligations sont formées à l’embauche, puis
            régulièrement. Le décret du 24 avril 2026 a précisé cette obligation : voir notre guide sur
            le{" "}
            <Link href="/guides/decret-tracfin-2026" className="underline underline-offset-2" style={{ color: "var(--lp-accent-text)" }}>décret formation LCB-FT</Link>.
            <Refs>CMF Art. L.561-34 et D.561-38-1-1</Refs>
          </Step>
        </Sec>

        <Sec title="Si vous ne pouvez pas identifier le client">
          <Para>
            Le texte est clair : si vous n’êtes pas en mesure d’identifier votre client ou d’obtenir les
            informations sur l’objet et la nature de la relation, <B>vous n’établissez pas la relation
            d’affaires et n’exécutez pas l’opération</B>. Si la relation existe déjà, vous y mettez fin.
            Vous appréciez ensuite s’il faut faire une déclaration de soupçon.
          </Para>
          <Refs>CMF Art. L.561-8</Refs>
        </Sec>

        <Sec title="Le contrôle et les sanctions">
          <Para>
            Les contrôles des agences immobilières sont menés par la DGCCRF. En février 2026, Tracfin et
            la DGCCRF ont publié une brochure pédagogique consacrée au dispositif LCB-FT appliqué aux
            professionnels de l’immobilier, qui rappelle ces obligations.
          </Para>
          <Para>En cas de manquement, la Commission nationale des sanctions peut prononcer :</Para>
          <Bullets>
            <Bullet>un avertissement, un blâme, une interdiction temporaire d’exercice (cinq ans au plus) ou le <B>retrait de la carte professionnelle</B> ;</Bullet>
            <Bullet>une <B>sanction pécuniaire</B>, à la place ou en plus, jusqu’à cinq millions d’euros ou le double de l’avantage tiré du manquement ;</Bullet>
            <Bullet>des sanctions visant aussi <B>les dirigeants et les salariés</B>, du fait de leur implication personnelle.</Bullet>
          </Bullets>
          <Refs>CMF Art. L.561-40</Refs>
        </Sec>

        <KlarisCard
          intro="Klaris aide les agents immobiliers à tenir la partie « dossier client » de ces obligations, vente par vente, sans papier qui traîne."
          lines={[
            { icon: FileSearch, text: "Identification de chaque partie par un lien sécurisé : le client remplit sa fiche et dépose ses pièces depuis son téléphone." },
            { icon: Gauge, text: "Évaluation du risque à quatre niveaux de vigilance, avec les raisons de chaque niveau." },
            { icon: FileText, text: "Préparation du texte de la déclaration de soupçon, à déposer ensuite sur ERMES." },
            { icon: ScrollText, text: "Attestation de diligences horodatée et conservation des dossiers cinq ans, pour le jour du contrôle." },
          ]}
        />

        <FaqList items={FAQ} />

        <Sources>
          articles L.561-2, L.561-4-1, L.561-5, L.561-5-1, L.561-6, L.561-8, L.561-10, L.561-10-2, L.561-12,
          L.561-15, L.561-16, L.561-32, L.561-34, L.561-40, R.561-5 à R.561-7 et D.561-38-1-1 du Code
          monétaire et financier ; publications de Tracfin et de la DGCCRF (brochure « Le dispositif de
          LCB-FT appliqué aux professionnels de l’immobilier », février 2026).
        </Sources>

        <Related current={SLUG} />
      </article>
    </>
  );
}
