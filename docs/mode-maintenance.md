# Mode maintenance

Pendant la maintenance, seule la page `/contact` est accessible : la section contact du site (formulaire compris),
sans header ni lien de navigation. Toutes les autres adresses sont redirigées vers `/contact` (redirection 307, temporaire).
Restent accessibles : l'envoi du formulaire (`/api/contact`), le Studio (`/studio`), les fichiers statiques.

Fichiers : `src/proxy.ts`, `src/lib/maintenance.ts`, `src/app/(site)/contact/`.

## Activer

1. Vercel > Settings > Environment Variables : ajouter `MAINTENANCE_MODE` = `on`, environnement Production.
2. Redéployer la production (Deployments > dernier déploiement > Redeploy).

## Désactiver

1. Supprimer la variable `MAINTENANCE_MODE` (ou lui donner une autre valeur que `on`).
2. Redéployer la production. Le site redevient normal et `/contact` renvoie une 404.
