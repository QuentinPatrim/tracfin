// app/page.tsx — Page d'accueil : métadonnées (serveur) + page (client, HomePage.tsx)
//
// L'adresse canonique est déclarée ici et non dans app/layout.tsx : posée dans le
// layout, elle s'appliquait à toutes les pages sans canonical propre (tarifs,
// confiance, sécurité…), qui se déclaraient alors comme des copies de l'accueil.

import type { Metadata } from "next";
import HomePage from "./HomePage";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
