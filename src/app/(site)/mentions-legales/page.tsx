import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";
import { mentionsLegales } from "@/content/legal";

export const metadata = legalMetadata(mentionsLegales);

export default function MentionsLegalesPage() {
  return <LegalPage content={mentionsLegales} />;
}
