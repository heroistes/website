import type { CSSProperties } from "react";
import RichText from "@/components/RichText";
import type { CaseImage, CaseLink, CasePart, CaseSection } from "@/content/cases";
import { fr, longestWord } from "@/lib/typography";
import { clean } from "@/sanity/lib/clean";
import CaseCycle from "./CaseCycle";
import CaseVideo from "./CaseVideo";
import base from "./Case.module.css";
import styles from "./CaseSections.module.css";

const vars = (o: Record<string, number | undefined>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as CSSProperties;

/** Titre de bloc : une entrée = une ligne à l'écran (ordinateur). */
function Heading({ lines }: { lines: string[] }) {
  return (
    <h3 className={`${base.h2} ${styles.heading}`}>
      {lines.map((l, i) => (
        <span key={i}>{i ? " " : ""}{fr(l)}</span>
      ))}
    </h3>
  );
}

function Text({ text }: { text: string }) {
  return (
    <p className={base.text}>
      <RichText text={text} />
    </p>
  );
}

/** Lien souligné ; sans adresse, même aspect mais pas cliquable. */
function More({ link }: { link: CaseLink }) {
  if (!link.href) return <span className={styles.more}>{link.label}</span>;
  return (
    <a href={link.href} className={styles.more} target="_blank" rel="noopener">
      {link.label}
    </a>
  );
}

function Picture({ image, className }: { image: CaseImage; className: string }) {
  return (
    <figure className={className} style={vars({ "--w": image.w, "--h": image.h })} data-in>
      {image.video ? (
        <CaseVideo src={image.video} poster={image.src} label={image.alt} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} width={image.w} height={image.h} loading="lazy" />
      )}
    </figure>
  );
}

function Part({ part }: { part: CasePart }) {
  switch (part.type) {
    case "text":
      return (
        <div className={`${styles.textPart} ${part.center ? styles.center : ""}`} style={vars({ "--w": part.width })} data-in>
          <Text text={part.text} />
        </div>
      );
    case "bullets":
      return (
        <ul className={`${base.text} ${styles.bullets}`} data-in>
          {part.items.map((t) => (
            <li key={t}>
              <RichText text={t} />
            </li>
          ))}
        </ul>
      );
    case "grid":
      return (
        <div className={styles.grid} style={vars({ "--x": part.x, "--w": part.width, "--row-gap": part.rowGap, "--text-gap": part.textGap })}>
          {part.blocks.map((b) => (
            <div key={b.title[0]} data-in>
              <Heading lines={b.title} />
              <Text text={b.text} />
            </div>
          ))}
        </div>
      );
    case "row":
      return (
        <div className={`${styles.row} ${part.side === "left" ? styles.rowLeft : ""}`}>
          <div className={styles.rowText} style={vars({ "--w": part.width })} data-in>
            {part.title && <Heading lines={part.title} />}
            <Text text={part.text} />
            {part.link && <More link={part.link} />}
          </div>
          <Picture image={part.image} className={styles.rowImage} />
        </div>
      );
    case "wide":
      return (
        <div>
          <Picture image={part.image} className={styles.wide} />
          {part.link && (
            <p className={styles.wideLink}>
              <More link={part.link} />
            </p>
          )}
        </div>
      );
    case "cycle":
      return <CaseCycle center={part.center} note={part.note} steps={part.steps} />;
  }
}

/** Chapitres d'un cas rédigé dans le code : très grand titre, puis textes, grilles, rangées image + texte… */
export default function CaseSections({ sections }: { sections: CaseSection[] }) {
  return sections.map((s, i) => (
    <section key={i} className={`${base.section} ${base.chapter}`} style={vars({ "--ch-gap": s.gap })}>
      {s.title && (
        <h2 className={`${base.display} ${base.chapterTitle}`} style={vars({ "--chars": longestWord(s.title.map(clean)) })} data-in>
          {s.title.map((l, j) => (
            <span key={j}>{j ? " " : ""}{fr(l)}</span>
          ))}
          {s.subtitle?.map((l, j) => (
            <span key={`s${j}`} className={styles.small}> {fr(l)}</span>
          ))}
        </h2>
      )}
      {s.parts.map((p, j) => (
        <div key={j} className={styles.part} style={vars({ "--gap": p.gap ?? 0 })} data-part={p.type}>
          <Part part={p} />
        </div>
      ))}
    </section>
  ));
}
