import { mentionsLegales, politiqueConfidentialite } from "@/content/legal";

/**
 * Mode maintenance (temporaire) : seules /contact et les pages légales (liées au formulaire) restent accessibles.
 * Activé uniquement si la variable d'environnement MAINTENANCE_MODE vaut "on" (Vercel > Settings >
 * Environment Variables, puis redéployer). Pour revenir au site normal : retirer la variable et redéployer.
 */
export const MAINTENANCE_PATH = "/contact";
/** Pages accessibles pendant la maintenance. */
export const MAINTENANCE_OPEN = [MAINTENANCE_PATH, mentionsLegales.href, politiqueConfidentialite.href];

export function isMaintenanceOn(): boolean {
  return process.env.MAINTENANCE_MODE === "on";
}
