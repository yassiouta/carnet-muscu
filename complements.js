// Écran Compléments : fiches, liste perso et suivi des prises. Textes et chiffres : complements-data.js.
//
// S.nutri (partagé avec le journal, donc inclus dans la sauvegarde) contient aussi :
//   {id: "s-…", t: "s", k, n, q, u, fois, quand, jours, caf, jr, note, depuis}   un complément de la liste (k : clé de COMPL, ou "" si perso ; depuis : date d'ajout)
//   {id: "sp-2026-12-22", t: "sp", d, p: [{i, s, k, n, q, u, caf}]}      les prises d'un jour
// La prise copie le nom et la dose : l'historique ne change pas si le complément est modifié ou retiré.
// Une whey comptée dans le journal y a une entrée avec le même i que la prise, pour pouvoir l'annuler.
window.COMPLEMENTS = ({$, S, T, F, LOC, esc, uid, today, parseDay, prof, put, del, openSheet, closeSheet, toast, besoins, nutRefresh, L3, jourPlus, journal}) => {
const C = window.COMPL, FICHES = window.COMPL_FICHES, SRC = window.COMPL_SRC;
const QUAND = {libre: "N'importe quand", matin: "Matin", midi: "Midi", soir: "Soir", avant: "Avant la séance", apres: "Après la séance", coucher: "Au coucher"};
const JOURS = {tous: "Tous les jours", seance: "Jours d'entraînement", besoin: "De temps en temps"};
const UNITES = ["g", "mg", "µg", "ml", "gélule", "dose", "goutte"];
const nb = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0; };
const mineur = () => prof().age < 18;
const liste = () => S.nutri.filter(x => x.t === "s").sort((a, b) => a.id < b.id ? -1 : 1);
const fiche = id => S.nutri.find(x => x.id === id);
const nom = x => C[x.k] ? L3(C[x.k].n) : x.n;
const dose = x => `${x.q >= 1000 ? x.q.toLocaleString(LOC()) : fmtNum2(x.q)} ${T(x.u)}`;
const fmtNum2 = v => v.toLocaleString(LOC(), {maximumFractionDigits: 2});

// ---- Prises ----
const jour = d => fiche("sp-" + d) || {id: "sp-" + d, t: "sp", d, p: []};
const nbPrises = (x, d) => jour(d).p.filter(p => p.s === x.id).length;
const entraine = d => S.seances.some(s => s.date === d) || (S.prefs.joursSem || []).includes((parseDay(d).getDay() + 6) % 7);
const prevu = (x, d) => x.jours === "tous" || x.jours === "seance" && entraine(d);
function prendre(x, d) {
  const j = jour(d), i = uid();
  j.p.push({i, s: x.id, k: x.k, n: x.n, q: x.q, u: x.u, ...(x.caf ? {caf: x.caf} : {})}); put("nutri", j);
  if (x.jr && C[x.k]?.journal) journal().ajouter(d, C[x.k].journal, x.q, i, {matin: "m", midi: "d", soir: "s"}[x.quand] || "c");
}
function annuler(x, d) {
  const j = jour(d), k = j.p.findLastIndex(p => p.s === x.id); if (k < 0) return;
  const [p] = j.p.splice(k, 1); j.p.length ? put("nutri", j) : del("nutri", j.id);
  journal().retirer(d, p.i);
}

// ---- Limites ----
// Quantité dans l'unité de la limite. null si l'unité ne se convertit pas (gélules, doses).
const MG = {g: 1000, mg: 1, "µg": .001};
function enUnite(q, u, mu, k) {
  if (u === mu) return q;
  if (u === "UI") return k === "vitd" && mu === "µg" ? q / 40 : null;
  return MG[u] && MG[mu] ? q * MG[u] / MG[mu] : null;
}
const texteTrop = k => L3(C[k].trop || window.COMPL_LIMITE);
const caf = p => p.k === "cafeine" ? enUnite(p.q, p.u, "mg") || 0 : p.caf || 0;
// Dépassements pour une liste de prises d'une même journée : [clé, …].
function depasse(prises) {
  const tot = {}, r = new Set();
  for (const p of prises) {
    const m = C[p.k]?.max; if (!m || p.k === "cafeine") continue;
    tot[p.k] = (tot[p.k] || 0) + (enUnite(p.q, p.u, m.mu, p.k) || 0);
    if (tot[p.k] > m.jour * 1.0001) r.add(p.k);
  }
  const c = prises.map(caf), m = C.cafeine.max;
  if (c.some(v => v > m.prise) || c.reduce((a, v) => a + v, 0) > m.jour) r.add("cafeine");
  return [...r];
}
const alertes = l => l.map(k => `<p class="calert" role="status"><b>${esc(L3(C[k].n))}</b> ${esc(texteTrop(k))}</p>`).join("");

// ---- Affichage ----
function ligne(x, d) {
  const n = nbPrises(x, d), libre = x.jours === "besoin", fini = !libre && n >= x.fois, pv = prevu(x, d) || libre;
  return `<div class="cligne ${pv || n ? "" : "off"}"><button class="nopen" data-co="modif" data-id="${esc(x.id)}"><b>${esc(nom(x))}</b><br><span class="mute small"><bdi>${esc(dose(x))}</bdi> · ${T(QUAND[x.quand])}${x.fois > 1 && !libre ? " · " + F("{0} fois par jour", x.fois) : ""}${pv ? "" : " · " + T("Pas prévu ce jour-là")}</span></button>
    ${n && (libre || x.fois > 1) ? `<button class="cmoins" data-co="moins" data-id="${esc(x.id)}" data-d="${d}" aria-label="${T("Annuler une prise")} : ${esc(nom(x))}">−</button>` : ""}${n && !fini || x.fois > 1 && !libre ? `<span class="small"><bdi>${libre ? n : F("{0} sur {1}", n, x.fois)}</bdi></span>` : ""}
    <button class="ccoche ${fini ? "on" : ""}" data-co="${fini ? "moins" : "plus"}" data-id="${esc(x.id)}" data-d="${d}" aria-pressed="${fini}" aria-label="${T(fini ? "Annuler une prise" : "Noter une prise")} : ${esc(nom(x))}">${fini ? "✓" : "+"}</button></div>`;
}
function lignes(d) {
  const l = liste(), p = jour(d).p, c = p.reduce((a, x) => a + caf(x), 0);
  return l.filter(x => prevu(x, d)).concat(l.filter(x => !prevu(x, d))).map(x => ligne(x, d)).join("") + (c ? `<p class="note">${F("Caféine notée : {0} mg", c.toLocaleString(LOC()))}</p>` : "") + alertes(depasse(p));
}
// Carte affichée dans le journal alimentaire, pour le jour choisi.
const carte = d => `<div class="card ncomp"><div class="row" style="justify-content:space-between"><h3>${T("Compléments")}</h3><a class="btn sm ghost" href="#complements">${T(liste().length ? "Voir et gérer" : "Fiches")}</a></div>${liste().length ? lignes(d) : `<p class="mute small" style="margin:6px 0 0">${T("Fiches, doses et suivi de tes prises")}</p>`}</div>`;

const avis = () => `<div class="card soft"><h3>${T("Avant de commencer")}</h3><ul class="cpts">
  ${["Demande l'avis d'un médecin ou d'un pharmacien si tu es enceinte, si tu allaites, si tu as une maladie (cœur, reins, foie, troubles psychiques) ou si tu prends des médicaments.", "Moins de 18 ans : l'Anses déconseille les compléments pour sportifs.", "Évite de cumuler plusieurs produits. En compétition, un produit contaminé peut rendre un contrôle antidopage positif : cherche la mention « NF EN 17444 » sur l'emballage.", "Arrête et consulte si tu as des palpitations, un malaise ou une réaction inhabituelle."].map(t => `<li>${T(t)}</li>`).join("")}</ul>${sources(["anses", "norme"])}</div>`;
const sources = l => `<p class="note csrc">${T("Sources")} : ${l.map(k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener"><bdi>${esc(SRC[k][0])}</bdi></a>`).join(" · ")}</p>`;
const MINEUR = "Tu as moins de 18 ans : l'app ne te propose pas de dose. Parle de tout complément avec un médecin et tes parents. Des repas complets suffisent pour progresser.";

function semaineHtml() {
  const l = liste(), js = Array.from({length: 7}, (_, i) => jourPlus(today(), i - 6)); if (!l.length) return "";
  const lettre = d => esc(parseDay(d).toLocaleDateString(LOC(), {weekday: "narrow"}));
  return `<section class="wrap sec"><h2>${T("7 derniers jours")}</h2><div class="card">${l.map(x => {
    const v = js.map(d => { const n = nbPrises(x, d); return {d, n, ok: x.jours === "besoin" ? n > 0 : n >= x.fois, pv: prevu(x, d) && d >= (x.depuis || d)}; }), pv = v.filter(y => y.pv), ok = v.filter(y => y.ok).length;
    return `<div class="csem"><div class="row" style="justify-content:space-between"><b>${esc(nom(x))}</b><span class="mute small">${x.jours === "besoin" || !pv.length ? F("Jours pris : {0}", ok) : F("Jours pris : {0} sur {1}", pv.filter(y => y.ok).length, pv.length)}</span></div>
     <div class="cpoints">${v.map(y => `<span class="${y.ok ? "ok" : y.n ? "mi" : y.pv ? "" : "non"}" role="img" aria-label="${esc(parseDay(y.d).toLocaleDateString(LOC(), {weekday: "long"}))} : ${T(y.n ? "Pris" : "Pas pris")}">${lettre(y.d)}</span>`).join("")}</div></div>`; }).join("")}</div></section>`;
}
function histHtml() {
  const js = S.nutri.filter(x => x.t === "sp" && x.p.length).sort((a, b) => b.d.localeCompare(a.d)), max = S.coH || 7;
  if (!js.length) return "";
  return `<section class="wrap sec"><h2>${T("Historique")}</h2><div class="card">${js.slice(0, max).map(j => {
    const g = new Map(); for (const p of j.p) { const k = nom(p) + "|" + dose(p); g.set(k, {p, n: (g.get(k)?.n || 0) + 1}); }
    return `<div class="chist"><b>${esc(parseDay(j.d).toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</b><span class="mute small">${[...g.values()].map(({p, n}) => `${esc(nom(p))} <bdi>${n > 1 ? n + " × " : ""}${esc(dose(p))}</bdi>`).join(" · ")}</span></div>`; }).join("")}</div>
    ${js.length > max ? `<button class="btn ghost wide" style="margin-top:10px" data-co="hist">${T("Voir plus de jours")}</button>` : ""}</section>`;
}
function vue() {
  return `<section class="band nband"><div class="wrap"><p style="margin:0 0 8px"><a href="#nutrition" style="color:inherit"><span class="chev">‹</span> ${T("Nutrition")}</a></p><h1>${T("Compléments alimentaires")}</h1><p class="mute">${T("Ils passent après l'entraînement, les repas et le sommeil. Aucun n'est obligatoire.")}</p></div></section>
   <section class="wrap sec">${mineur() ? `<div class="card soft">${T(MINEUR)}</div>` : ""}
    <div class="row" style="justify-content:space-between"><h2>${T("Mes compléments")}</h2><button class="btn sm" data-co="perso">${T("+ Autre complément")}</button></div>
    ${liste().length ? `<div class="card ncomp"><b class="small">${T("Aujourd'hui")}</b>${lignes(today())}</div>` : `<div class="empty">${T("Ta liste est vide. Ajoute ce que tu prends, puis coche tes prises chaque jour.")}</div>`}</section>
   ${semaineHtml()}
   <section class="wrap sec"><h2>${T("Fiches")}</h2>${avis()}<div class="list">${FICHES.map(f => `<button class="pick nlib" data-co="fiche" data-id="${f.id}"><span style="flex:1"><b>${esc(L3(f.n))}</b><br><span class="mute small">${esc(L3(f.r))}</span><span class="ntags"><span class="tag ${f.ok ? "" : "g"}">${esc(L3(f.niv))}</span></span></span><span aria-hidden="true" class="chev">›</span></button>`).join("")}</div></section>
   ${histHtml()}`;
}

// Repère calculé avec le poids de la personne, toujours sous les limites de sécurité.
function pourToi(f) {
  const kg = S.poids.at(-1)?.kg; if (!(kg >= 30 && kg <= 300) || mineur()) return "";
  const b = besoins(), r = [];
  if (f.id === "whey") r.push(F("environ {0} g de protéines par prise", Math.round(Math.max(20, Math.min(40, kg * .25)))));
  if (f.id === "whey" && b) r.push(F("{0} g de protéines par jour en tout, repas compris", b.prot));
  if (f.id === "cafeine") r.push(F("{0} mg avant la séance au maximum", Math.min(200, Math.floor(kg * 3 / 10) * 10)));
  return r.length ? `<p class="cpt">${F("Pour toi : {0}", r.join(" · "))}</p>` : "";
}
function ficheSheet(id) {
  const f = FICHES.find(x => x.id === id), min = mineur(), pts = l => `<ul class="cpts">${l.map(t => `<li>${esc(L3(t))}</li>`).join("")}</ul>`, deja = k => liste().some(x => x.k === k);
  const ks = f.k.filter(k => !(min && C[k].adulte));
  openSheet(`<h2 class="ttl">${esc(L3(f.n))}</h2><p class="mute">${esc(L3(f.r))}</p><span class="tag ${f.ok ? "" : "g"}">${esc(L3(f.niv))}</span>
    <h3 class="ch">${T("Doses usuelles")}</h3>${min ? `<div class="card soft">${T(MINEUR)}</div>` : `${pts(f.dose)}${f.table ? `<div class="ctab">${f.table.map(k => `<div><b>${esc(L3(C[k].n))}</b><span>${C[k].ref ? `<i>${T("Besoin")}</i> ${esc(L3(C[k].ref))}<br>` : ""}<i>${T("Limite")}</i> ${esc(L3(C[k].lim))}</span></div>`).join("")}</div>` : ""}${pourToi(f)}<p class="note">${T("Doses pour un adulte en bonne santé.")}</p>`}
    <h3 class="ch">${T("Bénéfices")}</h3>${pts(f.bien)}<h3 class="ch">${T("Limites")}</h3>${pts(f.limites)}
    <div class="card soft"><h3>${T("Précautions")}</h3>${pts(f.prec)}<p class="small">${T("Demande l'avis d'un médecin ou d'un pharmacien si tu es enceinte, si tu allaites, si tu as une maladie (cœur, reins, foie, troubles psychiques) ou si tu prends des médicaments.")} ${T("Moins de 18 ans : l'Anses déconseille les compléments pour sportifs.")}</p></div>
    ${ks.length ? `<div class="row" style="margin:14px 0">${ks.length === 1 && f.k.length === 1 ? `<button class="btn wide" data-co="ajout" data-k="${ks[0]}">${T(deja(ks[0]) ? "Déjà dans ta liste" : "Ajouter à ma liste")}</button>` : ks.map(k => `<button class="btn sm ${deja(k) ? "ghost" : ""}" data-co="ajout" data-k="${k}">${deja(k) ? "✓ " + esc(L3(C[k].n)) : F("Ajouter : {0}", esc(L3(C[k].n)))}</button>`).join("")}</div>` : ""}
    <h3 class="ch">${T("Sources")}</h3><ul class="cpts csrc">${f.s.map(k => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener"><bdi>${esc(SRC[k][0])}</bdi></a></li>`).join("")}</ul><p class="note">${T("Les liens s'ouvrent sur internet.")}</p>`);
}

// ---- Formulaire ----
let FORM = null;
function formSheet(x) {
  FORM = x; const c = C[x.k], us = [...new Set([...(c ? c.u : UNITES), x.u])], f = c && FICHES.find(y => y.k.includes(x.k));
  const opt = (o, cur) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${T(l)}</option>`).join("");
  openSheet(`<h2 class="ttl">${c ? esc(L3(c.n)) : T(fiche(x.id) ? "Modifier le complément" : "Nouveau complément")}</h2>${c?.aide && !mineur() ? `<p class="mute small">${esc(L3(c.aide))}</p>` : ""}${mineur() ? `<div class="card soft">${T(MINEUR)}</div>` : ""}
    <form id="cpF" class="list" style="margin-top:12px">${c ? "" : `<label><b>${T("Nom")}</b><input class="f" id="coN" maxlength="60" value="${esc(x.n || "")}"></label>`}
    <div class="two ndeux"><label><b>${T("Quantité par prise")}</b><input class="f" id="cpQ" inputmode="decimal" value="${esc(x.q || "")}"></label>
    <label><b>${T("Unité")}</b><select class="f" id="coU">${us.map(u => `<option value="${u}" ${u === x.u ? "selected" : ""}>${T(u)}</option>`).join("")}</select></label>
    <label><b>${T("Prises par jour")}</b><select class="f" id="coFois">${[1, 2, 3, 4].map(n => `<option ${n === x.fois ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label><b>${T("Moment")}</b><select class="f" id="coM">${opt(QUAND, x.quand)}</select></label></div>
    <label><b>${T("Quels jours")}</b><select class="f" id="coJ">${opt(JOURS, x.jours)}</select></label>
    ${c ? "" : `<label><b>${T("Caféine par prise, en mg (facultatif)")}</b><input class="f" id="coC" inputmode="decimal" value="${esc(x.caf || "")}"></label><p class="note" style="margin:0">${T("Pour un booster ou un brûleur de graisse, recopie la caféine de l'étiquette : l'app l'ajoute à ton total.")}</p>`}
    ${c?.journal ? `<label class="ccase"><input type="checkbox" id="coJr" ${x.jr ? "checked" : ""}><span>${T("Compter dans mon journal alimentaire")}</span></label>` : ""}
    <label><b>${T("Note (facultatif)")}</b><input class="f" id="coT" maxlength="200" value="${esc(x.note || "")}"></label>
    <div id="coA"></div><button class="btn wide">${T("Enregistrer")}</button></form>
    <div class="row" style="margin-top:10px">${f ? `<button class="btn sm ghost" data-co="fiche" data-id="${f.id}">${T("Voir la fiche complète")}</button>` : ""}${fiche(x.id) ? `<button class="btn sm ghost" data-co="retirer" data-id="${esc(x.id)}">${T("Retirer de ma liste")}</button>` : ""}</div>`);
  alerteForm();
}
function lire() {
  const c = C[FORM.k], x = {...FORM, t: "s", n: c ? c.n[0] : $("#coN").value.trim(), q: Math.round(nb($("#cpQ").value) * 100) / 100, u: $("#coU").value, fois: +$("#coFois").value, quand: $("#coM").value, jours: $("#coJ").value, note: $("#coT").value.trim(), caf: c ? 0 : Math.max(0, nb($("#coC").value)), jr: !!$("#coJr")?.checked};
  delete x._local; return x;
}
// Prévient dès la saisie si la dose prévue, avec le reste de la liste, dépasse une limite.
function alerteForm() {
  const z = $("#coA"); if (!z) return;
  const x = lire(), rep = y => Array(y.jours === "besoin" ? 1 : y.fois).fill(y), l = depasse([...liste().filter(y => y.id !== x.id), x].flatMap(rep)).filter(k => k === x.k || k === "cafeine" && x.caf);
  z.innerHTML = alertes(l) + (caf(x) && ["soir", "coucher"].includes(x.quand) ? `<p class="calert" role="status">${T("Le soir, la caféine risque de gêner ton sommeil.")}</p>` : "");
}
const nouveau = k => { const c = C[k]; return {id: "s-" + uid(), t: "s", k: k || "", n: "", q: c?.q || "", u: c ? c.u[0] : "dose", fois: 1, quand: c?.quand || "libre", jours: c?.jours || "tous", jr: !!c?.journal, note: "", depuis: today()}; };

document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-co]"); if (!t) return;
  const d = t.dataset, x = d.id && fiche(d.id);
  switch (d.co) {
    case "fiche": return ficheSheet(d.id);
    case "ajout": return formSheet(liste().find(y => y.k === d.k) || nouveau(d.k));
    case "perso": return formSheet(nouveau(""));
    case "modif": return x && formSheet({...x});
    case "plus": if (!x) return; prendre(x, d.d); nutRefresh(); return toast(F("Prise notée : {0}", nom(x)));
    case "moins": if (!x) return; annuler(x, d.d); return nutRefresh();
    case "retirer": del("nutri", d.id); closeSheet(); nutRefresh(); return toast(T("Retiré de ta liste. L'historique est gardé."));
    case "hist": S.coH = (S.coH || 7) + 14; return nutRefresh();
  }
});
document.addEventListener("input", ev => { if (ev.target.closest?.("#cpF")) alerteForm(); });
document.addEventListener("submit", ev => {
  if (ev.target.id !== "cpF") return; ev.preventDefault();
  const x = lire();
  if (!x.n) return toast(T("Donne un nom au complément"));
  if (!(x.q > 0 && x.q <= 100000)) return toast(T("Indique une quantité"));
  put("nutri", x); closeSheet(); nutRefresh(); toast(T("Complément enregistré"));
});

return {vue, carte};
};
