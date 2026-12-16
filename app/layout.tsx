import { ClerkProvider } from '@clerk/nextjs'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import CookieNotice from '@/components/legal/CookieNotice'
import PwaRegister from '@/components/pwa/PwaRegister'

// Identité « Étiquette » (voir DESIGN.md) : une seule famille, Plus Jakarta Sans,
// du texte courant (400) aux grands titres (800). JetBrains Mono pour les vraies données.
const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans-face',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

import { SITE_URL, SITE_ALT_NAMES, SITE_SAME_AS } from '@/lib/site'
const SITE_DESC =
  'Klaris aide les agences immobilières à tenir leurs obligations LCB-FT (lutte contre le blanchiment et le financement du terrorisme) : fiche KYC en ligne, niveau de vigilance, déclaration Tracfin préparée, conservation cinq ans.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Klaris · Logiciel LCB-FT pour les agences immobilières',
  description: SITE_DESC,
  applicationName: 'Klaris',
  // Installée sur l'écran d'accueil (voir app/manifest.ts) : plein écran sur iPhone.
  appleWebApp: { capable: true, title: 'Klaris', statusBarStyle: 'default' },
  keywords: [
    'LCB-FT', 'LCB-FT immobilier', 'fiche KYC', 'KYC immobilier', 'agent immobilier',
    'obligations agent immobilier', 'blanchiment d\'argent', 'financement du terrorisme',
    'TRACFIN', 'déclaration de soupçon', 'DGCCRF', 'conformité', 'vigilance', 'Klaris',
  ],
  authors: [{ name: 'Klaris' }],
  creator: 'Klaris',
  publisher: 'Klaris',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: 'Klaris',
    title: 'Klaris · La LCB-FT, on s’en occupe avec vous',
    description: SITE_DESC,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Klaris · La LCB-FT, on s’en occupe avec vous',
    description: SITE_DESC,
  },
}

export const viewport: Viewport = {
  themeColor: '#F5F7FF',
  // L'app installée occupe tout l'écran ; les marges de sécurité (encoche, barre
  // d'accueil) sont gérées en CSS avec env(safe-area-inset-*).
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="fr" className={`${sans.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
        <body>
          {/* Identité claire uniquement : le thème est fixé à « light » avant le premier rendu.
              Défaut = préférence système ; sinon choix mémorisé. N'affecte que les
              pages publiques (.klaris-public) ; le dashboard reste inchangé. */}
          <script
            dangerouslySetInnerHTML={{
              __html:
                "document.documentElement.setAttribute('data-theme','light');",
            }}
          />
          {/* Données structurées (SEO / rich results) */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    // Logo carré ≥ 112 px : c'est lui que Google peut afficher à côté du nom.
                    '@type': 'Organization',
                    '@id': `${SITE_URL}/#organization`,
                    name: 'Klaris',
                    alternateName: SITE_ALT_NAMES,
                    url: SITE_URL,
                    logo: { '@type': 'ImageObject', url: `${SITE_URL}/pwa/icon-512.png`, width: 512, height: 512 },
                    image: `${SITE_URL}/pwa/icon-512.png`,
                    description: SITE_DESC,
                    areaServed: 'FR',
                    ...(SITE_SAME_AS.length ? { sameAs: SITE_SAME_AS } : {}),
                  },
                  {
                    // Nom du site affiché dans Google (au-dessus du lien) : « Klaris ».
                    '@type': 'WebSite',
                    '@id': `${SITE_URL}/#website`,
                    name: 'Klaris',
                    alternateName: SITE_ALT_NAMES,
                    url: `${SITE_URL}/`,
                    inLanguage: 'fr-FR',
                    publisher: { '@id': `${SITE_URL}/#organization` },
                  },
                  {
                    '@type': 'SoftwareApplication',
                    name: 'Klaris',
                    url: SITE_URL,
                    publisher: { '@id': `${SITE_URL}/#organization` },
                    applicationCategory: 'BusinessApplication',
                    operatingSystem: 'Web',
                    description: SITE_DESC,
                  },
                ],
              }),
            }}
          />
          {children}
          <CookieNotice />
          <PwaRegister />
        </body>
      </html>
    </ClerkProvider>
  )
}
