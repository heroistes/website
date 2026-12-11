import { defineQuery } from "next-sanity";

// Fragment d'image : asset réduit à ce qui sert (id pour le CDN, url, dimensions natives), plus alt, point focal et recadrage.
const IMG = `{ ..., alt, hotspot, crop, asset->{ _id, url, metadata{ dimensions } } }`;
const FILE = `{ "url": asset->url }`;

/** Carte d'un cas : page Cas clients, pages Expertises, accueil, projets précédent / suivant. */
const CARD = `{
  _id, _type, "slug": slug.current, title, clientName, shortName, sector, cardSubtitle, figure, tags, soon,
  cardImage${IMG}, navImage${IMG}, homeImage${IMG}, homeLogo${IMG}
}`;

export const SETTINGS_QUERY = defineQuery(`*[_type == "siteSettings" && language == "fr"][0]{
  ...,
  footer{ ..., visual${IMG} },
  seo{ ..., image${IMG} }
}`);

export const HOME_QUERY = defineQuery(`*[_type == "homePage" && language == "fr"][0]{
  ...,
  hero{ ..., image${IMG} },
  engagements[]{ ..., image${IMG} },
  logosBand{ ..., clients[]${IMG} },
  besoins{ ..., items[]{ ..., image${IMG} } },
  expertises{ ..., image${IMG} },
  pourquoi{ ..., items[]{ ..., image${IMG} } },
  plan{ ..., steps[]{ ..., image${IMG} } },
  casClients{
    ...,
    image${IMG},
    cases[@->hidden != true]->${CARD}
  }
}`);

export const CONTACT_FORM_QUERY = defineQuery(
  `*[_type == "contactForm" && language == "fr"][0]`,
);

export const CONTACT_LEAD_QUERY = defineQuery(`*[_type == "homePage" && language == "fr"][0]{ contactLead }`);

export const CASE_STUDY_QUERY = defineQuery(`*[_type == "caseStudy" && language == "fr" && slug.current == $slug && hidden != true][0]{
  ...,
  "slug": slug.current,
  image${IMG}, background${IMG}, logo${IMG},
  body[]{ ..., _type == "imageWithAlt" => ${IMG} },
  seo{ ..., image${IMG} },
  detailHero{ ..., background${IMG}, logo${IMG} },
  detailIntro{ ..., image${IMG} },
  chapters[]{ ..., image${IMG}, video${FILE} },
  sections[]{ ..., parts[]{ ..., image${IMG}, video${FILE} } },
  cardImage${IMG}
}`);

export const CASES_PAGE_QUERY = defineQuery(`*[_type == "casesPage" && language == "fr"][0]{
  ...,
  seo{ ..., image${IMG} },
  cases[@->hidden != true]->${CARD}
}`);

export const EXPERTISE_QUERY = defineQuery(`*[_type == "expertisePage" && _id == $id][0]{
  ...,
  image${IMG}, detailImage${IMG},
  seo{ ..., image${IMG} },
  cases[@->hidden != true]->${CARD}
}`);

export const EXPERTISE_NAMES_QUERY = defineQuery(`*[_type == "expertisePage" && language == "fr"]{ _id, name }`);

export const AGENCE_QUERY = defineQuery(`*[_type == "agencePage" && language == "fr"][0]{ ..., seo{ ..., image${IMG} } }`);

export const CASE_SLUGS_QUERY = defineQuery(
  `*[_type == "caseStudy" && language == "fr" && defined(slug.current) && hidden != true]{ "slug": slug.current }`,
);
