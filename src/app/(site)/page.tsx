import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HorizontalScroll from "@/components/home/HorizontalScroll";
import SwipeRow from "@/components/home/SwipeRow";
import HeroPanel from "@/components/home/HeroPanel";
import SectionTitlePanel from "@/components/home/SectionTitlePanel";
import EngagementPanel from "@/components/home/EngagementPanel";
import engagementStyles from "@/components/home/EngagementPanel.module.css";
import LogosBand from "@/components/home/LogosBand";
import Besoins from "@/components/home/Besoins";
import Expertises, { ExpertisesBackground } from "@/components/home/Expertises";
import CasClients from "@/components/home/CasClients";
import { homeJsonLd } from "@/lib/seo";
import { clean } from "@/sanity/lib/clean";
import { cachedFetch, getDynamicFetchOptions } from "@/sanity/lib/live";
import { HOME_QUERY } from "@/sanity/lib/queries";
import type { HOME_QUERY_RESULT } from "../../../sanity.types";

// Titre et description : ceux des Réglages (layout.tsx)
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const options = await getDynamicFetchOptions();
  const { data } = await cachedFetch({ query: HOME_QUERY, ...options });
  const home = data as HOME_QUERY_RESULT;
  if (!home) notFound();

  const doc = { _id: clean(home._id), _type: clean(home._type) };

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <SiteHeader />
      <main id="accueil">
        {/* Hero puis Expertises : défilement horizontal */}
        <HorizontalScroll label="Présentation et expertises" background={<ExpertisesBackground />}>
          {home.hero && <HeroPanel hero={home.hero} />}
          {home.expertises && <Expertises expertises={home.expertises} doc={doc} />}
        </HorizontalScroll>

        {/* Sections suivantes : défilement vertical */}
        {home.logosBand && <LogosBand logos={home.logosBand} doc={doc} />}
        {home.besoins && <Besoins besoins={home.besoins} doc={doc} />}

        {/* Cas clients : intro puis cas épinglés, dévoilés un à un (réf. mattis « We build websites ») */}
        {home.casClients && <CasClients casClients={home.casClients} doc={doc} />}

        {/* Engagements : défilement horizontal, prolongé par l'entrée du footer */}
        <HorizontalScroll id="engagements" label="Nos engagements" hold>
          <SectionTitlePanel title={home.engagementsTitle ?? ""} />
          <SwipeRow label="Nos engagements" className={engagementStyles.row}>
            {home.engagements?.map((e, i) => (
              <EngagementPanel key={clean(e._key)} item={e} index={i} doc={doc} />
            ))}
          </SwipeRow>
        </HorizontalScroll>
      </main>

      {/* Footer : entre de droite à gauche à la suite des engagements */}
      <SiteFooter lead={home.contactLead?.lead ?? []} />
    </>
  );
}
