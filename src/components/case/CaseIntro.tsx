import type { CSSProperties } from "react";
import RichText from "@/components/RichText";
import { fr } from "@/lib/typography";
import styles from "./Case.module.css";

export type CaseIntroData = {
  title: string[];
  text?: string | null;
  image?: { src: string; alt: string; edit?: string };
  /** Largeur du texte et écart avant l'image (px à 1920). */
  width?: number;
  imageGap?: number;
};

/** Introduction : titre et texte en colonne gauche, puis grande image (1325 × 476 à 1920). */
export default function CaseIntro({ intro }: { intro: CaseIntroData }) {
  const { title, text, image, width, imageGap } = intro;
  const vars = { ...(width && { "--intro-w": width }), ...(imageGap && { "--wide-gap": imageGap }) } as CSSProperties;
  return (
    <section className={`${styles.section} ${styles.intro}`} style={vars}>
      <div data-in>
        {!!title.length && (
          <h2 className={styles.h2}>
            {title.map((l, i) => (
              <span key={i}>{i ? " " : ""}{fr(l)}</span>
            ))}
          </h2>
        )}
        {text && (
          <p className={styles.text}>
            <RichText text={text} />
          </p>
        )}
      </div>
      {image && (
        <figure className={styles.wide} data-in data-sanity={image.edit}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} width={1325} height={476} loading="lazy" />
        </figure>
      )}
    </section>
  );
}
