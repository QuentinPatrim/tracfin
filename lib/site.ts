// lib/site.ts — Adresse canonique du site
//
// Une seule adresse pour Google : https://www.klaris-app.fr (l'adresse principale
// sur Vercel ; klaris-app.fr y redirige). Les balises canonical, le plan du site,
// robots.txt, Open Graph et les données structurées l'utilisent toutes : si elles
// pointaient vers klaris-app.fr (qui redirige), Google recevrait deux signaux
// contradictoires sur la page à classer.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.klaris-app.fr").replace(/\/$/, "");
export const SITE_NAME = "Klaris";
/** Autres noms sous lesquels on cherche le site (données structurées WebSite). */
export const SITE_ALT_NAMES = ["Klaris App", "klaris-app", "klaris-app.fr"];
/** Profils officiels de Klaris (réseaux sociaux) : données structurées « sameAs ».
    Ils aident Google à relier ces comptes et le site à une même marque. */
export const SITE_SAME_AS: string[] = ["https://www.instagram.com/klaris.fr/"];
