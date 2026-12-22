// Instructions détaillées des exercices : fabrique le fichier lu par l'app, et vérifie que rien ne manque.
//   node outils/instructions.js de     lit outils/instructions/de.txt et écrit langues/instructions-de.json
// outils/instructions/en.txt : une phrase anglaise par ligne. La traduction a le même nombre de lignes, dans le même ordre.
// outils/instructions/exercices.json : pour chaque exercice, ses étapes, et pour chaque étape, les numéros de ses phrases (à partir de 0).
const fs = require("fs"), path = require("path"), RAC = path.join(__dirname, "..");
const lignes = l => { const f = path.join(__dirname, "instructions", l + ".txt"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/\n$/, "").split("\n") : null; };
const compact = s => s.replace(/\s+/g, "");
function controle(langue) {
  const en = lignes("en"), tr = lignes(langue), ref = JSON.parse(fs.readFileSync(path.join(__dirname, "instructions", "exercices.json"), "utf8"));
  if (!tr) return {soucis: [`Fichier absent : outils/instructions/${langue}.txt`]};
  const soucis = tr.length === en.length ? [] : [`${tr.length} lignes au lieu de ${en.length} dans outils/instructions/${langue}.txt`];
  // Une ligne vide est voulue quand l'anglais n'a qu'un numéro ou un point.
  en.forEach((s, i) => { if (!tr[i] && /[a-z]/i.test(s)) soucis.push(`Ligne ${i + 1} à traduire : ${s}`); });
  for (const e of JSON.parse(fs.readFileSync(path.join(RAC, "exercises.json"), "utf8"))) if (ref[e.id] && compact(e.i.join("")) !== compact(ref[e.id].flat().map(n => en[n]).join(""))) soucis.push(`Texte anglais changé : ${e.id}`);
  const e = Object.fromEntries(Object.entries(ref).map(([id, et]) => [id, et.map(l => l.filter(n => tr[n])).filter(l => l.length)]));
  return {soucis, sortie: JSON.stringify({p: tr, e}), n: Object.keys(e).length};
}
const fichier = l => path.join(RAC, "langues", `instructions-${l}.json`);
module.exports = {controle, fichier};
if (require.main === module) {
  const langue = process.argv[2];
  if (!langue || langue === "en") { console.error("Usage : node outils/instructions.js <langue>"); process.exit(2); }
  const r = controle(langue); r.soucis.forEach(s => console.log("- " + s));
  if (r.soucis.length) process.exit(1);
  fs.writeFileSync(fichier(langue), r.sortie); console.log(`${path.relative(RAC, fichier(langue))} : ${r.n} exercices, ${Math.round(Buffer.byteLength(r.sortie) / 1024)} Ko`);
}
