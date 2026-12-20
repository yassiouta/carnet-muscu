{
// ---------- Libellés ----------
const MUS = {abdominals:"Abdominaux",abductors:"Abducteurs",adductors:"Adducteurs",biceps:"Biceps",calves:"Mollets",chest:"Pectoraux",forearms:"Avant-bras",glutes:"Fessiers",hamstrings:"Ischio-jambiers",lats:"Grand dorsal","lower back":"Lombaires","middle back":"Milieu du dos",neck:"Cou",quadriceps:"Quadriceps",shoulders:"Épaules",traps:"Trapèzes",triceps:"Triceps"};
const EQ = {"body only":"Poids du corps",barbell:"Barre",other:"Autre",dumbbell:"Haltères",cable:"Poulie",machine:"Machine",kettlebells:"Kettlebell",bands:"Élastiques","medicine ball":"Médecine-ball","exercise ball":"Swiss ball","foam roll":"Rouleau","e-z curl bar":"Barre EZ"};
const LVL = {beginner:"Débutant",intermediate:"Intermédiaire",expert:"Expert"};
const CAT = {warmup:"Échauffement",strength:"Musculation",stretching:"Étirement",plyometrics:"Pliométrie",powerlifting:"Force athlétique","olympic weightlifting":"Haltérophilie",cardio:"Cardio",strongman:"Strongman"};
const MUSCLES = window.MUSCLES, SPLITS = window.SPLITS, CONSEILS = window.CONSEILS, OBJ = window.OBJECTIFS;
// ---------- Langues ----------
let LANG = (() => { try { return JSON.parse(localStorage.getItem("cm:prefs") || "{}").lang || "fr"; } catch { return "fr"; } })();
const LOC = () => ({fr: "fr-FR", en: "en-GB", ar: "ar-u-nu-latn"})[LANG];
const T = s => (LANG === "fr" ? s : window.I18N?.[LANG]?.[s]) || s;
const F = (s, ...a) => T(s).replace(/\{(\d)\}/g, (_, i) => a[i]);
const LBL = (o, k) => T(o[k] ?? "") ;

// ---------- Utilitaires ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, "0");
const today = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtDate = s => parseDay(s).toLocaleDateString(LOC(), {weekday: "short", day: "numeric", month: "short"});
const fmtNum = n => (Math.round(n * 10) / 10).toLocaleString(LOC());
const e1rm = (kg, r) => r > 0 ? kg * (1 + Math.min(r, 15) / 30) : 0;
const store = {
  get(k, d) { try { const v = localStorage.getItem("cm:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("cm:" + k, JSON.stringify(v)); } catch {} }
};
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2200); }

// ---------- État ----------
let EX = [], BY = {};
const FR = {}, TECH = {};
Object.assign(FR, window.FRX || {});
MUSCLES.forEach(m => m.exos.forEach(x => { FR[x.id] = x.fr; TECH[x.id] = {...x, muscle: m.nom}; }));
const GRP = {}; (window.ALTS || []).forEach(([lab, ids]) => ids.forEach(id => { if (!GRP[id]) GRP[id] = {lab, ids}; }));
const WU = new Set((window.ECHAUF?.blocs || []).flatMap(b => b[3]));
function wuHtml(inSheet) {
  const W = window.ECHAUF; if (!W) return "";
  return `<div class="card wu"><h2 style="margin:0 0 6px">${T("Routine d'échauffement conseillée")}</h2><p class="mute small">${esc(T(W.intro))}</p>
    ${W.blocs.map(([t, d, txt, ids]) => `<div style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(T(t))}</h3><span class="tag">${esc(T(d))}</span></div><p class="small" style="margin:6px 0">${esc(T(txt))}</p>
      ${ids.length ? `<p class="mute small">${T("Au choix :")} ${ids.map(id => `<a href="#" data-open="${esc(id)}"><bdi>${esc(name(id))}</bdi></a>`).join(" · ")}</p>` : ""}</div>`).join("")}
    ${inSheet ? "" : `<p class="note" style="margin-top:12px">${T("Les exercices de la routine sont affichés ci-dessous, avec leurs photos.")}</p>`}</div>`;
}
const choix = id => S.prefs.choix?.[id] || id;
const EQC = {machine: "Machine", cable: "Poulie", "body only": "Poids du corps", barbell: "Barre", dumbbell: "Haltères", "e-z curl bar": "Barre EZ"};
const name = id => (LANG === "fr" ? FR[id] : null) || BY[id]?.n || id;
const KG = " " + (LANG === "ar" ? "كغ" : "kg");
const S = {
  seances: store.get("seances", []),
  poids: store.get("poids", []),
  programmes: store.get("programmes", []),
  profil: store.get("profil", []),
  prefs: store.get("prefs", {repos: 90, split: null}),
  active: store.get("active", null),
  lib: {q: "", m: "chest", eq: "", cat: "strength", n: 30},
  muscle: null, progEx: null
};
function saveLocal() { store.set("seances", S.seances); store.set("poids", S.poids); store.set("programmes", S.programmes); store.set("profil", S.profil); store.set("prefs", S.prefs); }
function saveActive() { store.set("active", S.active); }

// ---------- Base de données (privée, par personne) ----------
let DB = null, ME = null;
const COLS = ["seances", "poids", "programmes", "profil"];
const STANDALONE = !window.claude;
function backupHtml() {
  return `<section class="wrap sec"><h2>${T("Sauvegarde")}</h2><div class="card"><p class="small" style="margin-top:0">${T("Tes données sont enregistrées seulement sur ce téléphone. Fais une sauvegarde de temps en temps : tu pourras la restaurer si tu changes de téléphone ou si tu effaces les données du navigateur.")}</p>
    <div class="row"><button class="btn sm" data-export>${T("Exporter mes données")}</button><label class="btn sm ghost" style="cursor:pointer">${T("Restaurer une sauvegarde")}<input type="file" id="importF" accept=".json,application/json" hidden></label></div></div></section>`;
}
function exportData() {
  const data = {app: "carnet-muscu", v: 1, date: new Date().toISOString(), seances: S.seances, poids: S.poids, programmes: S.programmes, profil: S.profil, prefs: S.prefs};
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type: "application/json"}));
  a.download = "carnet-muscu-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); a.remove();
}
async function importData(file) {
  try {
    const d = JSON.parse(await file.text());
    if (d.app !== "carnet-muscu" || !Array.isArray(d.seances)) throw 0;
    confirmBox(F("Remplacer les données de ce téléphone par cette sauvegarde ({0} séances) ?", d.seances.length), () => {
      for (const k of ["seances", "poids", "programmes"]) S[k] = Array.isArray(d[k]) ? d[k] : [];
      if (d.profil) S.profil = d.profil; if (d.prefs) S.prefs = {...S.prefs, ...d.prefs, lang: S.prefs.lang};
      saveLocal(); render(); toast(T("Sauvegarde restaurée"));
    });
  } catch { toast(T("Fichier de sauvegarde invalide")); }
}
const prof = () => S.profil[0] || {};
const isPdc = id => BY[id]?.q === "body only";
const colPath = c => "data/users/" + ME + "/lists/" + c;
function setSync(t) { $("#sync").textContent = t; }
async function initDb() {
  const timer = setTimeout(() => { if (!DB) setSync(T("Enregistré sur cet appareil")); }, 10000);
  try {
    const db = await window.claude?.use?.("db"); const user = await window.claude?.use?.("user");
    if (!db || !user) { clearTimeout(timer); setSync(T("Enregistré sur cet appareil")); return; }
    ME = await user.id();
    for (const c of COLS) {
      const snap = await db.collection(colPath(c)).get();
      if (snap.metadata?.fromCache && !snap.docs.length) continue;
      const remote = snap.docs.map(d => d.data());
      const ids = new Set(remote.map(r => r.id));
      const localOnly = S[c].filter(x => !ids.has(x.id) && x._local);
      for (const x of localOnly) { const y = {...x}; delete y._local; await db.doc(colPath(c) + "/" + y.id).set(y); remote.push(y); }
      S[c] = remote;
    }
    DB = db; clearTimeout(timer);
    S.seances.sort((a, b) => (b.date + b.debut).localeCompare(a.date + a.debut));
    S.poids.sort((a, b) => a.date.localeCompare(b.date));
    saveLocal(); setSync(T("Synchronisé")); render();
  } catch (e) { clearTimeout(timer); setSync(T("Enregistré sur cet appareil")); }
}
async function put(c, obj) {
  const i = S[c].findIndex(x => x.id === obj.id);
  if (i >= 0) S[c][i] = obj; else S[c].unshift(obj);
  if (!DB) obj._local = true;
  saveLocal();
  if (DB) { try { const y = {...obj}; delete y._local; await DB.doc(colPath(c) + "/" + obj.id).set(y); setSync(T("Synchronisé")); } catch { obj._local = true; saveLocal(); setSync(T("Non synchronisé")); } }
}
async function del(c, id) {
  S[c] = S[c].filter(x => x.id !== id); saveLocal();
  if (DB) { try { await DB.doc(colPath(c) + "/" + id).delete(); } catch {} }
}

// ---------- Photos (packs par muscle) ----------
const PACK = {}, IMG = {};
const packOf = id => (BY[id]?.p?.[0] || "other").replace(/ /g, "-");
function loadPack(p) {
  if (!PACK[p]) PACK[p] = fetch("img/" + p + ".json").then(r => r.json()).then(o => {
    for (const [id, arr] of Object.entries(o)) IMG[id] = arr.map(b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u], {type: "image/webp"})); });
  }).catch(() => { delete PACK[p]; });
  return PACK[p];
}
const ph = (id, cls = "") => `<div class="ph ${cls}" data-ex="${esc(id)}"></div>`;
function hydrate(root = document) {
  root.querySelectorAll(".ph[data-ex]:not([data-ok])").forEach(el => {
    const id = el.dataset.ex; if (!BY[id]) return;
    el.dataset.ok = 1;
    loadPack(packOf(id)).then(() => {
      const a = IMG[id]; if (!a) return;
      el.innerHTML = a.map(u => `<img src="${u}" alt="" loading="lazy">`).join("");
      if (el.closest(".mcard")) el.querySelectorAll("img+img").forEach(i => i.remove());
    });
  });
}

// ---------- Historique d'un exercice ----------
function histOf(id) {
  const out = [];
  for (const s of S.seances) for (const e of s.exos) if (e.id === id) {
    const sets = e.sets.filter(x => x.ok && x.reps > 0);
    if (sets.length) out.push({date: s.date, sets, best: Math.max(...sets.map(x => +x.kg || 0)), reps: Math.max(...sets.map(x => +x.reps || 0)), rm: Math.max(...sets.map(x => e1rm(+x.kg || 0, +x.reps))), vol: sets.reduce((a, x) => a + (+x.kg || 0) * x.reps, 0)});
  }
  return out; // du plus récent au plus ancien
}
const setsTxt = sets => sets.map(x => (+x.kg ? fmtNum(+x.kg) + KG + " × " : "") + x.reps).join(" · ");

// ---------- Rendu ----------
const views = {accueil: vAccueil, seance: vSeance, exercices: vExercices, muscles: vMuscles, splits: vSplits, progres: vProgres};
function current() { const h = location.hash.slice(1); return views[h] ? h : "accueil"; }
function render() {
  const v = current();
  document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.v === v));
  $("#app").innerHTML = views[v]();
  hydrate($("#app"));
  after[v]?.();
}
const after = {};
addEventListener("hashchange", () => { render(); scrollTo(0, 0); });

// ---- Accueil ----
function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function weekStats() {
  const ws = weekStart();
  const s = S.seances.filter(x => parseDay(x.date) >= ws);
  return {n: s.length, vol: s.reduce((a, x) => a + volOf(x), 0), sets: s.reduce((a, x) => a + x.exos.reduce((b, e) => b + e.sets.filter(z => z.ok).length, 0), 0)};
}
const volOf = s => s.exos.reduce((a, e) => a + e.sets.filter(x => x.ok).reduce((b, x) => b + (+x.kg || 0) * (+x.reps || 0), 0), 0);
function nextOfSplit() {
  const sp = SPLITS.find(x => x.id === S.prefs.split); if (!sp) return null;
  const order = [...new Set(sp.semaine.filter(x => x !== "Repos"))];
  const last = S.seances.find(s => s.split === sp.id);
  const i = last ? (order.indexOf(last.nom) + 1) % order.length : 0;
  return {sp, nom: order[i]};
}
function vAccueil() {
  const w = weekStats(), nx = nextOfSplit(), last = S.seances[0];
  const heroEx = nx ? (splitItems(nx.sp, nx.nom)[0]?.[0] || nx.sp.seances[nx.nom][0][0]) : "Barbell_Bench_Press_-_Medium_Grip";
  return `<section class="band"><div class="wrap hero">
    <div>
      <p class="mute">${esc(new Date().toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</p>
      <h1>${S.active ? T("Ta séance est en cours") : nx ? T("Aujourd'hui :") + " " + esc(T(nx.nom)) : T("Prêt pour l'entraînement ?")}</h1>
      <p class="mute">${S.active ? esc(T(S.active.nom)) + " · " + F("{0} exercices", S.active.exos.length) : nx ? T("Programme suivi :") + " " + esc(T(nx.sp.nom)) : T("Lance une séance libre ou choisis un split à suivre.")}</p>
      <div class="row" style="margin-top:16px">
        ${S.active ? `<a class="btn" href="#seance">${T("Reprendre la séance")}</a>` : nx ? `<button class="btn" data-start-split="${nx.sp.id}" data-nom="${esc(nx.nom)}">${T("Démarrer")} ${esc(T(nx.nom))}</button><a class="btn ghost" href="#seance">${T("Autre séance")}</a>` : `<a class="btn" href="#seance">${T("Commencer une séance")}</a><a class="btn ghost" href="#splits">${T("Choisir un split")}</a>`}
      </div>
      <div class="stats" style="margin-top:22px">
        <div class="stat"><div class="big">${w.n}</div><div class="mute small">${T("séances cette semaine")}</div></div>
        <div class="stat"><div class="big">${w.sets}</div><div class="mute small">${T("séries validées")}</div></div>
        <div class="stat"><div class="big">${fmtNum(w.vol / 1000)} ${T("t")}</div><div class="mute small">${T("volume soulevé")}</div></div>
      </div>
    </div>
    ${ph(heroEx, "anim")}
  </div></section>
  <section class="wrap" style="padding-top:20px"><button class="card" data-guide style="width:100%;text-align:start;display:flex;align-items:center;gap:14px;cursor:pointer;border:2px solid var(--acc)">
    <span class="big" style="font-size:34px;color:var(--acc);flex:none">?</span>
    <span style="flex:1"><b style="font-size:18px">${T("Guide de l'application")}</b><br><span class="mute small">${T("Comment bien utiliser l'app, étape par étape")}</span></span><span aria-hidden="true" style="font-size:22px" class="chev">›</span></button></section>
  <section class="wrap sec"><div class="two">
    <div class="card" id="objCard">${objCard()}</div>
    <div class="card" id="calCard">${calHtml()}</div>
  </div></section>
  <section class="wrap sec">
    <h2>${T("Dernière séance")}</h2>
    ${last ? seanceCard(last, true) : `<div class="empty">${T("Aucune séance enregistrée. Ta première séance apparaîtra ici.")}</div>`}
  </section>
  <section class="wrap sec">
    <h2>${T("Les bases pour progresser")}</h2>
    <div class="grid">${CONSEILS.map(([t, d]) => `<div class="card"><h3>${esc(T(t))}</h3><p class="mute">${esc(T(d))}</p></div>`).join("")}</div>
  </section>`;
}
function seanceCard(s, open) {
  const dur = s.fin && s.debut && s.fin - s.debut >= 30000 ? fmtDur(s.fin - s.debut) : "";
  return `<details class="hist" ${open ? "open" : ""}><summary><span><b>${esc(T(s.nom))}</b><br><span class="mute small">${esc(fmtDate(s.date))}${dur ? " · " + esc(dur) : ""} · ${fmtNum(volOf(s))}${KG}</span></span><span class="tag">${F(s.exos.length > 1 ? "{0} exos" : "{0} exo", s.exos.length)}</span></summary>
  <div class="list" style="margin-top:8px">${s.exos.map(e => `<div><b>${esc(name(e.id))}</b><div class="mute small">${esc(setsTxt(e.sets.filter(x => x.ok))) || "—"}</div></div>`).join("")}</div>
  ${s.notes ? `<p class="mute small">${T("Note :")} ${esc(s.notes)}</p>` : ""}
  <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-repeat="${esc(s.id)}">${T("Refaire cette séance")}</button><button class="btn sm ghost" data-saveprog="${esc(s.id)}">${T("Enregistrer comme programme")}</button><button class="btn sm ghost" data-delseance="${esc(s.id)}">${T("Supprimer")}</button></div></details>`;
}


// ---- Guide ----
function guideSheet() {
  openSheet(`<h2 class="ttl">${T("Guide de l'application")}</h2><p class="mute">${T("Les étapes pour bien utiliser ton carnet de muscu. Touche « Y aller » pour ouvrir la page correspondante.")}</p>
   <div class="list" style="margin-top:14px">${window.GUIDE.map(([t, d, v], i) => `<div class="card" style="display:flex;gap:14px"><span class="big" style="font-size:30px;color:var(--acc);flex:none;width:28px">${i + 1}</span><div><h3>${esc(T(t))}</h3><p class="small">${esc(T(d))}</p><a class="btn sm ghost" href="#${v}" data-close>${T("Y aller")}</a></div></div>`).join("")}</div>
   <button class="btn wide" data-close style="margin-top:14px">${T("Compris")}</button>`);
}

// ---- Objectif ----
function objCard() {
  const p = prof(), o = OBJ[p.objectif];
  if (!o) return `<h3>${T("Mon objectif")}</h3><p class="mute">${T("Prendre du muscle, perdre du poids, gagner en force ? Choisis ton objectif : l'app te suggère un programme et des conseils adaptés.")}</p><button class="btn" data-obj>${T("Définir mon objectif")}</button>`;
  const cur = S.poids.at(-1)?.kg, dep = p.poidsDepart, cib = p.poidsCible;
  let bar = "";
  if (cur && dep && cib && dep !== cib) { const pc = Math.max(0, Math.min(100, (cur - dep) / (cib - dep) * 100)); bar = `<div style="margin:10px 0"><div class="row" style="justify-content:space-between" ><span class="small">${T("Départ")} ${fmtNum(dep)}${KG}</span><b>${fmtNum(cur)}${KG}</b><span class="small">${T("Objectif")} ${fmtNum(cib)}${KG}</span></div><div style="height:10px;background:var(--line);border-radius:5px;overflow:hidden;margin-top:6px"><i style="display:block;height:100%;width:${pc}%;background:var(--acc)"></i></div><p class="note">${F("{0} % du chemin parcouru · reste {1}", fmtNum(pc), fmtNum(Math.abs(cib - cur)) + KG)}</p></div>`; }
  else if (cib) bar = `<p class="small">${T("Poids visé :")} <b>${fmtNum(cib)}${KG}</b>${cur ? " · " + T("actuel") + " " + fmtNum(cur) + KG : ""}. ${T("Ajoute ton poids dans Progrès pour suivre la courbe.")}</p>`;
  return `<div class="row" style="justify-content:space-between"><h3>${T("Objectif :")} ${esc(T(o.nom))}</h3><button class="btn sm ghost" data-obj>${T("Modifier")}</button></div>${bar}
    <ul style="padding-inline-start:18px;margin:8px 0">${o.conseils.slice(0, 3).map(c => `<li class="small">${esc(T(c))}</li>`).join("")}</ul>
    <button class="btn sm ghost" data-objtips>${T("Tous les conseils")}</button> <a class="btn sm ghost" href="#splits">${T("Mon programme conseillé")}</a>`;
}
function objSheet() {
  const p = prof(), cur = S.poids.at(-1)?.kg ?? "";
  openSheet(`<h2 class="ttl">${T("Mon objectif")}</h2><form id="objF" class="list" style="margin-top:12px">
    <label><b>${T("Mon but")}</b><select class="f" id="oObj">${Object.entries(OBJ).map(([k, o]) => `<option value="${k}" ${p.objectif === k ? "selected" : ""}>${esc(T(o.nom))}</option>`).join("")}</select></label>
    <div class="two"><label><b>${T("Poids actuel (kg)")}</b><input class="f" id="oCur" inputmode="decimal" value="${esc(cur)}"></label><label><b>${T("Poids visé (kg)")}</b><input class="f" id="oCib" inputmode="decimal" value="${esc(p.poidsCible ?? "")}"></label></div>
    <div class="two"><label><b>${T("Séances par semaine")}</b><select class="f" id="oJ">${[2, 3, 4, 5, 6].map(j => `<option ${(p.jours || 3) == j ? "selected" : ""}>${j}</option>`).join("")}</select></label>
    <label><b>${T("Mon niveau")}</b><select class="f" id="oN">${["Débutant", "Intermédiaire", "Avancé"].map(n => `<option value="${n}" ${(p.niveau || "Débutant") === n ? "selected" : ""}>${T(n)}</option>`).join("")}</select></label></div>
    <button class="btn">${T("Enregistrer")}</button></form>`);
}
function objTips() { const o = OBJ[prof().objectif]; if (o) openSheet(`<h2 class="ttl">${esc(T(o.nom))}</h2><ol class="steps">${o.conseils.map(c => `<li>${esc(T(c))}</li>`).join("")}</ol><button class="btn wide" data-close>${T("Compris")}</button>`); }
function suggest(j, niv) { j = +j; if (j <= 3) return "fullbody"; if (j === 4) return "halfbody"; if (j === 5) return "pplul"; return niv === "Avancé" ? "arnold" : "ppl"; }
const POURQUOI = {fullbody: "Avec 2 ou 3 séances, travailler tout le corps à chaque fois permet de toucher chaque muscle plusieurs fois par semaine.", halfbody: "Avec 4 séances, le haut/bas travaille chaque muscle 2 fois par semaine avec des séances de durée raisonnable.", bro: "Avec 5 séances et de l'expérience, un muscle par jour permet de mettre beaucoup de volume sur chacun.", pplul: "Avec 5 séances, le PPL + Haut/Bas travaille chaque muscle 2 fois par semaine : 3 jours Push/Pull/Legs puis 2 jours Haut/Bas.", ppl: "Avec 6 séances, le Push/Pull/Legs travaille chaque muscle 2 fois par semaine avec beaucoup de volume.", arnold: "Avec 6 séances et un niveau avancé, l'Arnold split offre un volume très élevé et des super-séries pecs/dos."};

// ---- Calendrier ----
const MOIS = Array.from({length: 12}, (_, i) => { const t = new Date(2024, i, 1).toLocaleDateString(LOC(), {month: "long"}); return t[0].toUpperCase() + t.slice(1); });
function calHtml() {
  const now = new Date(); S.cal = S.cal || {y: now.getFullYear(), m: now.getMonth()};
  const {y, m} = S.cal, first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
  const sp = SPLITS.find(x => x.id === S.prefs.split), td = today();
  const by = {}; S.seances.forEach(s => (by[s.date] = by[s.date] || []).push(s));
  let cells = "";
  for (let i = 0; i < off; i++) cells += `<span></span>`;
  for (let d = 1; d <= nd; d++) {
    const ds = y + "-" + pad(m + 1) + "-" + pad(d), wd = (new Date(y, m, d).getDay() + 6) % 7;
    const done = by[ds], plan = !done && sp && ds >= td && sp.semaine[wd] !== "Repos" ? sp.semaine[wd] : "";
    cells += `<button class="cd ${done ? "done" : ""} ${plan ? "plan" : ""} ${ds === td ? "td" : ""}" ${done ? `data-day="${ds}"` : ""} title="${esc(done ? done.map(s => T(s.nom)).join(", ") : T(plan))}" aria-label="${d} ${MOIS[m]}${done ? ", " + T("séance faite") : plan ? ", " + T("prévu :") + " " + esc(T(plan)) : ""}">${d}</button>`;
  }
  const nMonth = S.seances.filter(s => s.date.startsWith(y + "-" + pad(m + 1))).length;
  return `<div class="row" style="justify-content:space-between"><h3>${MOIS[m]} ${y}</h3><div><button class="x chev" data-cal="-1" aria-label="${T("Mois précédent")}">‹</button><button class="x chev" data-cal="1" aria-label="${T("Mois suivant")}">›</button></div></div>
   <div class="cal">${Array.from({length: 7}, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOC(), {weekday: "narrow"})).map(j => `<b>${j}</b>`).join("")}${cells}</div>
   <p class="note"><span class="dot"></span> ${F("séance faite ({0} ce mois-ci)", nMonth)}${sp ? ` · <span class="dot o"></span> ${T("prévue")} (${esc(T(sp.nom))})` : ""}</p>`;
}

// ---- Créateur de programme ----
let BLD = null, pickMode = "seance";
function builder() {
  openSheet(`<h2 class="ttl">${T(S.programmes.some(p => p.id === BLD.id) ? "Modifier mon programme" : "Créer mon programme")}</h2>
   <label><b>${T("Nom")}</b><input class="f" id="bNom" value="${esc(BLD.nom)}" placeholder="${T("Ex : Push lourd, Jambes, Haut du corps…")}"></label>
   <div class="list" style="margin:14px 0">${BLD.exos.map(([id, c], i) => `<div class="pick">${ph(id)}<span style="flex:1"><b>${esc(name(id))}</b><input class="f" id="bC-${i}" data-bc="${i}" value="${esc(c)}" placeholder="${T("Séries × reps, ex : 3×10")}" style="margin-top:6px;min-height:38px"></span><button class="x" data-bup="${i}" aria-label="${T("Monter")}">↑</button><button class="x" data-brm="${i}" aria-label="${T("Retirer")}">×</button></div>`).join("") || `<p class="mute">${T("Ajoute les exercices de ta séance.")}</p>`}</div>
   <button class="btn dark wide" data-badd>${T("+ Ajouter des exercices")}</button>
   <button class="btn wide" data-bsave style="margin-top:10px">${T("Enregistrer le programme")}</button>`);
}

// ---- Séance ----
// Séance « par défaut » : la version perso d'une séance de split (prefs.perso) ou le programme lui-même.
const persoKey = (sp, nom) => sp + "|" + nom;
const splitItems = (sp, nom) => S.prefs.perso?.[persoKey(sp.id, nom)] || sp.seances[nom];
function srcOf(nom, split, progId) {
  if (progId) return {prog: progId};
  const sp = SPLITS.find(x => x.id === split);
  if (sp?.seances[nom]) return {key: persoKey(sp.id, nom)};
  const p = S.programmes.find(x => x.nom.trim().toLowerCase() === String(nom).trim().toLowerCase());
  return p ? {prog: p.id} : null;
}
function cibleOf(e) { const n = e.sets.length || 1, r = (e.cible || "").split("×")[1] || e.sets.find(x => x.ok)?.reps || e.sets[0]?.reps || ""; return n + "×" + r; }
function newWorkout(nom, items, split, progId) {
  const exos = items.map(([id, cible]) => ({...mkEx(choix(id), cible), orig: id}));
  S.active = {id: uid(), nom, date: today(), debut: null, split: split || null, src: srcOf(nom, split, progId), base: JSON.stringify(exos.map(e => [e.id, cibleOf(e)])), exos};
  saveActive(); location.hash = "#seance"; render();
}
function mkEx(id, cible) {
  const h = histOf(id)[0];
  const n = Math.max(1, parseInt(cible) || (h ? h.sets.length : 3));
  const reps = (cible || "").split("×")[1] || "";
  // Les charges et reps de la dernière fois sont pré-remplies (modifiables) pour pouvoir les battre.
  const last = i => h?.sets[i] || h?.sets.at(-1);
  return {id, cible: cible || "", sets: Array.from({length: n}, (_, i) => ({kg: +last(i)?.kg ? String(last(i).kg) : "", reps: last(i)?.reps ? String(last(i).reps) : "", ok: false, ph: {kg: "", reps: parseInt(reps) || ""}}))};
}
// Enregistre la séance terminée comme séance par défaut. Renvoie le nom enregistré, ou "" si rien n'a changé.
function saveDefault(a, force) {
  const items = a.exos.map(e => [e.id, cibleOf(e)]);
  if (!items.length || (!force && JSON.stringify(items) === a.base)) return "";
  const src = a.src || srcOf(a.nom, a.split);
  if (src?.key) { S.prefs.perso = {...S.prefs.perso, [src.key]: items}; saveLocal(); return T(src.key.split("|")[1]); }
  const p = src?.prog && S.programmes.find(x => x.id === src.prog);
  if (p) { put("programmes", {...p, exos: items}); return p.nom; }
  if (!force) return "";
  put("programmes", {id: uid(), nom: a.nom, exos: items}); return a.nom;
}
function vSeance() {
  const a = S.active;
  if (!a) {
    return `<section class="band"><div class="wrap"><h1>${T("Nouvelle séance")}</h1><p class="mute">${T("Choisis un point de départ. Tu pourras ajouter, retirer et réordonner les exercices pendant la séance.")}</p>
      <div class="row" style="margin-top:14px"><button class="btn" data-free>${T("Démarrer une séance libre")}</button><button class="btn ghost" data-bnew>${T("+ Créer mon programme")}</button></div><p class="note" style="color:#aab0bc">${T("Créer un programme ne lance pas de séance : tu le prépares, puis tu le démarres quand tu es à la salle.")}</p></div></section>
    <section class="wrap sec"><h2>${T("Depuis un split")}</h2>
      ${SPLITS.map(sp => { const perso = Object.keys(sp.seances).some(n => S.prefs.perso?.[persoKey(sp.id, n)]); return `<div style="margin:14px 0"><h3>${esc(T(sp.nom))}</h3><div class="row" style="margin-top:8px">${Object.keys(sp.seances).map(n => `<button class="btn sm ghost" data-start-split="${sp.id}" data-nom="${esc(n)}">${esc(T(n))}${S.prefs.perso?.[persoKey(sp.id, n)] ? " ★" : ""}</button>`).join("")}${perso ? `<button class="btn sm ghost" data-resetperso="${sp.id}" style="border-style:dashed">${T("Rétablir l'original")}</button>` : ""}</div>${perso ? `<p class="note">${T("★ = ta version perso, enregistrée à la fin de ta dernière séance.")}</p>` : ""}</div>`; }).join("")}
    </section>
    <section class="wrap sec"><div class="row" style="justify-content:space-between"><h2>${T("Mes programmes")}</h2><button class="btn sm" data-bnew>${T("+ Créer mon programme")}</button></div>
      ${S.programmes.length ? `<div class="grid">${S.programmes.map(p => `<div class="card"><h3>${esc(p.nom)}</h3><p class="mute small">${p.exos.map(x => esc(name(x[0]))).join(", ")}</p><div class="row"><button class="btn sm" data-start-prog="${esc(p.id)}">${T("Démarrer")}</button><button class="btn sm ghost" data-bedit="${esc(p.id)}">${T("Modifier")}</button><button class="btn sm ghost" data-delprog="${esc(p.id)}">${T("Supprimer")}</button></div></div>`).join("")}</div>`
      : `<div class="empty">${T("Crée ton propre programme, ou après une séance appuie sur « Enregistrer comme programme ».")}</div>`}
    </section>`;
  }
  return `<section class="band"><div class="wrap">
      <input class="f" id="woName" value="${esc(T(a.nom))}" aria-label="${T("Nom de la séance")}" style="background:#1f2229;border-color:#333743;color:#fff;font:700 28px 'Barlow Condensed',sans-serif;max-width:520px">
      <div class="row" style="margin-top:12px"><span class="big" id="chrono" style="font-size:30px">0:00</span><span class="mute small" id="woSum"></span><button class="btn sm ghost" data-wu style="margin-inline-start:auto">${T("Échauffement")}</button></div>
    </div></section>
    <section class="wrap sec"><div class="wo" id="wo">${a.exos.map((e, i) => wexHtml(e, i)).join("")}</div>
      <div class="row" style="margin-top:16px"><button class="btn dark wide" data-addex>${T("+ Ajouter un exercice")}</button></div>
      <textarea class="f" id="woNotes" rows="2" placeholder="${T("Notes sur la séance (forme, sensations…)")}" style="margin-top:16px;padding:12px;min-height:80px">${esc(a.notes || "")}</textarea>
      <div class="row" style="margin-top:16px"><button class="btn" data-finish style="flex:1">${T("Terminer et enregistrer")}</button><button class="btn ghost" data-cancel>${T("Abandonner")}</button></div>
      <p class="note">${T("Repos par défaut entre les séries :")} <select class="f" id="restSel" style="display:inline-block;width:auto;min-height:36px">${[60, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${S.prefs.repos == s ? "selected" : ""}>${Math.floor(s / 60)}:${pad(s % 60)}</option>`).join("")}</select></p>
    </section>`;
}
function wexHtml(e, i) {
  const h = histOf(e.id)[0];
  return `<div class="wex" data-i="${i}">${GRP[e.id] ? `<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="tag">${esc(T(GRP[e.id].lab))}</span><button class="btn sm ghost" data-swap="${i}">${F("Changer d'exercice ({0} choix)", GRP[e.id].ids.length - 1)}</button></div>` : ""}<div class="hd">${ph(e.id)}<div style="flex:1"><h3><button style="all:unset;cursor:pointer" data-open="${esc(e.id)}">${esc(name(e.id))}</button></h3>
    <div class="last">${e.cible ? T("Objectif") + " " + esc(T(e.cible)) + " · " : ""}${h ? F("Dernière fois ({0}) :", esc(fmtDate(h.date))) + " " + esc(setsTxt(h.sets)) + " · " + T("pré-rempli, essaie de faire mieux") : T("Première fois")}</div></div>
    <div><button class="x" title="${T("Monter")}" aria-label="${T("Monter")}" data-up="${i}">↑</button><button class="x" title="${T("Retirer")}" aria-label="${T("Retirer l'exercice")}" data-rmex="${i}">×</button></div></div>
    <table class="sets"><thead><tr><th>${T("Série")}</th><th>${T(isPdc(e.id) ? "Lest (kg)" : "Charge (kg)")}</th><th>${T("Reps")}</th><th>${T("Fait")}</th><th></th></tr></thead><tbody>
    ${e.sets.map((s, j) => { const p = h?.sets[j], up = s.ok && p && (+s.kg > +p.kg || (+s.kg === +p.kg && +s.reps > +p.reps)); return `<tr class="${s.ok ? "done" : ""}"><td>${j + 1}${up ? `<b class="up" title="${T("Mieux que la dernière fois")}">▲</b>` : ""}</td>
      <td><input inputmode="decimal" id="kg-${i}-${j}" data-kg="${i}-${j}" value="${esc(s.kg)}" placeholder="${esc(s.ph?.kg || (isPdc(e.id) ? "0" : ""))}" aria-label="${F("Charge série {0}", j + 1)}"></td>
      <td><input inputmode="numeric" id="rp-${i}-${j}" data-reps="${i}-${j}" value="${esc(s.reps)}" placeholder="${esc(s.ph?.reps ?? "")}" aria-label="${F("Répétitions série {0}", j + 1)}"></td>
      <td><button class="chk" data-ok="${i}-${j}" aria-label="${T("Valider la série")}">✓</button></td>
      <td><button class="x" data-rmset="${i}-${j}" aria-label="${T("Supprimer la série")}">×</button></td></tr>`; }).join("")}
    </tbody></table>
    <button class="btn sm ghost" style="margin-top:8px" data-addset="${i}">${T("+ Série")}</button></div>`;
}
let chronoT = null;
after.seance = () => {
  clearInterval(chronoT);
  if (!S.active) return;
  const tick = () => { if (!S.active) return clearInterval(chronoT); const el0 = $("#chrono"); if (!S.active.debut) { if (el0) el0.textContent = "0:00"; return; } const s = Math.floor((Date.now() - S.active.debut) / 1000); const el = $("#chrono"); if (!el) return clearInterval(chronoT); el.textContent = (s >= 3600 ? Math.floor(s / 3600) + ":" + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + pad(s % 60); };
  tick(); chronoT = setInterval(tick, 1000); woSum();
};
function woSum() { const a = S.active, el = $("#woSum"); if (!a || !el) return; const done = a.exos.reduce((b, e) => b + e.sets.filter(x => x.ok).length, 0); el.textContent = (a.debut ? "" : T("Le chrono démarre à ta 1re série validée") + " · ") + F("{0} séries validées", done) + " · " + F("{0} soulevés", fmtNum(volOf(a)) + KG); }
function rerenderWo() { const wo = $("#wo"); if (!wo) return; wo.innerHTML = S.active.exos.map((e, i) => wexHtml(e, i)).join(""); hydrate(wo); woSum(); }

// ---- Minuteur de repos ----
let restT = null, restEnd = 0, restLen = 0;
function startRest(sec) {
  restLen = sec; restEnd = Date.now() + sec * 1000; clearInterval(restT);
  const box = $("#timer");
  const draw = () => {
    const left = Math.max(0, Math.round((restEnd - Date.now()) / 1000));
    box.innerHTML = `<div class="timer" role="status"><span class="big">${Math.floor(left / 60)}:${pad(left % 60)}</span><div style="flex:1"><div class="small">${T("Repos")}</div><div class="bar"><i style="width:${100 * left / restLen}%"></i></div></div><button data-rest="-15">−15</button><button data-rest="15">+15</button><button data-rest="0">${T("Passer")}</button></div>`;
    if (left <= 0) { clearInterval(restT); try { navigator.vibrate?.([200, 100, 200]); } catch {} box.innerHTML = ""; toast(T("Repos terminé, série suivante !")); }
  };
  draw(); restT = setInterval(draw, 500);
}

// ---- Bibliothèque ----
function filtered() {
  const {q, m, eq, cat} = S.lib, t = q.trim().toLowerCase(), wu = cat === "warmup";
  return EX.filter(e => (wu ? WU.has(e.id) : (!cat || e.c === cat)) && (!m || e.p.includes(m)) && (!eq || e.q === eq) && (!t || (e.n + " " + (FR[e.id] || "") + " " + (window.AR_NAMES?.[e.id] || "")).toLowerCase().includes(t)))
    .sort((a, b) => (FR[b.id] ? 1 : 0) - (FR[a.id] ? 1 : 0) || a.n.localeCompare(b.n));
}
const exCard = e => `<button class="ex" data-open="${esc(e.id)}">${ph(e.id)}<h4>${esc(name(e.id))}</h4><div class="tags"><span class="tag">${esc(T(MUS[e.p[0]] || e.p[0]))}</span><span class="tag g">${esc(T(EQ[e.q] || "Sans matériel"))}</span>${TECH[e.id] ? `<span class="tag g">${T("Guide détaillé")}</span>` : ""}</div></button>`;
function vExercices() {
  const L = S.lib, list = filtered();
  const opts = (o, v, all) => `<option value="">${T(all)}</option>` + Object.entries(o).map(([k, n]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(T(n))}</option>`).join("");
  return `<section class="band"><div class="wrap"><h1>${T("Exercices")}</h1><p class="mute">${F("{0} exercices de salle, chacun avec deux photos (position de départ et d'arrivée) et les instructions. Les exercices avec le badge « Guide détaillé » ont une fiche technique pas à pas.", EX.length)}</p></div></section>
  <section class="wrap"><div class="filters">
    <input class="f q" id="libQ" type="search" placeholder="${T("Rechercher (ex : squat, curl, développé…)")}" value="${esc(L.q)}" aria-label="${T("Rechercher un exercice")}">
    <select class="f" id="libM" aria-label="${T("Muscle")}">${opts(MUS, L.m, "Tous les muscles")}</select>
    <select class="f" id="libE" aria-label="${T("Matériel")}">${opts(EQ, L.eq, "Tout le matériel")}</select>
    <select class="f" id="libC" aria-label="${T("Type")}">${opts(CAT, L.cat, "Tous les types")}</select>
  </div>${L.cat === "warmup" ? `<div style="margin:6px 0 16px">${wuHtml(false)}</div>` : ""}<p class="mute small" id="libN">${F("{0} résultats", list.length)}</p>
  <div class="grid" id="libG">${list.slice(0, L.n).map(exCard).join("")}</div>
  ${list.length > L.n ? `<div class="row" style="justify-content:center;margin:20px 0"><button class="btn ghost" data-more>${F("Afficher plus ({0} restants)", list.length - L.n)}</button></div>` : ""}
  </section>`;
}
function libRefresh() { const keep = document.activeElement?.id; $("#app").innerHTML = vExercices(); hydrate($("#app")); if (keep) { const el = document.getElementById(keep); el?.focus(); if (el?.setSelectionRange && el.type === "search") el.setSelectionRange(el.value.length, el.value.length); } }

// ---- Fiche exercice ----
function openSheet(html) { $("#sheetIn").innerHTML = `<button class="close" data-close aria-label="${T("Fermer")}">×</button>` + html; $("#sheet").hidden = false; hydrate($("#sheetIn")); document.body.style.overflow = "hidden"; $("#sheetIn").scrollTop = 0; }
function closeSheet() { $("#sheet").hidden = true; $("#sheetIn").innerHTML = ""; document.body.style.overflow = ""; }
function exSheet(id) {
  const e = BY[id]; if (!e) return;
  const t = TECH[id], h = histOf(id), tr = LANG === "en" ? null : store.get(LANG === "fr" ? "trad:" + id : "trad:" + LANG + ":" + id, null);
  const best = h.length ? Math.max(...h.map(x => x.rm)) : 0;
  openSheet(`<h2 class="ttl">${esc(name(id))}</h2>${name(id) !== e.n ? `<p class="mute small" dir="ltr" style="text-align:start">${esc(e.n)}</p>` : ""}
   <div class="ph anim" data-ex="${esc(id)}" style="margin:12px 0"></div>
   <p class="note">${T("Les deux photos alternent : position de départ, puis position d'arrivée.")}</p>
   <div class="row" style="margin:8px 0">${e.p.map(m => `<span class="tag">${esc(T(MUS[m] || m))}</span>`).join("")}${e.s.map(m => `<span class="tag g">${esc(T(MUS[m] || m))} (${T("secondaire")})</span>`).join("")}<span class="tag g">${esc(T(EQ[e.q] || "Sans matériel"))}</span><span class="tag g">${esc(T(LVL[e.l] || ""))}</span>${e.m ? `<span class="tag g">${T(e.m === "compound" ? "Polyarticulaire" : "Isolation")}</span>` : ""}</div>
   ${S.active ? `<button class="btn wide" data-addto="${esc(id)}" style="margin:10px 0">${T("Ajouter à ma séance en cours")}</button>` : `<button class="btn wide" data-solo="${esc(id)}" style="margin:10px 0">${T("Démarrer une séance avec cet exercice")}</button>`}
   ${h.length ? `<div class="kpis"><div><b>${T("Mon record")}</b><span class="pr">${esc(recOf(id).txt)}</span></div><div><b>${T("Dernière fois")}</b>${esc(setsTxt(h[0].sets))}</div><div><b>${T("Séances")}</b>${h.length}</div></div><a href="#progres" data-prog="${esc(id)}">${T("Voir le graphique de progression")}</a>` : ""}
   ${t ? `<h3 style="margin-top:18px">${T("Comment le faire")}</h3><ol class="steps">${t.etapes.map(s => `<li>${esc(T(s))}</li>`).join("")}</ol><h3>${T("Erreurs à éviter")}</h3><ul class="err">${t.erreurs.map(s => `<li>${esc(T(s))}</li>`).join("")}</ul>` : ""}
   ${GRP[id] ? `<h3 style="margin-top:18px">${T("Alternatives :")} ${esc(T(GRP[id].lab))}</h3><div class="list" style="margin:8px 0">${GRP[id].ids.filter(y => y !== id).map(y => `<button class="pick" data-open="${esc(y)}">${ph(y)}<span><b>${esc(name(y))}</b><br><span class="mute small">${esc(T(EQ[BY[y]?.q] || ""))}</span></span></button>`).join("")}</div>` : ""}
   <h3 style="margin-top:18px">${T(t ? "Instructions détaillées" : "Instructions")}</h3>
   <div id="instr">${tr ? `<ol class="steps">${tr.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : `<ol class="steps" lang="en" dir="ltr">${e.i.map(s => `<li>${esc(s)}</li>`).join("")}</ol>${LANG === "en" || STANDALONE ? "" : `<button class="btn sm ghost" data-trad="${esc(id)}">${T("Traduire en français")}</button> <span class="note" id="tradMsg">${T("(texte d'origine en anglais)")}</span>`}`}</div>`);
}
async function traduire(id) {
  const msg = $("#tradMsg"); if (msg) msg.textContent = T("Traduction en cours…");
  try {
    const sample = await window.claude?.use?.("sample");
    if (!sample) throw 0;
    const r = await sample.json((LANG === "ar" ? "Translate these weightlifting exercise instructions into clear, natural Modern Standard Arabic, addressing the reader directly." : "Traduis en français ces instructions d'exercice de musculation, de façon claire et naturelle, en tutoyant.") + " Reply only with a JSON array of strings, one per step, in the same order.\n\n" + JSON.stringify(BY[id].i));
    if (!Array.isArray(r) || !r.length) throw 0;
    const arr = r.map(String); store.set(LANG === "fr" ? "trad:" + id : "trad:" + LANG + ":" + id, arr);
    const box = $("#instr"); if (box) box.innerHTML = `<ol class="steps">${arr.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
  } catch { if (msg) msg.textContent = T("Traduction indisponible pour le moment."); }
}

// ---- Choix d'alternatives ----
let ALTCTX = null;
function altSheet(baseId, ctx) {
  ALTCTX = ctx; const g = GRP[baseId], cur = ctx.cur;
  const groups = {}; g.ids.forEach(id => { const k = T(EQC[BY[id]?.q] || "Autre"); (groups[k] = groups[k] || []).push(id); });
  openSheet(`<p class="small mute" style="margin:0">${T("Choisis ton exercice pour")}</p><h2 class="ttl">${esc(T(g.lab))}</h2>
   <p class="note">${T("Les photos montrent le départ puis l'arrivée du mouvement. Touche un exercice pour le choisir.")}</p>
   ${Object.entries(groups).map(([k, ids]) => `<h3 style="margin:14px 0 8px">${esc(k)}</h3><div class="list">${ids.map(id => `<div class="pick ${id === cur ? "sel" : ""}" style="padding:0"><button class="pick" style="border:0;flex:1;background:none" data-alt="${esc(id)}">${ph(id, "anim")}<span><b>${esc(name(id))}</b>${id === cur ? `<br><span class="pr small">${T("Choisi")}</span>` : ""}</span></button><button class="btn sm ghost" style="margin-inline-end:8px" data-open="${esc(id)}">${T("Fiche")}</button></div>`).join("")}</div>`).join("")}`);
}

// ---- Muscles ----
function vMuscles() {
  const m = MUSCLES.find(x => x.id === S.muscle);
  if (!m) return `<section class="band"><div class="wrap"><h1>${T("Guide des muscles")}</h1><p class="mute">${T("Pour chaque muscle : comment il fonctionne, comment le travailler, combien de séries faire, et la technique des meilleurs exercices.")}</p></div></section>
    <section class="wrap sec"><div class="grid">${MUSCLES.map(x => `<button class="mcard" data-muscle="${x.id}">${ph(x.exos[0].id)}<div class="lab"><h3>${esc(T(x.nom))}</h3><div class="small" style="opacity:.85">${F("{0} exercices expliqués", x.exos.length)}</div></div></button>`).join("")}</div></section>`;
  return `<section class="band"><div class="wrap"><button class="btn sm ghost" data-muscle="">${T("← Tous les muscles")}</button>
    <h1 style="margin-top:14px">${esc(T(m.nom))}</h1><p style="max-width:70ch">${esc(T(m.resume))}</p></div></section>
   <section class="wrap sec">
    <div class="kpis"><div><b>${T("Volume conseillé")}</b>${esc(T(m.volume))}</div><div><b>${T("Répétitions")}</b>${esc(T(m.reps))}</div><div><b>${T("Fréquence")}</b>${esc(T(m.frequence))}</div></div>
    <div class="two"><div class="card"><h3>${T("Anatomie")}</h3><p>${esc(T(m.anatomie))}</p><h3 style="margin-top:12px">${T("Ce qu'il fait")}</h3><ul>${m.fonctions.map(f => `<li>${esc(T(f))}</li>`).join("")}</ul></div>
    <div class="card"><h3>${T("Comment le travailler")}</h3><ul>${m.comment.map(f => `<li>${esc(T(f))}</li>`).join("")}</ul></div></div>
   </section>
   <section class="wrap sec"><h2>${T("Les exercices essentiels")}</h2>
    ${m.exos.map(x => `<div class="exrow"><div><button style="all:unset;cursor:pointer;display:block" data-open="${esc(x.id)}">${ph(x.id, "anim")}</button></div>
      <div><div class="row"><h3>${esc(name(x.id))}</h3><span class="tag">${esc(T(x.type))}</span></div>
      <ol class="steps">${x.etapes.map(s => `<li>${esc(T(s))}</li>`).join("")}</ol>
      <p class="small"><b>${T("Erreurs à éviter :")}</b> ${x.erreurs.map(z => esc(T(z))).join(" · ")}</p>
      ${GRP[x.id] ? `<p class="small"><b>${T("Alternatives :")} ${esc(T(GRP[x.id].lab))}</b> — ${GRP[x.id].ids.filter(y => y !== x.id).map(y => `<a href="#" data-open="${esc(y)}">${esc(name(y))}</a> <span class="mute">(${esc(T(EQ[BY[y]?.q] || ""))})</span>`).join(" · ")}</p>` : ""}
      <button class="btn sm ghost" data-open="${esc(x.id)}">${T("Fiche complète")}</button></div></div>`).join("")}
    <div class="row" style="margin-top:16px"><button class="btn" data-libm="${esc(m.packs[0])}">${T("Voir tous les exercices")} : ${esc(T(m.nom))}</button></div>
   </section>`;
}

// ---- Splits ----
const JOURS = Array.from({length: 7}, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOC(), {weekday: "short"}));
function vSplits() {
  return `<section class="band"><div class="wrap"><h1>${T("Les splits")}</h1><p class="mute" style="max-width:70ch">${T("Un split, c'est la façon de répartir les muscles sur la semaine. Le meilleur split est celui que tu peux suivre régulièrement. La règle la plus importante : travailler chaque muscle environ 2 fois par semaine donne en général les meilleurs résultats.")}</p>
   <div class="chips" style="margin-top:14px">${SPLITS.map(x => `<a class="chip" href="#${x.id}" data-jump="${x.id}" style="text-decoration:none;color:var(--ink)">${esc(T(x.nom))}</a>`).join("")}</div></div></section>
   ${wizard()}
   ${SPLITS.map(sp => `<section class="wrap sec" id="${sp.id}"><div class="row" style="justify-content:space-between"><h2>${esc(T(sp.nom))}</h2><span class="tag">${esc(T(sp.niveau))} · ${F("{0} jours/semaine", sp.jours)}</span></div>
     <p style="max-width:75ch">${esc(T(sp.principe))}</p><p class="mute"><b>${T("Pour qui :")}</b> ${esc(T(sp.pour))}</p>
     <div class="week">${sp.semaine.map((d, i) => `<div class="${d === "Repos" ? "rest" : ""}"><span>${JOURS[i]}</span>${esc(T(d))}</div>`).join("")}</div>
     <div class="two"><div class="card"><h3>${T("Avantages")}</h3><ul>${sp.plus.map(x => `<li>${esc(T(x))}</li>`).join("")}</ul></div><div class="card"><h3>${T("Inconvénients")}</h3><ul>${sp.moins.map(x => `<li>${esc(T(x))}</li>`).join("")}</ul></div></div>
     <div class="grid" style="margin-top:14px">${Object.entries(sp.seances).map(([n, list]) => `<div class="card"><h3>${esc(T(n))}</h3><div class="list" style="margin:10px 0">${list.map(([id0, c]) => { const id = choix(id0), g = GRP[id0]; return `<button class="pick" ${g ? `data-altpref="${esc(id0)}"` : `data-open="${esc(id)}"`}>${ph(id, "anim")}<span style="flex:1">${g ? `<span class="tag">${esc(T(g.lab))}</span><br>` : ""}<b>${esc(name(id))}</b><br><span class="mute small">${esc(T(c))} · ${esc(T(EQ[BY[id]?.q] || ""))}${g ? ` · <span style="color:var(--acc2)">${F("{0} autres choix", g.ids.length - 1)}</span>` : ""}</span></span></button>`; }).join("")}</div><button class="btn sm" data-start-split="${sp.id}" data-nom="${esc(n)}">${T("Démarrer cette séance")}</button></div>`).join("")}</div>
     <div class="row" style="margin-top:14px">${S.prefs.split === sp.id ? `<span class="tag">${T("Split suivi actuellement")}</span><button class="btn sm ghost" data-follow="">${T("Ne plus suivre")}</button>` : `<button class="btn ghost" data-follow="${sp.id}">${T("Suivre ce split")}</button>`}</div>
   </section>`).join("")}`;
}

function wizard() {
  const p = prof(); S.wiz = S.wiz || {j: p.jours || 3, n: p.niveau || "Débutant"};
  const id = suggest(S.wiz.j, S.wiz.n), sp = SPLITS.find(x => x.id === id), o = OBJ[p.objectif];
  return `<section class="wrap sec"><div class="card" style="border:2px solid var(--acc)"><h2>${T("Trouve ton programme")}</h2>
    <div class="two" style="margin:12px 0"><label><b>${T("Séances par semaine")}</b><select class="f" id="wJ">${[2, 3, 4, 5, 6].map(j => `<option ${S.wiz.j == j ? "selected" : ""}>${j}</option>`).join("")}</select></label>
    <label><b>${T("Niveau")}</b><select class="f" id="wN">${["Débutant", "Intermédiaire", "Avancé"].map(n => `<option value="${n}" ${S.wiz.n === n ? "selected" : ""}>${T(n)}</option>`).join("")}</select></label></div>
    <p class="small mute">${T("Programme conseillé")}</p><h3 style="font-size:30px">${esc(T(sp.nom))}</h3><p>${esc(T(POURQUOI[id]))}</p>
    ${o?.court === "Perte de poids" ? `<p class="small">${T("Pour ton objectif de perte de poids : garde ce programme de musculation et ajoute 2 à 3 séances de cardio de 20 à 30 minutes, plus 8 000 à 10 000 pas par jour.")}</p>` : ""}
    <div class="row">${S.prefs.split === id ? `<span class="tag">${T("Tu suis ce programme")}</span>` : `<button class="btn" data-follow="${id}">${T("Suivre ce programme")}</button>`}<a class="btn ghost" href="#${id}" data-jump="${id}">${T("Voir le détail")}</a></div>
  </div></section>`;
}

// ---- Progrès ----
function vProgres() {
  const done = {}; S.seances.forEach(s => s.exos.forEach(e => { if (e.sets.some(x => x.ok)) done[e.id] = (done[e.id] || 0) + 1; }));
  const exs = Object.keys(done).sort((a, b) => done[b] - done[a]);
  if (!S.progEx || !done[S.progEx]) S.progEx = exs[0] || null;
  const weeks = []; const ws = weekStart();
  for (let i = 11; i >= 0; i--) { const a = new Date(ws); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); weeks.push({a, n: S.seances.filter(s => { const d = parseDay(s.date); return d >= a && d < b; }).length}); }
  const mx = Math.max(1, ...weeks.map(w => w.n));
  const h = S.progEx ? histOf(S.progEx) : [];
  const pdc = h.length && h.every(x => !x.best);
  const best = h.length ? h.reduce((a, x) => (pdc ? x.reps > a.reps : x.rm > a.rm) ? x : a) : null;
  const total = S.seances.length;
  return `<section class="band"><div class="wrap"><h1>${T("Mes progrès")}</h1>
    <div class="stats" style="margin-top:16px"><div class="stat"><div class="big">${total}</div><div class="mute small">${T("séances au total")}</div></div>
    <div class="stat"><div class="big">${fmtNum(S.seances.reduce((a, s) => a + volOf(s), 0) / 1000)} ${T("t")}</div><div class="mute small">${T("soulevées au total")}</div></div>
    <div class="stat"><div class="big">${exs.length}</div><div class="mute small">${T("exercices pratiqués")}</div></div>
    <div class="stat"><div class="big">${S.poids.length ? fmtNum(S.poids.at(-1).kg) + KG : "—"}</div><div class="mute small">${T("poids de corps")}</div></div></div>
    <h3 style="margin-top:22px">${T("Séances par semaine")}</h3>
    <div class="bars">${weeks.map(w => `<div><b>${w.n || ""}</b><i style="height:${w.n / mx * 100}%"></i>${w.a.getDate()}/${w.a.getMonth() + 1}</div>`).join("")}</div>
   </div></section>
   <section class="wrap sec"><h2>${T("Progression par exercice")}</h2>
   ${exs.length ? `<select class="f" id="progSel" style="max-width:420px">${exs.map(id => `<option value="${esc(id)}" ${id === S.progEx ? "selected" : ""}>${esc(name(id))} (${done[id]})</option>`).join("")}</select>
     <div class="kpis">${pdc ? `<div><b>${T("Record de répétitions")}</b><span class="big" style="font-size:28px">${F("{0} reps", best.reps)}</span></div>` : `<div><b>${T("Record estimé (1RM)")}</b><span class="big" style="font-size:28px">${best ? fmtNum(best.rm) + KG : "—"}</span></div><div><b>${T("Charge max")}</b><span class="big" style="font-size:28px">${h.length ? fmtNum(Math.max(...h.map(x => x.best))) + KG : "—"}</span></div>`}<div><b>${T("Dernière séance")}</b>${h.length ? esc(setsTxt(h[0].sets)) : "—"}</div></div>
     <div class="card"><div class="row" style="justify-content:space-between"><b>${T(pdc ? "Répétitions max par séance" : "1RM estimé et charge max")}</b>${pdc ? "" : `<span class="small"><span style="color:var(--acc)">━</span> ${T("1RM estimé")} · <span class="mute">━</span> ${T("charge max")}</span>`}</div><svg class="chart" id="chart"></svg></div>
     <div class="list" style="margin-top:12px">${h.slice(0, 12).map(x => `<div class="hist"><b>${esc(fmtDate(x.date))}</b> ${x === best ? `<span class="pr">${T("Record")}</span>` : ""}<div class="mute small">${esc(setsTxt(x.sets))}</div></div>`).join("")}</div>`
   : `<div class="empty">${T("Termine ta première séance pour voir tes courbes de progression.")}</div>`}
   </section>
   <section class="wrap sec"><h2>${T("Mes records")}</h2>${recordsHtml(exs)}</section>
   <section class="wrap sec"><h2>${T("Poids de corps")}</h2>
    <form class="row" id="poidsF"><input class="f" id="poidsKg" inputmode="decimal" placeholder="${T("Ton poids (kg)")}" style="max-width:180px" aria-label="${T("Ton poids (kg)")}"><input class="f" id="poidsD" type="date" value="${today()}" style="max-width:200px" aria-label="${T("Date")}"><button class="btn">${T("Ajouter")}</button></form>
    ${S.poids.length > 1 ? `<div class="card" style="margin-top:12px"><svg class="chart" id="chartP"></svg></div>` : ""}
    <div class="row" style="margin-top:10px">${S.poids.slice(-8).reverse().map(p => `<span class="chip">${esc(fmtDate(p.date))} · ${fmtNum(p.kg)}${KG} <button class="x" style="height:30px;width:26px" data-delpoids="${esc(p.id)}" aria-label="${T("Supprimer")}">×</button></span>`).join("")}</div>
   </section>
   <section class="wrap sec"><h2>${T("Historique des séances")}</h2>
    ${S.seances.length ? `<div class="list">${S.seances.map(s => seanceCard(s)).join("")}</div>` : `<div class="empty">${T("Aucune séance pour le moment.")}</div>`}
   </section>${STANDALONE ? backupHtml() : ""}`;
}
let roC = null;
after.progres = () => {
  roC?.disconnect();
  const draw = () => {
    const c = $("#chart"); if (c && S.progEx) { const h = histOf(S.progEx).slice().reverse(); if (h.every(x => !x.best)) chart(c, [{pts: h.map(x => [parseDay(x.date).getTime(), x.reps]), col: "var(--acc)"}]); else chart(c, [{pts: h.map(x => [parseDay(x.date).getTime(), x.rm]), col: "var(--acc)"}, {pts: h.map(x => [parseDay(x.date).getTime(), x.best]), col: "var(--mute)"}]); }
    const p = $("#chartP"); if (p) chart(p, [{pts: S.poids.map(x => [parseDay(x.date).getTime(), +x.kg]), col: "var(--acc)"}]);
  };
  roC = new ResizeObserver(draw); ["#chart", "#chartP"].forEach(s => { const el = $(s); if (el) roC.observe(el); });
};
function chart(svg, series) {
  const W = svg.clientWidth || 600, H = 230, L = 44, R = 12, T = 12, B = 28;
  const all = series.flatMap(s => s.pts); if (!all.length) { svg.innerHTML = ""; return; }
  let x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
  let y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])); const pd = Math.max(1, (y1 - y0) * .15); y0 = Math.max(0, y0 - pd); y1 += pd;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  let g = "";
  for (let i = 0; i <= 4; i++) { const v = y0 + (y1 - y0) * i / 4; g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mute)">${Math.round(v)}</text>`; }
  const nt = Math.min(5, Math.max(2, Math.floor(W / 120)));
  for (let i = 0; i < nt; i++) { const v = x0 + (x1 - x0) * i / (nt - 1); const d = new Date(v); g += `<text x="${X(v)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : i === nt - 1 ? "end" : "middle"}" font-size="11" fill="var(--mute)">${d.getDate()}/${d.getMonth() + 1}</text>`; }
  for (const s of series) { if (!s.pts.length) continue; g += `<polyline fill="none" stroke="${s.col}" stroke-width="2.5" stroke-linejoin="round" points="${s.pts.map(p => X(p[0]) + "," + Y(p[1])).join(" ")}"/>` + s.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="${s.col}"/>`).join(""); }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = g;
}

function recOf(id) { const h = histOf(id); if (!h.length) return null; const pdc = h.every(x => !x.best);
  if (pdc) { const b = h.reduce((a, x) => x.reps > a.reps ? x : a); return {pdc, txt: F("{0} reps", b.reps), date: b.date}; }
  const b = h.reduce((a, x) => x.rm > a.rm ? x : a); const st = b.sets.reduce((a, x) => e1rm(+x.kg, x.reps) > e1rm(+a.kg, a.reps) ? x : a); return {pdc, txt: fmtNum(+st.kg) + KG + " × " + st.reps + " (1RM ≈ " + fmtNum(b.rm) + KG + ")", date: b.date}; }
function recordsHtml(exs) {
  if (!exs.length) return `<div class="empty">${T("Tes records apparaîtront ici après tes séances.")}</div>`;
  return `<table class="stack" style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:start">${T("Exercice")}</th><th style="text-align:start">${T("Meilleure série")}</th><th style="text-align:start">${T("Date")}</th></tr></thead><tbody>${exs.map(id => { const r = recOf(id); return `<tr style="border-top:1px solid var(--line)"><td style="padding:10px 4px"><a href="#" data-open="${esc(id)}">${esc(name(id))}</a></td><td class="pr">${esc(r.txt)}</td><td class="mute small">${esc(fmtDate(r.date))}</td></tr>`; }).join("")}</tbody></table>`;
}

// ---------- Sélecteur d'exercices (pendant la séance) ----------
let pickM = "chest", pickQ = "", pickSel = new Set();
function pickerHtml() {
  const t = pickQ.trim().toLowerCase();
  const list = EX.filter(e => (!pickM || e.p.includes(pickM)) && (t || e.c === "strength" || e.c === "powerlifting") && (!t || (e.n + " " + (FR[e.id] || "") + " " + (window.AR_NAMES?.[e.id] || "")).toLowerCase().includes(t)))
    .sort((a, b) => (FR[b.id] ? 1 : 0) - (FR[a.id] ? 1 : 0) || a.n.localeCompare(b.n)).slice(0, 60);
  return list.map(e => `<button class="pick ${pickSel.has(e.id) ? "sel" : ""}" data-pick="${esc(e.id)}">${ph(e.id)}<span><b>${esc(name(e.id))}</b><br><span class="mute small">${esc(T(EQ[e.q] || "Sans matériel"))}</span></span></button>`).join("") || `<p class="mute">${T("Aucun exercice trouvé.")}</p>`;
}
function openPicker() {
  pickSel = new Set();
  openSheet(`<h2 class="ttl">${T("Ajouter des exercices")}</h2>
   <input class="f" id="pickQ" type="search" placeholder="${T("Rechercher")}" value="${esc(pickQ)}" style="margin:12px 0" aria-label="${T("Rechercher")}">
   <div class="chips">${Object.entries(MUS).map(([k, n]) => `<button class="chip ${k === pickM ? "on" : ""}" data-pickm="${esc(k)}">${esc(T(n))}</button>`).join("")}</div>
   <div class="list" id="pickL" style="margin:12px 0">${pickerHtml()}</div>
   <div style="position:sticky;bottom:0;padding-top:8px;background:var(--bg)"><button class="btn wide" data-pickdone>${T("Ajouter la sélection")}</button></div>`);
}
function refreshPicker() { const l = $("#pickL"); if (!l) return; l.innerHTML = pickerHtml(); hydrate(l); }

// ---- Fin de séance ----
// Une séance oubliée (chrono jamais arrêté) s'arrête à la dernière série validée, pas au moment où on revient dans l'app.
const IDLE = 60 * 60000, AUTO_END = 4 * 3600000;
const lastAct = a => a.last || a.debut;
function finOf(a) { const now = Date.now(); if (!a.debut || now - lastAct(a) < IDLE) return now; return a.last ? a.last + 2 * 60000 : Math.min(now, a.debut + AUTO_END); }
function fmtDur(ms) { const m = Math.round(ms / 60000); if (m >= 240) return T("4 h ou plus"); return m >= 60 ? Math.floor(m / 60) + " h " + pad(m % 60) : F("{0} min", m); }
function autoFinish() { const a = S.active; if (a?.debut && Date.now() - lastAct(a) > AUTO_END) finishWorkout(true); }
function finishWorkout(auto) {
  const a = S.active; const done = a.exos.map(e => ({id: e.id, sets: e.sets.filter(x => x.ok).map(({kg, reps, ok}) => ({kg: +kg || 0, reps: +reps || 0, ok}))})).filter(e => e.sets.length);
    if (!done.length) { if (!auto) toast(T("Valide au moins une série avant de terminer")); return false; }
    const prs = done.filter(e => { const h = histOf(e.id); const prev = h.length ? Math.max(...h.map(x => x.rm)) : 0; return h.length && Math.max(...e.sets.map(x => e1rm(x.kg, x.reps))) > prev; }).map(e => name(e.id));
    const s = {id: a.id, nom: a.nom, date: a.date, debut: a.debut || Date.now(), fin: finOf(a), split: a.split, notes: a.notes || "", exos: done};
    put("seances", s); S.seances.sort((x, y) => (y.date + y.debut).localeCompare(x.date + x.debut));
    const defNom = saveDefault(a), free = !defNom && !(a.src || srcOf(a.nom, a.split));
    S.active = null; saveActive(); clearInterval(restT); clearInterval(chronoT); $("#timer").innerHTML = "";
    if (auto) { toast(F("Séance « {0} » oubliée : enregistrée automatiquement", T(s.nom))); render(); return true; }
    openSheet(`<h2 class="ttl">${T("Séance terminée !")}</h2><div class="kpis"><div><b>${T("Durée")}</b>${fmtDur(s.fin - s.debut)}</div><div><b>${T("Volume")}</b>${fmtNum(volOf(s))}${KG}</div><div><b>${T("Séries")}</b>${done.reduce((x, e) => x + e.sets.length, 0)}</div></div>${prs.length ? `<p class="pr">${T("Nouveaux records :")} ${prs.map(esc).join(", ")}</p>` : `<p class="mute">${T("Bien joué, continue comme ça.")}</p>`}${defNom ? `<p class="small">${F("« {0} » est enregistrée comme ta séance par défaut : la prochaine fois, tu repars de cette version.", esc(defNom))}</p>` : ""}${free ? `<button class="btn ghost wide" data-savedef="${esc(s.id)}" style="margin-bottom:10px">${T("Enregistrer comme séance par défaut")}</button>` : ""}<button class="btn wide" data-close>${T("Fermer")}</button>`);
    location.hash = "#progres"; return true;
}

// ---------- Boîte de confirmation intégrée ----------
function confirmBox(msg, ok, okLabel = "Confirmer") {
  openSheet(`<h3 class="ttl" style="margin-top:8px;margin-bottom:12px">${esc(T(msg))}</h3><div class="row"><button class="btn" id="cfOk">${esc(T(okLabel))}</button><button class="btn ghost" data-close>${T("Annuler")}</button></div>`);
  $("#cfOk").addEventListener("click", () => { closeSheet(); ok(); });
}

// ---------- Événements ----------
document.addEventListener("click", ev => {
  const t = ev.target.closest("button,a"); if (!t) { if (ev.target === $("#sheet")) closeSheet(); return; }
  const d = t.dataset, a = S.active;
  if ("close" in d) { closeSheet(); if (t.tagName === "A") return; return; }
  if ("guide" in d) return guideSheet();
  if (d.altpref) return altSheet(d.altpref, {type: "pref", key: d.altpref, cur: choix(d.altpref)});
  if (d.swap) { const e = a.exos[+d.swap]; return altSheet(e.id, {type: "swap", i: +d.swap, cur: e.id}); }
  if (d.alt) { const c = ALTCTX; closeSheet(); S.prefs.choix = S.prefs.choix || {};
    if (c.type === "pref") { S.prefs.choix[c.key] = d.alt; saveLocal(); const y = scrollY; render(); scrollTo(0, y); return toast(T("Exercice choisi :") + " " + name(d.alt)); }
    if (c.type === "swap" && a) { const e = a.exos[c.i], ne = {...mkEx(d.alt, e.cible), orig: e.orig}; a.exos[c.i] = ne; if (e.orig) { S.prefs.choix[e.orig] = d.alt; saveLocal(); } saveActive(); rerenderWo(); return toast(T("Remplacé par") + " " + name(d.alt)); }
    return; }
  if ("obj" in d) return objSheet();
  if ("objtips" in d) return objTips();
  if (d.cal) { S.cal.m += +d.cal; if (S.cal.m < 0) { S.cal.m = 11; S.cal.y--; } if (S.cal.m > 11) { S.cal.m = 0; S.cal.y++; } $("#calCard").innerHTML = calHtml(); return; }
  if (d.day) return openSheet(`<h2 class="ttl">${esc(fmtDate(d.day))}</h2><div class="list" style="margin-top:12px">${S.seances.filter(s => s.date === d.day).map(s => seanceCard(s, true)).join("")}</div>`);
  if (d.jump) { ev.preventDefault(); document.getElementById(d.jump)?.scrollIntoView({behavior: "smooth"}); return; }
  if ("bnew" in d) { BLD = {id: uid(), nom: "", exos: []}; return builder(); }
  if (d.bedit) { const p = S.programmes.find(x => x.id === d.bedit); BLD = {id: p.id, nom: p.nom, exos: p.exos.map(x => [...x])}; return builder(); }
  if ("badd" in d) { pickMode = "prog"; return openPicker(); }
  if (d.bup) { const i = +d.bup; if (i > 0) [BLD.exos[i - 1], BLD.exos[i]] = [BLD.exos[i], BLD.exos[i - 1]]; return builder(); }
  if (d.brm) { BLD.exos.splice(+d.brm, 1); return builder(); }
  if ("bsave" in d) { if (!BLD.exos.length) return toast(T("Ajoute au moins un exercice")); put("programmes", {id: BLD.id, nom: BLD.nom.trim() || T("Mon programme"), exos: BLD.exos}); BLD = null; closeSheet(); render(); return toast(T("Programme enregistré")); }
  if (d.open) { ev.preventDefault(); return exSheet(d.open); }
  if (d.startSplit) { const sp = SPLITS.find(x => x.id === d.startSplit); const go = () => newWorkout(d.nom, splitItems(sp, d.nom), sp.id); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if ("free" in d) return newWorkout(T("Séance du") + " " + new Date().toLocaleDateString(LOC(), {day: "numeric", month: "long"}), []);
  if (d.startProg) { const p = S.programmes.find(x => x.id === d.startProg); const go = () => newWorkout(p.nom, p.exos, null, p.id); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if (d.delprog) return confirmBox("Supprimer ce programme ?", () => { del("programmes", d.delprog); render(); }, "Supprimer");
  if (d.repeat) { const s = S.seances.find(x => x.id === d.repeat); const go = () => newWorkout(s.nom, s.exos.map(e => [e.id, e.sets.filter(x => x.ok).length + "×" + (e.sets.find(x => x.ok)?.reps || "")]), s.split); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if (d.saveprog) { const s = S.seances.find(x => x.id === d.saveprog); put("programmes", {id: uid(), nom: s.nom, exos: s.exos.map(e => [e.id, e.sets.filter(x => x.ok).length + "×" + (e.sets.find(x => x.ok)?.reps || "")])}); return toast(T("Programme enregistré dans Séance")); }
  if (d.savedef) { const s = S.seances.find(x => x.id === d.savedef); if (s) { const n = saveDefault({nom: s.nom, split: s.split, exos: s.exos.map(e => ({...e, cible: ""}))}, true); t.remove(); toast(F("« {0} » enregistrée dans Mes programmes", n)); } return; }
  if (d.resetperso) { const sp = d.resetperso; return confirmBox("Revenir aux séances d'origine de ce split ? Tes versions perso seront effacées.", () => { for (const k of Object.keys(S.prefs.perso || {})) if (k.startsWith(sp + "|")) delete S.prefs.perso[k]; saveLocal(); render(); }, "Rétablir"); }
  if (d.delseance) return confirmBox("Supprimer cette séance de l'historique ?", () => { del("seances", d.delseance); render(); }, "Supprimer");
  if ("addex" in d) { pickMode = "seance"; return openPicker(); }
  if (d.pickm !== undefined) { pickM = pickM === d.pickm ? "" : d.pickm; $("#sheetIn").querySelectorAll("[data-pickm]").forEach(c => c.classList.toggle("on", c.dataset.pickm === pickM)); return refreshPicker(); }
  if (d.pick) { pickSel.has(d.pick) ? pickSel.delete(d.pick) : pickSel.add(d.pick); t.classList.toggle("sel"); return; }
  if ("pickdone" in d) { if (pickMode === "prog") { pickMode = "seance"; pickSel.forEach(id => BLD.exos.push([id, isPdc(id) ? "3×max" : "3×10"])); return builder(); } if (a) { pickSel.forEach(id => a.exos.push(mkEx(id))); saveActive(); } closeSheet(); return rerenderWo(); }
  if (d.addto) { if (a) { a.exos.push(mkEx(d.addto)); saveActive(); } closeSheet(); toast(T("Ajouté à la séance")); if (current() === "seance") rerenderWo(); return; }
  if (d.solo) { closeSheet(); return newWorkout(name(d.solo), [[d.solo, ""]]); }
  if (d.trad) return traduire(d.trad);
  if ("export" in d) return exportData();
  if (d.prog) { S.progEx = d.prog; closeSheet(); return; }
  if (d.ok) { const [i, j] = d.ok.split("-").map(Number); const s = a.exos[i].sets[j];
    if (!s.ok) { if (s.kg === "") s.kg = s.ph?.kg ?? ""; if (s.reps === "") s.reps = s.ph?.reps ?? ""; if (!(+s.reps > 0)) { toast(T("Indique le nombre de répétitions")); document.getElementById("rp-" + i + "-" + j)?.focus(); return; } s.ok = true; a.last = Date.now(); if (!a.debut) a.debut = a.last; startRest(S.prefs.repos); } else s.ok = false;
    saveActive(); return rerenderWo(); }
  if (d.addset) { const e = a.exos[+d.addset], l = e.sets.at(-1); e.sets.push({kg: l?.kg || "", reps: l?.reps || "", ok: false, ph: {kg: l?.ph?.kg || "", reps: l?.ph?.reps || ""}}); saveActive(); return rerenderWo(); }
  if (d.rmset) { const [i, j] = d.rmset.split("-").map(Number); a.exos[i].sets.splice(j, 1); saveActive(); return rerenderWo(); }
  if (d.rmex) { a.exos.splice(+d.rmex, 1); saveActive(); return rerenderWo(); }
  if (d.up) { const i = +d.up; if (i > 0) { [a.exos[i - 1], a.exos[i]] = [a.exos[i], a.exos[i - 1]]; saveActive(); rerenderWo(); } return; }
  if (d.rest !== undefined) { const v = +d.rest; if (v === 0) restEnd = Date.now(); else { restEnd += v * 1000; restLen = Math.max(restLen, Math.round((restEnd - Date.now()) / 1000)); } return; }
  if ("finish" in d) return void finishWorkout();
  if ("cancel" in d) return confirmBox("Abandonner la séance en cours ? Les séries non enregistrées seront perdues.", () => { S.active = null; saveActive(); $("#timer").innerHTML = ""; clearInterval(restT); render(); }, "Abandonner");
  if (d.muscle !== undefined) { S.muscle = d.muscle || null; render(); return scrollTo(0, 0); }
  if (d.wu !== undefined) { openSheet(wuHtml(true)); return; }
  if (d.libm) { S.lib = {...S.lib, m: d.libm, cat: "", q: "", n: 30}; location.hash = "#exercices"; return; }
  if ("more" in d) { S.lib.n += 30; const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.follow !== undefined) { S.prefs.split = d.follow || null; saveLocal(); if (!$("#sheet").hidden) closeSheet(); render(); return toast(T(d.follow ? "Split suivi : il apparaît sur l'accueil" : "Split retiré")); }
  if (d.delpoids) { del("poids", d.delpoids); return render(); }
});
let qT = null;
document.addEventListener("input", ev => {
  const t = ev.target, d = t.dataset, a = S.active;
  if (d.kg || d.reps) { const [i, j] = (d.kg || d.reps).split("-").map(Number); a.exos[i].sets[j][d.kg ? "kg" : "reps"] = t.value.replace(",", "."); saveActive(); return woSum(); }
  if (t.id === "woName") { a.nom = t.value; return saveActive(); }
  if (t.id === "bNom") { BLD.nom = t.value; return; }
  if (d.bc) { BLD.exos[+d.bc][1] = t.value; return; }
  if (t.id === "woNotes") { a.notes = t.value; return saveActive(); }
  if (t.id === "libQ") { S.lib.q = t.value; S.lib.n = 30; clearTimeout(qT); qT = setTimeout(libRefresh, 200); return; }
  if (t.id === "pickQ") { pickQ = t.value; clearTimeout(qT); qT = setTimeout(refreshPicker, 200); return; }
});
document.addEventListener("change", ev => {
  const t = ev.target;
  if (t.id === "libM") { S.lib.m = t.value; S.lib.n = 30; libRefresh(); }
  if (t.id === "libE") { S.lib.eq = t.value; S.lib.n = 30; libRefresh(); }
  if (t.id === "importF" && t.files?.[0]) { importData(t.files[0]); t.value = ""; }
  if (t.id === "libC") { S.lib.cat = t.value; if (t.value === "warmup") S.lib.m = ""; S.lib.n = 30; libRefresh(); }
  if (t.id === "restSel") { S.prefs.repos = +t.value; saveLocal(); }
  if (t.id === "progSel") { S.progEx = t.value; render(); }
  if (t.id === "wJ" || t.id === "wN") { S.wiz = {j: +$("#wJ").value, n: $("#wN").value}; const y = scrollY; render(); scrollTo(0, y); }
});
document.addEventListener("submit", ev => {
  if (ev.target.id === "objF") { ev.preventDefault();
    const num = v => parseFloat(String(v).replace(",", ".")) || null;
    const cur = num($("#oCur").value), old = prof();
    const p = {id: "profil", objectif: $("#oObj").value, poidsCible: num($("#oCib").value), poidsDepart: old.objectif === $("#oObj").value && old.poidsDepart ? old.poidsDepart : cur, jours: +$("#oJ").value, niveau: $("#oN").value};
    put("profil", p); S.profil = [p];
    if (cur && cur !== S.poids.at(-1)?.kg) { put("poids", {id: uid(), date: today(), kg: cur}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); }
    S.wiz = {j: p.jours, n: p.niveau};
    const sid = suggest(p.jours, p.niveau), sp = SPLITS.find(x => x.id === sid);
    openSheet(`<h2 class="ttl">${T("Objectif enregistré")}</h2><p>${F("Pour {0} séances par semaine au niveau {1}, le programme conseillé est :", p.jours, esc(T(p.niveau).toLowerCase()))}</p><h3 style="font-size:30px">${esc(T(sp.nom))}</h3><p class="mute">${esc(T(POURQUOI[sid]))}</p><div class="row"><button class="btn" data-follow="${sid}">${T("Suivre ce programme")}</button><button class="btn ghost" data-close>${T("Plus tard")}</button></div>`);
    if (current() === "accueil") { $("#objCard").innerHTML = objCard(); }
    return; }
  if (ev.target.id !== "poidsF") return; ev.preventDefault();
  const kg = parseFloat($("#poidsKg").value.replace(",", ".")), date = $("#poidsD").value || today();
  if (!(kg > 20 && kg < 400)) return toast(T("Indique un poids valide"));
  put("poids", {id: uid(), date, kg}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); render();
});
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
$("#sheet").addEventListener("click", ev => { if (ev.target.id === "sheet") closeSheet(); });

// ---------- Langue : sélecteur, sens d'écriture, menu ----------
function applyLang() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = T(el.dataset.t));
  const sel = $("#langSel"); if (sel) sel.value = LANG;
}
$("#langSel")?.addEventListener("change", ev => { S.prefs.lang = ev.target.value; saveLocal(); location.reload(); });
applyLang();

// ---------- Démarrage ----------
window.claude?.hot?.snapshot?.(() => ({active: S.active}));
fetch("exercises.json").then(r => r.json()).then(list => {
  EX = list; list.forEach(e => BY[e.id] = e);
  const boot = d => { if (d?.active && !S.active) { S.active = d.active; saveActive(); } autoFinish(); render(); setInterval(autoFinish, 60000); };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
  setSync(T("Enregistré sur cet appareil"));
  initDb();
}).catch(() => { $("#app").innerHTML = `<div class="wrap sec"><p>${T("Impossible de charger les exercices. Recharge la page.")}</p></div>`; });
}
