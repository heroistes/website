import RichText from "@/components/RichText";
import { expertiseHref, expertisePages } from "@/content/expertises";
import { fr } from "@/lib/typography";
import { clean, editAttr } from "@/sanity/lib/clean";
import { imageUrl } from "@/sanity/lib/image";
import SwipeRow from "./SwipeRow";
import type { ExpertiseCardData, ExpertisesData, HomeDoc } from "./homeTypes";
import styles from "./Expertises.module.css";

/** Carte d'expertise : sombre au repos ; au survol un voile clair monte et révèle le texte (réf. m-n.fr Manifesto). */
function Card({ item, num, i }: { item: ExpertiseCardData; num: number; i: number }) {
  // Toute la carte mène à la page de l'expertise (ou au lien saisi dans Sanity)
  const name = clean(item.title?.join(" ") ?? "").toLowerCase();
  const page = expertisePages.find((e) => e.name.toLowerCase() === name);
  const href = clean(item.link?.href ?? "") || (page && expertiseHref(page.slug));
  return (
    <article
      className={styles.card}
      style={{ "--i": i } as React.CSSProperties}
      data-cursor="card"
      tabIndex={href ? undefined : 0}
      aria-labelledby={`exp-${num}`}
    >
      <span className={styles.num} aria-hidden="true">
        {String(num).padStart(2, "0")}.
      </span>
      <div className={styles.desc}>
        <p>
          <strong>{fr(item.lead ?? "")}</strong>
          {item.text && <> {fr(item.text)}</>}
        </p>
      </div>
      <h3 id={`exp-${num}`} className={styles.cardTitle}>
        {item.title?.map((l, k) => (
          <span key={k}>{l}</span>
        ))}
      </h3>
      {href && <a href={href} className={styles.link} aria-labelledby={`exp-${num}`} />}
    </article>
  );
}

/** Fond fixe derrière la piste. */
export function ExpertisesBackground() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/images/expertises-bg-new.webp" alt="" className={styles.bgImg} loading="lazy" />;
}

/**
 * Bloc 9.4 · Expertises : lames titre, présentation, puis les deux lignes de cartes, à placer dans une piste HorizontalScroll.
 * Cybersécurité masquée en attendant le retour de l'activité : la carte est écartée et les textes de Sanity
 * (« Six expertises », « les trois suivants ») sont ajustés ici. À retirer à son retour.
 */
export default function Expertises({ expertises, doc }: { expertises: ExpertisesData; doc: HomeDoc }) {
  const cards = (expertises.cards ?? []).filter((c) => !clean(c.title?.join(" ") ?? "").includes("Cybersécurité"));
  // Ratio de la photo : 535 / 581 (×2 pour la netteté), le point focal s'applique.
  const photo = imageUrl(expertises.image, 1070, 1162);
  return (
    <>
      {/* Lame titre (maquette « Expertises - Titre ») */}
      <div id="expertises" className={`${styles.panel} ${styles.titlePanel}`} data-panel data-reveal data-tone="dark">
        <h2 className={styles.title} data-speed="-0.1">
          {expertises.title?.map((l, k) => (
            <span key={k} className={styles.ln}>
              <span>{l.replace(/^Six\b/, "Cinq")}</span>
            </span>
          ))}
          {expertises.subtitle && (
            <span className={`${styles.ln} ${styles.subtitle}`}>
              <span>{expertises.subtitle}</span>
            </span>
          )}
          <span className={styles.bar} aria-hidden="true" />
        </h2>
      </div>

      {/* Lame présentation (maquette « Expertises - Details ») */}
      <div className={`${styles.panel} ${styles.details}`} data-panel data-reveal data-tone="dark">
        <div className={styles.detailsText}>
          <p className={styles.heading}>
            <span className={styles.ln}>
              <span>{expertises.heading}</span>
            </span>
          </p>
          <p className={styles.intro}>
            <RichText text={(expertises.intro ?? "").replace("les trois suivants", "les deux suivants")} />
          </p>
        </div>
        <figure className={styles.photo} data-speed="0.06" data-sanity={editAttr(doc, "expertises.image")}>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={clean(expertises.image?.alt ?? "")} width={535} height={581} loading="lazy" />
          )}
        </figure>
      </div>

      {/* Lignes de cartes (maquettes « Expertises Cards Ligne 1 / 2 ») */}
      <SwipeRow label="Nos cinq expertises">
        <div className={`${styles.panel} ${styles.cardsPanel}`} data-panel data-reveal data-tone="dark">
          <p className="visually-hidden">Ligne 1 : stratégie</p>
          <div className={styles.cards}>
            {cards.slice(0, 3).map((e, i) => (
              <Card key={clean(e._key)} item={e} num={i + 1} i={i} />
            ))}
          </div>
        </div>
        <div className={`${styles.panel} ${styles.cardsPanel}`} style={{ "--n": cards.length - 3 } as React.CSSProperties} data-panel data-reveal data-tone="dark">
          <p className="visually-hidden">Ligne 2 : mise en œuvre</p>
          <div className={styles.cards}>
            {cards.slice(3, 6).map((e, i) => (
              <Card key={clean(e._key)} item={e} num={i + 4} i={i} />
            ))}
          </div>
        </div>
      </SwipeRow>
    </>
  );
}
