// lib/declaration-text.ts — Texte de l'exposé des faits (sans dépendance serveur,
// utilisable côté navigateur).

/**
 * Nettoie un exposé des faits rédigé par une ancienne version (gras Markdown,
 * pastilles émoji) pour l'affichage, le PDF et la copie dans ERMES.
 */
export function cleanFaits(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^(\s*\d+\.\s*)🔴 GATE\s+(.*)$/gm, "$1$2 (critère bloquant)")
    .replace(/^(\s*\d+\.\s*)🔴\s+(.*)$/gm, "$1$2 (risque élevé)")
    .replace(/^(\s*\d+\.\s*)🟠\s+(.*)$/gm, "$1$2 (point de vigilance)")
    .replace(/[🔴🟠🟡🟢]\s?/gu, "");
}

