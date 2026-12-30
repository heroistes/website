import type { CaseLayout } from "./types";

/** Maquettes « Cas 7 _ Isotac », « details » et « CTA Final ». Réglages au pixel près (px à 1920) ; le contenu est dans Sanity. */
export const isotac: CaseLayout = {
  hero: {
    logoGap: 30,
  },
  tagsGap: 42,
  endGap: 202,
  results: {
    statSize: 94,
    barWidth: 721,
    place: {
      height: 768,
      titleSize: 65,
      titleLine: 77,
      title: 215,
      bar: 477,
      side: 257,
      textShift: 10,
      cols: [380, 306],
    },
    background: "/images/cases/case-results-bg.webp",
  },
  cta: {
    subtitleGap: 64,
    background: "/images/cases/case-cta-bg.webp",
  },
  intro: {
    width: 655,
    imageGap: 22,
    image: {
      w: 1325,
      h: 476,
    },
  },
  challenge: {
    width: 640,
    gap: 44,
    textGap: 26,
  },
  sections: {
    s1: {
      gap: 124,
    },
    s2: {
      gap: 105,
    },
  },
  parts: {
    s1p1: {
      width: 592,
      image: {
        w: 630,
        h: 345,
      },
    },
    s1p2: {
      gap: 79,
      width: 610,
      image: {
        w: 670,
        h: 377,
      },
    },
    s1p3: {
      gap: 79,
      width: 570,
      image: {
        w: 630,
        h: 345,
      },
    },
    s1p4: {
      gap: 79,
      width: 605,
      image: {
        w: 670,
        h: 345,
      },
    },
    s2p1: {
      gap: 58,
      width: 640,
    },
  },
};
