import type { CaseLayout } from "./types";

/** Maquettes « Cas 5 _ Arkolia », « details » et « CTA Final ». Liens des quatre parcours : URL à fournir. Réglages au pixel près (px à 1920) ; le contenu est dans Sanity. */
export const arkolia: CaseLayout = {
  hero: {
    logoGap: 56,
  },
  testimonial: {
    text: "Avec Héroïstes, nous avons trouvé une agence qui comprend parfaitement nos enjeux business, nos cibles et la complexité des cycles de vente industriels BtoB. Leur force réside dans une véritable culture du résultat : transformer chaque action marketing en opportunités commerciales concrètes et contribuer directement à notre croissance.",
    author: "Marie VADOT",
    role: "Chef de projet marketing",
  },
  endGap: 137,
  results: {
    statSize: 94,
    barWidth: 721,
    place: {
      height: 768,
      titleSize: 65,
      titleLine: 77,
      title: 215,
      bar: 527,
      side: 254,
      left: 996,
      cols: [311, 232],
    },
    background: "/images/cases/case-results-bg.webp",
  },
  cta: {
    background: "/images/cases/case-cta-bg.webp",
  },
  intro: {
    width: 640,
    imageGap: 42,
    image: {
      w: 1325,
      h: 476,
    },
  },
  challenge: {
    width: 620,
    gap: 44,
  },
  sections: {
    s1: {
      gap: 87,
    },
    s2: {
      gap: 140,
    },
    s3: {
      gap: 172,
    },
    s4: {
      gap: 148,
    },
  },
  parts: {
    s1p1: {
      gap: 62,
      width: 1260,
    },
    s1p2: {
      gap: 84,
      width: 560,
      image: {
        w: 630,
        h: 345,
      },
    },
    s1p3: {
      gap: 79,
      width: 580,
      image: {
        w: 670,
        h: 354,
      },
    },
    s1p4: {
      gap: 70,
      width: 560,
      image: {
        w: 630,
        h: 345,
      },
    },
    s1p5: {
      gap: 79,
      width: 610,
      image: {
        w: 670,
        h: 345,
      },
    },
    s2p1: {
      gap: 51,
      width: 1260,
    },
    s2p2: {
      gap: 95,
      width: 570,
      x: 631,
      rowGap: 83,
      textGap: 14,
    },
    s2p3: {
      gap: 83,
      width: 560,
      x: 631,
      rowGap: 83,
      textGap: 14,
    },
    s2p4: {
      gap: 189,
    },
    s2p5: {
      gap: 145,
      center: true,
    },
    s3p1: {
      gap: 66,
      width: 655,
    },
    s4p1: {
      gap: 75,
      width: 660,
    },
    s4p2: {
      gap: 28,
    },
    s4p3: {
      gap: 28,
      width: 660,
    },
  },
  home: {
    logoWidth: 210,
  },
};
