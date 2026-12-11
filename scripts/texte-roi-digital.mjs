// « R.O.I » (sans point final) et « Digital Experience » avec la majuscule, partout dans Sanity.
// node --env-file=.env.local scripts/texte-roi-digital.mjs        -> test à blanc
// node --env-file=.env.local scripts/texte-roi-digital.mjs --ecrire -> applique (sauvegarde dans backups/sanity/)
import { createClient } from "@sanity/client";
import { mkdirSync, writeFileSync } from "node:fs";
const write = process.argv.includes("--ecrire");
const c = createClient({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET, token: process.env.SANITY_API_WRITE_TOKEN, apiVersion: "2025-01-01", useCdn: false, perspective: "raw" });
const fix = (s) => s
  .replace(/\bROI\b/g, "R.O.I")
  .replace(/R\.O\.I\.\*\*\n/g, "R.O.I**.\n")             // fin de phrase en gras : le point suit le gras
  .replace(/R\.O\.I\.(\*\*|,| [a-zà-ÿ])/g, "R.O.I$1")   // milieu de phrase : pas de point
  .replace(/^(.{0,60})R\.O\.I\.$/s, "$1R.O.I")          // libellés courts (titre, bouton, pied de page)
  .replace(/digital experience/gi, "Digital Experience");
const docs = await c.fetch(`*[!(_type match "sanity.*") && !(_type match "system.*")]`);
const changed = [];
for (const d of docs) {
  const sets = {};
  const walk = (v, p) => {
    if (typeof v === "string") { const n = fix(v); if (n !== v) sets[p] = n; }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${x && x._key ? `_key=="${x._key}"` : i}]`));
    else if (v && typeof v === "object") for (const k in v) if (!k.startsWith("_")) walk(v[k], p ? `${p}.${k}` : k);
  };
  walk(d, "");
  if (Object.keys(sets).length) { changed.push(d); for (const [p, v] of Object.entries(sets)) console.log(d._id, p, "→", JSON.stringify(v.slice(0, 90))); if (write) await c.patch(d._id).set(sets).commit(); }
}
if (write) { mkdirSync("backups/sanity", { recursive: true }); writeFileSync(`backups/sanity/avant-roi-digital-${Date.now()}.json`, JSON.stringify(changed, null, 2)); }
console.log(write ? "écrit" : "test à blanc", changed.length, "documents");
