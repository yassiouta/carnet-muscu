// Rassemble tous les textes français de l'app (clés des traductions) et la liste des exercices.
// Utilisé par outils/langues.js. Les fichiers sont lus dans l'ordre d'index.html, sans la page.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = path.join(__dirname, "..");
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
module.exports = function (langue) {
  const w = {}; w.window = w; const c = vm.createContext(w);
  const run = f => vm.runInContext(lire(f), c, {filename: f});
  const ordre = [...lire("index.html").matchAll(/<script src="([\w./-]+)"/g)].map(m => m[1]).filter(f => f !== "app.js" && !f.startsWith("langues/"));
  ordre.forEach(run);
  const EX = JSON.parse(lire("exercises.json")), textes = new Map(), arabe = /[\u0600-\u06ff]/;
  const add = (s, en) => { if (typeof s === "string" && s.trim() && !textes.has(s)) textes.set(s, en); };
  const I = w.I18N; for (const k of Object.keys(I.en)) if (!k.startsWith("@")) add(k, I.en[k]);
  // Textes rangés en [français, anglais, arabe] (parfois précédés d'une clé, ou nom en plus) dans les fichiers de données.
  const voir = o => {
    if (Array.isArray(o)) { const i = o.findIndex(x => typeof x === "string" && arabe.test(x)); if (i >= 2) { add(o[i - 2], o[i - 1]); return; } }
    if (o && typeof o === "object") Object.values(o).forEach(voir);
  };
  ["BIBLIO", "ALIMENTS", "PLATS", "NUTRI_TIPS", "ALIMENTS_PLUS", "COMPL", "COMPL_LIMITE", "COMPL_FICHES", "BIENETRE_MVT"].forEach(k => voir(w[k]));
  const nomsFr = {...w.FRX}; w.MUSCLES.forEach(m => m.exos.forEach(x => { nomsFr[x.id] = x.fr; }));
  for (const f of langue ? ["langues/" + langue + ".js", "langues/exercices-" + langue + ".js", "langues/coach-" + langue + ".js"] : []) if (fs.existsSync(path.join(RAC, f))) run(f);
  return {w, EX, textes, nomsFr};
};
