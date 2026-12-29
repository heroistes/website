import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

afterEach(() => vi.unstubAllEnvs());

describe("SEO technique", () => {
  it("annonce le sitemap, sauf en maintenance", () => {
    vi.stubEnv("MAINTENANCE_MODE", "");
    expect(robots().sitemap).toBe("https://heroistes.com/sitemap.xml");
    vi.stubEnv("MAINTENANCE_MODE", "on");
    expect(robots()).not.toHaveProperty("sitemap");
  });

  it("numérote le fil d'Ariane depuis l'accueil, en adresses absolues", () => {
    const { itemListElement } = breadcrumbJsonLd(["Cas clients", "/cas-clients"], ["Arkolia", "/cas-clients/arkolia"]);
    expect(itemListElement.map((x) => [x.position, x.name, x.item])).toEqual([
      [1, "Accueil", "https://heroistes.com"],
      [2, "Cas clients", "https://heroistes.com/cas-clients"],
      [3, "Arkolia", "https://heroistes.com/cas-clients/arkolia"],
    ]);
  });

  it("omet la description absente d'un service", () => {
    expect(serviceJsonLd({ name: "Conseil", path: "/conseil" })).not.toHaveProperty("description");
  });
});
