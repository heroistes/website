"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSENT_CHANGE, CONSENT_OPEN, GA_ID, clearAnalyticsCookies, hideIfChosen, parseConsent, saveConsent } from "@/lib/consent";
import styles from "./CookieConsent.module.css";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_CHANGE, cb);
  return () => window.removeEventListener(CONSENT_CHANGE, cb);
};
/** "serveur" (pas encore connu : bandeau déjà dans le HTML, affiché sans attendre le JavaScript), "aucun" (à demander), "oui" ou "non" */
const read = () => {
  const c = parseConsent(document.cookie);
  return c ? (c.audience ? "oui" : "non") : "aucun";
};

/** Charge Google Analytics après accord ; un retrait l'arrête et supprime ses cookies. */
function applyAnalytics(allowed: boolean) {
  if (!GA_ID) return;
  const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };
  w[`ga-disable-${GA_ID}`] = !allowed;
  if (!allowed) return clearAnalyticsCookies();
  if (document.getElementById("ga4")) return;
  const layer = (w.dataLayer ??= []);
  // gtag attend l'objet `arguments` lui-même, pas un tableau
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  gtag("js", new Date());
  gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

/** Bandeau de consentement : accepter, refuser (même poids visuel) ou personnaliser. `policyHref` absent en mode maintenance. */
export default function CookieConsent({ policyHref }: { policyHref?: string }) {
  const choice = useSyncExternalStore(subscribe, read, () => "serveur");
  const [reopened, setReopened] = useState(false);
  const [details, setDetails] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (choice === "oui" || choice === "non") applyAnalytics(choice === "oui");
  }, [choice]);

  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setReopened(true);
      setDetails(true);
    };
    window.addEventListener(CONSENT_OPEN, open);
    return () => window.removeEventListener(CONSENT_OPEN, open);
  }, []);

  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  const visible = choice === "serveur" || choice === "aucun" || reopened;
  if (!visible) return null;

  const close = () => {
    setReopened(false);
    setDetails(false);
    opener.current?.focus();
    opener.current = null;
  };
  const decide = (audience: boolean) => {
    saveConsent({ audience });
    close();
  };

  return (
    <>
      {choice === "serveur" && <script dangerouslySetInnerHTML={{ __html: hideIfChosen() }} />}
      <section
        ref={panel}
        className={`${styles.panel} ${choice === "serveur" ? styles.pending : ""}`}
        data-nosnippet=""
        tabIndex={-1}
        aria-labelledby="cookies-title"
        data-lenis-prevent
        onKeyDown={(e) => {
          if (e.key === "Escape" && choice !== "aucun") close(); // sans choix fait, le bandeau reste
        }}
      >
        <h2 id="cookies-title" className={styles.title}>
          Vos cookies, votre choix
        </h2>
        <p className={styles.text}>
          Avec votre accord, nous pouvons mesurer la fréquentation du site pour l’améliorer. Aucun cookie publicitaire. Vous pouvez changer d’avis à
          tout moment avec « Gérer les cookies », en bas de page.
          {policyHref && (
            <>
              {" "}
              <a href={policyHref}>Politique de confidentialité</a>
            </>
          )}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            decide(new FormData(e.currentTarget).has("audience"));
          }}
        >
          {details && (
            <div className={styles.options}>
              <label className={styles.option}>
                <input type="checkbox" checked disabled />
                <span>
                  <strong>Nécessaires</strong> (toujours actifs)
                  <small>Sécurité du formulaire contre les robots et mémorisation de votre choix.</small>
                </span>
              </label>
              <label className={styles.option}>
                <input type="checkbox" name="audience" defaultChecked={choice === "oui"} />
                <span>
                  <strong>Mesure d’audience</strong>
                  <small>
                    {GA_ID
                      ? "Google Analytics : pages vues et provenance des visites."
                      : "Aucun outil n’est actif aujourd’hui. S’il y en a un, nous vous redemanderons votre accord."}
                  </small>
                </span>
              </label>
            </div>
          )}
          <div className={styles.actions}>
            <button type="button" className="btn btn-primary" onClick={() => decide(false)}>
              Tout refuser
            </button>
            <button type="button" className="btn btn-primary" onClick={() => decide(true)}>
              Tout accepter
            </button>
            {details ? (
              <button key="save" type="submit" className="btn btn-light">
                Enregistrer mes choix
              </button>
            ) : (
              <button key="more" type="button" className="btn btn-light" onClick={() => setDetails(true)}>
                Personnaliser
              </button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
