// app/tarifs/layout.tsx — Métadonnées de la page Tarifs (la page est un composant client)

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tarifs — Klaris",
  description: "Les formules Klaris pour les agents immobiliers indépendants et les agences : fiche client en ligne, niveau de vigilance, conservation cinq ans, attestation horodatée.",
  alternates: { canonical: "/tarifs" },
};

export default function TarifsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
