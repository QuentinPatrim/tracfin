// app/dashboard/parametres/integrations/page.tsx — Connecter un logiciel (dans Paramètres)

import { redirect } from "next/navigation";
import { getScope } from "@/lib/scope";
import IntegrationsClient from "../../integrations/IntegrationsClient";

export const dynamic = "force-dynamic";

export default async function ParametresIntegrationsPage() {
  const scope = await getScope();
  if (!scope) redirect("/");
  return (
    <div className="dashboard-root">
      <div className="app">
        <main className="main">
          <IntegrationsClient />
        </main>
      </div>
    </div>
  );
}
