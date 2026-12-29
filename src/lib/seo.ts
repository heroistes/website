/** Adresse officielle du site : base des URL canoniques, du sitemap et des données structurées. */
export const SITE_URL = "https://heroistes.com";

const abs = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Accueil : l'agence et le site. Uniquement des informations déjà publiées (mentions légales, pied de page). */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "Héroïstes",
      legalName: "HÉROÏSTES",
      url: SITE_URL,
      email: "contact@heroistes.com",
      address: { "@type": "PostalAddress", streetAddress: "61 rue de Lyon", postalCode: "75012", addressLocality: "Paris", addressCountry: "FR" },
      sameAs: ["https://www.linkedin.com/company/h%C3%A9ro%C3%AFstes/"],
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Héroïstes", url: SITE_URL, inLanguage: "fr-FR", publisher: { "@id": ORGANIZATION_ID } },
  ],
};

/** Fil d'Ariane, « Accueil » compris : [nom, chemin] pour chaque niveau suivant. */
export function breadcrumbJsonLd(...levels: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Accueil", "/"], ...levels].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

export function serviceJsonLd({ name, description, path }: { name: string; description?: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    ...(description && { description }),
    url: abs(path),
    provider: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Héroïstes", url: SITE_URL },
  };
}
