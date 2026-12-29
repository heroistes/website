import type { MetadataRoute } from "next";
import { isMaintenanceOn } from "@/lib/maintenance";
import { SITE_URL } from "@/lib/seo";

/** En maintenance, le sitemap n'est pas annoncé : toutes ses adresses redirigeraient vers /contact. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    ...(!isMaintenanceOn() && { sitemap: `${SITE_URL}/sitemap.xml` }),
  };
}
