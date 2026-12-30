import { NextResponse, type NextRequest } from "next/server";
import { MAINTENANCE_OPEN, MAINTENANCE_PATH, isMaintenanceOn } from "@/lib/maintenance";

/**
 * Mode maintenance : toute URL publique est redirigée (307, temporaire) vers /contact, sauf les pages légales.
 * Sans MAINTENANCE_MODE=on, ce fichier ne fait rien.
 */
export function proxy(request: NextRequest) {
  if (!isMaintenanceOn()) return NextResponse.next();
  if (MAINTENANCE_OPEN.includes(request.nextUrl.pathname)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = MAINTENANCE_PATH;
  url.search = "";
  url.hash = "";
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Restent accessibles : l'envoi du formulaire et le mode brouillon (/api), le Studio Sanity,
  // les fichiers de Next.js et tout fichier avec une extension (images, polices, favicon, robots.txt…).
  matcher: ["/((?!api/|studio|_next/|_vercel/|.*\\.[^/]+$).*)"],
};
