/**
 * Textes des pages légales, fournis par le client (document du 16/12/2026).
 * Politique de confidentialité adaptée à l'état réel du site le 25/12/2026 (choix client) : à compléter le jour où
 * la newsletter ou une mesure d'audience sont mises en service. Section Cookies mise à jour avec le bandeau (29/12/2026).
 * Paragraphe : une chaîne ; liste : un tableau de chaînes. Lien dans le texte : [libellé](adresse).
 */
export type LegalBlock = string | string[];
export type LegalContent = {
  title: string;
  /** Adresse de la page, sans barre finale (Next.js redirige l'autre forme). */
  href: string;
  metaTitle: string;
  description: string;
  updated?: string;
  intro?: string;
  sections: { title: string; blocks: LegalBlock[] }[];
};

export const mentionsLegales: LegalContent = {
  title: "Mentions légales",
  href: "/mentions-legales",
  metaTitle: "Mentions légales | Héroïstes",
  description: "Éditeur, hébergement, propriété intellectuelle et droit applicable du site heroistes.com.",
  sections: [
    {
      title: "Éditeur du site",
      blocks: [
        "Le site heroistes.com est édité par la société HÉROÏSTES, société par actions simplifiée au capital de 3\u00a0000\u00a0€, immatriculée au RCS de Paris sous le numéro 100\u00a0651\u00a0207.",
        "Siège social : 61 rue de Lyon, 75012 Paris, France",
        "Numéro de TVA intracommunautaire : FR05\u00a0100\u00a0651\u00a0207",
        "E-mail : [contact@heroistes.com](mailto:contact@heroistes.com)",
        "Directeur de la publication : Saadi Ben Saidane, représentant la société BIG BEN CONSEIL, Présidente d’HÉROÏSTES.",
      ],
    },
    {
      title: "Hébergement",
      blocks: [
        "Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Site : [vercel.com](https://vercel.com)",
      ],
    },
    { title: "Conception et réalisation", blocks: ["Site conçu et réalisé par les équipes HÉROÏSTES."] },
    {
      title: "Propriété intellectuelle",
      blocks: [
        "L’ensemble des contenus du site (textes, photos, visuels, logos, marques, structure) est la propriété d’HÉROÏSTES ou de ses partenaires, et protégé par le droit de la propriété intellectuelle. Les logos et réalisations de nos clients sont présentés avec leur accord. Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable est interdite.",
      ],
    },
    {
      title: "Responsabilité",
      blocks: [
        "HÉROÏSTES veille à l’exactitude des informations publiées sur le site et les met à jour régulièrement. Les résultats présentés dans les cas clients sont propres à chaque projet. Les liens vers des sites tiers sont fournis pour information : HÉROÏSTES n’exerce aucun contrôle sur leur contenu.",
      ],
    },
    {
      title: "Données personnelles et cookies",
      blocks: [
        "Le traitement des données transmises via le site est décrit dans la [politique de confidentialité](/politique-de-confidentialite).",
      ],
    },
    { title: "Droit applicable", blocks: ["Le présent site et ses mentions légales sont soumis au droit français."] },
  ],
};

export const politiqueConfidentialite: LegalContent = {
  title: "Politique de confidentialité",
  href: "/politique-de-confidentialite",
  metaTitle: "Politique de confidentialité | Héroïstes",
  description: "Les données collectées sur heroistes.com, leur utilisation, leur durée de conservation et vos droits.",
  updated: "Dernière mise à jour : décembre 2026.",
  intro:
    "Cette page explique quelles données nous collectons sur heroistes.com, pourquoi, et comment vous gardez la main dessus.",
  sections: [
    {
      title: "Responsable du traitement",
      blocks: [
        "HÉROÏSTES SAS, 61 rue de Lyon, 75012 Paris, représentée par sa Présidente, la société BIG BEN CONSEIL. Contact : [contact@heroistes.com](mailto:contact@heroistes.com).",
      ],
    },
    {
      title: "Données collectées",
      blocks: [
        [
          "Via le formulaire « Démarrez votre projet » : nom, prénom, e-mail, téléphone, sujet et description de votre projet.",
          "Lors de l’envoi du formulaire : votre adresse IP, pour le contrôle anti-robot et la limitation des envois répétés. Nous n’en conservons qu’une empreinte chiffrée.",
        ],
      ],
    },
    {
      title: "Finalités et bases légales",
      blocks: [
        [
          "Répondre à votre demande, échanger sur votre projet et vous adresser une proposition : mesures précontractuelles prises à votre demande.",
          "Assurer le suivi de la relation commerciale : intérêt légitime d’HÉROÏSTES.",
          "Protéger le formulaire contre les robots et les envois abusifs : intérêt légitime d’HÉROÏSTES.",
        ],
      ],
    },
    {
      title: "Destinataires",
      blocks: [
        "Vos données sont destinées aux équipes HÉROÏSTES en charge de votre demande. Elles sont traitées par nos prestataires techniques, dans la limite de leur mission : Vercel (hébergement du site), Sanity (gestion des contenus et enregistrement des demandes), Resend (envoi des e-mails liés au formulaire) et Cloudflare (contrôle anti-robot du formulaire). Elles ne sont jamais vendues ni louées.",
      ],
    },
    {
      title: "Transferts hors de l’Union européenne",
      blocks: [
        "Certains de ces prestataires sont établis aux États-Unis. Les transferts correspondants sont encadrés par les clauses contractuelles types de la Commission européenne ou par le Data Privacy Framework UE–États-Unis.",
      ],
    },
    {
      title: "Durée de conservation",
      blocks: [
        [
          "Demandes de contact sans suite : 3\u00a0ans à compter du dernier échange.",
          "Données clients : pendant la relation commerciale, puis selon les durées légales de conservation.",
        ],
      ],
    },
    {
      title: "Cookies",
      blocks: [
        "Le site n’utilise aucun cookie publicitaire et, à ce jour, aucun cookie de mesure d’audience.",
        [
          "Cookies strictement nécessaires : sécurité du formulaire contre les robots (Cloudflare) et mémorisation de votre choix (« heroistes_consent », conservé 6\u00a0mois). Ils ne demandent pas de consentement.",
          "Mesure d’audience : un cookie de ce type ne serait déposé qu’avec votre accord.",
        ],
        "Vous pouvez accepter, refuser ou modifier votre choix à tout moment avec « Gérer les cookies », en bas de chaque page.",
      ],
    },
    {
      title: "Vos droits",
      blocks: [
        "Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données, ainsi que du droit de retirer votre consentement à tout moment. Pour les exercer, écrivez à [contact@heroistes.com](mailto:contact@heroistes.com) ou à HÉROÏSTES, 61 rue de Lyon, 75012 Paris. Nous vous répondons sous un mois.",
        "Vous pouvez également adresser une réclamation à la CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou sur [www.cnil.fr](https://www.cnil.fr).",
      ],
    },
    {
      title: "Sécurité",
      blocks: [
        "HÉROÏSTES met en œuvre les mesures techniques et organisationnelles adaptées pour protéger vos données : connexion sécurisée (HTTPS), accès restreint aux seules personnes habilitées, sauvegardes régulières.",
      ],
    },
  ],
};
