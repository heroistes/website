import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import { LogoMark } from "@/components/Logo";
import { isMaintenanceOn } from "@/lib/maintenance";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact | Héroïstes",
  robots: { index: false },
};

/**
 * Page Contact du mode maintenance : la section contact du site (formulaire compris), seule,
 * sans header ni lien de navigation. N'existe que si MAINTENANCE_MODE=on (voir src/proxy.ts).
 */
export default function ContactPage() {
  if (!isMaintenanceOn()) notFound();
  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <LogoMark className={styles.mark} variant="light" />
        <span>Héroïstes</span>
      </div>
      <SiteFooter lead={[]} staticTone="light" flat hideTitle />
    </main>
  );
}
