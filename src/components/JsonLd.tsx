/** Données structurées pour les moteurs de recherche ; rien ne s'affiche. « < » est échappé : un texte du Studio ne peut pas fermer la balise. */
export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
