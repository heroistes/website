import type { MetadataRoute } from "next";
import { caseHref, projectFromSanity } from "@/content/cases";
import { expertiseHref, expertisePages } from "@/content/expertises";
import { mentionsLegales, politiqueConfidentialite } from "@/content/legal";
import { SITE_URL } from "@/lib/seo";
import { cachedFetch } from "@/sanity/lib/live";
import { CASES_PAGE_QUERY } from "@/sanity/lib/queries";
import type { CASES_PAGE_QUERY_RESULT } from "../../sanity.types";

/** Pages publiques. Les cas sont ceux de la page « Cas clients » : un cas masqué ou « bientôt disponible » n'y figure pas. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await cachedFetch({ query: CASES_PAGE_QUERY, perspective: "published", stega: false });
  const projects = ((data as CASES_PAGE_QUERY_RESULT)?.cases ?? []).flatMap((c) => (c?.slug ? [projectFromSanity(c)] : []));
  return [
    "",
    ...expertisePages.map((e) => expertiseHref(e.slug)),
    "/cas-clients",
    ...projects.filter((p) => !p.soon).map((p) => caseHref(p.slug)),
    "/agence",
    mentionsLegales.href,
    politiqueConfidentialite.href,
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
