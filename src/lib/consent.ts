/**
 * Consentement aux cookies (règles CNIL) : refuser est aussi simple qu'accepter, rien de non essentiel avant l'accord,
 * choix gardé 6 mois et modifiable à tout moment (« Gérer les cookies » en bas de page).
 *
 * Google Analytics : renseigner NEXT_PUBLIC_GA_ID (ex. G-XXXXXXXXXX) dans Vercel puis redéployer. Le script n'est chargé
 * qu'après accord. Les choix faits avant sa mise en service ne comptent plus : le bandeau redemande.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const CONSENT_COOKIE = "heroistes_consent";
export const CONSENT_DAYS = 182;
/** Événements : choix modifié ; demande d'ouverture du bandeau. */
export const CONSENT_CHANGE = "consent:change";
export const CONSENT_OPEN = "consent:open";

export type Consent = { audience: boolean };

/** Outil soumis au consentement : le choix enregistré n'est valable que pour lui. */
const scope = (gaId: string) => (gaId ? "ga4" : "aucun");

export const serializeConsent = (c: Consent, gaId = GA_ID) => `${scope(gaId)}.${c.audience ? "oui" : "non"}`;

/** Choix enregistré, ou null (jamais fait, expiré, illisible ou donné pour d'autres outils). */
export function parseConsent(cookies: string, gaId = GA_ID): Consent | null {
  const raw = cookies
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
  const [s, v] = raw?.split(".") ?? [];
  if (s !== scope(gaId) || (v !== "oui" && v !== "non")) return null;
  return { audience: v === "oui" };
}

/**
 * Script posé juste avant le bandeau dans le HTML : si un choix valable existe déjà (mêmes règles que parseConsent),
 * il marque <html> et le bandeau n'est jamais affiché. Placé après, il laissait passer une image du bandeau.
 */
export const hideIfChosen = (gaId = GA_ID) =>
  `if(/(^|; )${CONSENT_COOKIE}=${scope(gaId)}\\.(oui|non)(;|$)/.test(document.cookie))document.documentElement.dataset.consent=""`;

export function saveConsent(c: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${serializeConsent(c)}; Path=/; Max-Age=${CONSENT_DAYS * 86400}; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CONSENT_CHANGE));
}

/** Retire les cookies de Google Analytics (posés sur le domaine ou un domaine parent). */
export function clearAnalyticsCookies() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; Domain=.${parts.slice(i).join(".")}`)];
  for (const c of document.cookie.split("; ")) {
    const name = c.split("=")[0];
    if (!/^_(ga|gid|gat)/.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Path=/; Max-Age=0${d}`;
  }
}
