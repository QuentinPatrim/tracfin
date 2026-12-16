// app/dashboard/ventes/nouvelle/page.tsx — Ouvrir une vente

import NewVenteForm from "./NewVenteForm";
import "../../dashboard.css";
import "@/components/dashboard/ventes/ventes.css";

export default function NouvelleVentePage() {
  return (
    <div className="dashboard-root">
      <div className="app"><main className="main"><NewVenteForm /></main></div>
    </div>
  );
}
