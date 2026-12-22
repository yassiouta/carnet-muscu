// Écran Nutrition : besoins, menus de la semaine, liste de courses et conseils. app.js lui passe ce dont il a besoin et affiche view() et home().
// Données : nutrition-data.js (aliments, plats, conseils), nutrition-aliments.js, nutrition-i18n.js. Journal, recettes et code-barres : nutrition-journal.js.
window.NUTRITION = ({$, S, T, F, W, UN, LANG, LOC, OBJ, esc, uid, today, parseDay, fmtNum, fromU, roundU, prof, put, del, saveLocal, render, current, openSheet, closeSheet, toast}) => {
const ALI = window.ALIMENTS, PLATS = window.PLATS, PLAT = Object.fromEntries(PLATS.map(p => [p.id, p]));
const L3 = a => a[{fr: 0, en: 1, ar: 2}[LANG]] || a[0];

// ---- Réglages (dans prefs, donc inclus dans la sauvegarde) ----
const SANS = {V: "Sans viande", P: "Sans poisson ni crustacés", L: "Sans lait", G: "Sans gluten", O: "Sans œufs", N: "Sans arachide ni fruits à coque", S: "Sans soja", T: "Sans sésame"};
const ACT = {assis: ["Plutôt assis", 1.35], debout: ["Souvent debout", 1.5], physique: ["Travail physique", 1.7]};
const nut = () => S.prefs.nut = S.prefs.nut || {sans: []};
const nutGoal = () => OBJ[prof().objectif] ? prof().objectif : "forme";

// ---- Besoins ----
// Mifflin-St Jeor × activité, puis surplus ou déficit selon l'objectif. null s'il manque une donnée.
function besoins() {
  const p = prof(), n = nut(), kg = S.poids.at(-1)?.kg, cm = p.taille, age = p.age, g = nutGoal();
  if (!(kg >= 30 && kg <= 300 && cm >= 120 && cm <= 230 && age >= 12 && age <= 100)) return null;
  const mb = 10 * kg + 6.25 * cm - 5 * age + ({h: 5, f: -161}[n.sexe] ?? -78);
  const maint = mb * (ACT[n.act || "assis"][1] + .025 * (p.jours || 3));
  const imc = kg / (cm / 100) ** 2, mineur = age < 18, maigre = imc < 18.5, kgMin = 18.5 * (cm / 100) ** 2;
  const viseBas = p.objectif === "perte" && !!p.poidsCible && p.poidsCible < kgMin;
  let d = 0, note = "";
  if (mineur) note = "mineur";
  else if (g === "perte" && maigre) note = "maigre";
  else if (g === "masse") d = Math.min(300, Math.max(200, maint * .1));
  else if (g === "force") d = 100;
  else if (g === "recomp") d = maigre ? 0 : -100;
  else if (g === "perte") d = -Math.min(500, Math.max(300, maint * .18));
  const adj = !note && n.adj?.g === g ? n.adj.kcal : 0;
  // Jamais sous 1,1 fois la dépense au repos.
  const kcal = Math.round(Math.max(mb * 1.1, maint + d + adj) / 10) * 10;
  // Au-delà d'un IMC de 30, les protéines se calculent sur le poids correspondant à 30.
  const ref = Math.min(kg, 30 * (cm / 100) ** 2);
  const prot = Math.round(ref * (mineur ? 1.4 : {masse: 1.8, perte: 2, force: 1.8, recomp: 2, endurance: 1.6}[g] || 1.4) / 5) * 5;
  const lip = Math.round(Math.max(kcal * .28 / 9, ref * .8) / 5) * 5;
  // Fibres : 25 g par jour. Eau à boire : environ 80 % des apports conseillés par l'EFSA (2,5 L homme, 2 L femme, aliments compris), plus un demi-litre les jours d'entraînement.
  const eau = {h: 2000, f: 1600}[n.sexe] ?? 1800;
  return {kcal, mb: Math.round(mb / 10) * 10, eau, fib: 25, maint: Math.round(maint / 10) * 10, prot, lip, glu: Math.max(0, Math.round((kcal - prot * 4 - lip * 9) / 20) * 5), note, viseBas, kgMin, adj, min: mb * 1.1};
}
// Tendance du poids (droite de régression sur 35 jours), en % du poids par semaine. Repart de zéro après un ajustement.
function tendance() {
  const now = parseDay(today()), adj = nut().adj, from = adj?.date || "";
  const pts = S.poids.filter(x => x.date >= from).map(x => ({x: (parseDay(x.date) - now) / 864e5, y: x.kg})).filter(q => q.x >= -35 && q.x <= 0);
  if (pts.length < 3 || pts.at(-1).x - pts[0].x < 14) return null;
  const mx = pts.reduce((a, q) => a + q.x, 0) / pts.length, my = pts.reduce((a, q) => a + q.y, 0) / pts.length;
  return pts.reduce((a, q) => a + (q.x - mx) * (q.y - my), 0) / pts.reduce((a, q) => a + (q.x - mx) ** 2, 0) * 7 / my * 100;
}
// Rythme visé : +0,25 à 0,5 % (masse), -0,5 à -1 % (perte), avec une marge pour ne pas réagir au bruit.
function conseilAdj(b) {
  const g = nutGoal(), v = b && !b.note && !b.viseBas ? tendance() : null; if (v == null || !["masse", "perte"].includes(g)) return null;
  const d = g === "masse" ? (v < .1 ? 150 : v > .65 ? -150 : 0) : (v > -.3 ? -150 : v < -1.1 ? 150 : 0);
  const kcal = Math.round(Math.max(b.min, b.kcal + d) / 10) * 10, tot = Math.max(-450, Math.min(450, b.adj + kcal - b.kcal));
  return {v, kcal: b.kcal + tot - b.adj, tot, d: tot - b.adj};
}

// ---- Plats ----
const macro = (id, g) => { const a = ALI[id]; return [1, 2, 3, 4, 5].map(k => a[k] * g / 100); };
const somme = l => l.reduce((a, m) => a.map((x, k) => x + m[k]), [0, 0, 0, 0, 0]);
// Quantités pour un facteur donné, arrondies à ce qu'on peut vraiment mesurer (œufs entiers, demi-banane, 5 g).
function portion(p, f) {
  const q = Object.entries(p.i).map(([id, g]) => { const u = ALI[id][7], st = u ? u * ALI[id][8] : g * f < 20 ? 1 : 5; return [id, Math.max(st, Math.round(g * f / st) * st)]; });
  const [kcal, prot, glu, lip, fib] = somme(q.map(([id, g]) => macro(id, g)));
  return {q, kcal, prot, glu, lip, fib, g: q.reduce((a, x) => a + x[1], 0)};
}
const BASE = Object.fromEntries(PLATS.map(p => { const b = portion(p, 1); return [p.id, {...b, dens: b.kcal / b.g, pp: b.prot * 4 / b.kcal * 100, fl: Object.keys(p.i).map(i => ALI[i][6]).join("")}]; }));
// Un plat convient à la perte s'il est peu calorique pour son volume et protéiné, à la masse s'il apporte de l'énergie sans trop de volume.
function convient(p, g) {
  const b = BASE[p.id];
  if (g === "perte") return p.t === "c" ? b.kcal <= 260 && (b.pp >= 18 || b.dens < 1.2) : b.dens <= 1.25 && b.pp >= 18;
  if (g === "masse") return p.t === "c" ? b.kcal >= 230 : b.dens >= .95;
  if (g === "recomp") return b.pp >= 18;
  return true;
}
const permis = p => !nut().sans.some(x => BASE[p.id].fl.includes(x));
const pratique = p => (!nut().vite || p.min <= 15 && !p.repos) && (!nut().eco || p.eco);
// Les aliments exclus le sont toujours. L'objectif s'assouplit s'il reste moins de 3 plats (les portions suivent quand même), puis le temps et le budget.
function candidats(t, g) {
  const ok = PLATS.filter(p => p.t === t && permis(p)), pr = ok.filter(pratique), fit = pr.filter(p => convient(p, g));
  return fit.length >= 3 ? fit : pr.length ? pr : ok;
}
const puces = p => { const b = BASE[p.id], r = []; if (b.pp >= 25) r.push("Riche en protéines"); if (b.dens <= .95 && b.kcal >= 150) r.push("Cale bien"); if (b.dens >= 1.5) r.push("Riche en énergie"); if (b.fib >= 10) r.push("Riche en fibres"); return r; };

// ---- Menus de la semaine ----
const REPAS = {3: [["m", .28], ["p", .39], ["p", .33]], 4: [["m", .25], ["p", .34], ["c", .12], ["p", .29]], 5: [["m", .22], ["p", .29], ["c", .12], ["p", .25], ["c", .12]]};
const nbRepas = () => nut().repas || (nutGoal() === "masse" ? 5 : 4);
const slotNom = (slots, i) => slots[i][0] === "m" ? "Petit-déjeuner" : slots[i][0] === "c" ? "Collation" : slots.findIndex(s => s[0] === "p") === i ? "Déjeuner" : "Dîner";
const jourPlus = (ds, k) => { const d = parseDay(ds); d.setDate(d.getDate() + k); return today(d); };
const lundi = ds => jourPlus(ds, -((parseDay(ds).getDay() + 6) % 7));
// Portions : chaque repas reçoit sa part des calories, puis une correction rapproche le total de l'objectif.
function portions(ids, slots, kcal) {
  if (!kcal) return ids.map(id => id && portion(PLAT[id], 1));
  const lim = f => Math.max(.4, Math.min(2.4, f)), f = ids.map((id, i) => id ? lim(kcal * slots[i][1] / BASE[id].kcal) : 0);
  let r = [];
  for (let k = 0; k < 3; k++) {
    r = ids.map((id, i) => id && portion(PLAT[id], f[i]));
    const tot = r.reduce((a, x) => a + (x ? x.kcal : 0), 0); if (!tot || Math.abs(tot - kcal) < kcal * .02) break;
    f.forEach((x, i) => f[i] = lim(x * kcal / tot));
  }
  return r;
}
// On tire 60 menus et on garde celui dont les protéines sont les plus proches du besoin, sans répéter un plat, ni la même base midi et soir,
// ni (autant que possible) les plats des autres jours (vus : {plat: nombre de fois}).
function tirer(vus = {}) {
  const g = nutGoal(), slots = REPAS[nbRepas()], b = besoins(), kcal = b?.kcal, but = b?.prot || 0, c = slots.map(([t]) => candidats(t, g));
  let best = null;
  for (let k = 0; k < 60; k++) {
    const ids = c.map(l => l.length ? l[Math.floor(Math.random() * l.length)].id : null), ok = ids.filter(Boolean);
    const pr = portions(ids, slots, kcal), tot = pr.reduce((a, x) => a + (x?.prot || 0), 0), pl = ids.filter((id, i) => id && slots[i][0] === "p");
    const main = pl.map(id => Object.keys(PLAT[id].i)[0]);
    const cout = (but ? Math.max(0, but - tot) + Math.max(0, tot - but * 1.25) * .5 : 0) + (ok.length - new Set(ok).size) * 60 + (main[0] === main[1] ? 15 : 0) + ok.reduce((a, id) => a + (vus[id] || 0) * (PLAT[id].t === "p" ? 14 : 5), 0) + Math.random() * 8;
    if (!best || cout < best.cout) best = {ids, cout};
  }
  return best.ids;
}
const compte = l => l.flat().reduce((a, id) => { if (id) a[id] = (a[id] || 0) + 1; return a; }, {});
// Les 7 jours d'une semaine (lun : date du lundi). Créée au besoin, refaite si l'objectif ou le nombre de repas change.
// Si un filtre change, seuls les plats qui ne conviennent plus sont remplacés.
function semaine(lun) {
  const n = nut(), g = nutGoal(), k = g + "|" + nbRepas(), slots = REPAS[nbRepas()];
  n.sem = n.sem || {};
  let ch = false;
  if (n.sem[lun]?.k !== k) {
    const j = []; for (let i = 0; i < 7; i++) j.push(tirer(compte(j)));
    n.sem[lun] = {k, j}; ch = true;
    const cour = lundi(today()); for (const x of Object.keys(n.sem)) if (x < cour) delete n.sem[x];
  }
  const c = slots.map(([t]) => candidats(t, g));
  n.sem[lun].j.forEach(ids => ids.forEach((id, i) => {
    const l = c[i], p = PLAT[id];
    if (p ? permis(p) && (pratique(p) || !l.some(pratique)) : !l.length) return;
    const lib = l.filter(x => !ids.includes(x.id)), src = lib.length ? lib : l;
    ids[i] = src.length ? src[Math.floor(Math.random() * src.length)].id : null; ch = true;
  }));
  if (ch) saveLocal();
  return n.sem[lun].j;
}
// Menu d'une date de cette semaine ou de la suivante (tableau modifiable), sinon null.
const menuDe = ds => { const l = lundi(ds), c = lundi(today()); return l === c || l === jourPlus(c, 7) ? semaine(l)[(parseDay(ds).getDay() + 6) % 7] : null; };
const jourSel = () => { if (!S.nutJ || !menuDe(S.nutJ)) S.nutJ = today(); return S.nutJ; };

// ---- Liste de courses ----
const RAYONS = [["Fruits et légumes", "banane pomme fraises pdt patate avocat tomate oignon poivron courgette carotte brocoli epinards haricotsV concombre salade champignons citron petitsPois"], ["Viandes, poissons et œufs", "poulet cuisse dinde boeuf saumon cabillaud crevettes oeuf"], ["Produits frais", "lait laitSoja yaourt cottage feta parmesan tofu houmous"], ["Conserves", "tomateBoite poisChiches haricots feves thon sardines mais coco"], ["Épicerie", ""]];
const rayonDe = k => Math.max(0, RAYONS.findIndex(([, l]) => !l || l.split(" ").includes(k)));
// Total des ingrédients à partir d'aujourd'hui (semaine en cours) ou pour les 7 jours (semaine prochaine).
function courses(lun) {
  const slots = REPAS[nbRepas()], kcal = besoins()?.kcal, pers = nut().pers || 1, tot = {}; let jours = 0;
  semaine(lun).forEach((ids, j) => { if (jourPlus(lun, j) < today()) return; jours++;
    portions(ids, slots, kcal).forEach(x => x && x.q.forEach(([a, g]) => tot[a] = (tot[a] || 0) + g * pers)); });
  const q = k => { const g = tot[k], u = ALI[k][7]; return u ? Math.ceil(g / u) : 0; };
  return {jours, r: RAYONS.map(([nom], i) => ({nom, l: Object.keys(tot).filter(k => rayonDe(k) === i).map(k => ({k, u: q(k), g: Math.ceil(tot[k] / 10) * 10}))})).filter(x => x.l.length)};
}
const qteCourse = x => x.u ? String(x.u) : x.g >= 1000 ? F("{0} kg", fmtNum(Math.ceil(x.g / 100) / 10)) : gr(x.g);

// ---- Affichage ----
const kc = v => F("{0} kcal", (Math.round(v / 10) * 10).toLocaleString(LOC()));
const gr = v => F("{0} g", Math.round(v).toLocaleString(LOC())).replace(" ", "\u00a0");
const quant = (id, g) => { const u = ALI[id][7]; return u ? `${fmtNum(g / u)} (${gr(g)})` : gr(g); };
const mbar = x => { const t = x.prot * 4 + x.glu * 4 + x.lip * 9 || 1; return `<div class="nbar" aria-hidden="true"><i class="p" style="width:${x.prot * 400 / t}%"></i><i class="g" style="width:${x.glu * 400 / t}%"></i><i class="l" style="width:${x.lip * 900 / t}%"></i></div>`; };
const mleg = x => `<div class="nleg"><span><i class="p"></i>${T("Protéines")} <b>${gr(x.prot)}</b></span><span><i class="g"></i>${T("Glucides")} <b>${gr(x.glu)}</b></span><span><i class="l"></i>${T("Lipides")} <b>${gr(x.lip)}</b></span></div>`;
const temps = p => F("{0} min", p.min) + (p.repos ? " + " + T("une nuit au frigo") : "");

function nutHome() {
  const b = besoins(), o = OBJ[prof().objectif], m = JR.mange(today());
  return `<section class="wrap" style="padding-top:20px"><a class="card ncta" href="#nutrition">
    <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21v-7h-2.5V7c0-2.5 1-4 2.5-4z"/></svg>
    <span style="flex:1"><b style="font-size:18px">${T("Nutrition")}</b><br><span class="mute small">${m[0] && b ? F("Aujourd'hui : {0} sur {1}", kc(m[0]), kc(b.kcal)) : b && o ? esc(T(o.nom)) + " · " + kc(b.kcal) + " · " + F("{0} g de protéines", b.prot) : T("Journal alimentaire, plats de la semaine et liste de courses.")}</span></span><span aria-hidden="true" style="font-size:22px" class="chev">›</span></a></section>`;
}
function suiviHtml(b) {
  const g = nutGoal(); if (!b || b.note || b.viseBas || !["masse", "perte"].includes(g)) return "";
  const c = conseilAdj(b), v = c && (c.v > 0 ? "+" : "") + c.v.toLocaleString(LOC(), {maximumFractionDigits: 2});
  return `<div class="card soft"><h3>${T("Ton poids évolue")}</h3>${!c ? `<p class="small">${T("Note ton poids 2 à 3 fois par semaine dans Progrès : après 2 semaines, l'app te dira s'il faut manger un peu plus ou un peu moins.")} <a href="#progres">${T("Progrès")}</a></p>`
    : c.d ? `<p class="small">${F("Ton rythme : {0} % de ton poids par semaine. Pour ton objectif, je te conseille {1} kcal par jour.", `<bdi>${v}</bdi>`, c.kcal.toLocaleString(LOC()))}</p><button class="btn sm" data-nu="adj" data-v="${c.tot}">${T("Appliquer")}</button>`
    : `<p class="small">${F("Ton rythme : {0} % de ton poids par semaine. C'est le bon rythme, ne change rien.", `<bdi>${v}</bdi>`)}</p>`}
    ${b.adj ? `<p class="note">${F("Ajustement déjà appliqué : {0} kcal", `<bdi>${b.adj > 0 ? "+" : ""}${b.adj}</bdi>`)} · <button class="nlink" data-nu="adj0">${T("Annuler l'ajustement")}</button></p>` : ""}</div>`;
}
function platCarte(id, x, i, slots) {
  const p = PLAT[id];
  return `<div class="card nplat"><div class="row" style="justify-content:space-between"><span class="tag">${T(slotNom(slots, i))}</span><b>${kc(x.kcal)}</b></div>
    <button class="nopen" data-nu="plat" data-id="${id}" data-i="${i}"><h3>${esc(L3(p.n))}</h3><span class="mute small">${F("{0} g de protéines", Math.round(x.prot))} · ${temps(p)}</span></button>
    ${mbar(x)}
    <p class="small mute nq">${x.q.slice(0, 4).map(([a, g]) => esc(L3(ALI[a][0])) + " " + `<bdi>${quant(a, g)}</bdi>`).join(", ")}${x.q.length > 4 ? "…" : ""}</p>
    ${pratique(p) ? "" : `<p class="note">${T("Aucun plat aussi rapide ou économique pour ce repas : voici le plus proche.")}</p>`}
    <button class="btn sm ghost" data-nu="swap" data-i="${i}">${T("Autre plat")}</button></div>`;
}
const chip = (on, act, v, l) => `<button class="chip ${on ? "on" : ""}" data-nu="${act}" data-v="${v}" aria-pressed="${!!on}">${T(l)}</button>`;
const ONGLETS = {journal: "Journal", plats: "Plats", courses: "Courses", besoins: "Besoins"};
function vNutrition() {
  const v = ONGLETS[S.nutV] ? S.nutV : "journal", o = OBJ[prof().objectif];
  return `<section class="band nband"><div class="wrap"><h1>${T("Nutrition")}</h1>
    <div class="row" style="justify-content:space-between"><p class="mute">${o ? T("Objectif :") + " " + esc(T(o.nom)) : T("Choisis d'abord ton objectif pour recevoir des plats adaptés.")}</p><button class="btn sm ${o ? "ghost" : ""}" data-obj>${T(o ? "Modifier" : "Définir mon objectif")}</button></div>
    <div class="nong">${Object.entries(ONGLETS).map(([k, l]) => `<button class="${k === v ? "on" : ""}" data-nu="onglet" data-v="${k}" aria-pressed="${k === v}">${T(l)}</button>`).join("")}</div></div></section>
   ${{journal: JR.vue, plats: vPlats, courses: vCourses, besoins: vBesoins}[v]()}`;
}
const appelInfos = () => `<div class="card soft"><p style="margin-top:0">${T("Ajoute ton poids, ta taille et ton âge : l'app calcule tes calories et ajuste les portions de chaque plat.")}</p><button class="btn" data-nu="infos">${T("Calculer mes besoins")}</button></div>`;

function vBesoins() {
  const b = besoins(), g = nutGoal(), tips = l => l.map(([t, d]) => `<div class="card"><h3>${esc(L3(t))}</h3><p class="mute">${esc(L3(d))}</p></div>`).join(""), num = v => v.toLocaleString(LOC());
  const k = (l, v, d) => `<div><b>${T(l)}</b><span class="big" style="font-size:28px">${v}</span><br><span class="note">${d}</span></div>`;
  return `<section class="wrap sec">
    ${b?.note === "mineur" ? `<div class="card soft">${T("Avant 18 ans, ton corps grandit encore : l'app te montre les calories pour garder ton poids, sans déficit ni surplus. Pour changer de poids, parles-en à un médecin ou à tes parents.")}</div>` : ""}
    ${b?.note === "maigre" ? `<div class="card soft">${T("Ton poids est déjà bas pour ta taille : l'app ne te propose pas de déficit. Parle avec un médecin avant de chercher à maigrir.")}</div>` : ""}
    ${b?.viseBas && !b.note ? `<div class="card soft">${F("Le poids que tu vises est trop bas pour ta taille. Choisis un poids d'au moins {0}, ou demande l'avis d'un médecin.", W(Math.ceil(b.kgMin)))}</div>` : ""}
    ${b ? `<h2>${T("Mes besoins par jour")}</h2><div class="kpis">
      ${k("Métabolisme de base (BMR)", kc(b.mb), T("Ce que ton corps dépense au repos complet."))}
      ${k("Dépense quotidienne (TDEE)", kc(b.maint), T("Repos, journée et séances : de quoi garder ton poids."))}
      ${k("Objectif calorique", kc(b.kcal), b.kcal === b.maint ? T("Pareil que ta dépense.") : F(b.kcal > b.maint ? "{0} kcal de plus que ta dépense." : "{0} kcal de moins que ta dépense.", num(Math.abs(b.kcal - b.maint))))}</div>
      <div class="kpis">${k("Protéines", gr(b.prot), kc(b.prot * 4))}${k("Glucides", gr(b.glu), kc(b.glu * 4))}${k("Lipides", gr(b.lip), kc(b.lip * 9))}${k("Fibres", gr(b.fib), T("au minimum"))}${k("Eau", F("{0} L", fmtNum(b.eau / 1000)), T("à boire, plus un demi-litre les jours de séance ou s'il fait chaud"))}</div>
      <p class="note">${T("C'est une estimation : ton poids sur 2 à 3 semaines dira si elle est juste.")}</p>
      <button class="btn sm ghost" data-nu="infos">${T("Mes infos")}</button>${suiviHtml(b)}` : appelInfos()}
   </section>
   <section class="wrap sec"><h2>${T("Mes conseils")}</h2>
    <p class="mute">${T("Pour ton objectif")}</p><div class="grid">${tips(window.NUTRI_TIPS[b?.note ? "forme" : g] || window.NUTRI_TIPS.forme)}</div>
    <p class="mute" style="margin-top:16px">${T("Pour tout le monde")}</p><div class="grid">${tips(window.NUTRI_TIPS.tous)}</div>
    <p class="note" style="margin-top:16px">${T("Ces conseils sont généraux. En cas de grossesse, diabète, maladie des reins ou du cœur, ou de trouble alimentaire, demande l'avis d'un médecin ou d'un diététicien.")}</p>
   </section>`;
}
const semChips = lun => { const c = lundi(today()); return chip(lun === c, "sem", c, "Cette semaine") + chip(lun !== c, "sem", jourPlus(c, 7), "Semaine prochaine"); };
function vPlats() {
  const g = nutGoal(), o = OBJ[prof().objectif], b = besoins(), n = nut(), slots = REPAS[nbRepas()], ds = jourSel(), ids = menuDe(ds), pr = portions(ids, slots, b?.kcal), lun = lundi(ds);
  const tot = pr.filter(Boolean).reduce((a, x) => ({kcal: a.kcal + x.kcal, prot: a.prot + x.prot, glu: a.glu + x.glu, lip: a.lip + x.lip}), {kcal: 0, prot: 0, glu: 0, lip: 0});
  const ty = S.nutT || "p", fl = S.nutF || "", FLT = {"": () => true, prot: x => BASE[x.id].pp >= 25, vite: x => x.min <= 15 && !x.repos, eco: x => x.eco};
  const lib = PLATS.filter(x => x.t === ty && permis(x) && pratique(x) && FLT[fl](x)).sort((a, z) => convient(z, g) - convient(a, g));
  return `<section class="wrap sec">${b ? "" : appelInfos()}
    <div class="chips">${semChips(lun)}</div>
    <div class="days" style="margin-bottom:16px">${Array.from({length: 7}, (_, i) => { const d = jourPlus(lun, i); return `<button class="${d === ds ? "on" : ""} ${d === today() ? "nauj" : ""}" data-nu="jour" data-v="${d}" aria-pressed="${d === ds}">${esc(parseDay(d).toLocaleDateString(LOC(), {weekday: "short"}))}<br>${parseDay(d).getDate()}</button>`; }).join("")}</div>
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">${ds === today() ? T("Mes plats du jour") : esc(parseDay(ds).toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</h2><button class="btn sm" data-nu="new">${T("Nouveau menu")}</button></div>
    ${ids.some(Boolean) ? `<div class="grid">${ids.map((id, i) => id ? platCarte(id, pr[i], i, slots) : `<div class="empty"><b>${T(slotNom(slots, i))}</b><br>${T("Aucun plat ne correspond à tous ces choix. Retire un filtre.")}</div>`).join("")}</div>
     <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><b>${T("Total du menu")}</b><b>${kc(tot.kcal)}</b></div>${mbar(tot)}${mleg(tot)}${b ? `<p class="note">${F("Objectif : {0}", kc(b.kcal) + " · " + F("{0} g de protéines", b.prot))}</p>` : ""}</div>` : `<div class="empty">${T("Aucun plat ne correspond à tous ces choix. Retire un filtre.")}</div>`}
    <details class="hist" style="margin-top:14px" id="nutCh" ${S.nutOpen ? "open" : ""}><summary><b>${T("Mes choix alimentaires")}</b><span class="tag">${n.sans.length + !!n.vite + !!n.eco}</span></summary>
     <p class="small"><b>${T("Je ne mange pas")}</b></p><div class="seg">${Object.entries(SANS).map(([k, l]) => chip(n.sans.includes(k), "sans", k, l)).join("")}</div>
     <p class="small" style="margin-top:14px"><b>${T("Je préfère")}</b></p><div class="seg">${chip(n.vite, "flag", "vite", "15 min maximum")}${chip(n.eco, "flag", "eco", "Petit budget")}</div>
     <p class="small" style="margin-top:14px"><b>${T("Repas par jour")}</b></p><div class="seg">${[3, 4, 5].map(r => chip(nbRepas() === r, "repas", r, String(r))).join("")}</div>
     <p class="note">${T("En cas d'allergie, vérifie toujours les étiquettes : l'app ne connaît pas les marques ni les traces.")}</p></details>
    <button class="btn wide ghost" style="margin-top:14px" data-nu="onglet" data-v="courses">${T("Voir la liste de courses")}</button>
   </section>
   <section class="wrap sec"><h2>${T("Tous les plats")}</h2>
    <div class="chips">${[["m", "Matin"], ["p", "Repas"], ["c", "Collations"]].map(([k, l]) => chip(ty === k, "type", k, l)).join("")}</div>
    <div class="chips" style="margin-top:8px">${[["", "Tous"], ["prot", "Riche en protéines"], ["vite", "Rapide"], ["eco", "Petit budget"]].map(([k, l]) => chip(fl === k, "filtre", k, l)).join("")}</div>
    <div class="list" style="margin-top:12px">${lib.map(x => `<button class="pick nlib" data-nu="plat" data-id="${x.id}"><span style="flex:1"><b>${esc(L3(x.n))}</b><br><span class="mute small">${kc(BASE[x.id].kcal)} · ${F("{0} g de protéines", Math.round(BASE[x.id].prot))} · ${temps(x)}</span><span class="ntags">${o && !b?.note && convient(x, g) ? `<span class="tag">${T("Conseillé pour ton objectif")}</span>` : ""}${puces(x).map(t => `<span class="tag g">${T(t)}</span>`).join("")}</span></span><span aria-hidden="true" class="chev">›</span></button>`).join("") || `<div class="empty">${T("Aucun plat ne correspond à tous ces choix. Retire un filtre.")}</div>`}</div>
   </section>`;
}
const cocheDe = lun => { const n = nut(); if (n.coche?.k !== lun) n.coche = {k: lun, l: []}; return n.coche.l; };
function vCourses() {
  const lun = lundi(jourSel()), c = courses(lun), ok = cocheDe(lun), n = nut();
  return `<section class="wrap sec"><div class="chips">${semChips(lun)}</div>
    <p class="mute">${F("Pour {0} jours de menus. Les quantités suivent tes plats et tes portions.", c.jours)}</p>
    <div class="row"><b class="small">${T("Personnes")}</b>${[1, 2, 3, 4].map(p => chip((n.pers || 1) === p, "pers", p, String(p))).join("")}</div>
    ${c.r.map(r => `<h3 style="margin:20px 0 8px">${T(r.nom)}</h3><div class="ncourse">${r.l.map(x => `<label class="${ok.includes(x.k) ? "ok" : ""}"><input type="checkbox" data-nucoche="${x.k}" ${ok.includes(x.k) ? "checked" : ""}><span>${esc(L3(ALI[x.k][0]))}</span><b><bdi>${qteCourse(x)}</bdi></b></label>`).join("")}</div>`).join("") || `<div class="empty">${T("Aucun plat ne correspond à tous ces choix. Retire un filtre.")}</div>`}
    <p class="note">${T("Poids crus ou secs, conserves égouttées. Regarde d'abord ce que tu as déjà, et ajoute sel, épices et herbes.")}</p>
    <div class="row"><button class="btn" data-nu="partage">${T("Envoyer la liste")}</button>${ok.length ? `<button class="btn ghost" data-nu="decoche">${T("Tout décocher")}</button>` : ""}</div></section>`;
}
async function partager() {
  const lun = lundi(jourSel()), ok = cocheDe(lun), txt = T("Liste de courses") + "\n" + courses(lun).r.map(r => ({...r, l: r.l.filter(x => !ok.includes(x.k))})).filter(r => r.l.length).map(r => "\n" + T(r.nom) + "\n" + r.l.map(x => "- " + L3(ALI[x.k][0]) + " : " + qteCourse(x)).join("\n")).join("\n");
  if (navigator.share) { try { return await navigator.share({text: txt}); } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(txt); toast(T("Liste copiée")); } catch { toast(T("Impossible d'envoyer la liste depuis ce navigateur")); }
}
const facteur = (id, part, b) => b ? Math.max(.4, Math.min(2.4, b.kcal * part / BASE[id].kcal)) : 1;
function platSheet(id, i) {
  const p = PLAT[id], b = besoins(), slots = REPAS[nbRepas()], ids = menuDe(jourSel());
  if (i === undefined) { i = ids.includes(id) ? ids.indexOf(id) : slots.findIndex(s => s[0] === p.t); if (i < 0) i = undefined; }
  const dans = i !== undefined && ids[i] === id;
  const x = dans ? portions(ids, slots, b?.kcal)[i] : portion(p, i !== undefined ? facteur(id, slots[i][1], b) : 1);
  openSheet(`<h2 class="ttl">${esc(L3(p.n))}</h2><p class="mute">${kc(x.kcal)} · ${temps(p)}${p.eco ? " · " + T("Petit budget") : ""}</p>
    ${mbar(x)}${mleg(x)}<p class="note">${T("Fibres")} ${gr(x.fib)}</p><div class="ntags">${puces(p).map(t => `<span class="tag g">${T(t)}</span>`).join("")}</div>
    <h3 style="margin-top:16px">${T("Ingrédients pour ta portion")}</h3><ul class="ning">${x.q.map(([a, g]) => `<li><span>${esc(L3(ALI[a][0]))}</span><b><bdi>${quant(a, g)}</bdi></b></li>`).join("")}</ul>
    <p class="note">${T("Poids crus ou secs, sauf mention contraire. Sel, épices et herbes à ton goût.")}</p>
    <h3 style="margin-top:16px">${T("Préparation")}</h3><ol class="steps">${p.s.map(s => `<li>${esc(L3(s))}</li>`).join("")}</ol>
    ${dans || i === undefined ? "" : `<div class="list">${slots.map((s, k) => s[0] === p.t && ids[k] !== id ? `<button class="btn wide ghost" data-nu="put" data-id="${id}" data-i="${k}">${T("Mettre dans mon menu")} : ${T(slotNom(slots, k))}</button>` : "").join("")}</div>`}
    <button class="btn wide" style="margin-top:10px" data-nu="j-plat" data-id="${id}" data-i="${i ?? ""}">${T("Je l'ai mangé : ajouter au journal")}</button>`);
  S.nutPort = {id, x};
}
function infosSheet() {
  const p = prof(), n = nut(), kg = S.poids.at(-1)?.kg, opt = (l, cur) => l.map(([v, t]) => `<option value="${v}" ${cur === v ? "selected" : ""}>${T(t)}</option>`).join("");
  const num = (id, l, v, u) => `<label><b>${T(l)}</b><span class="unitf"><input class="f" id="${id}" inputmode="decimal" required value="${esc(v || "")}"><i>${u}</i></span></label>`;
  openSheet(`<h2 class="ttl">${T("Mes infos")}</h2><form id="nutF" class="list" style="margin-top:12px">
    ${num("nKg", "Poids", kg ? roundU(kg) : "", UN)}${num("nCm", "Taille", p.taille, "cm")}${num("nAge", "Âge", p.age, T("ans"))}
    <label><b>${T("Sexe (pour le calcul)")}</b><select class="f" id="nSexe">${opt([["", "Non précisé"], ["h", "Homme"], ["f", "Femme"]], n.sexe || "")}</select></label>
    <label><b>${T("En dehors de la salle, tu es")}</b><select class="f" id="nAct">${opt(Object.entries(ACT).map(([k, a]) => [k, a[0]]), n.act || "assis")}</select></label>
    <button class="btn">${T("Enregistrer")}</button></form>`);
}

const nutRefresh = () => { saveLocal(); const y = scrollY; render(); scrollTo(0, y); };
const JR = window.NUTRITION_JOURNAL({$, S, T, F, LANG, LOC, esc, uid, today, parseDay, fmtNum, prof, put, del, current, openSheet, closeSheet, toast, nut, besoins, nutRefresh, L3, ALI, PLAT, REPAS, nbRepas, slotNom, portions, menuDe, jourPlus, kc, gr, mbar, mleg, appelInfos, comp: d => COMP.carte(d)});
const COMP = window.COMPLEMENTS({$, S, T, F, LOC, esc, uid, today, parseDay, prof, put, del, openSheet, closeSheet, toast, besoins, nutRefresh, L3, jourPlus, journal: () => JR});
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-nu]"); if (!t) return;
  const d = t.dataset, n = nut(), i = d.i === undefined || d.i === "" ? undefined : +d.i;
  if (d.nu.startsWith("j-")) return JR.clic(d.nu.slice(2), d, i);
  if ($("#nutCh")) S.nutOpen = $("#nutCh").open;
  switch (d.nu) {
    case "onglet": S.nutV = d.v; nutRefresh(); return scrollTo(0, 0);
    case "infos": return infosSheet();
    case "plat": return platSheet(d.id, i);
    case "sem": S.nutJ = d.v === lundi(today()) ? today() : d.v; return nutRefresh();
    case "jour": S.nutJ = d.v; return nutRefresh();
    case "new": { const ids = menuDe(jourSel()), aut = semaine(lundi(jourSel())).filter(x => x !== ids); ids.splice(0, ids.length, ...tirer(compte([...aut, ids]))); return nutRefresh(); }
    case "type": S.nutT = d.v; return nutRefresh();
    case "filtre": S.nutF = d.v; return nutRefresh();
    case "sans": n.sans = n.sans.includes(d.v) ? n.sans.filter(x => x !== d.v) : [...n.sans, d.v]; return nutRefresh();
    case "flag": n[d.v] = !n[d.v]; return nutRefresh();
    case "repas": n.repas = +d.v; return nutRefresh();
    case "pers": n.pers = +d.v; return nutRefresh();
    case "decoche": cocheDe(lundi(jourSel())).length = 0; return nutRefresh();
    case "partage": return void partager();
    case "adj": n.adj = {g: nutGoal(), kcal: +d.v, date: today()}; nutRefresh(); return toast(T("Calories mises à jour"));
    case "adj0": delete n.adj; return nutRefresh();
    case "put": menuDe(jourSel())[i] = d.id; closeSheet(); nutRefresh(); return toast(T("Ajouté à ton menu du jour"));
    case "swap": {
      const ids = menuDe(jourSel()), l = candidats(REPAS[nbRepas()][i][0], nutGoal()).map(p => p.id), k = l.indexOf(ids[i]);
      const s = [...l.slice(k + 1), ...l.slice(0, Math.max(0, k))].find(id => !ids.includes(id));
      if (!s) return toast(T("Aucun plat ne correspond à tous ces choix. Retire un filtre."));
      ids[i] = s; return nutRefresh();
    }
  }
});
document.addEventListener("change", ev => {
  const k = ev.target.dataset?.nucoche; if (!k) return;
  const l = cocheDe(lundi(jourSel())), i = l.indexOf(k); i < 0 ? l.push(k) : l.splice(i, 1); nutRefresh();
});
document.addEventListener("submit", ev => {
  // L'objectif peut être changé depuis cet écran : app.js l'enregistre, on redessine derrière sa fenêtre.
  if (ev.target.id === "objF" && current() === "nutrition") return void setTimeout(nutRefresh, 0);
  if (ev.target.id !== "nutF") return; ev.preventDefault();
  const v = id => parseFloat($("#" + id).value.replace(",", ".")), kg = fromU(v("nKg")), taille = v("nCm"), age = v("nAge");
  if (!(kg >= 30 && kg <= 300 && taille >= 120 && taille <= 230 && age >= 12 && age <= 100)) return toast(T("Vérifie ton poids, ta taille et ton âge."));
  const p = {...prof(), id: "profil", taille, age}; put("profil", p); S.profil = [p];
  if (Math.abs(kg - (S.poids.at(-1)?.kg || 0)) > .05) { put("poids", {id: uid(), date: today(), kg}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); }
  const n = nut(); n.sexe = $("#nSexe").value; n.act = $("#nAct").value;
  closeSheet(); nutRefresh();
});

// Pour le coach : besoins, total noté aujourd'hui et idées de plats (3 au hasard parmi ceux qui conviennent le mieux).
function idees(t, o) {
  const l = candidats(t, nutGoal()), f = l.filter(p => (!o.prot || BASE[p.id].pp >= 25) && (!o.vite || p.min <= 15 && !p.repos) && (!o.eco || p.eco)), src = [...(f.length ? f : l)];
  if (o.kcal > 0) src.sort((a, b) => Math.max(0, BASE[a.id].kcal - o.kcal) - Math.max(0, BASE[b.id].kcal - o.kcal));
  const top = src.slice(0, 8), r = []; while (top.length && r.length < 3) r.push(top.splice(Math.floor(Math.random() * top.length), 1)[0]);
  // Même portion que dans la fiche du plat.
  const slots = REPAS[nbRepas()], b = besoins(), ids = menuDe(jourSel()), part = slots.find(s => s[0] === t)?.[1];
  return r.map(p => { const k = ids.indexOf(p.id), x = k >= 0 ? portions(ids, slots, b?.kcal)[k] : portion(p, part ? facteur(p.id, part, b) : 1); return {id: p.id, nom: L3(p.n), kcal: Math.round(x.kcal / 10) * 10, prot: x.prot, min: p.min}; });
}
// L'eau est notée ici ou dans Récupération : un seul compteur, dans le journal.
return {view: vNutrition, home: nutHome, eau: {get: JR.eauDe, but: d => JR.eauBut(besoins(), d), add: JR.boire}, coach: {besoins, mange: () => JR.mange(today()), idees}, complements: COMP.vue};
};
