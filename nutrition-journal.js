// Journal alimentaire : ce qui a été mangé et bu chaque jour, aliments et recettes perso, recherche et code-barres.
// Tout est hors ligne, sauf la recherche de produits de marque et le code-barres (Open Food Facts).
//
// S.nutri contient trois sortes de fiches :
//   {id: "j-2026-12-22", t: "j", d, e: [entrées], eau: ml}   un jour
//   {id, t: "a", n, v, u, code, src}                          un aliment perso (src "moi") ou scanné (src "off"), v pour 100 g
//   (les fiches t: "s" et "sp" sont les compléments et leurs prises : complements.js)
//   {id, t: "r", n, parts, i: [entrées], note}                un repas ou une recette perso
// Une entrée : {i, r, k, n, q, u, b}. r : repas, k : clé de l'aliment, n : nom de secours, q : quantité,
// u : "g" (b pour 100 g) ou "p" (b pour 1 portion), b : [kcal, protéines, glucides, lipides, fibres].
// Les valeurs sont copiées dans l'entrée : l'historique ne change pas si l'aliment est modifié ensuite.
//
// Les produits Open Food Facts (licence ODbL) restent à part de notre base d'aliments : ils sont demandés un par un
// et gardés seulement sur le téléphone, avec leur source. Ne pas les fusionner dans nutrition-aliments.js.
window.NUTRITION_JOURNAL = ({$, S, T, F, LANG, LOC, esc, uid, today, parseDay, fmtNum, prof, put, del, current, openSheet, closeSheet, toast, nut, besoins, nutRefresh, L3, ALI, PLAT, REPAS, nbRepas, slotNom, portions, menuDe, jourPlus, kc, gr, mbar, mleg, appelInfos, comp}) => {
const REP = [["m", "Petit-déjeuner"], ["d", "Déjeuner"], ["s", "Dîner"], ["c", "Collations"]], REPN = Object.fromEntries(REP);
const nb = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : null; };
const fiches = t => S.nutri.filter(x => x.t === t);
const fiche = id => S.nutri.find(x => x.id === id);

// ---- Aliments ----
// {k, n, v (pour 100 g), u (grammes d'une pièce), src}
const BASEF = {};
for (const [k, a] of Object.entries(ALI)) BASEF[k] = {k, n: L3(a[0]), v: a.slice(1, 6), u: a[7] || 0, s: a[0].join(" ") + " " + L3(a[0])};
for (const a of window.ALIMENTS_PLUS) BASEF[a[0]] = {k: a[0], n: L3(a.slice(1, 4)), v: a.slice(4, 9), u: a[9] || 0, s: a.slice(1, 4).join(" ") + " " + L3(a.slice(1, 4))};
const perso = x => ({k: x.id, n: x.n, v: x.v, u: x.u || 0, s: x.n + " " + (x.code || ""), src: x.src, code: x.code, perso: true});
const aliment = k => { if (BASEF[k]) return BASEF[k]; const x = fiche(k); return x?.t === "a" ? perso(x) : null; };
const total = e => e.b.map(v => v * (e.u === "g" ? e.q / 100 : e.q));
const somme = l => l.reduce((a, e) => total(e).map((v, i) => a[i] + v), [0, 0, 0, 0, 0]);
const nomDe = e => e.k?.startsWith("plat:") && PLAT[e.k.slice(5)] ? L3(PLAT[e.k.slice(5)].n) : BASEF[e.k]?.n || e.n;
const pt = v => F(v >= 2 ? "{0} portions" : "{0} portion", fmtNum(v));
const obj = v => ({kcal: v[0], prot: v[1], glu: v[2], lip: v[3]});
const parPart = r => somme(r.i).map(v => v / (r.parts || 1));

// Recherche : sans accents ni majuscules, en français, en anglais, en arabe et dans la langue choisie, chaque mot tapé doit commencer un mot du nom.
const norm = s => String(s).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").trim();
let INDEX = null;
function chercher(q) {
  INDEX = INDEX || Object.values(BASEF).map(a => ({a, s: " " + norm(a.s), n: norm(a.n)}));
  const m = norm(q).split(" ").filter(Boolean); if (!m.length) return [];
  // « œufs » trouve « œuf », et le « ال » arabe est facultatif.
  const mots = m.map(w => [w, w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w, w.startsWith("ال") && w.length > 4 ? w.slice(2) : w]);
  const ok = s => mots.every(v => v.some(w => s.includes(" " + w))), n0 = mots[0];
  const src = [...fiches("a").map(x => { const a = perso(x); return {a, s: " " + norm(a.s), n: norm(a.n)}; }), ...INDEX];
  return src.filter(x => ok(x.s)).sort((x, y) => (y.a.perso ? 1 : 0) - (x.a.perso ? 1 : 0) || n0.some(w => y.n.startsWith(w)) - n0.some(w => x.n.startsWith(w)) || x.n.length - y.n.length).slice(0, 30).map(x => x.a);
}

// ---- Jours ----
const jour = d => fiche("j-" + d) || {id: "j-" + d, t: "j", d, e: [], eau: 0};
const mange = d => somme(jour(d).e);
const dateJ = () => { if (!S.nutD || S.nutD > today()) S.nutD = today(); return S.nutD; };
function garder(j) { if (j.e.length || j.eau) put("nutri", j); else if (fiche(j.id)) del("nutri", j.id); }
const repasActuel = () => { const h = new Date().getHours(); return h < 11 ? "m" : h < 15 ? "d" : h < 18 ? "c" : "s"; };

// ---- Écran ----
const barre = (l, v, but, col) => `<div class="nobj"><div class="row" style="justify-content:space-between"><span>${T(l)}</span><b><bdi>${gr(v)}${but ? " / " + gr(but) : ""}</bdi></b></div><div class="nprog"><i style="width:${but ? Math.min(100, v / but * 100) : 0}%;background:${col}"></i></div></div>`;
function eauBut(b, d) { return b ? b.eau + ((S.prefs.joursSem || []).includes((parseDay(d).getDay() + 6) % 7) ? 500 : 0) : 0; }
function boire(d, ml) { const j = {...jour(d)}; j.eau = Math.max(0, Math.min(10000, (j.eau || 0) + ml)); garder(j); }
const eauDe = d => jour(d).eau || 0;
const litres = ml => F("{0} L", (ml / 1000).toLocaleString(LOC(), {maximumFractionDigits: 2}));
function prevus(d, r) {
  const ids = menuDe(d); if (!ids) return [];
  const slots = REPAS[nbRepas()], pr = portions(ids, slots, besoins()?.kcal);
  return ids.map((id, i) => ({id, x: pr[i], r: {"Petit-déjeuner": "m", "Déjeuner": "d", "Dîner": "s", "Collation": "c"}[slotNom(slots, i)]})).filter(p => p.id && p.r === r);
}
function vue() {
  const d = dateJ(), j = jour(d), b = besoins(), m = somme(j.e), reste = b ? b.kcal - m[0] : 0, wb = eauBut(b, d), hier = jourPlus(d, -1);
  return `<section class="wrap sec">
    <div class="row ndate"><button class="btn sm ghost" data-nu="j-jour" data-v="${hier}" aria-label="${T("Jour précédent")}"><span class="chev">‹</span></button><b>${d === today() ? T("Aujourd'hui") : esc(parseDay(d).toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</b><button class="btn sm ghost" data-nu="j-jour" data-v="${jourPlus(d, 1)}" ${d === today() ? "disabled" : ""} aria-label="${T("Jour suivant")}"><span class="chev">›</span></button></div>
    ${b ? "" : appelInfos()}
    <div class="card nresume"><div class="ntrio"><div><span class="big">${Math.round(m[0]).toLocaleString(LOC())}</span><span class="note">${T("kcal mangées")}</span></div>${b ? `<div><span class="big">${b.kcal.toLocaleString(LOC())}</span><span class="note">${T("objectif")}</span></div><div><span class="big">${Math.abs(Math.round(reste)).toLocaleString(LOC())}</span><span class="note">${T(reste >= 0 ? "restantes" : "au-dessus")}</span></div>` : ""}</div>
      ${b ? `<div class="nprog gros"><i style="width:${Math.min(100, m[0] / b.kcal * 100)}%;background:var(--acc2)"></i></div>` : ""}
      <div class="ngrille">${barre("Protéines", m[1], b?.prot, "var(--acc2)")}${barre("Glucides", m[2], b?.glu, "var(--glu)")}${barre("Lipides", m[3], b?.lip, "var(--lip)")}${barre("Fibres", m[4], b?.fib || 25, "var(--ok)")}</div></div>
    <div class="card neau"><div class="row" style="justify-content:space-between"><h3>${T("Eau")}</h3><b><bdi>${litres(j.eau || 0)}${wb ? " / " + litres(wb) : ""}</bdi></b></div><div class="nprog"><i style="width:${Math.min(100, (j.eau || 0) / (wb || 2000) * 100)}%;background:#3f9fd9"></i></div>
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-nu="j-eau" data-v="250"><bdi>+ 250 ml</bdi></button><button class="btn sm ghost" data-nu="j-eau" data-v="500"><bdi>+ 500 ml</bdi></button><button class="btn sm ghost" data-nu="j-eau" data-v="-250" ${j.eau ? "" : "disabled"}><bdi>− 250 ml</bdi></button></div></div>
    ${comp(d)}
    ${REP.map(([r, nom]) => { const l = j.e.filter(e => e.r === r), s = somme(l), pv = l.length ? [] : prevus(d, r), y = l.length ? [] : jour(hier).e.filter(e => e.r === r);
      return `<div class="card nrepas"><div class="row" style="justify-content:space-between"><h3>${T(nom)}</h3>${l.length ? `<span class="mute small">${kc(s[0])} · ${F("{0} g de protéines", Math.round(s[1]))}</span>` : ""}</div>
       ${l.map(e => { const v = total(e); return `<button class="nlig" data-nu="j-edit" data-id="${e.i}"><span><b>${esc(nomDe(e))}</b><br><span class="mute small"><bdi>${e.u === "g" ? gr(e.q) : pt(e.q)}</bdi> · ${F("P {0} · G {1} · L {2}", Math.round(v[1]), Math.round(v[2]), Math.round(v[3]))}</span></span><b>${kc(v[0])}</b></button>`; }).join("")}
       ${l.length ? mbar(obj(s)) : ""}
       <div class="row"><button class="btn sm" data-nu="j-ajout" data-r="${r}">${T("+ Ajouter")}</button>${l.length ? `<button class="btn sm ghost" data-nu="j-saverep" data-r="${r}">${T("Enregistrer ce repas")}</button>` : ""}${y.length ? `<button class="btn sm ghost" data-nu="j-hier" data-r="${r}">${T("Comme la veille")}</button>` : ""}</div>
       ${pv.map(p => `<button class="nprevu" data-nu="j-prevu" data-r="${r}" data-id="${p.id}"><span><span class="mute small">${T("Prévu dans ton menu")}</span><br><b>${esc(L3(PLAT[p.id].n))}</b></span><span class="tag">+ ${kc(p.x.kcal)}</span></button>`).join("")}</div>`; }).join("")}
   </section>
   <section class="wrap sec"><div class="row" style="justify-content:space-between"><h2>${T("Mes repas et recettes")}</h2><button class="btn sm" data-nu="j-newrec">${T("+ Créer")}</button></div>
    ${recettesHtml() || `<div class="empty">${T("Enregistre un repas que tu manges souvent, ou crée une recette avec ses ingrédients : tu l'ajouteras ensuite en un tap.")}</div>`}</section>
   ${histHtml(b)}`;
}
const recettesHtml = () => fiches("r").map(r => { const v = parPart(r); return `<button class="pick nlib" data-nu="j-rec" data-id="${esc(r.id)}"><span style="flex:1"><b>${esc(r.n)}</b><br><span class="mute small">${kc(v[0])} · ${F("{0} g de protéines", Math.round(v[1]))}${r.parts > 1 ? " · " + pt(r.parts) : ""}</span></span><span aria-hidden="true" class="chev">›</span></button>`; }).join("");
function histHtml(b) {
  const js = fiches("j").filter(x => x.e.length).sort((a, z) => z.d.localeCompare(a.d));
  if (!js.length) return "";
  const t = today(), r7 = js.filter(x => x.d > jourPlus(t, -8) && x.d < t), moy = r7.reduce((a, x) => somme(x.e).map((v, i) => a[i] + v / r7.length), [0, 0, 0, 0, 0]);
  const barres = Array.from({length: 14}, (_, i) => { const d = jourPlus(t, i - 13); return {d, v: mange(d)[0]}; }), mx = Math.max(b?.kcal || 0, ...barres.map(x => x.v), 1);
  return `<section class="wrap sec"><h2>${T("Historique")}</h2>
    ${r7.length ? `<div class="kpis"><div><b>${F(r7.length > 1 ? "Moyenne sur {0} jours notés" : "Dernier jour noté", r7.length)}</b>${kc(moy[0])} · ${F("{0} g de protéines", Math.round(moy[1]))}</div></div>` : ""}
    <div class="card"><b class="small">${T("Calories des 14 derniers jours")}</b><div class="bars nbars">${barres.map(x => `<button data-nu="j-jour" data-v="${x.d}" aria-label="${esc(parseDay(x.d).toLocaleDateString(LOC(), {day: "numeric", month: "long"}))} : ${kc(x.v)}"><i style="height:${x.v / mx * 100}%"></i>${parseDay(x.d).getDate()}</button>`).join("")}${b ? `<span class="nseuil" style="bottom:calc(18px + (100% - 18px) * ${b.kcal / mx})"></span>` : ""}</div>${b ? `<p class="note">${F("Ligne : ton objectif de {0}", kc(b.kcal))}</p>` : ""}</div>
    <div class="list" style="margin-top:12px">${js.slice(0, S.nutH || 7).map(x => { const v = somme(x.e); return `<button class="pick nlib" data-nu="j-jour" data-v="${x.d}"><span style="flex:1"><b>${esc(parseDay(x.d).toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</b><br><span class="mute small">${kc(v[0])} · ${F("P {0} · G {1} · L {2}", Math.round(v[1]), Math.round(v[2]), Math.round(v[3]))}${x.eau ? " · " + T("Eau") + " " + litres(x.eau) : ""}</span></span><span aria-hidden="true" class="chev">›</span></button>`; }).join("")}</div>
    ${js.length > (S.nutH || 7) ? `<button class="btn ghost wide" style="margin-top:10px" data-nu="j-plus">${T("Voir plus de jours")}</button>` : ""}</section>`;
}

// ---- Ajouter : recherche ----
// CTX : où va ce qu'on choisit. {vers: "jour", r} ou {vers: "rec"} (recette en cours : REC).
let CTX = null, REC = null, LIGNE = null, OFF = null;
const ligneAli = a => `<button class="pick nlib" data-nu="j-choix" data-id="${esc(a.k)}"><span style="flex:1"><b>${esc(a.n)}</b><br><span class="mute small">${kc(a.v[0])} · ${F("P {0} · G {1} · L {2}", fmtNum(a.v[1]), fmtNum(a.v[2]), fmtNum(a.v[3]))} · ${T("pour 100 g")}</span></span>${a.perso ? `<span class="tag g">${T(a.src === "off" ? "Scanné" : "Perso")}</span>` : ""}</button>`;
function recents() {
  const vu = new Set(), l = [];
  for (const j of fiches("j").sort((a, z) => z.d.localeCompare(a.d)).slice(0, 30)) for (const e of [...j.e].reverse()) if (e.u === "g" && !vu.has(e.k)) { vu.add(e.k); const a = aliment(e.k); if (a) l.push(a); }
  for (const x of fiches("a")) if (!vu.has(x.id)) l.push(perso(x));
  return l.slice(0, 15);
}
function resultats() {
  const q = CTX.q.trim();
  if (!q) { const r = recents(), rec = CTX.vers === "jour" ? recettesHtml() : "";
    return `${rec ? `<h3>${T("Mes repas et recettes")}</h3><div class="list">${rec}</div>` : ""}${r.length ? `<h3>${T("Récents")}</h3><div class="list">${r.map(ligneAli).join("")}</div>` : rec ? "" : `<p class="mute">${T("Tape un aliment : poulet, riz, yaourt…")}</p>`}`; }
  const l = chercher(q), w = norm(q).split(" "), va = s => { const t = " " + norm(s); return w.every(x => t.includes(" " + x)); };
  const rec = CTX.vers === "jour" ? fiches("r").filter(r => va(r.n)) : [], pl = CTX.vers === "jour" ? Object.values(PLAT).filter(p => va(p.n.join(" ") + " " + L3(p.n))).slice(0, 5) : [];
  return `<div class="list">${rec.map(r => `<button class="pick nlib" data-nu="j-rec" data-id="${esc(r.id)}"><span style="flex:1"><b>${esc(r.n)}</b><br><span class="mute small">${T("Ma recette")} · ${kc(parPart(r)[0])}</span></span></button>`).join("")}${l.map(ligneAli).join("")}${pl.map(p => `<button class="pick nlib" data-nu="plat" data-id="${p.id}"><span style="flex:1"><b>${esc(L3(p.n))}</b><br><span class="mute small">${T("Plat de l'app")}</span></span><span class="chev">›</span></button>`).join("")}</div>
    ${rec.length + l.length + pl.length ? "" : `<p class="mute">${T("Rien trouvé dans l'app. Cherche les produits de marque sur internet, ou crée l'aliment.")}</p>`}
    <button class="btn ghost wide" style="margin-top:12px" data-nu="j-off">${T("Chercher par marque (internet)")}</button><div id="jOff"></div>`;
}
function ajoutSheet() {
  openSheet(`<h2 class="ttl">${CTX.vers === "rec" ? T("Ajouter un ingrédient") : T("Ajouter") + " : " + T(REPN[CTX.r])}</h2>
    <input class="f" id="jQ" type="search" autocomplete="off" placeholder="${T("Chercher un aliment")}" aria-label="${T("Chercher un aliment")}" value="${esc(CTX.q)}" style="margin:12px 0">
    <div class="row"><button class="btn sm dark" data-nu="j-scan">${T("Scanner un code-barres")}</button><button class="btn sm ghost" data-nu="j-new">${T("Créer un aliment")}</button></div>
    <div id="jRes" class="nres">${resultats()}</div>${CTX.vers === "rec" ? `<button class="btn ghost wide" style="margin-top:12px" data-nu="j-retrec">${T("Retour à la recette")}</button>` : ""}`);
}

// ---- Quantité ----
// LIGNE : {a : aliment} ou {e : entrée existante} ou {rec / plat : portion}, plus la quantité en cours.
function quantiteSheet() {
  const L = LIGNE, g = L.u === "g", pr = g ? [...(L.pc ? [1, 2, 3].map(n => [n * L.pc, F(n > 1 ? "{0} pièces" : "{0} pièce", n) + " · " + gr(n * L.pc)]) : []), ...[50, 100, 150, 200].map(v => [v, gr(v)])] : [.5, 1, 1.5, 2].map(v => [v, pt(v)]);
  openSheet(`<h2 class="ttl">${esc(L.n)}</h2><p class="mute small">${g ? T("Pour 100 g :") : T("Pour 1 portion :")} ${kc(L.b[0])} · ${F("P {0} · G {1} · L {2}", fmtNum(L.b[1]), fmtNum(L.b[2]), fmtNum(L.b[3]))}</p>
    <form id="jQte"><label><b>${T(g ? "Quantité (g ou ml)" : "Nombre de portions")}</b><input class="f" id="jG" inputmode="decimal" value="${esc(fmtSais(L.q))}" style="font-size:22px;font-weight:700"></label>
    <div class="seg">${pr.map(([v, l]) => `<button type="button" class="chip" data-nu="j-q" data-v="${v}"><bdi>${l}</bdi></button>`).join("")}</div>
    <div class="card" id="jApercu" style="margin:14px 0">${apercu()}</div>
    ${CTX.vers === "jour" ? `<b class="small">${T("Repas")}</b><div class="seg" style="margin-bottom:14px">${REP.map(([r, n]) => `<button type="button" class="chip ${CTX.r === r ? "on" : ""}" data-nu="j-r" data-v="${r}" aria-pressed="${CTX.r === r}">${T(n)}</button>`).join("")}</div>` : ""}
    <button class="btn wide">${T(L.i ? "Enregistrer" : "Ajouter")}</button></form>
    <div class="row" style="margin-top:10px">${L.i ? `<button class="btn ghost" data-nu="j-del" data-id="${L.i}">${T("Supprimer")}</button>` : ""}${fiche(L.k)?.t === "a" ? `<button class="btn ghost" data-nu="j-modif" data-id="${esc(L.k)}">${T("Modifier l'aliment")}</button>` : ""}</div>
    ${L.src === "off" ? `<p class="note">${T("Données : Open Food Facts, remplies par des bénévoles (licence ODbL). Compare avec l'étiquette.")} ${L.code ? `<a href="https://world.openfoodfacts.org/product/${encodeURIComponent(L.code)}" target="_blank" rel="noopener">${T("Voir la fiche")}</a>` : ""}</p>` : ""}`);
}
const fmtSais = v => v ? String(Math.round(v * 100) / 100) : "";
function apercu() { const v = total({...LIGNE, q: LIGNE.q || 0}); return `<div class="row" style="justify-content:space-between"><b>${T("Total")}</b><b>${kc(v[0])}</b></div>${mbar(obj(v))}${mleg(obj(v))}`; }
function choisir(a) {
  let q = 0; for (const j of fiches("j").sort((x, z) => z.d.localeCompare(x.d))) { const e = j.e.findLast(x => x.k === a.k && x.u === "g"); if (e) { q = e.q; break; } }
  LIGNE = {k: a.k, n: a.n, b: [...a.v], u: "g", q: q || a.u || 100, pc: a.u, src: a.src, code: a.code}; quantiteSheet();
}
function valider() {
  const L = LIGNE; if (!(L.q > 0 && L.q <= (L.u === "g" ? 5000 : 50))) return toast(T("Indique une quantité"));
  const e = {i: L.i || uid(), r: CTX.r, k: L.k, n: L.n, q: Math.round(L.q * 100) / 100, u: L.u, b: L.b};
  if (OFF && OFF.id === L.k) { put("nutri", OFF); OFF = null; }
  if (CTX.vers === "rec") { delete e.r; const x = REC.i.findIndex(y => y.i === e.i); x < 0 ? REC.i.push(e) : REC.i[x] = e; return recetteSheet(); }
  const j = jour(dateJ()), x = j.e.findIndex(y => y.i === e.i); x < 0 ? j.e.push(e) : j.e[x] = e;
  garder(j); closeSheet(); nutRefresh(); toast(T("Journal mis à jour"));
}

// ---- Aliment perso ----
let FORM = null;
function alimentSheet(x) {
  FORM = x; const v = x.v || [], ch = (id, l, val, u) => `<label><b>${T(l)}</b><span class="unitf"><input class="f" id="${id}" inputmode="decimal" value="${esc(val ?? "")}"><i>${u}</i></span></label>`;
  openSheet(`<h2 class="ttl">${T(fiche(x.id) ? "Modifier l'aliment" : "Créer un aliment")}</h2><p class="mute small">${T("Recopie le tableau nutritionnel de l'emballage, colonne « pour 100 g ».")}</p>
    ${x.code ? `<p class="note">${T("Code-barres :")} <bdi>${esc(x.code)}</bdi></p>` : ""}
    <form id="jAli" class="list"><label><b>${T("Nom")}</b><input class="f" id="aN" maxlength="80" value="${esc(x.n || "")}"></label>
    <div class="two ndeux">${ch("aK", "Calories", v[0], "kcal")}${ch("aP", "Protéines", v[1], "g")}${ch("aG", "Glucides", v[2], "g")}${ch("aL", "Lipides", v[3], "g")}${ch("aF", "Fibres (facultatif)", v[4] || "", "g")}${ch("aU", "Poids d'une portion (facultatif)", x.u || "", "g")}</div>
    <button class="btn wide">${T("Enregistrer")}</button></form>${fiche(x.id) ? `<button class="btn ghost wide" style="margin-top:10px" data-nu="j-delali" data-id="${esc(x.id)}">${T("Supprimer cet aliment")}</button>` : ""}`);
}
function garderAliment() {
  const n = $("#aN").value.trim(), v = ["aK", "aP", "aG", "aL", "aF"].map(i => nb($("#" + i).value)), u = nb($("#aU").value) || 0;
  if (!n) return toast(T("Donne un nom à l'aliment"));
  if (v.slice(0, 4).some(x => x === null || x < 0) || v[0] > 950 || v[1] + v[2] + v[3] > 105 || (v[4] || 0) > 100 || (v[4] || 0) < 0 || u < 0) return toast(T("Vérifie les valeurs : elles doivent être pour 100 g."));
  const x = {...FORM, t: "a", n, v: [v[0], v[1], v[2], v[3], v[4] || 0], u, src: FORM.src || "moi"}; delete x._local;
  put("nutri", x); if (OFF?.id === x.id) OFF = null;
  if (!CTX) CTX = {vers: "jour", r: repasActuel(), q: ""};
  choisir(perso(x));
}

// ---- Recettes ----
function recetteSheet() {
  const r = REC, v = somme(r.i), p = parPart(r);
  openSheet(`<h2 class="ttl">${T(fiche(r.id) ? "Modifier ma recette" : "Nouvelle recette")}</h2>
    <div class="list" style="margin-top:12px"><label><b>${T("Nom")}</b><input class="f" id="rN" maxlength="80" value="${esc(r.n)}" placeholder="${T("Ex : poulet yassa, mon petit-déj…")}"></label>
    <label><b>${T("Nombre de portions")}</b><input class="f" id="rP" inputmode="decimal" value="${esc(fmtSais(r.parts))}" style="max-width:120px"></label></div>
    <h3 style="margin:16px 0 8px">${T("Ingrédients")}</h3>
    ${r.i.map(e => `<div class="nlig"><button class="nopen" data-nu="j-edit" data-id="${e.i}"><b>${esc(nomDe(e))}</b><br><span class="mute small"><bdi>${e.u === "g" ? gr(e.q) : pt(e.q)}</bdi> · ${kc(total(e)[0])}</span></button><button class="x" data-nu="j-rming" data-id="${e.i}" aria-label="${T("Retirer")}">×</button></div>`).join("") || `<p class="mute">${T("Ajoute les ingrédients avec leur poids.")}</p>`}
    <button class="btn dark wide" style="margin:10px 0" data-nu="j-adding">${T("+ Ajouter un ingrédient")}</button>
    ${r.i.length ? `<div class="card" id="rT"><div class="row" style="justify-content:space-between"><b>${T("Par portion")}</b><b>${kc(p[0])}</b></div>${mbar(obj(p))}${mleg(obj(p))}<p class="note">${T("Recette entière :")} ${kc(v[0])}</p></div>` : ""}
    <label style="display:block;margin-top:12px"><b>${T("Préparation (facultatif)")}</b><textarea class="f" id="rT2" rows="3" maxlength="3000" style="width:100%;padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card)">${esc(r.note || "")}</textarea></label>
    <button class="btn wide" style="margin-top:12px" data-nu="j-saverec">${T("Enregistrer la recette")}</button>${fiche(r.id) ? `<button class="btn ghost wide" style="margin-top:10px" data-nu="j-delrec" data-id="${esc(r.id)}">${T("Supprimer la recette")}</button>` : ""}`);
}
function lireRecette() { if (!$("#rN")) return; REC.n = $("#rN").value; REC.parts = Math.max(.5, Math.min(50, nb($("#rP").value) || 1)); REC.note = $("#rT2").value; }
const copie = l => l.map(e => ({...e, i: uid(), b: [...e.b]}));
function voirRecette(r) {
  const p = parPart(r);
  openSheet(`<h2 class="ttl">${esc(r.n)}</h2><p class="mute">${kc(p[0])} · ${T("Par portion")}${r.parts > 1 ? " · " + pt(r.parts) : ""}</p>${mbar(obj(p))}${mleg(obj(p))}
    <h3 style="margin-top:16px">${T("Ingrédients")}</h3><ul class="ning">${r.i.map(e => `<li><span>${esc(nomDe(e))}</span><b><bdi>${e.u === "g" ? gr(e.q) : pt(e.q)}</bdi></b></li>`).join("")}</ul>
    ${r.note ? `<h3>${T("Préparation")}</h3><p style="white-space:pre-wrap">${esc(r.note)}</p>` : ""}
    <button class="btn wide" data-nu="j-mangerec" data-id="${esc(r.id)}">${T("Ajouter au journal")}</button><button class="btn ghost wide" style="margin-top:10px" data-nu="j-modrec" data-id="${esc(r.id)}">${T("Modifier")}</button>`);
}

// ---- Open Food Facts (internet) ----
const OFFU = "https://world.openfoodfacts.org", CHAMPS = "code,product_name,product_name_" + LANG + ",brands,nutriments,serving_quantity";
async function off(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(OFFU + url, {signal: c.signal}); if (r.status === 404) return {}; if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), {code: r.status}); return await r.json(); } finally { clearTimeout(t); }
}
// Produit Open Food Facts → fiche aliment. v est null si le tableau nutritionnel est incomplet.
function lireOff(p, code) {
  const m = p.nutriments || {}, x = k => { const v = nb(m[k + "_100g"]); return v === null || v < 0 ? null : Math.round(v * 10) / 10; };
  const kj = x("energy-kj") ?? x("energy"), v = [x("energy-kcal") ?? (kj === null ? null : Math.round(kj / 4.184)), x("proteins"), x("carbohydrates"), x("fat"), x("fiber") ?? 0];
  const txt = t => String(t || "").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const marque = txt(p.brands).split(",")[0].trim(), n = txt(p["product_name_" + LANG] || p.product_name).trim();
  const ok = n && v.every(y => y !== null) && v[0] <= 950 && v[1] + v[2] + v[3] <= 105;
  return {id: "a-" + uid(), t: "a", n: [n, marque && !n.toLowerCase().includes(marque.toLowerCase()) ? marque : ""].filter(Boolean).join(" · ").slice(0, 80), v, u: Math.min(1000, nb(p.serving_quantity) || 0), code: String(p.code || code || ""), src: "off", ok};
}
async function codeBarres(code) {
  code = String(code).replace(/\D/g, ""); if (code.length < 8 || code.length > 14) return toast(T("Ce code-barres n'est pas valide"));
  // Un code UPC à 12 chiffres et sa version EAN à 13 chiffres (0 devant) sont le même produit.
  const nu = code.replace(/^0+/, ""), deja = fiches("a").find(x => x.code && x.code.replace(/^0+/, "") === nu); if (deja) return choisir(perso(deja));
  openSheet(`<h2 class="ttl">${T("Recherche du produit…")}</h2><p class="mute"><bdi>${esc(code)}</bdi></p>`);
  const ici = $("#sheetIn").firstElementChild;
  let p = null, err = false;
  try { p = (await off(`/api/v2/product/${code}.json?fields=${CHAMPS}`)).product || null; } catch { err = true; }
  if (!ici.isConnected) return; // fenêtre fermée entre-temps
  if (p) { const x = lireOff(p, code), ok = x.ok; delete x.ok; if (ok) { OFF = x; return choisir(perso(x)); }
    x.v = x.v.map(y => y ?? ""); alimentSheet(x); return toast(T("Fiche incomplète : complète avec l'étiquette")); }
  openSheet(`<h2 class="ttl">${T(err ? "Pas de réponse" : "Produit inconnu")}</h2><p>${T(err ? "Le code-barres a besoin d'internet la première fois. Vérifie ta connexion, ou crée l'aliment à la main." : "Ce produit n'est pas dans Open Food Facts. Crée-le une fois avec son étiquette : l'app le reconnaîtra ensuite, même sans internet.")}</p>
    <div class="list">${err ? `<button class="btn wide" data-nu="j-code" data-v="${code}">${T("Réessayer")}</button>` : ""}<button class="btn ${err ? "ghost" : ""} wide" data-nu="j-new" data-code="${code}">${T("Créer cet aliment")}</button></div>`);
}
let TROUVES = [];
async function chercherOff() {
  const z = $("#jOff"), q = CTX.q.trim(); if (!z || !q) return;
  z.innerHTML = `<p class="mute">${T("Recherche…")}</p>`;
  try {
    // La recherche par texte d'Open Food Facts demande un compte. On cherche donc par marque, en une seule requête :
    // chaque mot tapé, ou tous ensemble (« la vache qui rit »), puis les produits qui contiennent le plus de mots d'abord.
    const mots = norm(q).split(" ").filter(m => m.length > 1).slice(0, 6), marques = [...new Set([mots.join("-"), ...mots.filter(m => m.length > 2)])];
    const r = await off(`/api/v2/search?brands_tags=${encodeURIComponent(marques.join("|"))}&sort_by=unique_scans_n&page_size=50&fields=${CHAMPS}`);
    const pts = x => { const n = norm(x.n); return mots.filter(m => n.includes(m)).length; };
    TROUVES = (r.products || []).map(p => lireOff(p)).filter(x => x.ok).map(x => { delete x.ok; return x; }).sort((x, y) => pts(y) - pts(x)).slice(0, 20);
    if (z.isConnected) z.innerHTML = TROUVES.length ? `<div class="list" style="margin-top:12px">${TROUVES.map(x => ligneAli(perso(x)).replace('data-nu="j-choix"', 'data-nu="j-choixoff"')).join("")}</div><p class="note">${T("Données : Open Food Facts, remplies par des bénévoles (licence ODbL). Compare avec l'étiquette.")}</p>` : `<p class="mute">${T("Aucun produit trouvé. Écris la marque (ex : Danone) ou scanne le code-barres.")}</p>`;
  } catch (e) { if (z.isConnected) z.innerHTML = `<p class="mute">${T(e.code ? "Open Food Facts limite les recherches en ce moment. Scanne plutôt le code-barres du produit." : "Pas de réponse. Cette recherche a besoin d'internet : réessaie dans un moment.")}</p>`; }
}

// ---- Lecture du code-barres ----
let DET = null;
async function detecteur() {
  const f = ["ean_13", "ean_8", "upc_a", "upc_e"];
  if (DET) return DET;
  try { if (window.BarcodeDetector && (await window.BarcodeDetector.getSupportedFormats()).includes("ean_13")) return DET = new window.BarcodeDetector({formats: f}); } catch {}
  // Safari n'a pas de lecteur intégré : on charge le nôtre (dossier lib), seulement au premier scan.
  if (!window.BarcodeDetectionAPI) await new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "lib/barcode-detector.js"; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error("lib")); }; document.head.append(s); });
  const A = window.BarcodeDetectionAPI;
  await A.prepareZXingModule({overrides: {locateFile: (p, pre) => p.endsWith(".wasm") ? new URL("lib/zxing_reader.wasm", document.baseURI).href : pre + p}, fireImmediately: true});
  return DET = new A.BarcodeDetector({formats: f});
}
async function scanSheet() {
  openSheet(`<h2 class="ttl">${T("Scanner un code-barres")}</h2><div class="nscan"><video id="jV" playsinline muted autoplay></video><i></i></div><p class="mute small" id="jVt" role="status">${T("Ouverture de l'appareil photo…")}</p>
    <form id="jCode" class="row"><input class="f" id="jC" inputmode="numeric" placeholder="${T("Ou tape les chiffres")}" aria-label="${T("Chiffres du code-barres")}" style="flex:1"><button class="btn">${T("Chercher")}</button></form>
    <p class="note">${T("Le produit est cherché sur internet la première fois, puis gardé sur ton téléphone.")}</p>`);
  const v = $("#jV"), dit = t => { const e = $("#jVt"); if (e && v.isConnected) e.textContent = T(t); };
  let flux = null; const stop = () => flux?.getTracks().forEach(t => t.stop());
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("camera");
    flux = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: "environment"}, width: {ideal: 1280}, height: {ideal: 720}}});
    if (!v.isConnected) return stop();
    v.srcObject = flux; await v.play().catch(() => {});
  } catch { stop(); return dit("Appareil photo indisponible. Autorise-le dans les réglages du navigateur, ou tape les chiffres."); }
  let det; try { det = await detecteur(); } catch { stop(); return dit("Le lecteur n'a pas pu se charger. Vérifie ta connexion, ou tape les chiffres."); }
  dit("Place le code-barres dans le cadre.");
  // Quand la fenêtre se ferme, la vidéo quitte la page : on éteint l'appareil photo.
  while (v.isConnected) {
    let r = []; if (v.readyState >= 2 && !document.hidden) try { r = await det.detect(v); } catch {}
    if (r[0]?.rawValue && v.isConnected) { stop(); navigator.vibrate?.(60); return void codeBarres(r[0].rawValue); }
    await new Promise(z => setTimeout(z, 150));
  }
  stop();
}

// ---- Événements ----
function platVers(id, r, x) { const j = jour(dateJ()); j.e.push({i: uid(), r, k: "plat:" + id, n: L3(PLAT[id].n), q: 1, u: "p", b: [x.kcal, x.prot, x.glu, x.lip, x.fib].map(v => Math.round(v * 10) / 10)}); garder(j); closeSheet(); nutRefresh(); toast(T("Journal mis à jour")); }
function clic(a, d, i) {
  const j = jour(dateJ());
  switch (a) {
    case "jour": S.nutD = d.v; S.nutV = "journal"; nutRefresh(); return scrollTo(0, 0);
    case "plus": S.nutH = (S.nutH || 7) + 14; return nutRefresh();
    case "eau": boire(dateJ(), +d.v); return nutRefresh();
    case "ajout": CTX = {vers: "jour", r: d.r, q: ""}; return ajoutSheet();
    case "hier": j.e.push(...copie(jour(jourPlus(dateJ(), -1)).e.filter(e => e.r === d.r))); garder(j); return nutRefresh();
    case "prevu": { const p = prevus(dateJ(), d.r).find(x => x.id === d.id); return p && platVers(d.id, d.r, p.x); }
    case "plat": { // depuis la fiche d'un plat : le repas de son menu, sinon celui qu'on remplissait, sinon l'heure
      const slots = REPAS[nbRepas()], p = PLAT[d.id], r = CTX?.vers === "jour" && $("#jRes") ? CTX.r : p.t === "m" ? "m" : p.t === "c" ? "c" : i !== undefined && menuDe(S.nutJ || today())?.[i] === d.id ? (slotNom(slots, i) === "Dîner" ? "s" : "d") : new Date().getHours() < 16 ? "d" : "s";
      if (S.nutV === "plats") S.nutD = today();
      return platVers(d.id, r, S.nutPort.x); }
    case "edit": { const rec = !!$("#rN"); if (rec) { lireRecette(); CTX = {vers: "rec", q: ""}; }
      const e = (rec ? REC.i : j.e).find(x => x.i === d.id); if (!e) return; const al = aliment(e.k);
      if (!rec) CTX = {vers: "jour", r: e.r, q: ""};
      LIGNE = {...e, b: [...e.b], n: nomDe(e), pc: al?.u, src: al?.src, code: al?.code}; return quantiteSheet(); }
    case "del": if (CTX.vers === "rec") { REC.i = REC.i.filter(e => e.i !== d.id); return recetteSheet(); } j.e = j.e.filter(e => e.i !== d.id); garder(j); closeSheet(); return nutRefresh();
    case "choix": { const x = aliment(d.id); return x && choisir(x); }
    case "choixoff": { const x = TROUVES.find(y => y.id === d.id); if (!x) return; const deja = fiches("a").find(y => y.code && y.code === x.code); if (deja) return choisir(perso(deja)); OFF = x; return choisir(perso(x)); }
    case "off": return void chercherOff();
    case "q": LIGNE.q = +d.v; $("#jG").value = fmtSais(LIGNE.q); $("#jApercu").innerHTML = apercu(); return;
    case "r": CTX.r = d.v; return quantiteSheet();
    case "scan": return void scanSheet();
    case "code": return void codeBarres(d.v);
    case "new": return alimentSheet({id: "a-" + uid(), n: d.code ? "" : CTX?.q || "", code: d.code || ""});
    case "modif": { const x = fiche(d.id); return x && alimentSheet(x); }
    case "delali": del("nutri", d.id); closeSheet(); nutRefresh(); return toast(T("Aliment supprimé"));
    case "newrec": REC = {id: "r-" + uid(), t: "r", n: "", parts: 1, i: [], note: ""}; return recetteSheet();
    case "saverep": REC = {id: "r-" + uid(), t: "r", n: "", parts: 1, i: copie(j.e.filter(e => e.r === d.r)).map(({r, ...e}) => e), note: ""}; return recetteSheet();
    case "modrec": { const r = fiche(d.id); REC = {...r, i: r.i.map(e => ({...e}))}; delete REC._local; return recetteSheet(); }
    case "adding": lireRecette(); CTX = {vers: "rec", q: ""}; return ajoutSheet();
    case "retrec": return recetteSheet();
    case "rming": lireRecette(); REC.i = REC.i.filter(e => e.i !== d.id); return recetteSheet();
    case "saverec": lireRecette(); REC.n = REC.n.trim(); if (!REC.n) return toast(T("Donne un nom à la recette")); if (!REC.i.length) return toast(T("Ajoute au moins un ingrédient")); put("nutri", REC); REC = null; closeSheet(); nutRefresh(); return toast(T("Recette enregistrée"));
    case "delrec": del("nutri", d.id); closeSheet(); nutRefresh(); return toast(T("Recette supprimée"));
    case "rec": { const r = fiche(d.id); if (!r) return; if ($("#jRes")) return clic("mangerec", d); return voirRecette(r); }
    case "mangerec": { const r = fiche(d.id); CTX = {vers: "jour", r: $("#jRes") && CTX ? CTX.r : repasActuel(), q: ""}; LIGNE = {k: r.id, n: r.n, b: parPart(r).map(v => Math.round(v * 10) / 10), u: "p", q: 1}; return quantiteSheet(); }
  }
}
let qT = null;
document.addEventListener("input", ev => {
  const t = ev.target;
  if (t.id === "jQ") { CTX.q = t.value; clearTimeout(qT); qT = setTimeout(() => { const z = $("#jRes"); if (z) z.innerHTML = resultats(); }, 150); }
  if (t.id === "jG") { LIGNE.q = nb(t.value) || 0; $("#jApercu").innerHTML = apercu(); }
});
document.addEventListener("submit", ev => {
  const f = {jQte: valider, jAli: garderAliment, jCode: () => codeBarres($("#jC").value)}[ev.target.id]; if (!f) return;
  ev.preventDefault(); f();
});

// Entrées créées par le suivi des compléments (whey) : même i que la prise.
function ajouter(d, k, q, i, r) { const a = aliment(k), j = jour(d); if (!a) return; j.e.push({i, r, k, n: a.n, q, u: "g", b: [...a.v]}); garder(j); }
function retirer(d, i) { const j = jour(d); if (!j.e.some(e => e.i === i)) return; j.e = j.e.filter(e => e.i !== i); garder(j); }

return {vue, clic, mange, eauBut, eauDe, boire, ajouter, retirer};
};
