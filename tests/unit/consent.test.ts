import { describe, expect, it } from "vitest";
import { CONSENT_COOKIE, parseConsent, serializeConsent } from "@/lib/consent";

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
});
