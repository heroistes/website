import { Fragment } from "react";
import { fr } from "@/lib/typography";

/** Rend un texte où les passages entre ** ** sont en gras (typographie française : pas de « : » seul en début de ligne). */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {fr(text).split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
