import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

afterEach(() => vi.unstubAllEnvs());

const target = (path: string) => proxy(new NextRequest(`https://heroistes.com${path}`)).headers.get("location");

describe("mode maintenance", () => {
  it("laisse ouvertes la page contact et les pages légales, redirige le reste", () => {
    vi.stubEnv("MAINTENANCE_MODE", "on");
    for (const p of ["/contact", "/mentions-legales", "/politique-de-confidentialite"]) expect(target(p), p).toBeNull();
    for (const p of ["/", "/agence", "/cas-clients/beauchamp", "/mentions-legales/x"]) expect(target(p), p).toBe("https://heroistes.com/contact");
  });
  it("ne fait rien hors maintenance", () => {
    vi.stubEnv("MAINTENANCE_MODE", "");
    expect(target("/agence")).toBeNull();
  });
});
