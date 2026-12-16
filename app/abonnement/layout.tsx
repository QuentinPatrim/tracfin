// app/abonnement/layout.tsx — L'abonnement s'affiche dans le cadre de l'application
// (barre latérale, onglets sur téléphone), comme les autres écrans connectés.

import AppShell from "@/components/dashboard/AppShell";
import "../dashboard/dashboard.css";

export default function AbonnementLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="k-app">
      <AppShell>{children}</AppShell>
    </div>
  );
}
