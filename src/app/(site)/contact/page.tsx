import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import { isMaintenanceOn } from "@/lib/maintenance";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact | Héroïstes",
  robots: { index: false },
};

/**
 * Page Contact du mode maintenance : la section contact du site (formulaire compris), seule,
 * sans header ni lien de navigation (sauf les pages légales). Hors maintenance, l'adresse mène au
 * formulaire de l'accueil (voir src/proxy.ts).
 */
export default function ContactPage() {
  if (!isMaintenanceOn()) redirect("/#contact");
  return (
    <main className={styles.page}>
      <SiteFooter lead={[]} staticTone="light" flat hideTitle />
    </main>
  );
}
