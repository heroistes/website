/** Pas de « : » seul en début de ligne, ni de coupure dans « e-mail ». */
export const fr = (text: string) => text.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/\be-(?=\w)/g, "e-\u2060");

/** Nombre de lettres du mot le plus long d'un titre (les titres mobiles s'y ajustent, voir `--chars`). */
export const longestWord = (lines: string[]) => Math.max(0, ...lines.join(" ").split(/[\s\u00a0-]+/).map((w) => w.length));
