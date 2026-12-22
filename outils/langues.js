// Vérifie une langue de l'app : textes manquants, repères {0} perdus, noms d'exercices manquants ou en double.
//   node outils/langues.js es          contrôle l'espagnol (code de sortie 1 s'il manque quelque chose)
//   node outils/langues.js de --liste  écrit dans outils/a-traduire-de.json tout ce qu'il reste à traduire pour l'allemand
const fs = require("fs"), path = require("path"), textes = require("./textes.js");
const langue = process.argv[2], liste = process.argv.includes("--liste");
if (!langue) { console.error("Usage : node outils/langues.js <langue> [--liste]"); process.exit(2); }
const {w, EX, textes: src, nomsFr} = textes(langue), fr = langue === "fr", dico = fr ? null : w.I18N[langue] || {}, noms = {...(fr ? nomsFr : {}), ...w.EX_NOMS}, etapes = w.EX_ETAPES || {};
const reperes = s => (s.match(/\{\d\}/g) || []).sort().join(), manque = {textes: {}, exercices: {}, etapes: {}}, soucis = [];
if (dico) {
  for (const [k, en] of src) if (!dico[k]) manque.textes[k] = en; else if (reperes(k) !== reperes(dico[k])) soucis.push(`Repères {n} différents : ${k} → ${dico[k]}`);
  for (const k of Object.keys(dico)) if (!src.has(k)) soucis.push(`Texte qui n'est plus dans l'app : ${k}`);
}
const vus = {}, ids = new Set(EX.map(e => e.id));
for (const e of EX) { const n = noms[e.id]; if (!n) manque.exercices[e.id] = e.n; else (vus[n.toLowerCase()] ??= []).push(e.id); }
for (const [n, l] of Object.entries(vus)) if (l.length > 1) soucis.push(`Même nom pour ${l.join(", ")} : ${n}`);
for (const k of [...Object.keys(w.EX_NOMS || {}), ...Object.keys(etapes)]) if (!ids.has(k)) soucis.push(`Exercice inconnu : ${k}`);
// Exercices sans étapes communes à une famille : la liste est celle des étapes françaises.
const ref = textes("fr").w.EX_ETAPES;
for (const [id, l] of Object.entries(ref)) if (!etapes[id]) manque.etapes[id] = EX.find(e => e.id === id).i; else if (!fr && etapes[id].length !== l.length) soucis.push(`Nombre d'étapes différent : ${id}`);
const ins = require("./instructions.js"), r = ins.controle(langue);
soucis.push(...r.soucis); if (!r.soucis.length && (!fs.existsSync(ins.fichier(langue)) || fs.readFileSync(ins.fichier(langue), "utf8") !== r.sortie)) soucis.push(`Fichier à refaire : node outils/instructions.js ${langue}`);
const n = Object.fromEntries(Object.entries(manque).map(([k, o]) => [k, Object.keys(o).length]));
console.log(`${langue} : ${dico ? src.size - n.textes + "/" + src.size + " textes, " : ""}${EX.length - n.exercices}/${EX.length} noms d'exercices, ${Object.keys(ref).length - n.etapes}/${Object.keys(ref).length} exercices avec étapes à part.`);
soucis.forEach(s => console.log("- " + s));
if (liste) { const f = path.join(__dirname, `a-traduire-${langue}.json`); fs.writeFileSync(f, JSON.stringify(manque, null, 2)); console.log("Reste à traduire : " + f); }
process.exit(n.textes || n.exercices || n.etapes || soucis.length ? 1 : 0);
