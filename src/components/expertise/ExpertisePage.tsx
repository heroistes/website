import type { CSSProperties } from "react";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import RichText from "@/components/RichText";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CaseEffects from "@/components/case/CaseEffects";
import { caseHref, projectFromSanity } from "@/content/cases";
import { expertiseDocId, expertiseHref, expertisePages, getExpertise } from "@/content/expertises";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { fr } from "@/lib/typography";
import { clean } from "@/sanity/lib/clean";
import { imageUrl } from "@/sanity/lib/image";
import { getExpertise as getContent, getExpertiseNames } from "@/sanity/lib/pages";
import { sized } from "@/components/case/fromSanity";
import ExpertiseTabs from "./ExpertiseTabs";
import styles from "./Expertise.module.css";

export async function expertiseMetadata(slug: string): Promise<Metadata> {
  const e = await getContent(expertiseDocId(slug));
  const name = clean(e?.name) || getExpertise(slug).name;
  const seo = { title: clean(e?.seo?.title) || `${name} | Héroïstes`, description: clean(e?.seo?.description) || undefined };
  const url = imageUrl(e?.seo?.image ?? e?.image, 1200, 630);
  const images = url ? [{ url, width: 1200, height: 630, alt: name }] : undefined;
  return {
    ...seo,
    alternates: { canonical: expertiseHref(slug) },
    openGraph: { ...seo, siteName: "Héroïstes", locale: "fr_FR", type: "website", ...(images && { images }) },
    twitter: { card: "summary_large_image", ...seo, ...(images && { images }) },
  };
}

// Rechargement complet, comme le menu (plantage mobile en navigation interne)
const casesHref = "/cas-clients";

/** Page d'une expertise (Figma « Final Pages »), même gabarit pour les cinq. */
export default async function ExpertisePage({ slug }: { slug: string }) {
  const layout = getExpertise(slug);
  const [c, saved] = await Promise.all([getContent(expertiseDocId(slug)), getExpertiseNames()]);
  // Noms du Studio, dans l'ordre des onglets ; celui du code en attendant
  const all = expertisePages.map((x) => ({ slug: x.slug, name: saved.get(expertiseDocId(x.slug)) || x.name }));
  const i = expertisePages.indexOf(layout);
  const names = [...all.slice(i), ...all.slice(0, i)]; // l'expertise de la page en premier
  const e = { ...layout, ...names[0], name: c?.name || names[0].name };
  const cases = (c?.cases ?? []).flatMap((x) => (x?.slug ? [projectFromSanity(x)] : []));
  const main = sized(c?.image, 1664, 860);
  const detail = sized(c?.detailImage, 620, 780);

  return (
    <>
      <JsonLd data={serviceJsonLd({ name: clean(e.name), description: clean(c?.seo?.description) || undefined, path: expertiseHref(slug) })} />
      <JsonLd data={breadcrumbJsonLd([clean(e.name), expertiseHref(slug)])} />
      <SiteHeader anchorBase="/" current="expertises" />
      <main className={styles.page} data-case-dark data-reveal>
        <CaseEffects />
        <ExpertiseTabs current={slug} names={all} />

        <header className={`${styles.head} ${e.longTitle ? styles.long : ""}`}>
          <h1 className={styles.h1}>{e.name}</h1>
          {c?.subtitle && <p className={styles.sub}>{c.subtitle}</p>}
        </header>

        <div className={`${styles.visual} ${e.shaded ? styles.shaded : ""} ${e.longTitle ? styles.lower : ""}`} style={{ "--name": e.nameSize } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {main && <img src={main} alt="" width={1664} height={860} fetchPriority="high" />}
          {/* Noms défilants, raccourcis à la souris ; les onglets portent déjà ces liens au clavier et aux lecteurs d'écran */}
          <div className={styles.names} aria-hidden="true">
            <span className={styles.sizer}>{e.name}</span>
            <div className={styles.track}>
              {[0, 1, 2].map((k) => (
                <div key={k}>
                  {names.map((x) =>
                    x === names[0] ? (
                      <span key={x.slug}>{x.name}</span>
                    ) : (
                      <a key={x.slug} href={expertiseHref(x.slug)} tabIndex={-1}>
                        {x.name}
                      </a>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className={styles.intro} data-in>
          <RichText text={fr(c?.intro ?? "")} />
        </p>

        <div className={styles.duo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {detail && <img src={detail} alt="" width={620} height={780} loading="lazy" data-in />}
          <p data-in>{fr(c?.text ?? "")}</p>
        </div>

        <div className={styles.band} aria-hidden="true">
          <div>
            {[0, 1].map((k) => (
              <p key={k}>{`${c?.band ?? e.name} — `.repeat(3)}</p>
            ))}
          </div>
        </div>

        <div className={styles.blocks}>
          {(c?.blocks ?? []).map((b, k) => (
            <p key={k} data-in>
              {fr(b)}
            </p>
          ))}
        </div>

        {/* Tous les cas liés masqués (« Masquer du site ») : un bouton remplace la section, elle revient avec eux */}
        {cases.length === 0 ? (
          <p className={styles.allCases} data-in>
            <a href={casesHref} className="btn btn-primary">
              Nos cas clients
            </a>
          </p>
        ) : (
          <section className={styles.cases} aria-labelledby="cas-lies">
            <h2 id="cas-lies">
              <small>Découvrez</small> Nos cas clients.
            </h2>
            <div className={styles.cards}>
              {cases.map((p) => (
                <article key={p.slug} data-in>
                  <div className={styles.photo}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.card && <img src={p.card} alt="" width={780} height={500} loading="lazy" />}
                    <p>{p.sector}</p>
                  </div>
                  <h3>{p.name}</h3>
                  <p className={styles.cardText}>{p.subtitle}</p>
                  <p className={styles.link}>
                    {p.soon ? "Bientôt disponible" : "Découvrez"}{" "}
                    {p.soon ? <strong>le cas {p.name}</strong> : <a href={caseHref(p.slug)}>le cas {p.name}</a>}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter lead={[]} staticTone="light" flat hideTitle />
    </>
  );
}
