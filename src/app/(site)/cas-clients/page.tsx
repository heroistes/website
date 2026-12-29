import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CaseEffects from "@/components/case/CaseEffects";
import CaseListing from "@/components/listing/CaseListing";
import ListingHero from "@/components/listing/ListingHero";
import { breadcrumbJsonLd } from "@/lib/seo";
import { clean } from "@/sanity/lib/clean";
import { imageUrl } from "@/sanity/lib/image";
import { getCasesPage } from "@/sanity/lib/pages";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getCasesPage();
  const title = clean(page?.seo?.title) || "Cas clients | Héroïstes";
  const description = clean(page?.seo?.description) || undefined;
  const url = imageUrl(page?.seo?.image, 1200, 630);
  const images = [url ? { url, width: 1200, height: 630, alt: title } : { url: "/images/cases/listing-hero.webp", width: 2560, height: 1200, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: "/cas-clients" },
    openGraph: { title, description, siteName: "Héroïstes", locale: "fr_FR", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Page « Cas clients » (Figma « Page Cas clients — V2 Listing ») : en-tête, filtre par expertise, projets en quinconce. */
export default async function CasesPage() {
  const { page, projects } = await getCasesPage();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(["Cas clients", "/cas-clients"])} />
      <SiteHeader anchorBase="/" current="casClients" />
      <main>
        <CaseEffects />
        <ListingHero title={page?.title ?? []} lead={page?.lead} />
        <CaseListing projects={projects} />
      </main>
      {/* Titre avant le footer, propre à cette page : l'accueil garde le sien */}
      <SiteFooter lead={page?.footerLead ?? []} staticTone="light" flat />
    </>
  );
}
