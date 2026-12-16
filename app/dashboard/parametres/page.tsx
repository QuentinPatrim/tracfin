// app/dashboard/parametres/page.tsx — Paramètres
//
// Ce qu'on règle une fois : les textes des e-mails, la connexion à un logiciel,
// l'abonnement, l'application sur téléphone. Rangé ici pour ne pas encombrer le
// quotidien (ventes, dossiers).

import Link from "next/link";
import { redirect } from "next/navigation";
import { Plug, CreditCard } from "lucide-react";
import { getScope } from "@/lib/scope";
import { PageHead, SectionTitle } from "@/components/dashboard/AppPage";
import MailModelsEditor from "@/components/dashboard/mail/MailModelsEditor";
import "@/components/dashboard/mail/mail.css";

export const dynamic = "force-dynamic";

export default async function ParametresPage() {
  const scope = await getScope();
  if (!scope) redirect("/");
  return (
    <div className="dashboard-root">
      <main className="ap" style={{ maxWidth: 980 }}>
        <PageHead
          title="Paramètres"
          lede={scope.isOrgContext ? "Ces réglages valent pour toute l'agence." : "Vos réglages personnels."}
        />

        <section>
          <SectionTitle
            title="Vos modèles d'e-mails"
            sub="Les textes proposés dans la marche à suivre. Remplacez-les par les vôtres : le nom du client, le bien, votre nom et l'agence s'adaptent à chaque dossier."
          />
          <MailModelsEditor />
        </section>

        <section>
          <SectionTitle title="Autres réglages" />
          <div className="ap-set">
            <Link href="/dashboard/parametres/integrations">
              <b><Plug width={16} height={16} />Connecter votre logiciel</b>
              <span>Hektor, Apimo, Netty… : la fiche Klaris se crée quand un mandat est signé.</span>
            </Link>
            <Link href="/abonnement">
              <b><CreditCard width={16} height={16} />Abonnement</b>
              <span>Formule, factures et moyen de paiement.</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
