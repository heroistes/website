/**
 * Captcha du formulaire de contact : Cloudflare Turnstile (gratuit, sans cookie publicitaire, invisible
 * pour la plupart des visiteurs). Clés à créer sur dash.cloudflare.com → Turnstile, puis à renseigner :
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY (clé publique, côté navigateur)
 *   TURNSTILE_SECRET_KEY           (clé secrète, côté serveur)
 * En développement sans clés, on utilise les clés de test officielles de Cloudflare (toujours valides).
 * En production sans clé secrète, le captcha est désactivé (le champ piège et la limite d'envois restent).
 */

/** Clés de test publiées par Cloudflare : le contrôle réussit toujours. */
export const TEST_SITE_KEY = "1x00000000000000000000AA";
export const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

const isDev = (env: Record<string, string | undefined>) => env.NODE_ENV !== "production";

export function turnstileSiteKey(env: Record<string, string | undefined> = process.env): string {
  return env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (isDev(env) ? TEST_SITE_KEY : "");
}

export function turnstileSecret(env: Record<string, string | undefined>): string {
  return env.TURNSTILE_SECRET_KEY || (isDev(env) ? TEST_SECRET_KEY : "");
}

/** Vérifie le jeton auprès de Cloudflare. Faux si absent, refusé ou si Cloudflare ne répond pas. */
export async function verifyTurnstile(token: unknown, secret: string, ip?: string, fetcher: typeof fetch = fetch): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch (e) {
    console.error("[contact] vérification du captcha impossible", e);
    return false;
  }
}
