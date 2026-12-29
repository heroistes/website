import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pas d'experimental.inlineCss : il écrit les styles trois fois dans chaque page (accueil 103 Ko au lieu de 23)
  // et bloque le mobile plus longtemps (mesuré le 29/12/2026)
};

export default nextConfig;
