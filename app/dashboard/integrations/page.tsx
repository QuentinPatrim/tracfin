// app/dashboard/integrations/page.tsx — Ancienne adresse : les intégrations vivent
// désormais dans Paramètres.

import { redirect } from "next/navigation";

export default function IntegrationsPage() {
  redirect("/dashboard/parametres/integrations");
}
