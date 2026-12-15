// app/icon.tsx — Favicon généré : le monogramme Klaris « Étiquette »

import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <svg width="32" height="32" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5BFF" /><stop offset="0.25" stop-color="#5468FF" /><stop offset="0.5" stop-color="#9A6BEB" /><stop offset="0.75" stop-color="#EC6A93" /><stop offset="1" stop-color="#FF6A4D" /></linearGradient></defs>
        <rect x="10" y="10" width="18" height="80" rx="9" fill="url(#s)" />
        <rect x="58" y="10.0" width="32" height="14" rx="7" fill="#2F5BFF" /><rect x="46" y="26.5" width="32" height="14" rx="7" fill="#5468FF" /><rect x="33" y="43.0" width="32" height="14" rx="7" fill="#9A6BEB" /><rect x="46" y="59.5" width="32" height="14" rx="7" fill="#EC6A93" /><rect x="58" y="76.0" width="32" height="14" rx="7" fill="#FF6A4D" />
      </svg>
    ),
    { ...size },
  );
}
