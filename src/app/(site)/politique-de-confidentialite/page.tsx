import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";
import { politiqueConfidentialite } from "@/content/legal";

export const metadata = legalMetadata(politiqueConfidentialite);

export default function PolitiqueConfidentialitePage() {
  return <LegalPage content={politiqueConfidentialite} />;
}
