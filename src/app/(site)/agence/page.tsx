import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CaseEffects from "@/components/case/CaseEffects";
import { breadcrumbJsonLd } from "@/lib/seo";
import { fr } from "@/lib/typography";
import { clean } from "@/sanity/lib/clean";
import { getAgence } from "@/sanity/lib/pages";
import styles from "./agence.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const a = await getAgence();
  const title = clean(a?.seo?.title) || "L’agence | Héroïstes";
  const description = clean(a?.seo?.description) || undefined;
  return { title, description, alternates: { canonical: "/agence" }, openGraph: { title, description, siteName: "Héroïstes", locale: "fr_FR", type: "website" } };
}

/** Page L'agence (Figma « Page - L'agence, Manifeste simple ») : le manifeste, puis les profils LinkedIn. */
export default async function AgencePage() {
  const a = await getAgence();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(["L’agence", "/agence"])} />
      <SiteHeader anchorBase="/" current="agence" />
      <main className={styles.page} data-case-dark data-reveal>
        <CaseEffects />
        <h1 className="visually-hidden">L’agence Héroïstes</h1>
        <div className={styles.text}>
          {(a?.manifesto ?? []).map((p, i) => (
            <p key={i} data-in>
              {fr(p)}
            </p>
          ))}
        </div>
        <div className={styles.follow}>
          <h2>Nous suivre sur LinkedIn</h2>
          <ul>
            {(a?.linkedin ?? []).map((l) => (
              <li key={clean(l._key)}>
                {l.href ? (
                  <a href={clean(l.href)} target="_blank" rel="noopener noreferrer">
                    <span>{l.name}</span> <i aria-hidden="true">↗</i>
                  </a>
                ) : (
                  l.name
                )}
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter lead={[]} staticTone="light" flat hideTitle />
    </>
  );
}
