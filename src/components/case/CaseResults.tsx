"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RichText from "@/components/RichText";
import type { CaseResults as Results, CaseStat } from "@/content/cases";
import styles from "./CaseEnd.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * « Les (premiers) résultats » (maquettes « Cas … Intro », sous l'en-tête, sombre) : titre avec ligne plus petite
 * facultative, 1 à 3 chiffres (« + » en traits fins ou « % »). Un seul chiffre : chiffre et texte côte à côte.
 * Entrée en parallaxe (ordinateur) : la section monte par-dessus l'en-tête, qui défile plus
 * lentement ; dans la section, lignes du titre et chiffres arrivent avec des décalages différents
 * (scrub), au repos quand la section atteint le haut de l'écran.
 * Les chiffres comptent une fois. Mouvement réduit : tout est simplement visible.
 */
export default function CaseResults({ results }: { results: Results }) {
  const ref = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const swipeRef = useRef<HTMLDivElement>(null);

  // Mobile : la barre sous les chiffres montre qu'il en reste à balayer, et où l'on en est
  useEffect(() => {
    const row = rowRef.current;
    const swipe = swipeRef.current;
    if (!row || !swipe) return;
    const update = () => {
      const rest = row.scrollWidth - row.clientWidth;
      const pos = rest > 4 ? Math.min(1, Math.max(0, row.scrollLeft / rest)) : 0;
      swipe.toggleAttribute("data-on", rest > 4);
      swipe.toggleAttribute("data-end", pos > 0.95);
      swipe.style.setProperty("--part", String(row.clientWidth / row.scrollWidth));
      swipe.style.setProperty("--pos", String(pos));
    };
    const ro = new ResizeObserver(update);
    ro.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    const root = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Compteurs : seulement si la section n'a pas déjà été dépassée (sinon on garde la valeur finale)
    const counters = [...root.querySelectorAll<HTMLElement>("[data-count]")];
    let io: IntersectionObserver | undefined;
    if (root.getBoundingClientRect().bottom > 0) {
      counters.forEach((el) => (el.textContent = "0"));
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io!.disconnect();
          counters.forEach((el, i) => {
            const v = { n: 0 };
            gsap.to(v, {
              n: Number(el.dataset.count),
              duration: 1.6,
              delay: 0.15 * i,
              ease: "power2.out",
              onUpdate: () => (el.textContent = String(Math.round(v.n))),
            });
          });
        },
        { threshold: 0.35 },
      );
      io.observe(root);
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.matchMedia({
        "(min-width: 1025px)": () => {
          // clamp : la section dépasse déjà en bas de l'écran au chargement, tout part de la position de repos
          const enter = { trigger: root, start: "clamp(top bottom)", end: "top top", scrub: true, invalidateOnRefresh: true };
          // L'en-tête défile plus lentement : la section sombre le recouvre
          const under = document.querySelector<HTMLElement>("[data-case-hero]");
          if (under) gsap.fromTo(under, { y: 0 }, { y: () => innerHeight * 0.45, ease: "none", scrollTrigger: enter });
          // Dans la section : chaque élément a son propre retard (vitesses différentes)
          gsap.utils.toArray<HTMLElement>("[data-depth]", root).forEach((el) => {
            const depth = Number(el.dataset.depth);
            gsap.fromTo(el, { y: () => innerHeight * depth }, { y: 0, ease: "none", scrollTrigger: enter });
          });
        },
      });
    }, root);

    return () => {
      io?.disconnect();
      ctx.revert();
      counters.forEach((el) => (el.textContent = el.dataset.count!));
    };
  }, []);

  const { place } = results;
  const inline = results.stats.length === 1 && !place;
  const vars = {
    ...(results.statSize && { "--stat": results.statSize }),
    ...(results.barWidth && { "--bar": results.barWidth }),
    ...(results.background && { backgroundImage: `url(${results.background})` }),
    ...(place && {
      "--r-h": place.height,
      "--r-title": place.title,
      "--r-bar": place.bar,
      "--r-side": place.side,
      ...(place.titleSize && { "--r-size": place.titleSize }),
      ...(place.titleLine && { "--r-line": place.titleLine }),
      ...(place.left && { "--r-left": place.left }),
      ...(place.cols && { "--r-c1": place.cols[0], "--r-c2": place.cols[1] }),
      ...(place.textShift && { "--r-shift": place.textShift }),
      ...(place.summary && { "--r-sum": place.summary }),
    }),
  } as CSSProperties;

  return (
    <section
      ref={ref}
      className={`${styles.results} ${inline ? styles.resultsInline : ""} ${place ? styles.placed : ""} ${place?.titleSize ? styles.longTitle : ""} ${results.background ? styles.hasBg : ""}`}
      style={vars}
      data-case-dark
      aria-labelledby="results-title"
    >
      <div className={styles.resultsInner}>
        <div className={styles.resultsHead}>
          <h2 id="results-title" className={styles.resultsTitle}>
            {results.title.map((l, i) => (
              <span key={i} data-depth={0.12 + i * 0.1}>
                {i ? " " : ""}
                {l}
              </span>
            ))}
            {results.subtitle && (
              <span className={styles.resultsSub} data-depth={0.12 + results.title.length * 0.1}>
                {" "}
                {results.subtitle}
              </span>
            )}
          </h2>
          <span className={styles.resultsBar} data-depth={0.42} aria-hidden="true" />
        </div>

        <div className={styles.resultsSide}>
          {results.statement && (
            <p className={styles.statement} data-depth={0.26}>
              {results.statement}
            </p>
          )}
          {!!results.stats.length && (
            <ul ref={rowRef} className={styles.stats}>
              {results.stats.map((s, i) => (
                <li key={i} data-depth={0.22 + i * 0.08}>
                  <Figure stat={s} />
                  <p className={styles.statText}>
                    <RichText text={s.text} />
                  </p>
                </li>
              ))}
            </ul>
          )}
          {results.stats.length > 1 && (
            <div ref={swipeRef} className={styles.swipe} aria-hidden="true">
              <span>
                <span />
              </span>
              <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M0 6h24M19 1l5 5-5 5" />
              </svg>
            </div>
          )}
          {results.summary && (
            <p className={styles.summary} data-depth={0.5}>
              {results.summary}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Chiffre (compteur), chiffre en toutes lettres (« 1 lead / sur 2 »), signe seul, ou place vide (texte seul). */
function Figure({ stat: s }: { stat: CaseStat }) {
  if (s.label)
    return (
      <p className={`${styles.num} ${styles.numLabel}`}>
        {s.label}
        {s.labelLine2 && <span> {s.labelLine2}</span>}
      </p>
    );
  if (s.value === undefined)
    return (
      <p className={`${styles.num} ${s.suffix ? "" : styles.numEmpty}`} aria-hidden="true">
        {s.suffix === "+" && (
          <span aria-hidden="true">
            <span className={`${styles.plus} ${styles.plusAlone}`} />
          </span>
        )}
      </p>
    );
  return (
    <p className={styles.num}>
      <span className="visually-hidden">
        {s.prefix}
        {s.value}
        {s.suffix === "%" ? "\u00a0%" : s.suffix}
      </span>
      <span aria-hidden="true">
        {s.prefix}
        <span data-count={s.value}>{s.value}</span>
        {s.suffix === "+" && <span className={styles.plus} />}
        {s.suffix === "%" && "\u00a0%"}
      </span>
    </p>
  );
}
