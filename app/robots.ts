// app/robots.ts — Directives robots (indexer le public, exclure l'app et les liens privés)

import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/api/",
          "/kyc/",       // liens KYC clients = privés
          "/pdf-render/",
          "/abonnement",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
