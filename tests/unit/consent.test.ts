import { describe, expect, it } from "vitest";
import { CONSENT_COOKIE, hideIfChosen, parseConsent, serializeConsent } from "@/lib/consent";

describe("consentement aux cookies", () => {
  it("sans choix ou choix illisible : à demander", () => {
    expect(parseConsent("", "")).toBeNull();
    expect(parseConsent(`a=1; ${CONSENT_COOKIE}=xx`, "")).toBeNull();
    expect(parseConsent(`autre_${CONSENT_COOKIE}=aucun.oui`, "")).toBeNull();
  });
  it("relit le choix enregistré", () => {
    for (const audience of [true, false])
      expect(parseConsent(`a=1; ${CONSENT_COOKIE}=${serializeConsent({ audience }, "G-1")}`, "G-1")).toEqual({ audience });
  });
  it("un accord donné avant la mise en service de Google Analytics ne vaut pas pour lui", () => {
    expect(parseConsent(`${CONSENT_COOKIE}=${serializeConsent({ audience: true }, "")}`, "G-1")).toBeNull();
  });
  it("le script du HTML masque le bandeau dans les mêmes cas que parseConsent", () => {
    const hidden = (cookie: string, gaId: string) => {
      const dataset: Record<string, string> = {};
      new Function("document", hideIfChosen(gaId))({ cookie, documentElement: { dataset } });
      return "consent" in dataset;
    };
    for (const gaId of ["", "G-1"])
      for (const value of ["aucun.oui", "aucun.non", "ga4.oui", "ga4.non", "ga4.x", "ga4.ouix", "xx", ""])
        for (const cookie of [`${CONSENT_COOKIE}=${value}`, `a=1; ${CONSENT_COOKIE}=${value}; b=2`, `autre_${CONSENT_COOKIE}=${value}`])
          expect(hidden(cookie, gaId), `${gaId} ${cookie}`).toBe(parseConsent(cookie, gaId) !== null);
  });
});
