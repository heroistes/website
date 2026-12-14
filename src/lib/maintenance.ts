/**
 * Mode maintenance (temporaire) : seule la page /contact reste accessible.
 * Activé uniquement si la variable d'environnement MAINTENANCE_MODE vaut "on" (Vercel > Settings >
 * Environment Variables, puis redéployer). Pour revenir au site normal : retirer la variable et redéployer.
 */
export const MAINTENANCE_PATH = "/contact";

export function isMaintenanceOn(): boolean {
  return process.env.MAINTENANCE_MODE === "on";
}
