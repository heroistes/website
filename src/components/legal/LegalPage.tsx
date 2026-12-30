import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CaseEffects from "@/components/case/CaseEffects";
import type { LegalContent } from "@/content/legal";
import { isMaintenanceOn } from "@/lib/maintenance";
import { breadcrumbJsonLd } from "@/lib/seo";
import { fr } from "@/lib/typography";
import styles from "./Legal.module.css";

export function legalMetadata({ metaTitle: title, description, href }: LegalContent): Metadata {
  return {
    title,
    description,
    alternates: { canonical: href },
    openGraph: { title, description, siteName: "Héroïstes", locale: "fr_FR", type: "website" },
    ...(isMaintenanceOn() && { robots: { index: false } }), // comme /contact
  };
}

/** Texte avec liens [libellé](adresse) ; les sites tiers s'ouvrent dans un nouvel onglet. */
function Text({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return fr(part);
    return (
      <a key={i} href={link[2]} {...(link[2].startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
        {link[1]}
      </a>
    );
  });
}

/** Gabarit des pages légales : titre des pages Expertises, texte de la page L'agence, footer des pages détail. */
export default function LegalPage({ content }: { content: LegalContent }) {
  const maintenance = isMaintenanceOn();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([content.title, content.href])} />
      <SiteHeader anchorBase="/" logoOnly={maintenance} />
      <main className={styles.page} data-case-dark>
        <CaseEffects />
        <header className={styles.head}>
          <h1 className={styles.h1}>{content.title}</h1>
          {content.intro && <p className={styles.sub}>{fr(content.intro)}</p>}
          {content.updated && <p className={styles.updated}>{fr(content.updated)}</p>}
        </header>
        <div className={styles.sections}>
          {content.sections.map((s) => (
            <section key={s.title} className={styles.section}>
              <h2 className={styles.h2}>{s.title}</h2>
              <div className={styles.text}>
                {s.blocks.map((b, i) =>
                  typeof b === "string" ? (
                    <p key={i}>
                      <Text>{b}</Text>
                    </p>
                  ) : (
                    <ul key={i}>
                      {b.map((item) => (
                        <li key={item}>
                          <Text>{item}</Text>
                        </li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>
      </main>
      <div className={maintenance ? styles.maintenance : undefined}>
        <SiteFooter lead={[]} staticTone="light" flat hideTitle />
      </div>
    </>
  );
}
