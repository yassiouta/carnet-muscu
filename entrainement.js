// Entraînement avancé : volume par muscle, semaine de décharge, séance par muscles, types de séries,
// exercices perso et modification d'une séance enregistrée. app.js fournit l'état et les outils (ctx).
// Les boutons de ce fichier portent data-en="action" (et data-v), les champs data-eni.
window.ENTRAINEMENT = ctx => {
const {$, S, T, F, W, UL, UN, KG, esc, uid, today, parseDay, fmtNum, fmtDate, fromU, toU, roundU, prof, put, del, saveLocal, saveActive, render, current, openSheet, closeSheet, confirmBox, toast, name, choix, ph, okEx, histOf, isPdc, simIds, GRP, BY, EX, MUS, EQ, FR, MUSCLES, ALTS, LVLSUBS, DUREE_MAX, tune, weekStart, rerenderWo, openPicker, builder, newWorkout, itemOf} = ctx;
const num = v => parseFloat(String(v ?? "").replace(",", ".")) || 0;
const isW = x => x.t === "w", isD = x => x.t === "d";
const keepY = fn => { const y = scrollY; fn(); scrollTo(0, y); };

// ---------- Volume par muscle ----------
// Séries par semaine visées (fiches du guide). « sec » : muscle surtout travaillé indirectement, pas d'alerte.
const CIBLE = {pectoraux: [10, 20], dos: [12, 20], epaules: [10, 20], biceps: [8, 14], triceps: [8, 14], quadriceps: [10, 20], ischios: [8, 16], fessiers: [8, 16], mollets: [8, 16], abdos: [6, 12], trapezes: [6, 12, "sec"], lombaires: [3, 6, "sec"], avantbras: [4, 10, "sec"]};
const DB2M = {chest: "pectoraux", lats: "dos", "middle back": "dos", shoulders: "epaules", biceps: "biceps", triceps: "triceps", quadriceps: "quadriceps", hamstrings: "ischios", glutes: "fessiers", abductors: "fessiers", adductors: "fessiers", calves: "mollets", abdominals: "abdos", traps: "trapezes", "lower back": "lombaires", forearms: "avantbras"};
const mNom = id => T(MUSCLES.find(m => m.id === id)?.nom || id);
// Un débutant progresse avec moins de séries : le minimum est abaissé.
const cibleM = id => { const [lo, hi] = CIBLE[id]; return [prof().niveau === "Débutant" ? Math.round(lo * .6) : lo, hi]; };
// Muscle principal = 1 série, muscle secondaire = une demie. Dropset = une demie, échauffement = 0.
function volume(days) {
  const from = parseDay(today()); from.setDate(from.getDate() - days + 1);
  const v = Object.fromEntries(Object.keys(CIBLE).map(k => [k, 0])), list = S.seances.filter(s => parseDay(s.date) >= from);
  for (const s of list) for (const e of s.exos) {
    const b = BY[e.id]; if (!b || b.c === "stretching" || b.c === "cardio") continue;
    const n = e.sets.reduce((a, x) => a + (!x.ok || isW(x) ? 0 : isD(x) ? .5 : 1), 0), part = {};
    b.s.forEach(m => { if (DB2M[m]) part[DB2M[m]] = .5; }); b.p.forEach(m => { if (DB2M[m]) part[DB2M[m]] = 1; });
    for (const k in part) v[k] += n * part[k];
  }
  // Moyenne par semaine, sans pénaliser quelqu'un qui vient de commencer.
  const first = S.seances.length ? S.seances.reduce((a, s) => s.date < a ? s.date : a, S.seances[0].date) : today();
  const age = Math.round((parseDay(today()) - parseDay(first)) / 864e5) + 1, w = Math.max(1, Math.min(days, age) / 7);
  for (const k in v) v[k] = Math.round(v[k] / w * 2) / 2;
  return {v, n: list.length};
}
const statut = (id, v) => { const [lo, hi] = cibleM(id); return !v ? "zero" : v < lo ? "bas" : v > hi ? "haut" : "ok"; };
const STAT = {zero: "Pas travaillé", bas: "Trop peu", ok: "Bien", haut: "Beaucoup"};
// Muscles oubliés sur 2 semaines, du plus en retard au moins en retard. Rien pendant une décharge ou avec moins de 3 séances.
function oublies() {
  if (dlOn()) return [];
  const {v, n} = volume(14); if (n < 3) return [];
  return Object.keys(CIBLE).filter(k => !CIBLE[k][2] && v[k] < cibleM(k)[0]).map(k => ({k, v: v[k], lo: cibleM(k)[0]})).sort((a, b) => a.v / a.lo - b.v / b.lo);
}
function volHtml() {
  const days = S.volD || 14, {v, n} = volume(days), ob = oublies();
  return `<section class="wrap sec" id="volM"><h2>${T("Volume par muscle")}</h2><p class="mute small">${T("Séries validées par semaine. Le muscle principal compte pour 1 série, un muscle secondaire pour une demie. Les échauffements ne comptent pas, un dropset compte pour une demie.")}</p>
   <div class="seg" style="margin-bottom:12px">${[[7, "7 jours"], [14, "2 semaines"], [28, "4 semaines"]].map(([d, l]) => `<button class="chip ${d === days ? "on" : ""}" data-en="vold" data-v="${d}">${T(l)}</button>`).join("")}</div>
   ${n ? `${ob.length ? oubliHtml(ob) : ""}<div class="card vols">${Object.keys(CIBLE).map(k => { const [lo, hi] = cibleM(k), st = CIBLE[k][2] && v[k] < lo ? "sec" : statut(k, v[k]), mx = Math.max(hi * 1.25, v[k]); return `<button class="vol ${st}" data-en="mus" data-v="${k}"><span class="vl"><b>${esc(mNom(k))}</b><span><b><bdi>${fmtNum(v[k])}</bdi></b> <span class="mute">/ <bdi>${lo}–${hi}</bdi></span> <span class="vs">${T(st === "sec" ? "Indirect" : STAT[st])}</span></span></span><span class="vb"><i class="vz" style="inset-inline-start:${lo / mx * 100}%;width:${(hi - lo) / mx * 100}%"></i><i class="vf" style="width:${v[k] / mx * 100}%"></i></span></button>`; }).join("")}</div>
   <p class="note">${T("La zone claire montre le volume conseillé pour ton niveau. Touche un muscle pour ouvrir son guide.")}</p>` : `<div class="empty">${T("Aucune séance sur cette période.")}</div>`}</section>`;
}
function oubliHtml(ob) {
  return `<div class="card soft"><b>${T("Muscles à ne pas oublier")}</b><p class="small">${T("Séries par semaine, sur le minimum conseillé :")} ${ob.slice(0, 4).map(x => `${esc(mNom(x.k))} <b style="white-space:nowrap" dir="ltr">${fmtNum(x.v)} / ${x.lo}</b>`).join(" · ")}${ob.length > 4 ? " · " + F("et {0} autres", ob.length - 4) : ""}</p><button class="btn sm" data-en="genob">${T("Créer une séance pour ces muscles")}</button></div>`;
}

// ---------- Semaine de décharge ----------
const dlOn = () => { const s = S.prefs.dl; if (!s) return false; const k = Math.round((parseDay(today()) - parseDay(s)) / 864e5); return k >= 0 && k < 7; };
const dlEvery = () => S.prefs.dlEvery ?? ({"Débutant": 8, "Avancé": 5})[prof().niveau] ?? 6;
// Semaines complètes d'entraînement d'affilée. Une semaine sans séance ou une décharge remet le compte à zéro.
function weeksOn() {
  const ws = weekStart(), has = i => { const a = new Date(ws); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); return S.seances.filter(s => { const d = parseDay(s.date); return d >= a && d < b; }); };
  if (has(0).some(s => s.dl)) return 0;
  let k = 0; for (let i = 1; i < 60; i++) { const l = has(i); if (!l.length || l.some(s => s.dl)) break; k++; }
  return k;
}
// Exercices dont les deux dernières séances sont au moins 5 % sous le niveau d'avant.
function enBaisse() {
  const lim = new Date(); lim.setDate(lim.getDate() - 14);
  return [...new Set(S.seances.slice(0, 12).flatMap(s => s.exos.map(e => e.id)))].filter(id => {
    const h = histOf(id).filter(x => !x.dl); if (h.length < 4 || !h[0].best || parseDay(h[0].date) < lim) return false;
    const ref = Math.max(...h.slice(2, 5).map(x => x.rm)) * .95; return h[0].rm < ref && h[1].rm < ref;
  });
}
function dlWhy() {
  if (dlOn() || !dlEvery() || S.active || (S.prefs.dlSnooze || "") > today()) return "";
  const k = weeksOn(), b = enBaisse();
  if (k >= dlEvery()) return F("Tu t'entraînes depuis {0} semaines d'affilée.", k);
  return b.length >= 3 && k >= 3 ? F("Tes charges baissent sur {0} exercices : c'est souvent un signe de fatigue.", b.length) : "";
}
const DLTXT = "Pendant 7 jours, tes séances ont deux fois moins de séries et des charges réduites de 10 %. Tu récupères, puis tu repars de tes charges habituelles.";
function dlCard() {
  if (dlOn()) { const f = parseDay(S.prefs.dl); f.setDate(f.getDate() + 6); return `<div class="card soft"><h3>${T("Semaine de décharge en cours")}</h3><p class="small">${F("Jusqu'au {0} : moins de séries et des charges plus légères. Garde de la marge, ne va pas à l'échec.", esc(fmtDate(today(f))))}</p><button class="btn sm ghost" data-en="dlstop">${T("Arrêter la décharge")}</button></div>`; }
  const why = dlWhy(); if (!why) return "";
  return `<div class="card soft"><h3>${T("Semaine de décharge conseillée")}</h3><p class="small">${esc(why)} ${T(DLTXT)}</p><div class="row"><button class="btn sm" data-en="dlgo">${T("Commencer la décharge")}</button><button class="btn sm ghost" data-en="dlnon">${T("Me le rappeler dans une semaine")}</button></div></div>`;
}
function dlSettings() {
  return `<div class="card set"><h3>${T("Semaine de décharge")}</h3><p class="small">${T(DLTXT)}</p>
    <label><b>${T("Me la conseiller")}</b></label><div class="seg">${[4, 5, 6, 8].map(v => `<button class="chip ${dlEvery() === v ? "on" : ""}" data-en="dlev" data-v="${v}">${F("Toutes les {0} semaines", v)}</button>`).join("")}<button class="chip ${dlEvery() === 0 ? "on" : ""}" data-en="dlev" data-v="0">${T("Jamais")}</button></div>
    <p class="note">${F("Semaines d'entraînement d'affilée : {0}", weeksOn())}</p>
    <button class="btn sm ${dlOn() ? "ghost" : ""}" data-en="${dlOn() ? "dlstop" : "dlgo"}">${T(dlOn() ? "Arrêter la décharge" : "Commencer la décharge")}</button></div>`;
}
function home() {
  const ob = S.active ? [] : oublies(), dl = dlCard(); if (!dl && !ob.length) return "";
  return `<section class="wrap" style="padding-top:8px">${dl}${ob.length ? oubliHtml(ob) : ""}</section>`;
}

// ---------- Séance par muscles ----------
// Pour chaque muscle, les cibles dans l'ordre (libellés des groupes d'alternatives, ou identifiants d'exercices).
const PLAN = {pectoraux: ["Milieu des pecs", "Haut des pecs", "Pecs en isolation (écarté)", "Bas des pecs"], dos: ["Dos : largeur (tirage vertical)", "Dos : épaisseur (rowing)", "Dos : grand dorsal en isolation"], epaules: ["Épaules : développé", "Épaules : côté (largeur)", "Arrière d'épaule"], biceps: ["Biceps", "Biceps en étirement", "Biceps et avant-bras (marteau)"], triceps: ["Triceps à la poulie", "Triceps chef long (bras en haut)", "Triceps lourd"], quadriceps: ["Quadriceps : squat", "Quadriceps : machine", "Quadriceps en isolation", "Jambes : unilatéral (fentes)"], ischios: ["Ischios : charnière de hanche", "Ischios : leg curl"], fessiers: ["Fessiers", "Jambes : unilatéral (fentes)"], mollets: ["Mollets", "=Seated_Calf_Raise"], abdos: ["Abdominaux", "Gainage"], trapezes: ["Trapèzes"], lombaires: ["=Hyperextensions_Back_Extensions"], avantbras: ["=Palms-Up_Barbell_Wrist_Curl_Over_A_Bench", "=Reverse_Barbell_Curl"]};
const ORDRE = ["quadriceps", "pectoraux", "dos", "ischios", "fessiers", "epaules", "trapezes", "triceps", "biceps", "mollets", "lombaires", "avantbras", "abdos"];
let GEN = null;
function genItems(mus, n) {
  const p = prof(), used = new Set(), by = {}, ms = ORDRE.filter(m => mus.includes(m)); let left = Math.max(n, ms.length);
  const pickFor = lab => {
    const id0 = lab[0] === "=" ? lab.slice(1) : ALTS.find(a => a[0] === lab)?.[1][0]; if (!BY[id0]) return null;
    const own = choix(id0), l = own !== id0 ? [own] : p.niveau === "Débutant" ? [LVLSUBS[id0], id0] : [id0];
    return [...l, ...(GRP[id0]?.ids || []), ...simIds(id0, true).slice(1).filter(x => FR[x]), ...simIds(id0, true).slice(1)].find(x => x && !used.has(x) && okEx(x, p) && BY[x].p[0] === BY[id0].p[0]);
  };
  for (let r = 0; r < 4 && left > 0; r++) for (const m of ms) { if (left <= 0) break; const lab = PLAN[m][r], id = lab && pickFor(lab); if (id) { used.add(id); (by[m] = by[m] || []).push(id); left--; } }
  // Mouvements de base d'abord, puis isolation.
  const ids = ms.flatMap(m => by[m] || []); ids.sort((a, b) => (BY[b].m === "compound") - (BY[a].m === "compound"));
  return ids.map((id, i) => tune(id, isPdc(id) ? (/Plank/.test(id) ? "3×45 s" : "3×max") : BY[id].m === "compound" ? "3×8–10" : "3×10–15", i, {...p, prio: []}));
}
function genSheet() {
  const n = GEN.n;
  openSheet(`<h2 class="ttl">${T("Séance par muscles")}</h2><p class="mute">${T("Choisis les muscles à travailler. L'app prépare la séance selon ton niveau, ton objectif et ton matériel, puis tu la modifies.")}</p>
   <div class="seg" style="margin:14px 0">${Object.keys(CIBLE).map(k => `<button class="chip ${GEN.m.includes(k) ? "on" : ""}" data-en="genm" data-v="${k}" aria-pressed="${GEN.m.includes(k)}">${esc(mNom(k))}</button>`).join("")}</div>
   <b>${T("Nombre d'exercices")}</b><div class="seg">${[3, 4, 5, 6, 7, 8].map(k => `<button class="chip ${k === n ? "on" : ""}" data-en="genn" data-v="${k}">${k}</button>`).join("")}</div>
   <button class="btn wide" data-en="gengo" style="margin-top:18px" ${GEN.m.length ? "" : "disabled"}>${T("Préparer la séance")}</button>`);
}
const openGen = m => { GEN = {m, n: DUREE_MAX[prof().duree] || 5}; genSheet(); };

// ---------- Types de séries (séance en cours) ----------
const WPC = [[], [[.6, 6]], [[.5, 8], [.75, 4]], [[.5, 8], [.7, 5], [.85, 2]]];
const wuSets = n => (WPC[n] || [...WPC[3], ...Array(n - 3).fill([.85, 2])]).map(([pc, r]) => ({kg: "", reps: "", ok: false, t: "w", pc, ph: {kg: "", reps: r}}));
const dropSet = (k, reps) => ({kg: "", reps: "", ok: false, t: "d", pc: Math.round(.8 ** (k + 1) * 100) / 100, ph: {kg: "", reps: reps || ""}});
// Arrondi à une charge qui existe à la salle.
const rnd = v => { const st = v < 20 ? 1 : UL ? 5 : 2.5; return Math.round(v / st) * st; };
// Charge proposée pour un échauffement (selon la 1re série de travail) ou un dropset (selon la dernière).
function phKg(e, s) {
  if (!s.pc) return s.ph?.kg || "";
  const l = e.sets.filter(x => !x.t), r = num((isW(s) ? l[0] : l.at(-1))?.kg); return r ? String(rnd(r * s.pc)) : "";
}
const reposDe = id => S.prefs.reposEx?.[id] || S.prefs.repos;
const mmss = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const reposSel = (id, attr = "") => `<select class="f rs" data-eni="repos" data-id="${esc(id)}" ${attr} aria-label="${T("Temps de repos de cet exercice")}"><option value="">${T("Repos")} ${mmss(S.prefs.repos)}</option>${[30, 45, 60, 90, 120, 150, 180, 240, 300].map(s => `<option value="${s}" ${S.prefs.reposEx?.[id] === s ? "selected" : ""}>${T("Repos")} ${mmss(s)} ★</option>`).join("")}</select>`;
// Bornes du superset qui contient l'exercice i (e.ss = enchaîné avec le suivant).
function ssOf(l, i) { let a = i, b = i; while (a > 0 && l[a - 1].ss) a--; while (b < l.length - 1 && l[b].ss) b++; return [a, b]; }
// Que faire après une série validée : temps de repos (0 = enchaîner) et message.
function apresSerie(l, i, j) {
  const e = l[i], s = e.sets[j], nx = e.sets[j + 1], r = reposDe(e.id);
  if (nx && isD(nx) && !nx.ok) return {r: 0, msg: T("Dropset : baisse la charge et enchaîne")};
  if (isW(s)) return {r: Math.min(60, r)};
  const [a, b] = ssOf(l, i);
  for (let k = i + 1; k <= b; k++) if (l[k].sets.some(x => !x.ok && !isW(x))) return {r: 0, msg: F("Superset : enchaîne avec {0}", name(l[k].id)), go: k};
  return a !== b && l.slice(a, b + 1).some(x => x.sets.some(y => !y.ok && !isW(y))) ? {r, go: l.findIndex((x, k) => k >= a && k <= b && x.sets.some(y => !y.ok && !isW(y)))} : {r};
}

// ---------- Exercices perso ----------
let FRM = null;
function register() {
  for (let i = EX().length - 1; i >= 0; i--) if (EX()[i].perso) EX().splice(i, 1);
  S.exos.forEach(e => { BY[e.id] = e; if (!e.off) EX().push(e); });
}
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(T(n))}</option>`).join("");
function exForm(id, from) {
  const e = id ? BY[id] : null;
  FRM = {id: id || "perso_" + uid(), from, photo: e?.photo || "", s: [...(e?.s || [])], isNew: !e};
  openSheet(`<h2 class="ttl">${T(e ? "Modifier mon exercice" : "Créer mon exercice")}</h2><form class="list" id="xF" style="margin-top:12px">
    <label><b>${T("Nom de l'exercice")}</b><input class="f" id="xN" maxlength="80" value="${esc(e?.n || from?.q || "")}" placeholder="${T("Ex : Tirage machine convergente")}"></label>
    <div class="two"><label><b>${T("Muscle principal")}</b><select class="f" id="xM">${opts(MUS, e?.p[0] || from?.m || "chest")}</select></label>
    <label><b>${T("Matériel")}</b><select class="f" id="xQ">${opts(EQ, e?.q || "machine")}</select></label></div>
    <label><b>${T("Type de mouvement")}</b><select class="f" id="xT"><option value="compound" ${e?.m === "compound" ? "selected" : ""}>${T("Polyarticulaire")} (${T("plusieurs muscles")})</option><option value="isolation" ${e?.m === "isolation" ? "selected" : ""}>${T("Isolation")} (${T("un seul muscle")})</option></select></label>
    <div><b class="small">${T("Muscles secondaires (facultatif)")}</b><div class="seg">${Object.entries(MUS).map(([k, n]) => `<button type="button" class="chip" data-en="xs" data-v="${esc(k)}" aria-pressed="${FRM.s.includes(k)}">${esc(T(n))}</button>`).join("")}</div></div>
    <label><b>${T("Notes ou réglages (facultatif)")}</b><textarea class="f" id="xI" rows="3" placeholder="${T("Ex : siège cran 4, prise neutre")}" style="padding:12px">${esc((e?.i || []).join("\n"))}</textarea></label>
    <div><b class="small">${T("Photo (facultatif)")}</b><div class="row" style="margin-top:6px"><span id="xP">${photoPrev()}</span><label class="btn sm ghost" style="cursor:pointer">${T("Choisir une photo")}<input type="file" accept="image/*" data-eni="photo" hidden></label></div></div>
    <button class="btn wide">${T("Enregistrer")}</button></form>`);
  markS();
}
const photoPrev = () => FRM.photo ? `<span class="row"><img src="${esc(FRM.photo)}" alt="" style="width:96px;height:64px;object-fit:cover;border-radius:8px"><button type="button" class="x" data-en="xpdel" aria-label="${T("Supprimer")}">×</button></span>` : "";
const markS = () => $("#sheetIn").querySelectorAll('[data-en="xs"]').forEach(b => { const on = FRM.s.includes(b.dataset.v); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
// Photo réduite à 480 px (environ 30 Ko) : la place sur le téléphone est limitée.
async function readPhoto(file) {
  try {
    const url = URL.createObjectURL(file), im = new Image(); await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
    const k = Math.min(1, 480 / im.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    FRM.photo = c.toDataURL("image/jpeg", .72); const p = $("#xP"); if (p) p.innerHTML = photoPrev();
  } catch { toast(T("Photo illisible")); }
}
function saveEx() {
  const n = $("#xN").value.trim(); if (!n) { toast(T("Donne un nom à l'exercice")); return $("#xN").focus(); }
  const p = $("#xM").value, e = {id: FRM.id, n, perso: true, f: "", l: "", m: $("#xT").value, q: $("#xQ").value, p: [p], s: FRM.s.filter(x => x !== p), i: $("#xI").value.split("\n").map(x => x.trim()).filter(Boolean), c: "strength", k: 0};
  if (FRM.photo) e.photo = FRM.photo;
  // Mémoire du téléphone pleine : on garde l'exercice sans sa photo.
  let full = false;
  if (e.photo) try { localStorage.setItem("cm:essai", JSON.stringify(e)); } catch { full = true; delete e.photo; }
  localStorage.removeItem("cm:essai");
  put("exos", e); register();
  toast(T(full ? "Mémoire pleine : exercice enregistré sans photo" : "Exercice enregistré"));
  const from = FRM.from; FRM = null;
  if (from?.picker) return ctx.backToPicker(e.id);
  closeSheet(); render();
}
// Un exercice déjà utilisé est seulement masqué, pour que l'historique garde son nom.
function delEx(id) {
  const used = [...S.seances.flatMap(s => s.exos.map(e => e.id)), ...S.programmes.flatMap(p => p.exos.map(x => x[0])), ...Object.values(S.prefs.perso || {}).flatMap(l => l.map(x => x[0])), ...(S.active?.exos || []).map(e => e.id)].includes(id);
  for (const k in S.prefs.choix || {}) if (S.prefs.choix[k] === id) delete S.prefs.choix[k];
  if (used) put("exos", {...BY[id], off: true}); else { del("exos", id); delete BY[id]; }
  saveLocal(); register(); render(); toast(T("Exercice supprimé"));
}
const exBtns = id => BY[id]?.perso && !BY[id].off ? `<div class="row" style="margin:10px 0"><span class="tag">${T("Mon exercice")}</span><button class="btn sm ghost" data-en="xedit" data-v="${esc(id)}">${T("Modifier")}</button><button class="btn sm ghost" data-en="xdel" data-v="${esc(id)}">${T("Supprimer")}</button></div>` : "";

// ---------- Modifier une séance enregistrée ----------
let EDT = null;
function editOpen(id) {
  const s = S.seances.find(x => x.id === id); if (!s) return;
  EDT = {id, nom: T(s.nom), nom0: T(s.nom), date: s.date, min: s.fin && s.debut ? Math.max(1, Math.round((s.fin - s.debut) / 60000)) : "", notes: s.notes || "", exos: s.exos.map(e => ({id: e.id, ss: e.ss, sets: e.sets.filter(x => x.ok).map(x => ({kg: +x.kg ? String(roundU(+x.kg)) : "", kg0: +x.kg || 0, reps: String(x.reps), t: x.t}))}))};
  EDT.min0 = EDT.min; editSheet();
}
function editSheet(keep) {
  const y = keep ? $("#sheetIn").scrollTop : 0;
  openSheet(`<h2 class="ttl">${T("Modifier la séance")}</h2><div class="list" style="margin-top:12px">
   <label><b>${T("Nom de la séance")}</b><input class="f" data-eni="enom" value="${esc(EDT.nom)}"></label>
   <div class="two" style="grid-template-columns:1fr 1fr"><label><b>${T("Date")}</b><input class="f" type="date" data-eni="edate" max="${today()}" value="${esc(EDT.date)}"></label><label><b>${T("Durée (min)")}</b><input class="f" inputmode="numeric" data-eni="emin" value="${esc(EDT.min)}"></label></div>
   ${EDT.exos.map((e, i) => `<div class="wex"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${esc(name(e.id))}</b><button class="x" data-en="ermex" data-v="${i}" aria-label="${T("Retirer l'exercice")}">×</button></div>
     <table class="sets"><thead><tr><th>${T("Série")}</th><th>${esc(ctx.UT(isPdc(e.id) ? "Lest (kg)" : "Charge (kg)"))}</th><th>${T("Reps")}</th><th></th></tr></thead><tbody>${e.sets.map((x, j) => `<tr><td>${typeBtn(e.sets, j, `data-en="etype" data-v="${i}-${j}"`)}</td><td><input inputmode="decimal" data-eni="ekg" data-v="${i}-${j}" value="${esc(x.kg)}" placeholder="0" aria-label="${F("Charge série {0}", j + 1)}"></td><td><input inputmode="numeric" data-eni="ereps" data-v="${i}-${j}" value="${esc(x.reps)}" aria-label="${F("Répétitions série {0}", j + 1)}"></td><td><button class="x" data-en="ermset" data-v="${i}-${j}" aria-label="${T("Supprimer la série")}">×</button></td></tr>`).join("")}</tbody></table>
     <button class="btn sm ghost" style="margin-top:8px" data-en="eadd" data-v="${i}">${T("+ Série")}</button></div>`).join("")}
   <button class="btn dark wide" data-en="eaddex">${T("+ Ajouter un exercice")}</button>
   <textarea class="f" data-eni="enotes" rows="2" style="padding:12px" placeholder="${T("Notes sur la séance (forme, sensations…)")}">${esc(EDT.notes)}</textarea>
   <button class="btn wide" data-en="esave">${T("Enregistrer les modifications")}</button></div>`);
  $("#sheetIn").scrollTop = y;
}
function editAdd(ids) { ids.forEach(id => EDT.exos.push({id, sets: [{kg: "", kg0: 0, reps: "10"}]})); editSheet(); $("#sheetIn").scrollTop = 1e6; }
function editSave() {
  const old = S.seances.find(x => x.id === EDT.id); if (!old) return closeSheet();
  if (!/^\d{4}-\d\d-\d\d$/.test(EDT.date) || EDT.date > today()) return toast(T("Indique une date valide"));
  const exos = EDT.exos.map(e => { const o = {id: e.id, sets: e.sets.filter(x => num(x.reps) > 0).map(x => {
    // Charge non touchée : on garde la valeur exacte en kg, sans arrondi d'unité.
    const kg = x.kg === (x.kg0 ? String(roundU(x.kg0)) : "") ? x.kg0 : fromU(num(x.kg)), r = {kg, reps: Math.round(num(x.reps)), ok: true}; if (x.t) r.t = x.t; return r; })}; if (e.ss) o.ss = true; return o; }).filter(e => e.sets.length);
  if (!exos.length) return toast(T("Garde au moins une série avec des répétitions"));
  const s = {...old, nom: EDT.nom === EDT.nom0 ? old.nom : EDT.nom.trim() || old.nom, date: EDT.date, notes: EDT.notes, exos};
  if (EDT.date !== old.date || String(EDT.min) !== String(EDT.min0)) {
    const h = new Date(old.debut || Date.now()), d = parseDay(EDT.date); d.setHours(h.getHours(), h.getMinutes(), h.getSeconds());
    const dur = String(EDT.min) !== String(EDT.min0) ? Math.max(0, num(EDT.min)) * 60000 : old.fin && old.debut ? old.fin - old.debut : 0;
    s.debut = EDT.date !== old.date ? d.getTime() : old.debut; s.fin = s.debut + dur;
  }
  put("seances", s); S.seances.sort((x, y) => (y.date + y.debut).localeCompare(x.date + x.debut)); saveLocal();
  EDT = null; closeSheet(); keepY(render); toast(T("Séance modifiée"));
}

// Bouton du type de série : numéro (normale), É (échauffement) ou D (dropset). Chaque appui passe au type suivant.
const TYP = {w: ["É", "Échauffement"], d: ["D", "Dropset"]};
function typeBtn(sets, j, attr) {
  const s = sets[j], n = sets.slice(0, j + 1).filter(x => !x.t).length;
  return `<button class="styp ${s.t || ""}" ${attr} aria-label="${s.t ? T(TYP[s.t][1]) : F("Série {0}", n)}. ${T("Changer le type")}">${s.t ? T(TYP[s.t][0]) : n}</button>`;
}
const nextType = s => { if (!s.t) s.t = "w"; else if (s.t === "w") s.t = "d"; else delete s.t; delete s.pc; };

// ---------- Événements ----------
const go = (fn) => S.active ? confirmBox("Une séance est déjà en cours. La remplacer ?", fn, "Remplacer") : fn();
const wo = () => { saveActive(); rerenderWo(); };
const ACT = {
  vold: v => { S.volD = +v; keepY(render); }, mus: v => { S.muscle = v; location.hash = "#muscles"; },
  genob: () => openGen(oublies().slice(0, 4).map(x => x.k)), gen: () => openGen([]),
  genm: v => { GEN.m = GEN.m.includes(v) ? GEN.m.filter(x => x !== v) : [...GEN.m, v]; const y = $("#sheetIn").scrollTop; genSheet(); $("#sheetIn").scrollTop = y; },
  genn: v => { GEN.n = +v; const y = $("#sheetIn").scrollTop; genSheet(); $("#sheetIn").scrollTop = y; },
  gengo: () => { const ex = genItems(GEN.m, GEN.n); if (!ex.length) return toast(T("Aucun exercice trouvé."));
    const vides = GEN.m.filter(m => !ex.some(x => BY[x[0]].p.concat(BY[x[0]].s).some(k => DB2M[k] === m))); if (vides.length) toast(F("Pas d'exercice adapté à ton matériel pour : {0}", vides.map(mNom).join(", "))); ctx.setBuilder({id: uid(), nom: GEN.m.length > 3 ? T("Ma séance") : ORDRE.filter(m => GEN.m.includes(m)).map(mNom).join(" + "), exos: ex}); builder(); },
  dlgo: () => { S.prefs.dl = today(); delete S.prefs.dlSnooze; saveLocal(); keepY(render); toast(T("Décharge commencée pour 7 jours")); },
  dlstop: () => { delete S.prefs.dl; saveLocal(); keepY(render); },
  dlnon: () => { const d = new Date(); d.setDate(d.getDate() + 7); S.prefs.dlSnooze = today(d); saveLocal(); keepY(render); },
  dlev: v => { S.prefs.dlEvery = +v; saveLocal(); keepY(render); },
  type: v => { const [i, j] = v.split("-").map(Number); nextType(S.active.exos[i].sets[j]); wo(); },
  addw: v => { const e = S.active.exos[+v], n = e.sets.filter(isW).length, done = e.sets.filter(x => isW(x) && x.ok); e.sets = [...done, ...wuSets(n ? n + 1 : 2).slice(done.length), ...e.sets.filter(x => !isW(x))]; wo(); },
  addd: v => { const e = S.active.exos[+v]; e.sets.push(dropSet(e.sets.filter(isD).length, e.sets.filter(x => !x.t).at(-1)?.reps)); wo(); },
  ss: v => { const e = S.active.exos[+v]; if (e.ss) delete e.ss; else e.ss = true; wo(); },
  bopt: v => { const [k, i] = v.split("-"), it = ctx.getBuilder().exos[+i], o = {...it[2]}; if (o[k]) delete o[k]; else o[k] = k === "w" ? 2 : 1; it.length = 2; if (Object.keys(o).length) it.push(o); const y = $("#sheetIn").scrollTop; builder(); $("#sheetIn").scrollTop = y; },
  bgo: () => { const b = ctx.getBuilder(); if (!b.exos.length) return toast(T("Ajoute au moins un exercice")); const saved = S.programmes.find(p => p.id === b.id); go(() => { if (saved) put("programmes", {id: b.id, nom: b.nom.trim() || saved.nom, exos: b.exos}); ctx.setBuilder(null); closeSheet(); newWorkout(b.nom.trim() || T("Ma séance"), b.exos, null, saved ? b.id : null); }); },
  xnew: () => exForm(null, null), xpick: () => exForm(null, ctx.pickerState()),
  xedit: v => exForm(v), xdel: v => confirmBox("Supprimer cet exercice ? Tes séances passées le gardent.", () => delEx(v), "Supprimer"),
  xs: v => { FRM.s = FRM.s.includes(v) ? FRM.s.filter(x => x !== v) : [...FRM.s, v]; markS(); }, xpdel: () => { FRM.photo = ""; $("#xP").innerHTML = ""; },
  edit: v => editOpen(v), eaddex: () => ctx.pick("edit"), esave: editSave,
  ermex: v => { EDT.exos.splice(+v, 1); if (EDT.exos[+v - 1]) delete EDT.exos[+v - 1].ss; editSheet(true); },
  eadd: v => { const l = EDT.exos[+v].sets, x = l.at(-1); l.push({kg: x?.kg || "", kg0: x?.kg0 || 0, reps: x?.reps || "10"}); editSheet(true); },
  ermset: v => { const [i, j] = v.split("-").map(Number); EDT.exos[i].sets.splice(j, 1); editSheet(true); },
  etype: v => { const [i, j] = v.split("-").map(Number); nextType(EDT.exos[i].sets[j]); editSheet(true); }
};
document.addEventListener("click", ev => { const t = ev.target.closest("[data-en]"); if (t) { ev.preventDefault(); ACT[t.dataset.en]?.(t.dataset.v); } });
document.addEventListener("input", ev => {
  const t = ev.target, k = t.dataset.eni, v = t.value; if (!k) return;
  if (k === "enom") EDT.nom = v; if (k === "edate") EDT.date = v; if (k === "emin") EDT.min = v; if (k === "enotes") EDT.notes = v;
  if (k === "ekg" || k === "ereps") { const [i, j] = t.dataset.v.split("-").map(Number); EDT.exos[i].sets[j][k === "ekg" ? "kg" : "reps"] = v.replace(",", "."); }
});
document.addEventListener("change", ev => {
  const t = ev.target, k = t.dataset.eni;
  if (k === "photo" && t.files?.[0]) readPhoto(t.files[0]);
  if (k === "repos") { S.prefs.reposEx = {...S.prefs.reposEx}; if (t.value) S.prefs.reposEx[t.dataset.id] = +t.value; else delete S.prefs.reposEx[t.dataset.id]; saveLocal(); if (current() === "seance" && $("#sheet").hidden) rerenderWo(); }
});
document.addEventListener("submit", ev => { if (ev.target.id === "xF") { ev.preventDefault(); saveEx(); } });

return {home, volHtml, dlOn, dlSettings, register, exBtns, editAdd, typeBtn, wuSets, dropSet, phKg, rnd, reposDe, reposSel, ssOf, apresSerie, CIBLE, mNom, cibleM, volume, oublies, weeksOn, dlEvery, dlWhy, genItems};
};
