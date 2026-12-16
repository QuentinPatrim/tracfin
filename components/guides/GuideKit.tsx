// components/guides/GuideKit.tsx — Briques communes des guides (/guides/*).
// Même mise en page pour tous les articles : fil d’ariane, titre, sections, encart Klaris,
// questions fréquentes, sources, « À lire aussi ». Les données structurées (Article,
// FAQPage, BreadcrumbList) sont produites par guideJsonLd().

import type { ReactNode, ComponentType } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { H1, H2, Lede, P, Card, IconCircle, CTA, Eyebrow, LegalRef } from "@/components/landing/primitives";
import { SITE_URL } from "@/lib/site";
import { GUIDES, guideHref } from "@/lib/guides";

export type Faq = { q: string; a: string };

export function guideJsonLd(o: {
  slug: string;
  title: string;
  desc: string;
  published: string;
  modified: string;
  faq: Faq[];
}) {
  const url = `${SITE_URL}${guideHref(o.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: o.title,
        description: o.desc,
        datePublished: o.published,
        dateModified: o.modified,
        inLanguage: "fr-FR",
        author: { "@type": "Organization", name: "Klaris", url: SITE_URL },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntityOfPage: url,
      },
      {
        "@type": "FAQPage",
        mainEntity: o.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
          { "@type": "ListItem", position: 3, name: o.title, item: url },
        ],
      },
    ],
  };
}

export function GuideHead({
  crumb,
  eyebrow,
  title,
  updated,
  minutes,
  children,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  updated: string;
  minutes: number;
  children: ReactNode;
}) {
  return (
    <>
      <div className="mb-5 text-[12.5px]" style={{ color: "var(--lp-text-4)" }}>
        <Link href="/guides" className="transition hover:text-[color:var(--lp-text-2)]" style={{ color: "var(--lp-text-3)" }}>
          Guides
        </Link>{" "}
        · {crumb}
      </div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <H1 className="mt-5 !text-[30px] sm:!text-[40px] md:!text-[46px]">{title}</H1>
      <div className="mt-4 text-[13px]" style={{ color: "var(--lp-text-4)" }}>
        Mis à jour le {updated} · Lecture ~{minutes} min
      </div>
      <div className="mt-6">
        <Lede>{children}</Lede>
      </div>
    </>
  );
}

export function Sec({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <H2 className="mt-12 !text-[24px] sm:!text-[28px]">{title}</H2>
      {children}
    </section>
  );
}

export function Para({ children }: { children: ReactNode }) {
  return <P className="mt-4">{children}</P>;
}

export function B({ children }: { children: ReactNode }) {
  return <strong style={{ color: "var(--lp-text)" }}>{children}</strong>;
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="mt-4 space-y-3">{children}</ul>;
}

export function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--lp-accent)" }} />
      <span className="text-[14px] sm:text-[15px] leading-relaxed" style={{ color: "var(--lp-text-3)" }}>{children}</span>
    </li>
  );
}

export function Refs({ children }: { children: ReactNode }) {
  return <div className="mt-4"><LegalRef>{children}</LegalRef></div>;
}

/** Étape numérotée (obligations, checklists). */
export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="mt-6 flex gap-4">
      <span
        className="grid place-items-center shrink-0 w-8 h-8 rounded-full text-[14px] font-bold"
        style={{ background: "var(--lp-card-bg-accent)", color: "var(--lp-accent-text)" }}
      >
        {n}
      </span>
      <div className="min-w-0">
        <div className="text-[17px] sm:text-[18px] font-semibold tracking-tight" style={{ color: "var(--lp-text)" }}>{title}</div>
        <div className="mt-1.5 text-[14px] sm:text-[15px] leading-relaxed" style={{ color: "var(--lp-text-3)" }}>{children}</div>
      </div>
    </div>
  );
}

/** Tableau simple à deux colonnes (ex. information à recueillir / pièce qui la prouve). */
export function Table({ head, rows }: { head: [string, string]; rows: Array<[ReactNode, ReactNode]> }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border" style={{ borderColor: "var(--lp-card-border)", background: "var(--lp-card-bg)" }}>
      <table className="w-full text-left text-[13.5px] sm:text-[14px]">
        <thead>
          <tr style={{ background: "var(--lp-surface)" }}>
            <th className="px-4 py-3 font-semibold" style={{ color: "var(--lp-text)" }}>{head[0]}</th>
            <th className="px-4 py-3 font-semibold" style={{ color: "var(--lp-text)" }}>{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t align-top" style={{ borderColor: "var(--lp-card-border)" }}>
              <td className="px-4 py-3 leading-relaxed" style={{ color: "var(--lp-text-2)" }}>{r[0]}</td>
              <td className="px-4 py-3 leading-relaxed" style={{ color: "var(--lp-text-3)" }}>{r[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function KlarisCard({
  intro,
  lines,
}: {
  intro: ReactNode;
  lines: Array<{ icon: ComponentType<{ width?: number; height?: number; className?: string }>; text: ReactNode }>;
}) {
  return (
    <Card accent className="mt-12">
      <div className="flex items-start gap-3">
        <IconCircle icon={ShieldCheck} />
        <div>
          <H2 className="!text-[20px] sm:!text-[22px]">Comment Klaris vous aide</H2>
          <P className="mt-2">{intro}</P>
          <ul className="mt-4 space-y-2.5">
            {lines.map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0" style={{ color: "var(--lp-accent-text)" }}>
                  <Icon width={16} height={16} />
                </span>
                <span className="text-[13.5px] sm:text-[14px] leading-relaxed" style={{ color: "var(--lp-text-3)" }}>{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px]" style={{ color: "var(--lp-text-4)" }}>
            Klaris est en bêta test. Lancement prévu en janvier 2027.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <CTA href="/" variant="primary">Découvrir Klaris<ArrowRight width={15} height={15} /></CTA>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <>
      <H2 className="mt-14 !text-[24px] sm:!text-[28px]">Questions fréquentes</H2>
      <div className="mt-5 space-y-3">
        {items.map((f) => (
          <div
            key={f.q}
            className="rounded-2xl p-5 border"
            style={{ background: "var(--lp-card-bg)", borderColor: "var(--lp-card-border)", boxShadow: "var(--lp-card-shadow)" }}
          >
            <h3 className="text-[15px] font-semibold" style={{ color: "var(--lp-text)" }}>{f.q}</h3>
            <p className="mt-1.5 text-[13.5px] sm:text-[14px] leading-relaxed" style={{ color: "var(--lp-text-3)" }}>{f.a}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <div
      className="mt-10 rounded-xl p-4 text-[12.5px] leading-relaxed"
      style={{ background: "var(--lp-surface)", border: "1px solid var(--lp-border-1)", color: "var(--lp-text-4)" }}
    >
      Cet article est informatif et ne constitue pas un conseil juridique. Sources : {children} Pour le
      texte exact, consultez Légifrance et rapprochez-vous de votre autorité de contrôle (DGCCRF) ou d’un conseil.
    </div>
  );
}

export function Related({ current }: { current: string }) {
  const others = GUIDES.filter((g) => g.slug !== current).slice(0, 3);
  return (
    <nav aria-label="À lire aussi" className="mt-14">
      <div className="text-[13px] font-semibold" style={{ color: "var(--lp-text-4)" }}>À lire aussi</div>
      <ul className="mt-3 space-y-2">
        {others.map((g) => (
          <li key={g.slug}>
            <Link
              href={guideHref(g.slug)}
              className="group inline-flex items-start gap-2 text-[15px] font-semibold leading-snug"
              style={{ color: "var(--lp-accent-text)" }}
            >
              <ArrowRight width={15} height={15} className="mt-1 shrink-0 transition-transform group-hover:translate-x-0.5" />
              {g.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
