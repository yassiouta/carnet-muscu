{
// ---------- Libellés ----------
const MUS = {abdominals:"Abdominaux",abductors:"Abducteurs",adductors:"Adducteurs",biceps:"Biceps",calves:"Mollets",chest:"Pectoraux",forearms:"Avant-bras",glutes:"Fessiers",hamstrings:"Ischio-jambiers",lats:"Grand dorsal","upper back":"Haut du dos","middle back":"Milieu du dos","lower back":"Lombaires",neck:"Cou",quadriceps:"Quadriceps",shoulders:"Épaules",traps:"Trapèzes",triceps:"Triceps"};
const EQ = {"body only":"Poids du corps",barbell:"Barre",other:"Autre",dumbbell:"Haltères",cable:"Poulie",machine:"Machine",kettlebells:"Kettlebell",bands:"Élastiques","medicine ball":"Médecine-ball","exercise ball":"Swiss ball","foam roll":"Rouleau","e-z curl bar":"Barre EZ"};
const LVL = {beginner:"Débutant",intermediate:"Intermédiaire",expert:"Expert"};
const CAT = {warmup:"Échauffement",strength:"Musculation",stretching:"Étirement",plyometrics:"Pliométrie",powerlifting:"Force athlétique","olympic weightlifting":"Haltérophilie",cardio:"Cardio",strongman:"Strongman"};
const MUSCLES = window.MUSCLES, SPLITS = window.SPLITS, CONSEILS = window.CONSEILS, OBJ = window.OBJECTIFS;
// ---------- Langues ----------
const LANG = window.LANGUE, LANGUES = window.LANGUES; // langues/langues.js
const LOC = () => LANGUES[LANG].loc;
const T = s => (LANG === "fr" ? s : window.I18N?.[LANG]?.[s]) || s;
// Au singulier quand le nombre {0} vaut 1 : texte français au pluriel -> texte au singulier.
const SING = {"{0} séries validées": "{0} série validée", "{0} résultats": "{0} résultat", "{0} exercices": "{0} exercice", "{0} exos": "{0} exo", "{0} séances": "{0} séance", "{0} jours par semaine": "{0} jour par semaine", "{0} exercices remplacés par un équivalent": "{0} exercice remplacé par un équivalent", "{0} séances au total": "{0} séance au total",
  "Tu as {0} photos avant / après. Les mettre dans la sauvegarde ?": "Tu as {0} photo avant / après. La mettre dans la sauvegarde ?", "Tes {0} photos avant / après seront aussi effacées.": "Ta photo avant / après sera aussi effacée.", "Voici ta séance : {0} exercices, environ {1} min.": "Voici ta séance : {0} exercice, environ {1} min.",
  "séances cette semaine": "séance cette semaine", "séries validées": "série validée", "séances ce mois-ci": "séance ce mois-ci", "séances au total": "séance au total"};
const F = (s, ...a) => T(a[0] === 1 && SING[s] || s).replace(/\{(\d)\}/g, (_, i) => a[i]);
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
  // Renvoie false si l'enregistrement a échoué (mémoire du navigateur pleine). Les traductions en cache se retéléchargent : on les sacrifie d'abord.
  set(k, v) {
    const ecrire = () => { try { localStorage.setItem("cm:" + k, JSON.stringify(v)); return true; } catch { return false; } };
    if (ecrire()) { echecs.delete(k); alertePlein(); return true; }
    try { Object.keys(localStorage).filter(x => x.startsWith("cm:trad:")).forEach(x => localStorage.removeItem(x)); } catch {}
    if (ecrire()) { echecs.delete(k); alertePlein(); return true; }
    if (!k.startsWith("trad:")) { echecs.add(k); rate = true; setTimeout(() => { rate = false; }); alertePlein(); }
    return false;
  }
};
// Listes qui n'ont pas pu être enregistrées. Tant qu'il en reste, un bandeau le dit. rate : échec à l'instant, donc pas de message « enregistré ».
const echecs = new Set(); let rate = false;
function alertePlein() {
  const el = document.querySelector("#plein"); if (!el) return;
  const non = echecs.size > 0 && !DB; if (el.hidden === !non) return;
  el.hidden = !non;
  el.innerHTML = non ? `<b>${T("Mémoire pleine : tes derniers changements ne sont pas enregistrés.")}</b><span class="small">${T("Exporte tes données maintenant, avant de fermer l'app. Ensuite, libère de la place, par exemple en retirant la photo d'un exercice perso.")}</span><button class="btn sm" data-export>${T("Exporter mes données")}</button>` : "";
}
function toast(msg) { if (rate) return; document.querySelectorAll(".toast").forEach(x => x.remove()); const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2200); }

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
// FR : noms français des exercices essentiels et courants (ils passent en tête des listes). EX_NOMS : noms de tous les autres, dans la langue choisie.
const nomLoc = id => (LANG === "fr" ? FR[id] : null) || window.EX_NOMS?.[id];
const name = id => nomLoc(id) || BY[id]?.n || id;
const S = {
  seances: store.get("seances", []),
  poids: store.get("poids", []),
  programmes: store.get("programmes", []),
  mesures: store.get("mesures", []),
  profil: store.get("profil", []),
  exos: store.get("exos", []),
  nutri: store.get("nutri", []),
  bien: store.get("bien", []),
  prefs: store.get("prefs", {repos: 90, split: null}),
  active: store.get("active", null),
  lib: {q: "", m: "chest", eq: "", cat: "strength", lvl: "", mv: "", n: 30},
  muscle: null, progEx: null
};
// Pesées de la plus ancienne à la plus récente, séances de la plus récente à la plus ancienne : tout le reste de l'app compte dessus.
function trier() { S.poids.sort((a, b) => a.date.localeCompare(b.date)); S.seances.sort((a, b) => (b.date + b.debut).localeCompare(a.date + a.debut)); }
trier();
// Unités : tout est enregistré en kg ; l'affichage et la saisie suivent prefs.unit (kg ou lb).
const LBK = 0.45359237, UL = S.prefs.unit === "lb";
const KG = " " + (UL ? "lb" : LANG === "ar" ? "كغ" : "kg"), UN = UL ? "lb" : "kg";
const toU = kg => UL ? kg / LBK : kg, fromU = v => UL ? v * LBK : v;
const roundU = kg => UL ? Math.round(toU(kg) * 2) / 2 : Math.round(kg * 100) / 100;
const W = kg => fmtNum(toU(kg)) + KG;
const TN = kg => UL ? fmtNum(toU(kg) / 1000) + " k lb" : fmtNum(kg / 1000) + " " + T("t");
const UT = s => UL ? T(s).replace(/\((kg|كغ)\)/, "(lb)") : T(s);
function saveLocal() { store.set("seances", S.seances); store.set("poids", S.poids); store.set("programmes", S.programmes); store.set("profil", S.profil); store.set("exos", S.exos); store.set("mesures", S.mesures); store.set("nutri", S.nutri); store.set("bien", S.bien); store.set("prefs", S.prefs); }
function saveActive() { store.set("active", S.active); }

// ---------- Base de données (privée, par personne) ----------
let DB = null, ME = null;
const COLS = ["seances", "poids", "programmes", "profil", "exos", "mesures", "nutri", "bien"];
const STANDALONE = !window.claude;
function backupHtml() {
  return `<section class="wrap sec"><h2>${T("Sauvegarde")}</h2><div class="card"><p class="small" style="margin-top:0">${T("Tes données sont enregistrées seulement sur ce téléphone. Fais une sauvegarde de temps en temps : tu pourras la restaurer si tu changes de téléphone ou si tu effaces les données du navigateur.")}</p>
    <div class="row"><button class="btn sm" data-export>${T("Exporter mes données")}</button><label class="btn sm ghost" style="cursor:pointer">${T("Restaurer une sauvegarde")}<input type="file" id="importF" accept=".json,application/json" hidden></label></div></div></section>`;
}
function exportData(plus) {
  const data = {app: "carnet-muscu", v: 1, date: new Date().toISOString(), seances: S.seances, poids: S.poids, programmes: S.programmes, profil: S.profil, exos: S.exos, mesures: S.mesures, nutri: S.nutri, bien: S.bien, prefs: S.prefs, ...plus};
  return donner(new File([JSON.stringify(data)], "musclario-" + today() + ".json", {type: "application/json"})).then(ok => {
    if (!ok) return;
    S.prefs.sauv = today(); saveLocal(); if (current() === "accueil" && $("#sheet").hidden) keepScroll(render);
  });
}
// Rappel de sauvegarde : dès 3 séances, puis 30 jours après la dernière sauvegarde s'il y a eu des séances depuis. « Plus tard » le repousse de 7 jours.
function sauvHtml() {
  if (!STANDALONE || S.seances.length < 3) return "";
  const p = S.prefs, jours = d => Math.round((parseDay(today()) - parseDay(d)) / 864e5);
  if (p.sauvNon && jours(p.sauvNon) < 7 || p.sauv && (jours(p.sauv) < 30 || !S.seances.some(s => s.date > p.sauv))) return "";
  return `<div class="card soft"><h3>${T("Sauvegarde tes données")}</h3><p class="small">${p.sauv ? F("Ta dernière sauvegarde date de {0} jours. Tes données sont seulement sur ce téléphone.", jours(p.sauv)) : T("Tu n'as pas encore de sauvegarde. Tes données sont seulement sur ce téléphone.")}</p><div class="row"><button class="btn sm" data-export>${T("Exporter mes données")}</button><button class="btn sm ghost" data-sauvnon>${T("Plus tard")}</button></div></div>`;
}
// Demande au navigateur de ne pas effacer les données de lui-même quand il manque de place.
const proteger = () => { if (STANDALONE && S.seances.length) navigator.storage?.persist?.().catch(() => {}); };
async function importData(file) {
  try {
    const d = JSON.parse(await file.text());
    if (d.app !== "carnet-muscu" || !Array.isArray(d.seances)) throw 0;
    confirmBox(F("Remplacer les données de ce téléphone par cette sauvegarde ({0} séances) ?", d.seances.length), () => {
      for (const k of ["seances", "poids", "programmes", "exos"]) S[k] = Array.isArray(d[k]) ? d[k] : [];
      if (Array.isArray(d.nutri)) S.nutri = d.nutri;
      if (Array.isArray(d.bien)) S.bien = d.bien;
      if (Array.isArray(d.mesures)) S.mesures = d.mesures;
      if (d.profil) S.profil = d.profil; if (d.prefs) S.prefs = {...S.prefs, ...d.prefs, lang: S.prefs.lang};
      trier();
      // Les unités sont lues au démarrage : si la sauvegarde en change, on convertit la séance en cours et on relance l'app.
      const u = S.prefs.unit === "lb" ? "lb" : "kg", change = u !== UN; if (change) convActive(u);
      saveLocal(); saveActive(); applyTheme(); EN.register(); const ph = PG.importPhotos(d.photos);
      if (change) return void Promise.resolve(ph).catch(() => {}).then(() => location.reload());
      render(); toast(T("Sauvegarde restaurée"));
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
    trier(); saveLocal(); EN.register(); setSync(T("Synchronisé")); render();
  } catch (e) { clearTimeout(timer); setSync(T("Enregistré sur cet appareil")); }
}
async function put(c, obj) {
  const i = S[c].findIndex(x => x.id === obj.id);
  if (i >= 0) S[c][i] = obj; else S[c].unshift(obj);
  trier();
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
// img : pack à part (ajouts.json) pour les exercices ajoutés à la base, car les anciens packs restent en cache sur les téléphones.
const packOf = id => (BY[id]?.img || BY[id]?.p?.[0] || "other").replace(/ /g, "-");
function loadPack(p) {
  if (!PACK[p]) PACK[p] = fetch("img/" + p + ".json").then(r => r.json()).then(o => {
    for (const [id, arr] of Object.entries(o)) IMG[id] = arr.map(b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u], {type: "image/webp"})); });
    for (const id of Object.keys(o)) if (window.PHOTOS_INVERSEES?.has(id)) IMG[id].reverse();
  }).catch(() => { delete PACK[p]; });
  return PACK[p];
}
const ph = (id, cls = "") => `<div class="ph ${cls}" data-ex="${esc(id)}"></div>`;
function hydrate(root = document) {
  root.querySelectorAll(".ph[data-ex]:not([data-ok])").forEach(el => {
    const id = el.dataset.ex; if (!BY[id]) return;
    el.dataset.ok = 1;
    if (BY[id].perso) { el.innerHTML = BY[id].photo ? `<img src="${esc(BY[id].photo)}" alt="">` : `<svg viewBox="0 0 24 24" fill="none" stroke="var(--mute)" stroke-width="1.5" class="noph" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>`; if (BY[id].photo) zoomable(el); return; }
    loadPack(packOf(id)).then(() => {
      const a = IMG[id]; if (!a) return;
      el.innerHTML = a.map(u => `<img src="${u}" alt="" loading="lazy">`).join("");
      if (el.closest(".mcard")) el.querySelectorAll("img+img").forEach(i => i.remove());
      zoomable(el);
    });
  });
}

// ---------- Photo agrandie ----------
// Toucher une photo d'exercice l'ouvre en grand, partout sauf sur les cartes qui illustrent autre chose (muscle, routine).
function zoomable(el) {
  if (el.closest(".mcard,[data-be]")) return;
  el.dataset.zoom = "";
  // Dans une carte cliquable, la photo ne peut pas être un second bouton pour le clavier : la fiche, elle, en a un.
  if (!el.closest("button")) { el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", T("Agrandir la photo") + " : " + name(el.dataset.ex)); }
}
let ZM = null;
function openZoom(el) {
  const id = el.dataset.ex, src = [...el.querySelectorAll("img")].map(i => i.src), hote = el.closest("button"), d = hote?.dataset || {};
  if (!src.length) return;
  // Le geste d'origine de la carte reste possible depuis la photo agrandie.
  const act = d.pick ? [pickSel.has(id) ? "Retirer de la sélection" : "Choisir cet exercice", () => hote.click()]
    : d.alt ? ["Choisir cet exercice", () => hote.click()]
    : d.open || d.altpref ? ["Fiche complète", () => exSheet(id)] : null;
  const vues = [["", "Mouvement"], ["a", "Départ"], ["b", "Arrivée"]];
  $("#zoom").innerHTML = `<div class="zt"><h2>${esc(name(id))}</h2><button class="zx" data-z="x" aria-label="${T("Fermer")}">×</button></div>
   <div class="zs"><div class="zi">${src.map(u => `<img src="${esc(u)}" alt="" draggable="false">`).join("")}</div></div>
   <div class="zb">${src.length > 1 ? `<div class="nong zv">${vues.map(([v, n]) => `<button data-z="v" data-v="${v}" class="${v ? "" : "on"}" aria-pressed="${!v}">${T(n)}</button>`).join("")}</div>` : ""}
   <p>${T("Écarte deux doigts ou touche deux fois la photo pour zoomer.")}</p>${act ? `<button class="btn wide" data-z="act">${T(act[0])}</button>` : ""}</div>`;
  $("#zoom").setAttribute("aria-label", name(id));
  ZM = {k: 1, x: 0, y: 0, pts: new Map(), act: act?.[1], retour: hote || el};
  $("#zoom").hidden = false; document.body.style.overflow = "hidden";
  ["header.top", "#app", "#sheet", "#timer"].forEach(s => { const n = $(s); if (n) n.inert = true; });
  $("#zoom .zx").focus();
}
function closeZoom() {
  if (!ZM) return;
  const r = ZM.retour; ZM = null; $("#zoom").hidden = true; $("#zoom").innerHTML = "";
  if ($("#sheet").hidden) document.body.style.overflow = "";
  ["header.top", "#app", "#sheet", "#timer"].forEach(s => { const n = $(s); if (n) n.inert = false; });
  if (r.isConnected) r.focus({preventScroll: true});
}
// Grossit autour du point (px, py) de la zone photo, sans laisser l'image en sortir.
function zoomTo(k, px, py) {
  const z = ZM, s = $("#zoom .zs"), w = s.clientWidth, h = s.clientHeight, n = Math.max(1, Math.min(5, k));
  z.x = px - (px - z.x) * n / z.k; z.y = py - (py - z.y) * n / z.k; z.k = n;
  z.x = Math.min(0, Math.max(w - w * n, z.x)); z.y = Math.min(0, Math.max(h - h * n, z.y));
  $("#zoom .zi").style.transform = `translate(${z.x}px,${z.y}px) scale(${n})`;
}
{
  const box = $("#zoom"), pos = ev => { const r = $("#zoom .zs").getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  box.addEventListener("click", ev => {
    const t = ev.target.closest("[data-z]"); if (!t || !ZM) return;
    if (t.dataset.z === "x") return closeZoom();
    if (t.dataset.z === "act") { const f = ZM.act; closeZoom(); return f(); }
    $("#zoom .zi").dataset.v = t.dataset.v;
    box.querySelectorAll("[data-z=v]").forEach(b => { b.classList.toggle("on", b === t); b.setAttribute("aria-pressed", b === t); });
  });
  box.addEventListener("pointerdown", ev => {
    if (!ZM || !ev.target.closest(".zs")) return;
    ev.target.setPointerCapture?.(ev.pointerId); ZM.pts.set(ev.pointerId, pos(ev));
    if (ZM.pts.size === 1) ZM.deb = pos(ev); else ZM.deb = null;
  });
  box.addEventListener("pointermove", ev => {
    const p = ZM?.pts.get(ev.pointerId); if (!p) return;
    const q = pos(ev), autre = [...ZM.pts].find(([i]) => i !== ev.pointerId)?.[1];
    ZM.pts.set(ev.pointerId, q);
    if (autre) {
      const e0 = Math.hypot(p[0] - autre[0], p[1] - autre[1]), e1 = Math.hypot(q[0] - autre[0], q[1] - autre[1]);
      ZM.x += (q[0] - p[0]) / 2; ZM.y += (q[1] - p[1]) / 2;
      zoomTo(ZM.k * e1 / (e0 || 1), (q[0] + autre[0]) / 2, (q[1] + autre[1]) / 2);
    } else if (ZM.k > 1) { ZM.x += q[0] - p[0]; ZM.y += q[1] - p[1]; zoomTo(ZM.k, 0, 0); }
  });
  const fin = ev => {
    if (!ZM?.pts.delete(ev.pointerId) || !ZM.deb || ev.type === "pointercancel") return;
    const q = pos(ev), dx = q[0] - ZM.deb[0], dy = q[1] - ZM.deb[1], tap = ZM.tap; ZM.deb = null; ZM.tap = null;
    if (ZM.k === 1 && dy > 90 && dy > Math.abs(dx) * 1.5) return closeZoom();
    if (Math.hypot(dx, dy) > 10) return;
    if (tap && ev.timeStamp - tap.t < 350 && Math.hypot(q[0] - tap.p[0], q[1] - tap.p[1]) < 40) return zoomTo(ZM.k > 1 ? 1 : 2.5, ...q);
    ZM.tap = {t: ev.timeStamp, p: q};
  };
  box.addEventListener("pointerup", fin); box.addEventListener("pointercancel", fin);
  box.addEventListener("wheel", ev => { if (ZM && ev.target.closest(".zs")) { ev.preventDefault(); zoomTo(ZM.k * Math.exp(-ev.deltaY / 300), ...pos(ev)); } }, {passive: false});
  addEventListener("resize", () => { if (ZM) zoomTo(1, 0, 0); });
}

// ---------- Historique d'un exercice ----------
function histOf(id) {
  const out = [];
  for (const s of S.seances) for (const e of s.exos) if (e.id === id) {
    const sets = e.sets.filter(x => x.ok && x.reps > 0 && x.t !== "w");
    if (sets.length) out.push({date: s.date, dl: s.dl, sets, best: Math.max(...sets.map(x => +x.kg || 0)), reps: Math.max(...sets.map(x => +x.reps || 0)), rm: Math.max(...sets.map(x => e1rm(+x.kg || 0, +x.reps))), vol: sets.reduce((a, x) => a + (+x.kg || 0) * x.reps, 0)});
  }
  return out; // du plus récent au plus ancien
}
// Dernière séance de référence : une semaine de décharge ne compte pas.
const lastOf = (id, H = histOf(id)) => H.find(x => !x.dl) || H[0];
const setsTxt = sets => sets.map(x => (x.t === "w" ? T("éch.") + " " : x.t === "d" ? "↘ " : "") + (+x.kg ? W(+x.kg) + " × " : "") + x.reps).join(" · ");

// ---------- Rendu ----------
// Écrans sans onglet : celui sous lequel ils sont rangés.
const PARENT = {splits: "seance", muscles: "plus", nutrition: "plus", complements: "plus", recup: "plus", motivation: "plus", profil: "plus", parcours: "progres"};
const views = {accueil: vAccueil, plus: vPlus, seance: vSeance, exercices: vExercices, muscles: vMuscles, splits: vSplits, depart: vDepart, parametres: vParametres, coach: vCoach};
function current() { const h = location.hash.slice(1); return views[h] ? h : "accueil"; }
function render() {
  const v = current();
  document.querySelectorAll("#tabs a, a.gear, a.coachb").forEach(a => a.classList.toggle("on", a.dataset.v === (PARENT[v] || v)));
  document.body.classList.toggle("onb", v === "depart");
  try {
    $("#app").innerHTML = views[v]();
    hydrate($("#app"));
    after[v]?.();
  } catch (e) { showError(e); }
  veille();
}
// L'écran reste allumé pendant une séance : verrouillé, l'iPhone fige l'app et le minuteur de repos ne sonne pas.
let verrou = null, verrouEnCours = false;
async function veille() {
  const veut = () => !!S.active && current() === "seance" && !document.hidden;
  if (verrouEnCours) return;
  verrouEnCours = true;
  try {
    if (veut() && (!verrou || verrou.released)) verrou = await navigator.wakeLock?.request("screen");
    if (!veut() && verrou) { const l = verrou; verrou = null; await l.release(); }
  } catch {} finally { verrouEnCours = false; }
}
document.addEventListener("visibilitychange", veille);
// Si un écran plante, on l'affiche au lieu d'une page vide ou figée, avec le détail à envoyer pour corriger.
function showError(e) {
  console.error(e);
  $("#app").innerHTML = `<section class="wrap sec narrow"><div class="card set danger"><h3>${T("Oups, cet écran n'a pas pu s'afficher")}</h3>
   <p class="small">${T("Recharge l'app. Si ça recommence, envoie une capture de ce message.")}</p>
   <pre class="small" style="white-space:pre-wrap;word-break:break-word">${esc(String(e && (e.stack || e.message) || e).slice(0, 600))}</pre>
   <div class="row"><button class="btn sm" onclick="location.reload()">${T("Recharger")}</button><a class="btn sm ghost" href="#accueil">${T("Accueil")}</a></div></div></section>`;
}
const after = {};
// Retour du téléphone avec une photo ou une fiche ouverte : on ferme la fiche et on reste sur la page.
// aller() change de page en gardant la fenêtre ouverte (résumé de fin de séance).
let garder = false, annule = null;
function aller(h) { if (location.hash === h) return; garder = true; location.hash = h; }
addEventListener("hashchange", ev => {
  const attendu = annule; annule = null;
  if (attendu !== null && location.hash === attendu) return;
  const g = garder; garder = false;
  if (!g && !location.hash.startsWith("#p=") && (ZM || !$("#sheet").hidden)) {
    if (ZM) closeZoom(); else if (BLD?.sub) builder(); else closeSheet();
    const vue = location.hash; annule = new URL(ev.oldURL).hash; history.forward();
    // Pas de page suivante (ce n'était pas un retour) : on affiche la page demandée.
    setTimeout(() => { if (annule !== null && location.hash === vue) { annule = null; render(); scrollTo(0, 0); } }, 400);
    return;
  }
  render(); scrollTo(0, 0);
});

// ---- Accueil ----
function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function weekStats() {
  const ws = weekStart();
  const s = S.seances.filter(x => parseDay(x.date) >= ws);
  return {n: s.length, vol: s.reduce((a, x) => a + volOf(x), 0), sets: s.reduce((a, x) => a + x.exos.reduce((b, e) => b + e.sets.filter(z => z.ok && z.t !== "w").length, 0), 0)};
}
const volOf = s => s.exos.reduce((a, e) => a + e.sets.filter(x => x.ok && x.t !== "w").reduce((b, x) => b + (+x.kg || 0) * (+x.reps || 0), 0), 0);
function nextOfSplit() {
  const sp = SPLITS.find(x => x.id === S.prefs.split); if (!sp) return null;
  return {sp, nom: nomsDe(sp)[rangSuivant(sp)]};
}
function rangSuivant(sp) {
  const order = nomsDe(sp), last = S.seances.find(s => s.split === sp.id && order.includes(s.nom));
  return last ? (order.indexOf(last.nom) + 1) % order.length : 0;
}
const faiteAuj = () => S.seances.some(s => s.date === today());
// Séances prévues sur les n prochains jours. Les jours viennent de la semaine, l'ordre vient de la rotation : le calendrier, les paramètres et l'accueil annoncent ainsi la même séance.
// brut : sans tenir compte des pauses ni du repos demandé aujourd'hui.
function aVenir(sp, n, js, brut) {
  const jours = planOf(sp, js), order = nomsDe(sp), a = S.active, enCours = a && a.split === sp.id ? order.indexOf(a.nom) : -1, out = [];
  let i = enCours >= 0 ? enCours + 1 : rangSuivant(sp);
  for (let k = enCours >= 0 || faiteAuj() ? 1 : 0; k < n; k++) {
    const d = new Date(); d.setDate(d.getDate() + k); const ds = today(d), wd = wdOf(d);
    if (jours[wd] === "Repos" || !brut && (MO.paused(ds) || !k && BE.reposVoulu(ds))) continue;
    out.push({ds, wd, nom: order[i++ % order.length]});
  }
  return out;
}
// Les 7 prochains jours, repos compris.
function semaineAVenir(sp, js) {
  const l = aVenir(sp, 8, js, true), de = S.active?.split === sp.id || faiteAuj() ? 1 : 0;
  return Array.from({length: 7}, (_, k) => { const d = new Date(); d.setDate(d.getDate() + de + k); return l.find(x => x.ds === today(d)) || {wd: wdOf(d), nom: "Repos"}; });
}
function vAccueil() {
  const w = weekStats(), nx = nextOfSplit(), js = S.prefs.joursSem, faite = nx && faiteAuj(), voulu = BE.reposVoulu(today()), rest = nx && (faite || voulu || js?.length && !js.includes(wdOf())), nd = rest ? nextDay(voulu || faite ? 1 : 0) : null;
  return `<section class="band"><div class="wrap">
      <p class="mute">${esc(new Date().toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</p>
      <h1>${S.active ? T("Ta séance est en cours") : faite ? T("Séance du jour faite") : rest ? T("Aujourd'hui : repos") : nx ? T("Aujourd'hui :") + " " + esc(T(nx.nom)) : T("Prêt pour l'entraînement ?")}</h1>
      <p class="mute">${S.active ? esc(T(S.active.nom)) + " · " + F("{0} exercices", S.active.exos.length) : rest ? nd ? F("Prochaine séance : {0}, {1}", esc(T(nx.nom)), esc(nd.d.toLocaleDateString(LOC(), {weekday: "long"}))) : F("Prochaine séance : {0}", esc(T(nx.nom))) : nx ? T("Programme suivi :") + " " + esc(T(nx.sp.nom)) : T("Lance une séance libre ou choisis un split à suivre.")}</p>
      <div class="row" style="margin-top:16px">
        ${S.active ? `<a class="btn" href="#seance">${T("Reprendre la séance")}</a>` : nx ? `<button class="btn" data-start-split="${nx.sp.id}" data-nom="${esc(nx.nom)}">${T("Démarrer")} ${esc(T(nx.nom))}</button><button class="btn ghost" data-bsplit="${nx.sp.id}" data-nom="${esc(nx.nom)}">${T("Modifier")}</button><a class="btn ghost" href="#seance">${T("Autre séance")}</a>` : `<a class="btn" href="#seance">${T("Commencer une séance")}</a><a class="btn ghost" href="#splits">${T("Choisir un split")}</a>`}
      </div>
      <div class="stats" style="margin-top:22px">
        <div class="stat"><div class="big">${w.n}</div><div class="mute small">${F("séances cette semaine", w.n)}</div></div>
        <div class="stat"><div class="big">${w.sets}</div><div class="mute small">${F("séries validées", w.sets)}</div></div>
        <div class="stat"><div class="big">${TN(w.vol)}</div><div class="mute small">${T("volume soulevé")}</div></div>
      </div>
  </div></section>
  <section class="wrap" style="padding-top:20px">${conseilDuJour()}
   <div class="card ligs">${suivi()}</div>
   <div class="card" id="calCard" style="margin-top:14px">${calHtml()}</div></section>`;
}
// Un seul encadré à la fois sur l'accueil, le plus important d'abord.
function conseilDuJour() {
  if (S.active) return "";
  return sauvHtml() || EN.home() || (S.prefs.onboarded && S.prefs.onboarded !== "passé" ? "" : `<div class="card soft"><h3>${T("Nouveau : ton programme personnalisé")}</h3><p class="small">${T("Réponds à quelques questions (poids, objectif, jours, matériel) : l'app te propose un split avec ses exercices. Tes séances et tes poids sont conservés.")}</p><div class="row"><button class="btn sm" data-reprendre>${T("Répondre au questionnaire")}</button><button class="btn sm ghost" data-qhide>${T("Plus tard")}</button></div></div>`);
}
// Une ligne à toucher : attrs est un lien (href) ou une action (data-…). sous est du HTML déjà échappé.
const ligne = (attrs, titre, sous) => { const b = attrs.startsWith("href") ? "a" : "button"; return `<${b} class="lig" ${attrs}><span><b>${T(titre)}</b><span class="mute small">${sous}</span></span><span aria-hidden="true" class="chev">›</span></${b}>`; };
const objSous = () => { const p = prof(), o = OBJ[p.objectif], cur = S.poids.at(-1)?.kg; return o ? esc(T(o.nom)) + (p.poidsCible ? " · " + (cur ? W(cur) + " / " : "") + W(p.poidsCible) : "") : T("Prise de muscle, perte de poids ou force"); };
function suivi() {
  const mo = MO.home();
  return ligne('href="#parcours"', JO.NOM, JO.home()) + (mo ? ligne('href="#motivation"', "Motivation", mo) : "") + ligne(prof().objectif ? "data-objv" : "data-obj", "Mon objectif", objSous())
    + ligne('href="#nutrition"', "Nutrition", NUT.home()) + ligne('href="#recup"', "Récupération", BE.home());
}

// ---- Plus : tout ce qui n'a pas d'onglet ----
function vPlus() {
  return `<section class="band"><div class="wrap"><h1>${T("Plus")}</h1></div></section>
  <section class="wrap sec narrow"><h2>${T("Mon suivi")}</h2><div class="card ligs">${ligne('href="#parcours"', JO.NOM, JO.home())}${ligne('href="#nutrition"', "Nutrition", T("Journal alimentaire, plats de la semaine et liste de courses."))}${ligne('href="#recup"', "Récupération", T("Sommeil, eau, repos, fatigue, douleurs et mobilité"))}${ligne('href="#motivation"', "Motivation", T("Série, objectifs, défis, badges et rappels"))}${ligne('href="#profil"', "Mon profil sportif", T("Partage et confidentialité"))}</div>
   <h2 style="margin-top:26px">${T("Apprendre")}</h2><div class="card ligs">${ligne('href="#splits"', "Les splits", T("Répartir les muscles sur la semaine"))}${ligne('href="#muscles"', "Guide des muscles", T("Comment travailler chaque muscle"))}${ligne("data-bases", "Les bases pour progresser", F("{0} conseils", CONSEILS.length))}${ligne("data-guide", "Guide de l'application", T("Comment bien utiliser l'app, étape par étape"))}</div>
   <h2 style="margin-top:26px">${T("Application")}</h2><div class="card ligs">${ligne('href="#coach"', "Coach", T("Il prépare ta séance et répond à tes questions"))}${ligne('href="#parametres"', "Paramètres", T("Langue, unités, rappels et sauvegarde"))}</div></section>`;
}
const basesSheet = () => openSheet(`<h2 class="ttl">${T("Les bases pour progresser")}</h2><div class="list" style="margin-top:14px">${CONSEILS.map(([t, d]) => `<div class="card"><h3>${esc(T(t))}</h3><p class="mute">${esc(T(d))}</p></div>`).join("")}</div>`);
function seanceCard(s, open) {
  const dur = s.fin && s.debut && s.fin - s.debut >= 30000 ? fmtDur(s.fin - s.debut) : "";
  return `<details class="hist" ${open ? "open" : ""}><summary><span><b>${esc(T(s.nom))}</b><br><span class="mute small">${esc(fmtDate(s.date))}${dur ? " · " + esc(dur) : ""} · ${W(volOf(s))}</span></span><span class="tag">${s.dl ? T("Décharge") + " · " : ""}${F("{0} exos", s.exos.length)}</span></summary>
  <div class="list" style="margin-top:8px">${s.exos.map(e => `<div><b>${esc(name(e.id))}</b><div class="mute small">${esc(setsTxt(e.sets.filter(x => x.ok))) || "—"}</div></div>`).join("")}</div>
  ${s.notes ? `<p class="mute small">${T("Note :")} ${esc(s.notes)}</p>` : ""}
  <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-en="edit" data-v="${esc(s.id)}">${T("Modifier")}</button><button class="btn sm ghost" data-repeat="${esc(s.id)}">${T("Refaire cette séance")}</button><button class="btn sm ghost" data-saveprog="${esc(s.id)}">${T("Enregistrer comme programme")}</button>${PA.btn("seance", s.id)}<button class="btn sm ghost" data-delseance="${esc(s.id)}">${T("Supprimer")}</button></div></details>`;
}


// ---- Guide ----
function guideSheet() {
  openSheet(`<h2 class="ttl">${T("Guide de l'application")}</h2><p class="mute">${T("Les étapes pour bien utiliser l'app. Touche « Y aller » pour ouvrir la page correspondante.")}</p>
   <div class="list" style="margin-top:14px">${window.GUIDE.map(([t, d, v], i) => `<div class="card" style="display:flex;gap:14px"><span class="big" style="font-size:30px;color:var(--acc2);flex:none;width:28px">${i + 1}</span><div><h3>${esc(T(t))}</h3><p class="small">${esc(T(d))}</p><a class="btn sm ghost" href="#${v}" data-close>${T("Y aller")}</a></div></div>`).join("")}</div>
   <button class="btn wide" data-close style="margin-top:14px">${T("Compris")}</button>`);
}

// ---- Objectif ----
function objCard() {
  const p = prof(), o = OBJ[p.objectif];
  if (!o) return `<h3>${T("Mon objectif")}</h3><p class="mute">${T("Prendre du muscle, perdre du poids, gagner en force ? Choisis ton objectif : l'app te suggère un programme et des conseils adaptés.")}</p><button class="btn" data-obj>${T("Définir mon objectif")}</button>`;
  const cur = S.poids.at(-1)?.kg, dep = p.poidsDepart, cib = p.poidsCible;
  let bar = "";
  if (cur && dep && cib && dep !== cib) { const pc = Math.max(0, Math.min(100, (cur - dep) / (cib - dep) * 100)); bar = `<div style="margin:10px 0"><div class="row" style="justify-content:space-between" ><span class="small">${T("Départ")} ${W(dep)}</span><b>${W(cur)}</b><span class="small">${T("Objectif")} ${W(cib)}</span></div><div style="height:10px;background:var(--line);border-radius:5px;overflow:hidden;margin-top:6px"><i style="display:block;height:100%;width:${pc}%;background:var(--acc2)"></i></div><p class="note">${F("{0} % du chemin parcouru · reste {1}", fmtNum(pc), W(Math.abs(cib - cur)))}</p></div>`; }
  else if (cib) bar = `<p class="small">${T("Poids visé :")} <b>${W(cib)}</b>${cur ? " · " + T("actuel") + " " + W(cur) : ""}. ${T("Ajoute ton poids dans Progrès pour suivre la courbe.")}</p>`;
  return `<div class="row" style="justify-content:space-between"><h3>${T("Objectif :")} ${esc(T(o.nom))}</h3><button class="btn sm ghost" data-obj>${T("Modifier")}</button></div>${bar}
    <ul style="padding-inline-start:18px;margin:8px 0">${o.conseils.slice(0, 3).map(c => `<li class="small">${esc(T(c))}</li>`).join("")}</ul>
    <button class="btn sm ghost" data-objtips>${T("Tous les conseils")}</button> <a class="btn sm ghost" href="#splits">${T("Mon programme conseillé")}</a>`;
}
function objSheet() {
  const p = prof(), cur = S.poids.at(-1)?.kg ? roundU(S.poids.at(-1).kg) : "";
  openSheet(`<h2 class="ttl">${T("Mon objectif")}</h2><form id="objF" class="list" style="margin-top:12px">
    <label><b>${T("Mon but")}</b><select class="f" id="oObj">${Object.entries(OBJ).map(([k, o]) => `<option value="${k}" ${p.objectif === k ? "selected" : ""}>${esc(T(o.nom))}</option>`).join("")}</select></label>
    <div class="two"><label><b>${UT("Poids actuel (kg)")}</b><input class="f" id="oCur" inputmode="decimal" value="${esc(cur)}"></label><label><b>${UT("Poids visé (kg)")}</b><input class="f" id="oCib" inputmode="decimal" value="${esc(p.poidsCible ? roundU(p.poidsCible) : "")}"></label></div>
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
  const fin = new Date(y, m, nd), prevu = Object.fromEntries((sp ? aVenir(sp, Math.round((fin - parseDay(td)) / 864e5) + 1) : []).map(x => [x.ds, x.nom]));
  const by = {}; S.seances.forEach(s => (by[s.date] = by[s.date] || []).push(s));
  let cells = "";
  for (let i = 0; i < off; i++) cells += `<span></span>`;
  for (let d = 1; d <= nd; d++) {
    const ds = y + "-" + pad(m + 1) + "-" + pad(d), plan = prevu[ds] || "";
    const done = by[ds], pau = !done && MO.paused(ds);
    cells += `<button class="cd ${done ? "done" : ""} ${plan ? "plan" : ""} ${pau ? "pau" : ""} ${ds === td ? "td" : ""}" ${done ? `data-day="${ds}"` : ""} title="${esc(done ? done.map(s => T(s.nom)).join(", ") : T(plan))}" aria-label="${d} ${MOIS[m]}${done ? ", " + T("séance faite") : plan ? ", " + T("prévu :") + " " + esc(T(plan)) : pau ? ", " + T("pause") : ""}">${d}</button>`;
  }
  const nMonth = S.seances.filter(s => s.date.startsWith(y + "-" + pad(m + 1))).length;
  return `<div class="row" style="justify-content:space-between"><h3>${MOIS[m]} ${y}</h3><div><button class="x chev" data-cal="-1" aria-label="${T("Mois précédent")}">‹</button><button class="x chev" data-cal="1" aria-label="${T("Mois suivant")}">›</button></div></div>
   <div class="cal">${Array.from({length: 7}, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOC(), {weekday: "narrow"})).map(j => `<b>${j}</b>`).join("")}${cells}</div>
   <p class="note"><span class="dot"></span> ${F("séance faite ({0} ce mois-ci)", nMonth)}${sp ? ` · <span class="dot o"></span> ${T("prévue")} (${esc(T(sp.nom))})` : ""}</p>`;
}

// ---- Éditeur de séance : programme perso (BLD.id) ou séance d'un split (BLD.key), sans la démarrer ----
const SP = id => SPLITS.find(x => x.id === id);
let BLD = null, pickMode = "seance";
const nombre = v => { const n = parseFloat(String(v).replace(",", ".")); return n > 0 ? n : ""; };
// Séries détaillées d'un exercice (option s, charges en kg) : celles enregistrées, sinon celles de la dernière fois.
function detail([id, c, o = {}]) {
  if (o.s) return [id, c, o];
  const h = lastOf(id), l = h?.sets.filter(x => !x.t) || [], hs = l.length ? l : h?.sets || [], rg = repsRange(c), n = Math.max(1, parseInt(c) || hs.length || 3);
  const base = Array.from({length: n}, (_, i) => { const x = hs[i] || hs.at(-1); return {kg: +x?.kg || "", reps: +x?.reps || rg?.[0] || ""}; });
  return [id, c, {...o, s: [...EN.wuSets(o.w || 0).map(x => ({kg: "", reps: x.ph.reps, t: "w"})), ...base, ...Array.from({length: o.d || 0}, () => ({kg: "", reps: base.at(-1).reps, t: "d"}))]}];
}
const butDe = c => String(c || "").split("×")[1] || "";
function openBld(b) { BLD = {...b, exos: b.exos.map(x => detail(x[2]?.s ? [x[0], x[1], {...x[2], s: x[2].s.map(y => ({...y}))}] : [b.key ? choix(x[0]) : x[0], x[1], x[2]]))}; builder(); }
const openSplit = (id, nom) => { const sp = SPLITS.find(x => x.id === id); openBld({key: persoKey(id, nom), sp: id, cle: nom, nom: T(nom), exos: splitItems(sp, nom)}); };
const newSeance = id => openBld({sp: id, nom: "", exos: []});
function builder(keep) {
  const y = keep ? $("#sheetIn").scrollTop : 0, n = BLD.exos.length;
  BLD.sub = false; pickMode = "seance"; BLD.exos = BLD.exos.map(detail);
  openSheet(`<h2 class="ttl">${BLD.key ? T("Modifier la séance") + " : " + esc(T(BLD.cle)) : BLD.sp ? T("Ajouter une séance") : T(S.programmes.some(p => p.id === BLD.id) ? "Modifier mon programme" : "Créer mon programme")}</h2>
   ${BLD.key ? `<p class="mute small">${T("Tes changements deviennent ta séance par défaut, avec tes charges et tes répétitions. Pas besoin de la démarrer.")}</p>` : BLD.sp ? `<p class="mute small">${T("Donne-lui le nom que tu veux et choisis ses exercices. Elle rejoint ton split après les autres séances.")}</p>` : ""}
   ${`<label><b>${T("Nom")}</b><input class="f" id="bNom" value="${esc(BLD.nom)}" maxlength="40" placeholder="${T("Ex : Push lourd, Jambes, Haut du corps…")}"></label>`}
   ${BLD.sp && !BLD.key && retirees(SP(BLD.sp)).length ? `<p class="small" style="margin:12px 0 6px"><b>${T("Ou remets une séance supprimée :")}</b></p><div class="chips">${retirees(SP(BLD.sp)).map(x => `<button class="chip" data-bremet="${esc(x)}">+ ${esc(T(x))}</button>`).join("")}</div>` : ""}
   <div class="list" style="margin:14px 0">${BLD.exos.map(([id, c, o], i) => `<div class="wex ${o.ss && i < n - 1 ? "ssn" : ""}"><div class="hd">${ph(id)}<h3 style="flex:1">${esc(name(id))}</h3><div style="flex:none"><button class="x" data-bup="${i}" aria-label="${T("Monter")}" ${i ? "" : "disabled"}>↑</button><button class="x" data-brm="${i}" aria-label="${T("Retirer l'exercice")}">×</button></div></div>
     <table class="sets"><thead><tr><th>${T("Série")}</th><th>${UT(isPdc(id) ? "Lest (kg)" : "Charge (kg)")}</th><th>${T("Reps")}</th><th></th></tr></thead><tbody>${o.s.map((x, j) => `<tr><td>${EN.typeBtn(o.s, j, `data-btype="${i}-${j}"`)}</td><td><input inputmode="decimal" id="bkg-${i}-${j}" data-bkg="${i}-${j}" value="${x.kg ? roundU(x.kg) : ""}" placeholder="${x.t ? T("auto") : isPdc(id) ? "0" : ""}" aria-label="${F("Charge série {0}", j + 1)}"></td><td><input inputmode="numeric" id="brp-${i}-${j}" data-brp="${i}-${j}" value="${esc(x.reps)}" placeholder="${/max/.test(c) ? "max" : ""}" aria-label="${F("Répétitions série {0}", j + 1)}"></td><td><button class="x" data-brmset="${i}-${j}" aria-label="${T("Supprimer la série")}" ${o.s.length > 1 ? "" : "disabled"}>×</button></td></tr>`).join("")}</tbody></table>
     <label class="small row" style="margin-top:8px;flex-wrap:nowrap"><span>${T("Objectif de reps")}</span><input class="f" dir="ltr" id="bC-${i}" data-bc="${i}" value="${esc(butDe(c))}" placeholder="8–10" style="width:110px;min-height:38px"></label>
     <div class="opts" style="margin-top:8px"><button class="btn sm ghost" data-baddset="${i}">${T("+ Série")}</button><button class="btn sm ghost" data-bswap="${i}">⇄ ${T("Changer d'exercice")}</button>${i < n - 1 ? `<button class="btn sm ghost ${o.ss ? "act" : ""}" data-en="bopt" data-v="ss-${i}" aria-pressed="${!!o.ss}">${T("Superset ↓")}</button>` : ""}${EN.reposSel(id)}</div></div>`).join("") || `<p class="mute">${T("Ajoute les exercices de ta séance.")}</p>`}</div>
   <button class="btn dark wide" data-badd>${T("+ Ajouter des exercices")}</button>
   <div class="row bfin"><button class="btn" data-bsave style="flex:1">${T("Enregistrer")}</button>${n ? `<button class="btn ghost" data-en="bgo" style="flex:1">${T("Démarrer")}</button>` : ""}</div>
   ${BLD.key ? `<div class="row" style="margin-top:10px">${S.prefs.perso?.[BLD.key] && Object.hasOwn(SP(BLD.sp).seances, BLD.cle) ? `<button class="btn sm ghost" data-borig>${T("Rétablir l'original")}</button>` : ""}<button class="btn sm ghost" data-delses="${BLD.sp}" data-nom="${esc(BLD.cle)}">${T("Supprimer la séance")}</button></div>` : ""}
   <p class="note">${T("Touche le numéro d'une série pour changer son type : normale, É (échauffement, ne compte pas dans tes records) ou D (dropset).")}</p>
   <p class="note">${T("Superset ↓ enchaîne l'exercice avec le suivant, sans repos. Le temps de repos choisi est retenu pour cet exercice.")}</p>`);
  $("#sheetIn").scrollTop = y;
}
// Exercices prêts à enregistrer : nombre de séries et options déduits du tableau.
function bldItems() {
  return BLD.exos.map(([id, c, o], i) => {
    const l = o.s.filter(x => !x.t), rg = repsRange(c), r = l.map(x => +x.reps).filter(Boolean); let but = butDe(c);
    // Reps changées à la main hors de l'objectif (ou pas d'objectif) : l'objectif suit.
    if (r.length && (!but || rg && l.some(x => x.e && +x.reps && (+x.reps < rg[0] || +x.reps > rg[1])))) { const a = Math.min(...r), b = Math.max(...r); but = a === b ? String(a) : a + "–" + b; }
    const op = {s: o.s.map(({kg, reps, t}) => ({kg, reps, ...(t ? {t} : {})}))}, w = o.s.filter(x => x.t === "w").length, d = o.s.filter(x => x.t === "d").length;
    if (w) op.w = w; if (d) op.d = d; if (o.ss && i < BLD.exos.length - 1) op.ss = 1;
    return [id, (l.length || 1) + "×" + but, op];
  });
}
// Nom interne de la séance de split en cours d'édition ("" et un message si le nom ne va pas).
function bldNom() {
  const sp = SP(BLD.sp), v = BLD.nom.replace(/[|\s]+/g, " ").trim(), eq = (a, b) => a.toLowerCase() === b.toLowerCase();
  if (!v) { toast(T("Donne un nom à ta séance")); $("#bNom")?.focus(); return ""; }
  if (BLD.cle && v === T(BLD.cle)) return BLD.cle;
  if (["Repos", T("Repos")].some(x => eq(x, v)) || nomsDe(sp).some(n => n !== BLD.cle && (eq(n, v) || eq(T(n), v)))) { toast(T("Ce nom est déjà pris")); $("#bNom")?.focus(); return ""; }
  return Object.keys(sp.seances).find(n => eq(T(n), v)) || v;
}
// Renvoie le nom enregistré, ou "" si le nom ne va pas.
function bldSave() {
  const exos = bldItems();
  if (BLD.sp) {
    const sp = SP(BLD.sp), nom = bldNom(); if (!nom) return "";
    if (!BLD.key) addSeance(sp, nom); else if (nom !== BLD.cle) renSeance(sp, BLD.cle, nom);
    BLD.cle = nom; BLD.key = persoKey(sp.id, nom); S.prefs.perso = {...S.prefs.perso, [BLD.key]: exos}; saveLocal(); return nom;
  }
  put("programmes", {id: BLD.id, nom: BLD.nom.trim() || T("Mon programme"), exos}); return BLD.nom;
}
// Démarrer depuis l'éditeur : une séance de split ou un programme déjà créé est d'abord enregistré.
function bldGo() {
  if (!BLD.exos.length) return toast(T("Ajoute au moins un exercice"));
  const b = BLD, exos = bldItems(), saved = b.sp || S.programmes.some(p => p.id === b.id); if (saved && !bldSave() && b.sp) return;
  const go = () => { BLD = null; closeSheet(); newWorkout(b.sp ? b.cle : b.nom.trim() || T("Ma séance"), exos, b.sp || null, saved && !b.sp ? b.id : null); };
  S.active ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go();
}

// ---- Séance ----
// Séance « par défaut » : la version perso d'une séance de split (prefs.perso) ou le programme lui-même.
const persoKey = (sp, nom) => sp + "|" + nom;
const splitItems = (sp, nom) => S.prefs.perso?.[persoKey(sp.id, nom)] || (Object.hasOwn(sp.seances, nom) ? sp.seances[nom] : []);
// Séances ajoutées, retirées ou renommées par la personne : prefs.plan[split] = {noms : séances dans l'ordre, sem : semaine type}.
const semDe = sp => S.prefs.plan?.[sp.id]?.sem || sp.semaine;
const nomsDe = sp => S.prefs.plan?.[sp.id]?.noms || [...new Set(sp.semaine.filter(x => x !== "Repos"))];
function setPlan(sp, noms, sem) { S.prefs.plan = {...S.prefs.plan, [sp.id]: {noms, sem}}; }
// La nouvelle séance prend le premier jour de repos après la dernière séance ; semaine pleine : elle entre quand même dans la rotation.
function addSeance(sp, nom) {
  const sem = [...semDe(sp)], d = sem.findLastIndex(x => x !== "Repos"), i = d < 6 ? d + 1 : sem.lastIndexOf("Repos");
  if (i >= 0) sem[i] = nom; setPlan(sp, [...nomsDe(sp), nom], sem);
}
// Le contenu (prefs.perso) est gardé, pour pouvoir remettre la séance.
function delSeance(sp, nom) {
  setPlan(sp, nomsDe(sp).filter(x => x !== nom), semDe(sp).map(x => x === nom ? "Repos" : x));
  if (S.active?.src?.key === persoKey(sp.id, nom)) { S.active.src = null; saveActive(); }
}
function renSeance(sp, a, b) {
  const f = x => x === a ? b : x, k = persoKey(sp.id, a), k2 = persoKey(sp.id, b);
  setPlan(sp, nomsDe(sp).map(f), semDe(sp).map(f));
  S.prefs.perso = {...S.prefs.perso}; delete S.prefs.perso[k];
  // L'historique suit le nouveau nom, sinon la rotation perdrait la dernière séance faite.
  S.seances.filter(x => x.split === sp.id && x.nom === a).forEach(x => put("seances", {...x, nom: b}));
  if (S.active?.src?.key === k) { S.active.src = {key: k2}; if (S.active.nom === a) S.active.nom = b; saveActive(); }
}
const retirees = sp => { const l = nomsDe(sp); return [...new Set([...Object.keys(sp.seances), ...Object.keys(S.prefs.perso || {}).filter(k => k.startsWith(sp.id + "|")).map(k => k.slice(sp.id.length + 1))])].filter(n => !l.includes(n)); };
// Jours choisis et nombre de séances différents : on l'explique, sinon le calendrier surprend.
function joursNote(sp) {
  const j = S.prefs.joursSem?.length, n = seqDe(sp).length;
  return S.prefs.plan?.[sp.id] && S.prefs.split === sp.id && j && j !== n ? `<p class="note">${F("Tu as {0} jours d'entraînement par semaine pour {1} séances : elles s'enchaînent d'une semaine à l'autre.", j, n)} <a href="#parametres">${T("Changer mes jours")}</a></p>` : "";
}
function srcOf(nom, split, progId) {
  if (progId) return {prog: progId};
  const sp = SPLITS.find(x => x.id === split);
  if (sp && nomsDe(sp).includes(nom)) return {key: persoKey(sp.id, nom)};
  const p = S.programmes.find(x => x.nom.trim().toLowerCase() === String(nom).trim().toLowerCase());
  return p ? {prog: p.id} : null;
}
function cibleOf(e) { const l = e.sets.filter(x => !x.t), n = l.length || 1, r = (e.cible || "").split("×")[1] || l.find(x => x.ok)?.reps || l[0]?.reps || ""; return n + "×" + r; }
// Un exercice de programme : [id, "3×8–10", options]. Options : w = séries d'échauffement, d = dropsets, ss = superset avec le suivant.
function itemOf(e) {
  const o = {}, w = e.sets.filter(x => x.t === "w").length, d = e.sets.filter(x => x.t === "d").length;
  if (w) o.w = w; if (d) o.d = d; if (e.ss) o.ss = 1;
  return Object.keys(o).length ? [e.id, cibleOf(e), o] : [e.id, cibleOf(e)];
}
// Exercice d'une séance en cours dont les charges et reps sont enregistrées avec la séance (e.plan) : option s, en kg.
function itemPlan(e) {
  const it = itemOf(e); if (!e.plan) return it;
  return [it[0], it[1], {...it[2], s: e.sets.map(x => ({kg: nombre(x.kg) && Math.round(fromU(nombre(x.kg)) * 1e4) / 1e4, reps: nombre(x.reps), ...(x.t ? {t: x.t} : {})}))}];
}
const itemsOk = s => s.exos.map(e => itemOf({...e, sets: e.sets.filter(x => x.ok)}));
// exact : garder les exercices tels quels (séance du coach), sans appliquer les remplacements habituels.
function newWorkout(nom, items, split, progId, exact) {
  S.active = null; MENU = null;
  const exos = items.map(([id, cible, o]) => ({...mkEx(exact || o?.s ? id : choix(id), cible, o), orig: id}));
  S.active = {id: uid(), nom, date: today(), debut: null, split: split || null, src: srcOf(nom, split, progId), base: JSON.stringify(exos.map(itemPlan)), exos};
  if (EN.dlOn()) S.active.dl = true;
  saveActive(); location.hash = "#seance"; render();
}
const incU = () => +S.prefs.inc || (UL ? 5 : 2.5);
function repsRange(c) { const r = String(c || "").split("×")[1] || "", m = r.match(/(\d+)\s*[–-]\s*(\d+)/); if (m) return [+m[1], +m[2]]; const n = parseInt(r); return n ? [n, n] : null; }
function mkEx(id, cible, o = {}) {
  const H = histOf(id), R = H.filter(x => !x.dl), h = lastOf(id, H), dl = S.active ? !!S.active.dl : EN.dlOn();
  const norm = x => { const l = x.sets.filter(y => !y.t); return l.length ? l : x.sets; }, hs = h ? norm(h) : [];
  const n = Math.max(1, parseInt(cible) || hs.length || 3), rg = repsRange(cible);
  // Les charges et reps de la dernière fois sont pré-remplies (modifiables) pour pouvoir les battre.
  const last = i => hs[i] || hs.at(-1);
  // Progression conseillée : si toutes les séries ont atteint le haut de la fourchette la dernière fois, on ajoute l'incrément.
  const up = !!(!dl && h && rg && hs.length >= n && hs.slice(0, n).every(x => +x.kg > 0 && +x.reps >= rg[1])), inc = up ? incU() : 0;
  // Deux séances de suite sous le bas de la fourchette (au moins la moitié des séries), sans avoir déjà allégé : on baisse de 10 %.
  const rate = x => { const l = norm(x); return l.filter(y => +y.kg > 0 && +y.reps < rg[0]).length * 2 >= l.length; };
  const down = !!(!dl && !up && rg && R[1] && rate(R[0]) && rate(R[1]) && R[0].best >= R[1].best * .97);
  const less = kg => { const v = roundU(kg), x = EN.rnd(v * .9); return x < v ? x : Math.max(0, v - 1); };
  const mk = (_, i) => { const l = last(i), kg = !+l?.kg ? "" : down || dl ? less(+l.kg) : Math.round((roundU(+l.kg) + inc) * 100) / 100; return {kg: String(kg), reps: inc || down ? String(rg[0]) : l?.reps ? String(l.reps) : "", ok: false, ph: {kg: "", reps: rg ? rg[0] : ""}}; };
  // Séries enregistrées avec la séance : reprises telles quelles (allégées en décharge), la progression reste un conseil.
  if (o.s) {
    const nb = {w: 0, d: 0, n: 0}, wu = EN.wuSets(o.s.filter(x => x.t === "w").length), keep = Math.ceil(o.s.filter(x => !x.t).length / 2);
    const l = o.s.map(x => {
      const k = nb[x.t || "n"]++, v = x.kg || (x.t ? "" : last(k)?.kg) || "", m = x.t === "w" ? wu[k] : x.t === "d" ? EN.dropSet(k, x.reps) : null;
      return {kg: v ? String(dl ? less(+v) : roundU(+v)) : "", reps: x.reps ? String(x.reps) : "", ok: false, ph: {kg: "", reps: m?.ph.reps || (rg ? rg[0] : "")}, ...(x.t ? {t: x.t} : {}), ...(m && !v ? {pc: m.pc} : {}), k};
    }).filter(x => !dl || x.t === "w" || !x.t && x.k < keep).map(({k, ...x}) => x);
    const e = {id, cible: cible || "", plan: true, prog: up && Math.max(...o.s.map(x => +x.kg || 0)) <= h.best ? inc : 0, down: false, sets: l};
    if (o.ss) e.ss = true;
    return e;
  }
  const sets = Array.from({length: dl ? Math.ceil(n / 2) : n}, mk);
  const e = {id, cible: cible || "", prog: inc, down, sets: [...EN.wuSets(o.w || 0), ...sets, ...Array.from({length: dl ? 0 : o.d || 0}, (_, k) => EN.dropSet(k, sets.at(-1).reps || sets.at(-1).ph.reps))]};
  if (o.ss) e.ss = true;
  return e;
}
// Enregistre la séance terminée comme séance par défaut. Renvoie le nom enregistré, ou "" si rien n'a changé.
function saveDefault(a, force) {
  if (a.dl) return ""; // une séance de décharge est volontairement réduite
  const items = a.exos.filter(e => !e.fait).map(e => e.jour || itemPlan(e));
  if (!items.length || (!force && JSON.stringify(items) === a.base)) return "";
  const src = a.src || srcOf(a.nom, a.split);
  if (src?.key) { S.prefs.perso = {...S.prefs.perso, [src.key]: items}; saveLocal(); return T(src.key.split("|")[1]); }
  const p = src?.prog && S.programmes.find(x => x.id === src.prog);
  if (p) { put("programmes", {...p, exos: items}); return p.nom; }
  if (!force) return "";
  put("programmes", {id: uid(), nom: a.nom, exos: items}); return a.nom;
}
// Résumé d'une séance enregistrée : séries × reps, et la charge la plus lourde si elle est enregistrée.
const itemsHtml = (l, sp) => `<ul class="its">${l.map(([id, c, o]) => { const kg = Math.max(0, ...(o?.s || []).filter(x => !x.t).map(x => +x.kg || 0)); return `<li><span>${esc(name(sp && !o?.s ? choix(id) : id))}</span><b><bdi>${esc(T(c))}</bdi>${kg ? ` · <bdi>${W(kg)}</bdi>` : ""}</b></li>`; }).join("")}</ul>`;
function vSeance() {
  const a = S.active;
  if (!a) {
    const suivi = SPLITS.find(x => x.id === S.prefs.split);
    return `<section class="band"><div class="wrap"><h1>${T("Nouvelle séance")}</h1><p class="mute">${T("Choisis un point de départ. Tu pourras ajouter, retirer et réordonner les exercices pendant la séance.")}</p>
      <div class="row" style="margin-top:14px"><a class="btn" href="#coach">${T("Demander au coach")}</a><button class="btn ghost" data-free>${T("Démarrer une séance libre")}</button><button class="btn ghost" data-en="gen">${T("Choisir mes muscles")}</button><button class="btn ghost" data-bnew>${T("+ Créer mon programme")}</button></div><p class="note" style="color:var(--mute)">${T("Créer un programme ne lance pas de séance : tu le prépares, puis tu le démarres quand tu es à la salle.")}</p></div></section>
    ${suivi ? `<section class="wrap sec"><h2>${T("Mon split :")} ${esc(T(suivi.nom))}</h2><p class="mute">${T("Modifie tes séances quand tu veux, sans les démarrer : exercices, séries, charges et répétitions.")}</p>
      <div class="grid">${nomsDe(suivi).map(n => `<div class="card"><h3>${esc(T(n))}${S.prefs.perso?.[persoKey(suivi.id, n)] ? " ★" : ""}</h3>${itemsHtml(splitItems(suivi, n), true)}<div class="row"><button class="btn sm" data-start-split="${suivi.id}" data-nom="${esc(n)}">${T("Démarrer")}</button><button class="btn sm ghost" data-bsplit="${suivi.id}" data-nom="${esc(n)}">${T("Modifier")}</button><button class="btn sm ghost" data-delses="${suivi.id}" data-nom="${esc(n)}">${T("Supprimer")}</button></div></div>`).join("")}</div>
      <button class="btn dark wide" data-addses="${suivi.id}" style="margin-top:14px">${T("+ Ajouter une séance")}</button>${joursNote(suivi)}
      ${hasPersoOf(suivi.id) ? `<p class="note">${T("★ = ta version perso, enregistrée par défaut.")}</p><button class="btn sm ghost" data-resetperso="${suivi.id}" style="border-style:dashed">${T("Rétablir l'original")}</button>` : ""}</section>` : ""}
    <section class="wrap sec"><div class="row" style="justify-content:space-between"><h2>${T("Depuis un split")}</h2><a href="#splits">${T("Voir les splits")}</a></div>
      ${SPLITS.filter(sp => sp !== suivi).map(sp => { const perso = hasPersoOf(sp.id); return `<div style="margin:14px 0"><h3>${esc(T(sp.nom))}</h3><div class="row" style="margin-top:8px">${nomsDe(sp).map(n => `<button class="btn sm ghost" data-start-split="${sp.id}" data-nom="${esc(n)}">${esc(T(n))}${S.prefs.perso?.[persoKey(sp.id, n)] ? " ★" : ""}</button>`).join("")}${perso ? `<button class="btn sm ghost" data-resetperso="${sp.id}" style="border-style:dashed">${T("Rétablir l'original")}</button>` : ""}</div>${perso ? `<p class="note">${T("★ = ta version perso, enregistrée par défaut.")}</p>` : ""}</div>`; }).join("")}
    </section>
    <section class="wrap sec"><div class="row" style="justify-content:space-between"><h2>${T("Mes programmes")}</h2><button class="btn sm" data-bnew>${T("+ Créer mon programme")}</button></div>
      <p style="margin-top:0">${PA.btn("recevoir", "", "btn sm ghost", "Recevoir un programme")}</p>
      ${S.programmes.length ? `<div class="grid">${S.programmes.map(p => `<div class="card"><h3>${esc(p.nom)}</h3>${itemsHtml(p.exos)}<div class="row"><button class="btn sm" data-start-prog="${esc(p.id)}">${T("Démarrer")}</button><button class="btn sm ghost" data-bedit="${esc(p.id)}">${T("Modifier")}</button>${PA.btn("prog", p.id)}<button class="btn sm ghost" data-delprog="${esc(p.id)}">${T("Supprimer")}</button></div></div>`).join("")}</div>`
      : `<div class="empty">${T("Crée ton propre programme, ou après une séance appuie sur « Enregistrer comme programme ».")}</div>`}
    </section>`;
  }
  return `<section class="band"><div class="wrap">
      <input class="f" id="woName" value="${esc(T(a.nom))}" aria-label="${T("Nom de la séance")}" style="background:#ffffff12;border-color:transparent;color:#fff;font:800 22px var(--titre);max-width:520px">
      <div class="row" style="margin-top:12px"><span class="big" id="chrono" style="font-size:30px">0:00</span><span class="mute small" id="woSum"></span><button class="btn sm ghost" data-wu style="margin-inline-start:auto">${T("Échauffement")}</button></div>
      ${a.dl ? `<p class="small" style="margin-top:10px"><b>${T("Séance de décharge")}</b> · ${T("moins de séries, charges à 90 %. Garde de la marge.")}</p>` : ""}
    </div></section>
    <section class="wrap sec"><div class="wo" id="wo">${a.exos.map((e, i) => wexHtml(e, i)).join("")}</div>
      <div class="row" style="margin-top:16px"><button class="btn dark wide" data-addex>${T("+ Ajouter un exercice")}</button></div>
      <textarea class="f" id="woNotes" rows="2" placeholder="${T("Notes sur la séance (forme, sensations…)")}" style="margin-top:16px;padding:12px;min-height:80px">${esc(a.notes || "")}</textarea>
      <div class="row" style="margin-top:16px"><button class="btn" data-finish style="flex:1">${T("Terminer et enregistrer")}</button><button class="btn ghost" data-cancel>${T("Abandonner")}</button></div>
      <p class="note">${T("Touche le numéro d'une série pour changer son type : normale, É (échauffement, ne compte pas dans tes records) ou D (dropset).")}</p>
      <p class="note">${T("Repos par défaut entre les séries :")} <select class="f" id="restSel" style="display:inline-block;width:auto;min-height:36px">${[60, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${S.prefs.repos == s ? "selected" : ""}>${Math.floor(s / 60)}:${pad(s % 60)}</option>`).join("")}</select></p>
    </section>`;
}
// Met n à la place de l'exercice i. Les séries déjà validées restent sur l'ancien exercice, affiché juste avant (fait : hors séance par défaut), et n garde les séries qui restent à faire.
function remplacer(a, i, n, j) {
  const e = a.exos[i], ok = e.sets.filter(x => x.ok);
  if (ok.length || e.reste) {
    n.reste = true; if (j) n.jour = j;
    if (n.id !== j?.[0]) n.entier = itemPlan(n);
    const reste = e.sets.filter(x => !x.ok);
    for (const t of ["w", "", "d"]) { const de = l => l.filter(x => (x.t || "") === t), l = de(n.sets), trop = Math.max(0, l.length - de(reste).length); (t ? l.slice(0, trop) : l.slice(l.length - trop)).forEach(x => n.sets.splice(n.sets.indexOf(x), 1)); }
    if (!n.sets.length) n.sets.push({kg: "", reps: "", ok: false, ph: {kg: "", reps: repsRange(n.cible)?.[0] || ""}});
  }
  if (e.fait) n.fait = true;
  a.exos[i] = n; if (!ok.length) return;
  // Retour à un exercice déjà commencé : ses séries validées le rejoignent.
  const r = a.exos.findIndex(x => x !== n && x.fait && x.id === n.id && x.orig === n.orig);
  if (r >= 0) { n.sets.unshift(...a.exos[r].sets); a.exos.splice(r, 1); i -= r < i; }
  const {ss, jour, entier, reste, ...f} = e;
  a.exos.splice(EN.ssOf(a.exos, i)[0], 0, {...f, sets: ok, prog: 0, down: false, fait: true});
}
// Boutons − et + : une ligne sous la prochaine série à faire, ou sous la série touchée. Le pas de la charge est l'incrément choisi dans Paramètres.
const pasHtml = () => `<tr class="pas"><td></td>${[["kg", "Baisser la charge", "Augmenter la charge"], ["reps", "Une répétition de moins", "Une répétition de plus"]].map(([k, a, b]) => `<td><div class="pm" dir="ltr"><button data-pas="${k}" data-v="-1" aria-label="${T(a)}">−</button><button data-pas="${k}" data-v="1" aria-label="${T(b)}">+</button></div></td>`).join("")}<td></td><td></td></tr>`;
function pas(t) {
  const k = t.dataset.pas, el = t.closest("tr").previousElementSibling?.querySelector(`[data-${k}]`); if (!el) return;
  const lu = parseFloat(String(el.value || el.placeholder).replace(",", ".")) || 0, v = lu + t.dataset.v * (k === "kg" ? incU() : 1);
  el.value = String(Math.max(k === "kg" ? 0 : 1, Math.round(v * 100) / 100)); el.dispatchEvent(new Event("input", {bubbles: true}));
}
document.addEventListener("focusin", ev => { const tr = ev.target.matches?.("#wo [data-kg], #wo [data-reps]") && ev.target.closest("tr"); if (!tr) return;
  let p = tr.parentElement.querySelector(".pas"); if (!p) { const b = document.createElement("tbody"); b.innerHTML = pasHtml(); p = b.firstElementChild; }
  if (tr.nextElementSibling !== p) tr.after(p); });
let MENU = null; // exercice dont les options sont ouvertes
function wexHtml(e, i) {
  const h = lastOf(e.id), hn = h?.sets.filter(x => !x.t) || [], l = S.active.exos, [sa, sb] = EN.ssOf(l, i), ss = sa !== sb;
  return `<div class="wex ${ss ? "inss" : ""} ${e.ss && i < sb ? "ssn" : ""}" data-i="${i}">${ss ? `<p class="sslab">${T("Superset")} ${i - sa + 1}/${sb - sa + 1}</p>` : ""}<div class="hd">${ph(e.id)}<div style="flex:1">${GRP[e.id] ? `<span class="tag">${esc(T(GRP[e.id].lab))}</span>` : ""}<h3><button style="all:unset;cursor:pointer" data-open="${esc(e.id)}">${esc(name(e.id))}</button></h3>
    <div class="last">${e.cible ? T("Objectif") + " " + esc(T(e.cible)) + " · " : ""}${h ? F("Dernière fois ({0}) :", esc(fmtDate(h.date))) + " " + esc(setsTxt(h.sets)) + " · " + T("pré-rempli, essaie de faire mieux") : T("Première fois")}</div>${e.prog ? `<div class="last pr">▲ ${F("Progression conseillée : +{0}. Tu as réussi toutes tes reps la dernière fois.", fmtNum(e.prog) + KG)}</div>` : ""}${e.down ? `<div class="last pr">▼ ${T("Charge allégée de 10 % : tu as manqué tes reps deux séances de suite. Repars propre, puis remonte.")}</div>` : ""}</div></div>
    ${e.jour && e.jour[0] !== e.id ? `<p class="small jour">${F("Remplace {0}, pour aujourd'hui seulement.", esc(name(e.jour[0])))} <button class="nlink" data-garder="${i}">${T("Garder pour les prochaines fois")}</button></p>` : ""}
    ${BE.wexMal(e.id)}<table class="sets"><thead><tr><th>${T("Série")}</th><th>${UT(isPdc(e.id) ? "Lest (kg)" : "Charge (kg)")}</th><th>${T("Reps")}</th><th>${T("Fait")}</th><th></th></tr></thead><tbody>
    ${e.sets.map((s, j) => { const p = s.t ? null : hn[e.sets.slice(0, j).filter(x => !x.t).length], pk = p ? roundU(+p.kg) : 0, up = s.ok && p && (+s.kg > pk || (+s.kg === pk && +s.reps > +p.reps)); return `<tr class="${s.ok ? "done" : ""}"><td>${EN.typeBtn(e.sets, j, `data-en="type" data-v="${i}-${j}"`)}${up ? `<b class="up" title="${T("Mieux que la dernière fois")}">▲</b>` : ""}</td>
      <td><input inputmode="decimal" id="kg-${i}-${j}" data-kg="${i}-${j}" value="${esc(s.kg)}" placeholder="${esc(EN.phKg(e, s) || (isPdc(e.id) ? "0" : ""))}" aria-label="${F("Charge série {0}", j + 1)}"></td>
      <td><input inputmode="numeric" id="rp-${i}-${j}" data-reps="${i}-${j}" value="${esc(s.reps)}" placeholder="${esc(s.ph?.reps ?? "")}" aria-label="${F("Répétitions série {0}", j + 1)}"></td>
      <td><button class="chk" data-ok="${i}-${j}" aria-label="${T("Valider la série")}">✓</button></td>
      <td><button class="x" data-rmset="${i}-${j}" aria-label="${T("Supprimer la série")}">×</button></td></tr>${j === e.sets.findIndex(x => !x.ok) ? pasHtml() : ""}`; }).join("")}
    </tbody></table>
    <div class="opts" style="margin-top:8px"><button class="btn sm ghost" data-addset="${i}">${T("+ Série")}</button><button class="btn sm ghost" data-swap="${i}">⇄ ${T("Changer d'exercice")}</button><button class="btn sm ghost ${MENU === i ? "act" : ""}" data-menu="${i}" aria-expanded="${MENU === i}" aria-label="${T("Plus d'options")}">⋯</button></div>
    ${MENU !== i ? "" : `<div class="opts" style="margin-top:8px"><button class="btn sm ghost" data-en="addw" data-v="${i}">${T("+ Échauffement")}</button><button class="btn sm ghost" data-en="addd" data-v="${i}">${T("+ Dropset")}</button>${i < l.length - 1 ? `<button class="btn sm ghost ${e.ss ? "act" : ""}" data-en="ss" data-v="${i}" aria-pressed="${!!e.ss}">${T("Superset ↓")}</button>` : ""}${EN.reposSel(e.id)}${BE.wexBtn(e.id)}${i ? `<button class="btn sm ghost" data-up="${i}">↑ ${T("Monter")}</button>` : ""}<button class="btn sm ghost" data-rmex="${i}">× ${T("Retirer l'exercice")}</button></div>`}</div>`;
}
let chronoT = null;
after.seance = () => {
  clearInterval(chronoT);
  if (!S.active) return;
  const tick = () => { if (!S.active) return clearInterval(chronoT); const el0 = $("#chrono"); if (!S.active.debut) { if (el0) el0.textContent = "0:00"; return; } const s = Math.floor((Date.now() - S.active.debut) / 1000); const el = $("#chrono"); if (!el) return clearInterval(chronoT); el.textContent = (s >= 3600 ? Math.floor(s / 3600) + ":" + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + pad(s % 60); };
  tick(); chronoT = setInterval(tick, 1000); woSum();
};
function woSum() { const a = S.active, el = $("#woSum"); if (!a || !el) return; const done = a.exos.reduce((b, e) => b + e.sets.filter(x => x.ok && x.t !== "w").length, 0); el.textContent = (a.debut ? "" : T("Le chrono démarre à ta 1re série validée") + " · ") + F("{0} séries validées", done) + " · " + F("{0} soulevés", fmtNum(volOf(a)) + KG); }
function rerenderWo() { const wo = $("#wo"); if (!wo) return; wo.innerHTML = S.active.exos.map((e, i) => wexHtml(e, i)).join(""); hydrate(wo); woSum(); }

// ---- Minuteur de repos ----
let restT = null, restEnd = 0, restLen = 0;
function startRest(sec) {
  restLen = sec; restEnd = Date.now() + sec * 1000; clearInterval(restT);
  const box = $("#timer");
  const draw = () => {
    const left = Math.max(0, Math.round((restEnd - Date.now()) / 1000));
    box.innerHTML = `<div class="timer" role="status"><span class="big">${Math.floor(left / 60)}:${pad(left % 60)}</span><div style="flex:1"><div class="small">${T("Repos")}</div><div class="bar"><i style="width:${100 * left / restLen}%"></i></div></div><button data-rest="-15">−15</button><button data-rest="15">+15</button><button data-rest="0">${T("Passer")}</button></div>`;
    if (left <= 0) { clearInterval(restT); try { navigator.vibrate?.([200, 100, 200]); } catch {} box.innerHTML = ""; beep(); toast(T("Repos terminé, série suivante !")); }
  };
  draw(); restT = setInterval(draw, 500);
}

// Après une série : repos, ou on enchaîne tout de suite (superset, dropset).
function enchaine({r, msg, go}) {
  if (r) startRest(r); else { clearInterval(restT); $("#timer").innerHTML = ""; }
  if (msg) toast(msg);
  if (go != null) document.querySelector(`.wex[data-i="${go}"]`)?.scrollIntoView({behavior: "smooth", block: "nearest"});
}

// ---- Bibliothèque ----
const rang = e => e.perso ? 2 : FR[e.id] ? 1 : 0;
const exCard = e => `<button class="ex" data-open="${esc(e.id)}">${ph(e.id)}<h4>${esc(name(e.id))}</h4><div class="tags"><span class="tag">${esc(T(MUS[e.p[0]] || e.p[0]))}</span><span class="tag g">${esc(T(EQ[e.q] || "Sans matériel"))}</span>${BI.niveau(e) ? `<span class="tag g">${esc(T(LVL[BI.niveau(e)]))}</span>` : ""}${e.perso ? `<span class="tag g">${T("Mon exercice")}</span>` : ""}${TECH[e.id] ? `<span class="tag g">${T("Guide détaillé")}</span>` : ""}</div></button>`;
function vExercices() {
  const L = S.lib, list = BI.filtered();
  return `<section class="band"><div class="wrap"><h1>${T("Exercices")}</h1><p class="mute">${F("{0} exercices de salle, chacun avec sa fiche : photos, muscles, matériel, difficulté, étapes, respiration, erreurs, conseils, variantes et alternatives. Le badge « Guide détaillé » signale les exercices essentiels, expliqués pas à pas.", EX.length)}</p><button class="btn ghost" data-en="xnew" style="margin-top:10px">${T("+ Créer mon exercice")}</button></div></section>
  <section class="wrap">${BI.filtres()}${L.cat === "warmup" ? `<div style="margin:6px 0 16px">${wuHtml(false)}</div>` : ""}<p class="mute small" id="libN">${F("{0} résultats", list.length)}</p>
  ${list.length ? "" : `<div class="card"><p>${T("Aucun exercice ne correspond à ces critères.")}</p>${L.q ? `<button class="btn" data-libq>${T("Chercher dans tous les exercices")}</button>` : `<button class="btn" data-libreset>${T("Tout effacer")}</button>`}</div>`}
  <div class="grid" id="libG">${list.slice(0, L.n).map(exCard).join("")}</div>
  ${list.length > L.n ? `<div class="row" style="justify-content:center;margin:20px 0"><button class="btn ghost" data-more>${F("Afficher plus ({0} restants)", list.length - L.n)}</button></div>` : ""}
  </section>`;
}
// Une recherche porte sur tous les exercices tant que la personne n'a pas choisi de filtre (LIB0 : filtres de départ).
const LIB0 = {m: "chest", eq: "", cat: "strength", lvl: "", mv: ""}, memeFiltres = o => Object.keys(LIB0).every(k => S.lib[k] === o[k]);
function chercheLib(q) {
  if (q.trim() && !S.lib.q.trim() && memeFiltres(LIB0)) S.lib = {...BI.VIDE, auto: true};
  else if (!q.trim() && S.lib.auto && memeFiltres(BI.VIDE)) S.lib = {...LIB0, n: 30};
  S.lib.q = q;
}
function libRefresh() { const keep = document.activeElement?.id; $("#app").innerHTML = vExercices(); hydrate($("#app")); if (keep) { const el = document.getElementById(keep); el?.focus(); if (el?.setSelectionRange && el.type === "search") el.setSelectionRange(el.value.length, el.value.length); } }

// ---- Fiche exercice ----
function openSheet(html) { $("#sheetIn").innerHTML = `<button class="close" data-close aria-label="${T("Fermer")}">×</button>` + html; $("#sheet").hidden = false; hydrate($("#sheetIn")); document.body.style.overflow = "hidden"; $("#sheetIn").scrollTop = 0; }
function closeSheet() { $("#sheet").hidden = true; $("#sheetIn").innerHTML = ""; document.body.style.overflow = ""; if (BLD) BLD.sub = false; }
// Instructions détaillées traduites : gros fichier, lu après le démarrage. En attendant, ou s'il manque, la fiche montre l'anglais.
let INSTR = null, instrEnCours = null;
function chargerInstr() {
  if (INSTR || !LANGUES[LANG].instructions) return Promise.resolve();
  return instrEnCours ??= fetch(`langues/instructions-${LANG}.json`).then(r => r.ok ? r.json() : Promise.reject()).then(j => { INSTR = j; }).catch(() => {}).finally(() => { instrEnCours = null; });
}
const instrDe = id => window.EX_ETAPES?.[id] || INSTR?.e[id]?.map(l => l.map(n => INSTR.p[n]).join(" "));
function exSheet(id) {
  const e = BY[id]; if (!e) return;
  const h = histOf(id), tr = LANG === "en" ? null : instrDe(id) || store.get(LANG === "fr" ? "trad:" + id : "trad:" + LANG + ":" + id, null);
  const best = h.length ? Math.max(...h.map(x => x.rm)) : 0;
  openSheet(`<h2 class="ttl">${esc(name(id))}</h2>${name(id) !== e.n ? `<p class="mute small" dir="ltr" style="text-align:start">${esc(e.n)}</p>` : ""}
   <div class="ph anim" data-ex="${esc(id)}" style="margin:12px 0"></div>
   ${EN.exBtns(id)}${e.perso ? "" : `<p class="note">${T("Les deux photos alternent : position de départ, puis position d'arrivée.")}</p>`}
   ${BI.video(e)}
   ${S.active ? `<button class="btn wide" data-addto="${esc(id)}" style="margin:10px 0">${T("Ajouter à ma séance en cours")}</button>` : `<button class="btn wide" data-solo="${esc(id)}" style="margin:10px 0">${T("Démarrer une séance avec cet exercice")}</button>`}
   ${h.length ? `<div class="kpis"><div><b>${T("Mon record")}</b><span class="pr">${esc(recOf(id).txt)}</span></div><div><b>${T("Dernière fois")}</b>${esc(setsTxt(h[0].sets))}</div><div><b>${T("Séances")}</b>${h.length}</div></div><a href="#progres" data-prog="${esc(id)}">${T("Voir le graphique de progression")}</a>` : ""}
   ${BI.resume(e)}${BI.corps(e)}
   ${BI.technique(e, tr, LANG === "en" || STANDALONE ? "" : `<button class="btn sm ghost" data-trad="${esc(id)}">${T("Traduire en français")}</button> <span class="note" id="tradMsg">${T("(texte d'origine en anglais)")}</span>`)}
   ${BI.liens(e)}`);
  if (!tr) chargerInstr().then(() => {
    const l = instrDe(id), box = $("#sheetIn #instr"); if (!l || !box || box.dataset.id !== id) return;
    box.innerHTML = BI.etapes(l); const s = box.closest("details")?.querySelector("summary"); if (s) s.textContent = T("Instructions détaillées");
  });
}
async function traduire(id) {
  const msg = $("#tradMsg"); if (msg) msg.textContent = T("Traduction en cours…");
  try {
    const sample = await window.claude?.use?.("sample");
    if (!sample) throw 0;
    const r = await sample.json((LANG !== "fr" ? `Translate these weightlifting exercise instructions into clear, natural ${LANGUES[LANG].en}, addressing the reader directly and informally.` : "Traduis en français ces instructions d'exercice de musculation, de façon claire et naturelle, en tutoyant.") + " Reply only with a JSON array of strings, one per step, in the same order.\n\n" + JSON.stringify(BY[id].i));
    if (!Array.isArray(r) || !r.length) throw 0;
    const arr = r.map(String); store.set(LANG === "fr" ? "trad:" + id : "trad:" + LANG + ":" + id, arr);
    const box = $("#instr"); if (box) box.innerHTML = `<ol class="steps">${arr.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
  } catch { if (msg) msg.textContent = T("Traduction indisponible pour le moment."); }
}

// ---- Choix d'alternatives ----
// Exercices équivalents : le groupe d'alternatives connu, sinon les exercices du même muscle. On écarte ceux exclus par le profil (matériel, zones à éviter).
function simIds(id, all) {
  const e = BY[id]; if (!e) return [id];
  const l = EX.filter(x => x.id !== id && x.p[0] === e.p[0] && (x.c === "strength" || x.c === "powerlifting")).sort((a, b) => (all ? (b.m === e.m) - (a.m === e.m) : 0) || rang(b) - rang(a) || (b.m === e.m) - (a.m === e.m));
  return [id, ...(all ? l : l.slice(0, 14)).map(x => x.id)];
}
function altGroup(id) {
  const g = GRP[id] || {lab: MUS[BY[id]?.p?.[0]] || "", ids: simIds(id)}, p = prof();
  const ids = g.ids.filter(x => x === id || okEx(x, p));
  return {lab: g.lab, ids: ids.length > 1 ? ids : g.ids};
}
let ALTCTX = null;
function altSheet(baseId, ctx) {
  ALTCTX = ctx; const g = altGroup(baseId), cur = ctx.cur;
  const groups = {}; g.ids.forEach(id => { const k = T(EQC[BY[id]?.q] || "Autre"); (groups[k] = groups[k] || []).push(id); });
  openSheet(`<p class="small mute" style="margin:0">${T("Choisis ton exercice pour")}</p><h2 class="ttl">${esc(T(g.lab))}</h2>
   <p class="note">${T("Les photos montrent le départ puis l'arrivée du mouvement. Touche une photo pour l'agrandir, ou le nom de l'exercice pour le choisir.")}</p>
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
    ${m.exos.map(x => `<div class="exrow"><div><button style="all:unset;cursor:pointer;display:block;width:100%" data-open="${esc(x.id)}">${ph(x.id, "anim")}</button></div>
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
  </div></section>
   ${wizard()}
   <section class="wrap sec"><h2>${T("Tous les splits")}</h2><div class="list">${[...SPLITS].sort((x, y) => (y.id === S.prefs.split) - (x.id === S.prefs.split)).map(sp => `<div class="card spl" id="${sp.id}"><button class="splh" data-spl="${sp.id}" aria-expanded="${S.spl === sp.id}"><span><b>${esc(T(sp.nom))}</b><span class="mute small">${esc(T(sp.niveau))} · ${F("{0} jours/semaine", sp.jours)}</span>${S.prefs.split === sp.id ? `<span class="tag">${T("Split suivi actuellement")}</span>` : ""}</span><span aria-hidden="true">${S.spl === sp.id ? "−" : "+"}</span></button>${S.spl === sp.id ? splitHtml(sp) : ""}</div>`).join("")}</div></section>`;
}
function splitHtml(sp) {
  return `
     <p style="max-width:75ch">${esc(T(sp.principe))}</p><p class="mute"><b>${T("Pour qui :")}</b> ${esc(T(sp.pour))}</p>
     <div class="week">${(S.prefs.split === sp.id ? semaineAVenir(sp) : semDe(sp).map((nom, wd) => ({nom, wd}))).map(x => `<div class="${x.nom === "Repos" ? "rest" : ""}"><span>${JOURS[x.wd]}</span>${esc(T(x.nom))}</div>`).join("")}</div>
     <div class="two"><div class="card"><h3>${T("Avantages")}</h3><ul>${sp.plus.map(x => `<li>${esc(T(x))}</li>`).join("")}</ul></div><div class="card"><h3>${T("Inconvénients")}</h3><ul>${sp.moins.map(x => `<li>${esc(T(x))}</li>`).join("")}</ul></div></div>
     <div class="grid" style="margin-top:14px">${nomsDe(sp).map(n => [n, splitItems(sp, n)]).map(([n, list]) => `<div class="card"><h3>${esc(T(n))}${S.prefs.perso?.[persoKey(sp.id, n)] ? " ★" : ""}</h3><div class="list" style="margin:10px 0">${list.map(([id0, c, o]) => { const id = o?.s ? id0 : choix(id0), g = !o?.s && GRP[id0]; return `<button class="pick" ${g ? `data-altpref="${esc(id0)}"` : `data-open="${esc(id)}"`}>${ph(id, "anim")}<span style="flex:1">${g ? `<span class="tag">${esc(T(g.lab))}</span><br>` : ""}<b>${esc(name(id))}</b><br><span class="mute small">${esc(T(c))} · ${esc(T(EQ[BY[id]?.q] || ""))}${g ? ` · <span style="color:var(--acc2)">${F("{0} autres choix", g.ids.length - 1)}</span>` : ""}</span></span></button>`; }).join("")}</div><button class="btn sm" data-start-split="${sp.id}" data-nom="${esc(n)}">${T("Démarrer cette séance")}</button> <button class="btn sm ghost" data-bsplit="${sp.id}" data-nom="${esc(n)}">${T("Modifier")}</button> <button class="btn sm ghost" data-delses="${sp.id}" data-nom="${esc(n)}">${T("Supprimer")}</button></div>`).join("")}</div>
     <button class="btn dark wide" data-addses="${sp.id}" style="margin-top:14px">${T("+ Ajouter une séance")}</button>${joursNote(sp)}
     <div class="row" style="margin-top:14px">${S.prefs.split === sp.id ? `<span class="tag">${T("Split suivi actuellement")}</span><button class="btn sm ghost" data-follow="">${T("Ne plus suivre")}</button>` : `<button class="btn ghost" data-follow="${sp.id}">${T("Suivre ce split")}</button>`}</div>`;
}

function wizard() {
  const p = prof(); S.wiz = S.wiz || {j: p.jours || 3, n: p.niveau || "Débutant"};
  const id = suggest(S.wiz.j, S.wiz.n), sp = SPLITS.find(x => x.id === id), o = OBJ[p.objectif];
  return `<section class="wrap sec"><div class="card" style="border:2px solid var(--acc2)"><h2>${T("Trouve ton programme")}</h2>
    <div class="two" style="margin:12px 0"><label><b>${T("Séances par semaine")}</b><select class="f" id="wJ">${[2, 3, 4, 5, 6].map(j => `<option ${S.wiz.j == j ? "selected" : ""}>${j}</option>`).join("")}</select></label>
    <label><b>${T("Niveau")}</b><select class="f" id="wN">${["Débutant", "Intermédiaire", "Avancé"].map(n => `<option value="${n}" ${S.wiz.n === n ? "selected" : ""}>${T(n)}</option>`).join("")}</select></label></div>
    <p class="small mute">${T("Programme conseillé")}</p><h3 style="font-size:30px">${esc(T(sp.nom))}</h3><p>${esc(T(POURQUOI[id]))}</p>
    ${o?.court === "Perte de poids" ? `<p class="small">${T("Pour ton objectif de perte de poids : garde ce programme de musculation et ajoute 2 à 3 séances de cardio de 20 à 30 minutes, plus 8 000 à 10 000 pas par jour.")}</p>` : ""}
    <div class="row">${S.prefs.split === id ? `<span class="tag">${T("Tu suis ce programme")}</span>` : `<button class="btn" data-follow="${id}">${T("Suivre ce programme")}</button>`}<a class="btn ghost" href="#${id}" data-jump="${id}">${T("Voir le détail")}</a></div>
  </div></section>`;
}

// ---- Records ----
function recOf(id) { const h = histOf(id); if (!h.length) return null; const pdc = h.every(x => !x.best);
  if (pdc) { const b = h.reduce((a, x) => x.reps > a.reps ? x : a); return {pdc, txt: F("{0} reps", b.reps), date: b.date}; }
  const b = h.reduce((a, x) => x.rm > a.rm ? x : a); const st = b.sets.reduce((a, x) => e1rm(+x.kg, x.reps) > e1rm(+a.kg, a.reps) ? x : a); return {pdc, txt: W(+st.kg) + " × " + st.reps + " (1RM ≈ " + W(b.rm) + ")", date: b.date}; }

// ---------- Sélecteur d'exercices (pendant la séance) ----------
let pickM = "chest", pickQ = "", pickSel = new Set();
function pickerHtml() {
  const t = pickQ.trim().toLowerCase();
  const list = EX.filter(e => (!pickM || viseMuscle(e, pickM)) && (t || e.c === "strength" || e.c === "powerlifting") && (!t || BI.cherche(e, t)))
    .sort((a, b) => rang(b) - rang(a) || name(a.id).localeCompare(name(b.id))).slice(0, 60);
  return list.map(e => `<button class="pick ${pickSel.has(e.id) ? "sel" : ""}" data-pick="${esc(e.id)}">${ph(e.id)}<span><b>${esc(name(e.id))}</b><br><span class="mute small">${esc(T(EQ[e.q] || "Sans matériel"))}</span></span></button>`).join("") || `<p class="mute">${T("Aucun exercice trouvé.")}</p>`;
}
function openPicker(keep) {
  if (!keep) pickSel = new Set();
  openSheet(`<h2 class="ttl">${T("Ajouter des exercices")}</h2>
   <input class="f" id="pickQ" type="search" placeholder="${T("Rechercher")}" value="${esc(pickQ)}" style="margin:12px 0" aria-label="${T("Rechercher")}">
   <div class="chips">${Object.entries(MUS).map(([k, n]) => `<button class="chip ${k === pickM ? "on" : ""}" data-pickm="${esc(k)}">${esc(T(n))}</button>`).join("")}</div>
   <button class="btn sm ghost" data-en="xpick" style="margin-top:8px">${T("+ Créer mon exercice")}</button>
   <div class="list" id="pickL" style="margin:12px 0">${pickerHtml()}</div>
   <div style="position:sticky;bottom:0;padding-top:8px;background:var(--bg)"><button class="btn wide" data-pickdone>${T("Ajouter la sélection")}</button></div>`);
}
function refreshPicker() { const l = $("#pickL"); if (!l) return; l.innerHTML = pickerHtml(); hydrate(l); }

// ---- Coach : discussion et séance en préparation (moteur dans coach.js) ----
let COACH = null;
const CO = store.get("coach", {msgs: [], draft: null, last: []});
const saveCoach = () => { CO.msgs = CO.msgs.slice(-40); store.set("coach", CO); };
function coachEngine() {
  return COACH = COACH || window.COACH({BY, EX, LANG, nomLoc, FR, GRP, TECH, MUS, MUSCLES, SPLITS, OBJ, ZONES, ALTS: window.ALTS, T, F, name, choix, okEx, prof, suggest, uid, repos: () => S.prefs.repos,
    cands: id => [...new Set([id, ...(SUBS[id] || []), ...(GRP[id]?.ids || []), ...simIds(id, true).slice(1).filter(x => FR[x])])],
    poids: () => S.poids.at(-1)?.kg, rec: recOf, lastTxt: id => setsTxt(histOf(id)[0].sets),
    perso: window.COACH_PERSO({S, T, F, W, LOC, fromU, fmtNum, name, today, parseDay, prof, histOf, EN, NUT: () => NUT.coach, MUSCLES, OBJ, SPLITS, BY, ZONES, MATL, DEFJ, uid, suggest, planOf, semaineAVenir, adapt, splitItems, nomsDe, mkEx, repsRange, setsTxt, regul: PG.regulJ, next: coNext}),
    next: coNext});
}
function coNext() { const nx = nextOfSplit(); return nx && {nom: nx.nom, split: nx.sp.id, items: splitItems(nx.sp, nx.nom).map(([id, c, o]) => [o?.s ? id : choix(id), c]), opts: splitItems(nx.sp, nx.nom).map(x => x[2]?.s ? x[2] : undefined)}; }
// Séance du coach tirée d'une séance de split : les exercices qu'il n'a pas changés gardent leurs charges et reps enregistrées.
function coItems(d) { const sp = SPLITS.find(x => x.id === d.split), l = sp && nomsDe(sp).includes(d.key) ? splitItems(sp, d.key) : []; return d.items.map(x => { const o = !x[2] && l.find(y => y[0] === x[0] && y[1] === x[1])?.[2]; return o?.s ? [x[0], x[1], {...o}] : [...x]; }); }
const coPick = id => `<button class="pick" data-open="${esc(id)}">${ph(id)}<span><b>${esc(name(id))}</b><br><span class="mute small">${esc(T(MUS[BY[id]?.p[0]] || ""))} · ${esc(T(EQ[BY[id]?.q] || "Sans matériel"))}</span></span></button>`;
const coChips = l => l?.length ? `<div class="cochips">${l.map(c => `<button class="chip" data-say="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : "";
function coDraft() {
  const d = CO.draft; if (!d) return "";
  return `<div class="card codraft" id="coDraft"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><input class="f" id="coNom" value="${esc(d.nom)}" aria-label="${T("Nom de la séance")}"><span class="tag" style="flex:none">≈ ${F("{0} min", coachEngine().minutes(d.items))}</span></div>
   <div class="list" style="margin:12px 0">${d.items.map(([id, c], i) => `<div class="pick"><button class="cobare" data-open="${esc(id)}" aria-label="${esc(name(id))}">${ph(id)}</button><span style="flex:1"><b>${esc(name(id))}</b><input class="f" dir="ltr" id="coC-${i}" data-coc="${i}" value="${esc(c)}" aria-label="${T("Séries × reps, ex : 3×10")}"></span><span class="coact"><button class="x" data-coswap="${i}" aria-label="${T("Changer d'exercice")}">⇄</button><button class="x" data-coup="${i}" aria-label="${T("Monter")}" ${i ? "" : "disabled"}>↑</button><button class="x" data-corm="${i}" aria-label="${T("Retirer")}">×</button></span></div>`).join("") || `<p class="mute">${T("Ajoute les exercices de ta séance.")}</p>`}</div>
   <button class="btn sm ghost wide" data-coadd>${T("+ Ajouter un exercice")}</button>
   <div class="row" style="margin-top:10px"><button class="btn" data-costart style="flex:1" ${d.items.length ? "" : "disabled"}>${T("Démarrer")}</button><button class="btn ghost" data-cosave style="flex:1" ${d.items.length ? "" : "disabled"}>${T("Enregistrer")}</button></div>
   ${S.active ? `<button class="btn dark wide" data-comerge style="margin-top:10px">${T("Ajouter à ma séance en cours")}</button>` : ""}</div>`;
}
function vCoach() {
  const m = CO.msgs, lastD = m.findLastIndex(x => x.draft);
  return `<section class="wrap narrow sec coach"><div class="row" style="justify-content:space-between"><h1>${T("Coach")}</h1>${m.length ? `<button class="btn sm ghost" data-coclear>${T("Nouvelle discussion")}</button>` : ""}</div>
   <p class="mute small">${T("Décris ta séance ou pose une question sur la musculation. Le coach marche sans internet et ne connaît que la muscu.")}</p>
   <div id="coLog" role="log">${m.length ? m.map((x, i) => x.me ? `<div class="msg me" dir="auto">${esc(x.me)}</div>` : `<div class="msg">${(x.t || []).map((t, k) => x.list ? `<p class="copt">${esc(t)}</p>` : `<p>${esc(t)}</p>`).join("")}${x.steps ? `<ol class="steps">${x.steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}${x.ex?.length ? `<div class="list">${x.ex.filter(id => BY[id]).map(coPick).join("")}</div>` : ""}${x.end ? `<p>${esc(x.end)}</p>` : ""}${x.acts ? `<div class="row">${x.acts.map((a, k) => a.prog || a.jours ? `<button class="btn sm" data-coact="${i}-${k}">${esc(a.l)}</button>` : a.plat ? `<button class="btn sm ghost" data-nu="plat" data-id="${esc(a.plat)}">${esc(a.l)}</button>` : a.en ? `<button class="btn sm" data-en="${esc(a.en)}">${esc(a.l)}</button>` : a.follow ? `<button class="btn sm" data-follow="${esc(a.follow)}">${esc(a.l)}</button>` : `<a class="btn sm ghost" href="${esc(a.href)}">${esc(a.l)}</a>`).join("")}</div>` : ""}</div>${i === lastD ? coDraft() : ""}${i === m.length - 1 ? coChips(x.chips) : ""}`).join("")
     : `<div class="msg"><p>${T("Bonjour ! Dis-moi ce que tu veux travailler, ou cite tes exercices, et je prépare ta séance. Je réponds aussi à tes questions de musculation.")}</p></div>${coChips(coachEngine().start())}`}</div>
   <form id="coF" class="coform"><textarea class="f" id="coQ" rows="1" dir="auto" enterkeyhint="send" placeholder="${T("Ex : pecs et triceps, 45 min")}" aria-label="${T("Ton message")}"></textarea><button class="btn" aria-label="${T("Envoyer")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 12l7-7 7 7"/></svg></button></form></section>`;
}
// Après un message, on montre le début de la dernière réponse (elle peut être plus haute que l'écran).
after.coach = () => setTimeout(() => { const l = document.querySelectorAll("#coLog .msg.me"), el = l[l.length - 1]; if (el && current() === "coach") scrollTo(0, el.getBoundingClientRect().top + scrollY - 76); }, 0);
function coRefresh() { saveCoach(); const y = scrollY, el = $("#coDraft"); if (!el) return; el.outerHTML = coDraft(); hydrate($("#coDraft")); scrollTo(0, y); }
function say(text) {
  text = String(text).trim().slice(0, 600); if (!text) return;
  let r; try { r = coachEngine().reply(text, CO); } catch (e) { console.error(e); r = {t: [T("Je n'ai pas réussi à répondre. Reformule ta demande.")]}; }
  CO.msgs.push({me: text}, r); saveCoach(); render();
}

// Boutons des réponses : suivre un programme complet, ou changer les jours d'entraînement.
function coAct(a) {
  const jours = js => { S.prefs.joursSem = [...js]; const p = {...prof(), id: "profil", jours: js.length}; put("profil", p); S.profil = [p]; };
  if (a.jours) { jours(a.jours); saveLocal(); render(); return toast(T("Jours enregistrés")); }
  const go = () => {
    const old = prof(), p = {...old, id: "profil", ...a.prog.p}; if (old.objectif !== p.objectif) p.poidsDepart = S.poids.at(-1)?.kg || old.poidsDepart || null;
    reposObj(old.objectif, p.objectif); put("profil", p); S.profil = [p]; jours(a.prog.js);
    S.prefs.split = a.prog.split; S.prefs.onboarded = true; delete S.prefs.plan?.[a.prog.split]; adaptSplit(a.prog.split, prof()); saveLocal(); render(); toast(T("Programme suivi : il apparaît sur l'accueil"));
  };
  S.prefs.split || prof().objectif || hasPersoOf(a.prog.split) ? confirmBox("Suivre ce programme remplace ton programme actuel, tes séances de split modifiées et tes réglages (objectif, niveau, jours, matériel). Ton historique est conservé.", go, "Suivre ce programme") : go();
}

// ---- Fin de séance ----
// Une séance oubliée (chrono jamais arrêté) s'arrête à la dernière série validée, pas au moment où on revient dans l'app.
const IDLE = 60 * 60000, AUTO_END = 4 * 3600000;
const lastAct = a => a.last || a.debut;
function finOf(a) { const now = Date.now(); if (!a.debut || now - lastAct(a) < IDLE) return now; return a.last ? a.last + 2 * 60000 : Math.min(now, a.debut + AUTO_END); }
function fmtDur(ms) { const m = Math.round(ms / 60000); if (m >= 240) return T("4 h ou plus"); return m >= 60 ? Math.floor(m / 60) + " h " + pad(m % 60) : F("{0} min", m); }
function autoFinish() { const a = S.active; if (a?.debut && Date.now() - lastAct(a) > AUTO_END) finishWorkout(true); }
function finishWorkout(auto) {
  const a = S.active, okd = e => e?.sets.some(x => x.ok); const done = a.exos.map((e, i) => ({id: e.id, ...(e.ss && okd(a.exos[i + 1]) ? {ss: true} : {}), sets: e.sets.filter(x => x.ok).map(({kg, reps, ok, t}) => ({kg: fromU(+kg || 0), reps: +reps || 0, ok, ...(t ? {t} : {})}))})).filter(e => e.sets.length);
    if (!done.length) {
      if (auto) return false;
      if (!a.exos.length || a.dl) { toast(T("Valide au moins une série avant de terminer")); return false; }
      openSheet(`<h2 class="ttl">${T("Aucune série validée")}</h2><p>${T("Tu peux garder tes changements (exercices, séries, charges, reps) comme séance par défaut, sans rien ajouter à ton historique.")}</p><button class="btn wide" data-saveonly>${T("Enregistrer mes changements et quitter")}</button><button class="btn ghost wide" data-close style="margin-top:10px">${T("Continuer la séance")}</button>`);
      return false;
    }
    const prs = done.filter(e => { const h = histOf(e.id); const prev = h.length ? Math.max(...h.map(x => x.rm)) : 0; return h.length && Math.max(0, ...e.sets.filter(x => x.t !== "w").map(x => e1rm(x.kg, x.reps))) > prev; }).map(e => name(e.id));
    const s = {id: a.id, nom: a.nom, date: a.date, debut: a.debut || Date.now(), fin: finOf(a), split: a.split, notes: a.notes || "", exos: done, ...(a.dl ? {dl: true} : {})};
    put("seances", s); proteger(); S.seances.sort((x, y) => (y.date + y.debut).localeCompare(x.date + x.debut));
    const defNom = saveDefault(a), free = !a.dl && !defNom && !(a.src || srcOf(a.nom, a.split));
    S.active = null; saveActive(); clearInterval(restT); clearInterval(chronoT); $("#timer").innerHTML = "";
    if (auto) { toast(F("Séance « {0} » oubliée : enregistrée automatiquement", T(s.nom))); render(); return true; }
    openSheet(`<h2 class="ttl">${T("Séance terminée !")}</h2><div class="kpis"><div><b>${T("Durée")}</b>${fmtDur(s.fin - s.debut)}</div><div><b>${T("Volume")}</b>${W(volOf(s))}</div><div><b>${T("Séries")}</b>${done.reduce((x, e) => x + e.sets.filter(y => y.t !== "w").length, 0)}</div></div>${prs.length ? `<p class="pr">${T("Nouveaux records :")} ${prs.map(esc).join(", ")}</p>` : `<p class="mute">${T("Bien joué, continue comme ça.")}</p>`}${JO.fin(s)}${MO.fin(s)}${defNom ? `<p class="small">${F("« {0} » est enregistrée comme ta séance par défaut : la prochaine fois, tu repars de cette version.", esc(defNom))}</p>` : ""}${free ? `<button class="btn ghost wide" data-savedef="${esc(s.id)}" style="margin-bottom:10px">${T("Enregistrer comme séance par défaut")}</button>` : ""}${BE.finSeance(s)}${PA.btn("seance", s.id, "btn ghost wide", "Partager ma séance")}<div style="height:10px"></div><button class="btn wide" data-close>${T("Fermer")}</button>`);
    aller("#progres"); return true;
}

// ---------- Profil : adaptation des splits ----------
const MAT = {salle: null, halteres: ["dumbbell", "body only"], maison: ["body only", "bands"]};
const HOME = new Set(["Inverted_Row", "Bodyweight_Mid_Row", "Seated_Band_Hamstring_Curl", "Band_Assisted_Pull-Up"]);
const MATL = {salle: ["Salle complète", "Machines, poulies, barres et haltères"], halteres: ["Haltères et banc", "Haltères, banc et poids du corps"], maison: ["À la maison", "Poids du corps et élastiques"]};
const ZONES = {epaules: "Épaules", genoux: "Genoux", dos: "Bas du dos", coudes: "Coudes et poignets"};
const ZONEC = {epaules: "Épaules : les développés au-dessus de la tête, les dips et le développé couché à la barre sont remplacés.", genoux: "Genoux : les squats, fentes et leg extensions sont remplacés.", dos: "Bas du dos : le soulevé de terre, le rowing barre, le squat barre et le soutien de la charge en flexion sont remplacés.", coudes: "Coudes et poignets : les barres droites, barres au front et dips sont remplacés."};
// Exercices chargeant chaque zone (motifs sur l'identifiant de l'exercice).
const EVITER = {
  epaules: /Military|Shoulder_Press|Seated_Dumbbell_Press|Arnold|Overhead_Shoulder|Dips|Dip_Machine|Upright|Behind_the_Neck|Push_Press|Cuban|Handstand|Barbell_Bench_Press|Barbell_Incline_Bench|Decline_Barbell|Smith_Machine_Bench|Close-Grip_Barbell_Bench|Smith_Machine_Close-Grip|Body-Up/,
  genoux: /Squat|Lunge|Jump|Step_?Up|Leg_Extension|Split|Pistol|Sissy|Hack|Bound/,
  dos: /Deadlift|Good_Morning|Bent_Over|T-Bar|Clean|Snatch|Hyperextension|Barbell_Squat|Front_Barbell|Rack_Pull|Standing_Military|Back_Extension/,
  coudes: /Skull|Barbell_Curl$|Dips|Dip_Machine|Close-Grip|Preacher|Triceps_Extension|Tricep_Press|Body-Up|Close_Triceps/
};
// Remplaçants préférés pour les exercices des splits (du plus proche au plus simple).
const LEGS = ["Leg_Press", "Smith_Machine_Squat", "Goblet_Squat", "Dumbbell_Squat", "Bodyweight_Squat", "Dumbbell_Lunges", "Bodyweight_Walking_Lunge", "Barbell_Hip_Thrust", "Butt_Lift_Bridge"];
const HING = ["Romanian_Deadlift", "Stiff-Legged_Dumbbell_Deadlift", "Barbell_Hip_Thrust", "Barbell_Glute_Bridge", "Butt_Lift_Bridge", "Single_Leg_Glute_Bridge", "Lying_Leg_Curls", "Seated_Leg_Curl"];
const SUBS = {
  Barbell_Squat: LEGS, Hack_Squat: LEGS, Leg_Press: LEGS, Leg_Extensions: ["Leg_Extensions", ...LEGS],
  Split_Squat_with_Dumbbells: ["Dumbbell_Lunges", "Bodyweight_Walking_Lunge", "Leg_Press", "Butt_Lift_Bridge", "Single_Leg_Glute_Bridge"],
  Romanian_Deadlift: HING, Barbell_Deadlift: ["Trap_Bar_Deadlift", ...HING],
  Lying_Leg_Curls: ["Seated_Leg_Curl", "Lying_Leg_Curls", "Stiff-Legged_Dumbbell_Deadlift", "Seated_Band_Hamstring_Curl", "Single_Leg_Glute_Bridge", "Butt_Lift_Bridge"], Seated_Leg_Curl: ["Lying_Leg_Curls", "Seated_Leg_Curl", "Stiff-Legged_Dumbbell_Deadlift", "Seated_Band_Hamstring_Curl", "Single_Leg_Glute_Bridge", "Butt_Lift_Bridge"],
  Standing_Calf_Raises: ["Standing_Dumbbell_Calf_Raise", "Calf_Raise_On_A_Dumbbell", "Calf_Raises_-_With_Bands"], Seated_Calf_Raise: ["Standing_Calf_Raises", "Standing_Dumbbell_Calf_Raise", "Calf_Raises_-_With_Bands"],
  "Barbell_Bench_Press_-_Medium_Grip": ["Dumbbell_Bench_Press", "Leverage_Chest_Press", "Machine_Bench_Press", "Pushups"], Dumbbell_Bench_Press: ["Leverage_Chest_Press", "Pushups"],
  Incline_Dumbbell_Press: ["Leverage_Incline_Chest_Press", "Incline_Cable_Chest_Press", "Push-Ups_With_Feet_Elevated", "Pushups"],
  "Dips_-_Chest_Version": ["Decline_Dumbbell_Bench_Press", "Leverage_Decline_Chest_Press", "Dumbbell_Bench_Press", "Pushups"],
  Cable_Crossover: ["Butterfly", "Dumbbell_Flyes", "Cross_Over_-_With_Bands", "Push-Up_Wide"], Butterfly: ["Cable_Crossover", "Dumbbell_Flyes", "Cross_Over_-_With_Bands", "Push-Up_Wide"],
  Standing_Military_Press: ["Seated_Dumbbell_Press", "Machine_Shoulder_Military_Press", "Side_Lateral_Raise", "Seated_Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"],
  Seated_Dumbbell_Press: ["Machine_Shoulder_Military_Press", "Side_Lateral_Raise", "Seated_Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], Arnold_Dumbbell_Press: ["Seated_Dumbbell_Press", "Machine_Shoulder_Military_Press", "Seated_Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"],
  Side_Lateral_Raise: ["Seated_Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], Cable_Seated_Lateral_Raise: ["Side_Lateral_Raise", "Seated_Side_Lateral_Raise", "Lying_One-Arm_Lateral_Raise", "Lateral_Raise_-_With_Bands"],
  Face_Pull: ["Reverse_Machine_Flyes", "Reverse_Flyes", "Seated_Bent-Over_Rear_Delt_Raise", "Band_Pull_Apart"], Reverse_Machine_Flyes: ["Face_Pull", "Reverse_Flyes", "Seated_Bent-Over_Rear_Delt_Raise", "Band_Pull_Apart"],
  Bent_Over_Barbell_Row: ["Seated_Cable_Rows", "One-Arm_Dumbbell_Row", "Leverage_Iso_Row", "Inverted_Row"], Seated_Cable_Rows: ["One-Arm_Dumbbell_Row", "Leverage_Iso_Row", "Inverted_Row", "Bodyweight_Mid_Row"], "One-Arm_Dumbbell_Row": ["Seated_Cable_Rows", "Inverted_Row", "Bodyweight_Mid_Row"],
  "Wide-Grip_Lat_Pulldown": ["Pullups", "Chin-Up", "Band_Assisted_Pull-Up", "Inverted_Row"], Pullups: ["Wide-Grip_Lat_Pulldown", "Chin-Up", "Band_Assisted_Pull-Up", "Inverted_Row"],
  "Straight-Arm_Pulldown": ["Rope_Straight-Arm_Pulldown", "Bent-Arm_Dumbbell_Pullover"],
  Barbell_Curl: ["EZ-Bar_Curl", "Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"], Incline_Dumbbell_Curl: ["Dumbbell_Alternate_Bicep_Curl", "Concentration_Curls"], Hammer_Curls: ["Alternate_Hammer_Curl", "Cross_Body_Hammer_Curl"],
  "Triceps_Pushdown_-_Rope_Attachment": ["Triceps_Pushdown", "Standing_Dumbbell_Triceps_Extension", "Bench_Dips", "Push-Ups_-_Close_Triceps_Position"],
  Cable_Rope_Overhead_Triceps_Extension: ["Standing_Dumbbell_Triceps_Extension", "Triceps_Pushdown_-_Rope_Attachment", "Bench_Dips", "Push-Ups_-_Close_Triceps_Position"],
  "EZ-Bar_Skullcrusher": ["Cable_Rope_Overhead_Triceps_Extension", "Standing_Dumbbell_Triceps_Extension", "Triceps_Pushdown_-_Rope_Attachment", "Bench_Dips", "Push-Ups_-_Close_Triceps_Position"],
  "Close-Grip_Barbell_Bench_Press": ["Dip_Machine", "Triceps_Pushdown", "Bench_Dips", "Push-Ups_-_Close_Triceps_Position"],
  Cable_Crunch: ["Ab_Crunch_Machine", "Crunches"], Barbell_Shrug: ["Dumbbell_Shrug"]
};
// Débutant : versions guidées ou plus simples des mouvements techniques.
const LVLSUBS = {Barbell_Squat: "Goblet_Squat", Barbell_Deadlift: "Stiff-Legged_Dumbbell_Deadlift", Pullups: "Wide-Grip_Lat_Pulldown", Bent_Over_Barbell_Row: "One-Arm_Dumbbell_Row", Standing_Military_Press: "Machine_Shoulder_Military_Press", Arnold_Dumbbell_Press: "Seated_Dumbbell_Press", "Dips_-_Chest_Version": "Decline_Dumbbell_Bench_Press", "EZ-Bar_Skullcrusher": "Cable_Rope_Overhead_Triceps_Extension", "Close-Grip_Barbell_Bench_Press": "Dip_Machine", Split_Squat_with_Dumbbells: "Dumbbell_Lunges", Hanging_Leg_Raise: "Knee_Hip_Raise_On_Parallel_Bars"};
// Séries et reps selon le niveau, l'objectif et les muscles prioritaires. i = place de l'exercice dans la séance.
function tune(id, c, i, p) {
  let n = parseInt(c) || 3, r = String(c).split("×")[1] || "10"; const e = BY[id];
  if (p.niveau === "Débutant") n = Math.min(n, 3); else if (p.niveau === "Avancé" && i < 2) n = Math.min(5, n + 1);
  if (p.objectif === "endurance" && /^\d+([–-]\d+)?$/.test(r)) r = e.m === "compound" ? "12–15" : "15–20";
  if (p.prio?.length && MUSCLES.some(x => p.prio.includes(x.id) && x.packs.some(m => viseMuscle(e, m)))) n = Math.min(p.niveau === "Débutant" ? 4 : 6, n + 1);
  return [id, n + "×" + r];
}
const NIVT = {"Débutant": "Niveau débutant : 3 séries par exercice et des mouvements plus simples à apprendre.", "Avancé": "Niveau avancé : une série de plus sur les deux premiers exercices et un dropset à la fin."};
const DUREE_MAX = {45: 4, 60: 5, 75: 6, 90: 8};
function okEx(id, p) {
  const q = BY[id]?.q; if (!q) return false;
  const m = MAT[p.materiel]; if (m && !m.includes(q) && !(p.materiel !== "salle" && HOME.has(id))) return false;
  return !(p.eviter || []).some(z => EVITER[z]?.test(id));
}
// Remplace les exercices impossibles (matériel, zones à éviter) par un équivalent, puis ajuste à la durée et à l'objectif.
// Pas deux exercices du même groupe d'alternatives dans une séance (ex : deux presses à cuisses).
function adapt(items, p) {
  const out = [], seen = new Set(), grp = new Set(); let chg = 0, rm = 0;
  const free = (x, orig) => !seen.has(x) && (x === orig || !(GRP[x] && grp.has(GRP[x].lab)));
  for (const [id0, c] of items) {
    const id1 = choix(id0);
    const facile = p.niveau === "Débutant" && id1 === id0 && LVLSUBS[id0];
    const cands = [...(facile ? [facile] : []), id1, ...(SUBS[id0] || []), ...(GRP[id0]?.ids || []), ...simIds(id0, true).slice(1).filter(x => FR[x])];
    const id = cands.find(x => okEx(x, p) && free(x, id1));
    if (!id) { rm++; continue; }
    if (id !== id1) chg++;
    seen.add(id); if (GRP[id]) grp.add(GRP[id].lab);
    const lo = (repsRange(c) || [0, 99])[1] <= 10 && BY[id].m === "isolation" && BY[id0]?.m === "compound";
    out.push([id, isPdc(id) && !isPdc(id0) && !/max/.test(c) ? parseInt(c) + (["chest", "lats", "upper back", "middle back", "triceps", "biceps", "shoulders"].includes(BY[id].p[0]) ? "×max" : "×12–20") : lo ? parseInt(c) + "×12–15" : id === facile && !isPdc(id) && BY[id].m === "compound" ? parseInt(c) + "×8–12" : c]);
  }
  const max = DUREE_MAX[p.duree] || 99; if (out.length > max) { rm += out.length - max; out.length = max; }
  out.forEach((x, i) => out[i] = tune(x[0], x[1], i, p));
  if (p.niveau === "Avancé" && p.objectif !== "force" && p.objectif !== "endurance") { const k = out.findLastIndex(x => BY[x[0]].m === "isolation" && !["body only", "bands"].includes(BY[x[0]].q) && BY[x[0]].p[0] !== "abdominals"); if (k >= 0) out[k].push({d: 1}); }
  if (p.objectif === "force" && out[0] && BY[out[0][0]]?.m === "compound" && !isPdc(out[0][0])) out[0] = [out[0][0], "5×5"];
  return {items: out, chg, rm};
}
// Enregistre la version du split adaptée au profil.
function adaptSplit(id, p) {
  const sp = SPLITS.find(x => x.id === id); S.prefs.perso = {...S.prefs.perso};
  for (const nm of Object.keys(sp.seances)) { const r = adapt(sp.seances[nm], p).items, k = persoKey(sp.id, nm); if (JSON.stringify(r) !== JSON.stringify(sp.seances[nm])) S.prefs.perso[k] = r; else delete S.prefs.perso[k]; }
}
// Un nouvel objectif change le repos par défaut (force : 3 min, endurance : 1 min).
const REPOSO = {force: 180, endurance: 60};
function reposObj(old, obj) { if (old !== obj && (REPOSO[obj] || S.prefs.repos === REPOSO[old])) S.prefs.repos = REPOSO[obj] || 90; }
const hasPersoOf = id => !!S.prefs.plan?.[id] || Object.keys(S.prefs.perso || {}).some(k => k.startsWith(id + "|"));
// Semaine type : les séances du split réparties sur les jours choisis (0 = lundi).
const DEFJ = {1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5]};
const seqDe = sp => { const l = semDe(sp).filter(x => x !== "Repos"); return [...l, ...nomsDe(sp).filter(n => !l.includes(n))]; };
// orig : semaine d'origine du split, sans les séances ajoutées ou retirées.
function planOf(sp, js = S.prefs.joursSem, orig) {
  if (!js?.length) return orig ? sp.semaine : semDe(sp);
  const seq = orig ? sp.semaine.filter(x => x !== "Repos") : seqDe(sp), w = Array(7).fill("Repos");
  [...js].sort((a, b) => a - b).forEach((d, k) => w[d] = seq[k % seq.length]);
  return w;
}
const wdOf = (d = new Date()) => (d.getDay() + 6) % 7;
function nextDay(de = 0) {
  const js = S.prefs.joursSem; if (!js?.length) return null;
  for (let k = de; k < de + 7; k++) { const d = new Date(); d.setDate(d.getDate() + k); if (js.includes(wdOf(d))) return {k, d}; }
  return null;
}

// ---------- Questionnaire de départ ----------
// L'étape 0 est l'écran d'ouverture (#ouverture dans index.html).
const QSTEPS = ["ouverture", "corps", "objectif", "niveau", "jours", "materiel", "duree", "eviter", "prio", "resultat"];
const NIVD = {"Débutant": "Moins de 6 mois d'entraînement régulier", "Intermédiaire": "De 6 mois à 2 ans d'entraînement", "Avancé": "Plus de 2 ans, tu connais bien les exercices"};
const OBJD = {masse: "Gagner du muscle et du volume", perte: "Perdre du gras en gardant ton muscle", force: "Soulever plus lourd sur les grands mouvements", recomp: "Prendre du muscle et perdre du gras en même temps", endurance: "Tenir plus longtemps, avec des séries longues", forme: "Être en meilleure santé et te sentir bien"};
function startDepart(step = 1) {
  const p = prof(), cur = S.poids.at(-1)?.kg;
  S.q = {step, d: {poids: cur ? roundU(cur) : "", taille: p.taille || "", age: p.age || "", objectif: p.objectif || "", poidsCible: p.poidsCible ? roundU(p.poidsCible) : "", niveau: p.niveau || "", joursSem: [...(S.prefs.joursSem || DEFJ[p.jours] || [])], materiel: p.materiel || "", duree: p.duree || 60, eviter: [...(p.eviter || [])], prio: [...(p.prio || [])], split: null}};
  if (location.hash === "#depart") render(); else location.hash = "#depart";
}
// Reprend le questionnaire là où il a été laissé, ou le commence.
function reprendreDepart() {
  const q = S.q || store.get("q", null); if (!q) return startDepart();
  S.q = q; if (location.hash === "#depart") render(); else location.hash = "#depart";
}
const qCard = (k, v, t, sub) => `<button class="choice ${S.q.d[k] === v ? "on" : ""}" data-qset="${k}" data-v="${esc(v)}"><b>${esc(T(t))}</b>${sub ? `<span class="mute small">${esc(T(sub))}</span>` : ""}</button>`;
const prioBtns = (l, attr) => MUSCLES.filter(m => !EN.CIBLE[m.id][2]).map(m => `<button class="chip big ${l.includes(m.id) ? "on" : ""}" style="font-size:16px" data-${attr}="${m.id}" aria-pressed="${l.includes(m.id)}">${esc(T(m.nom))}</button>`).join("");
function qNum(k, label, unit, ph) { return `<label><b>${esc(T(label))}</b><span class="unitf"><input class="f" inputmode="decimal" data-qf="${k}" value="${esc(S.q.d[k])}" placeholder="${esc(ph)}"><i>${esc(unit)}</i></span></label>`; }
function vDepart() {
  if (!S.q) S.q = store.get("q", null); if (!S.q) startDepart(); S.q.step ||= 1;
  const {step, d} = S.q, k = QSTEPS[step], n = QSTEPS.length - 2;
  let body = "";
  if (k === "corps") body = `<h2>${T("Parle-nous de toi")}</h2><p class="mute">${T("Pour suivre ton poids et adapter les conseils. Tu peux laisser vide.")}</p>
    <div class="seg" style="margin:14px 0">${["kg", "lb"].map(u => `<button class="chip ${UN === u ? "on" : ""}" data-unit="${u}">${u}</button>`).join("")}</div>
    <div class="list">${qNum("poids", "Poids", UN, UL ? "165" : "75")}${qNum("taille", "Taille", "cm", "175")}${qNum("age", "Âge", T("ans"), "25")}</div>`;
  if (k === "objectif") body = `<h2>${T("Quel est ton objectif ?")}</h2><div class="choices">${Object.entries(OBJ).map(([v, o]) => qCard("objectif", v, o.nom, OBJD[v])).join("")}</div>
    ${d.objectif === "masse" || d.objectif === "perte" ? `<div style="margin-top:14px">${qNum("poidsCible", "Poids visé (facultatif)", UN, "")}</div>` : ""}`;
  if (k === "niveau") body = `<h2>${T("Quel est ton niveau ?")}</h2><div class="choices">${Object.entries(NIVD).map(([v, t]) => qCard("niveau", v, v, t)).join("")}</div>`;
  if (k === "jours") body = `<h2>${T("Combien de jours par semaine ?")}</h2><p class="mute">${T("Choisis un nombre, puis ajuste les jours où tu peux t'entraîner.")}</p>
    <div class="row" style="margin:14px 0">${[1, 2, 3, 4, 5, 6].map(j => `<button class="chip big ${d.joursSem.length === j ? "on" : ""}" data-qnj="${j}">${j}</button>`).join("")}</div>
    <div class="days">${JOURS.map((j, i) => `<button class="${d.joursSem.includes(i) ? "on" : ""}" data-qday="${i}" aria-pressed="${d.joursSem.includes(i)}">${esc(j)}</button>`).join("")}</div>
    <p class="note">${d.joursSem.length ? F("{0} jours par semaine", d.joursSem.length) : T("Touche les jours où tu peux t'entraîner.")}${d.joursSem.length > 6 ? " · " + T("Garde au moins un jour de repos.") : ""}</p>`;
  if (k === "materiel") body = `<h2>${T("Où t'entraînes-tu ?")}</h2><div class="choices">${Object.entries(MATL).map(([v, [t, s2]]) => qCard("materiel", v, t, s2)).join("")}</div>`;
  if (k === "duree") body = `<h2>${T("Combien de temps par séance ?")}</h2><div class="choices">${[[45, "4 exercices"], [60, "5 exercices"], [75, "6 exercices"], [90, "Séance complète"]].map(([v, t]) => qCard("duree", v, F("{0} min", v), t)).join("")}</div>`;
  if (k === "eviter") body = `<h2>${T("As-tu des zones à ménager ?")}</h2><p class="mute">${T("Douleur ou ancienne blessure : les exercices qui chargent ces zones seront remplacés.")}</p>
    <div class="choices">${Object.entries(ZONES).map(([v, t]) => `<button class="choice ${d.eviter.includes(v) ? "on" : ""}" data-qzone="${v}" aria-pressed="${d.eviter.includes(v)}"><b>${esc(T(t))}</b></button>`).join("")}<button class="choice ${!d.eviter.length ? "on" : ""}" data-qzone=""><b>${T("Aucune")}</b></button></div>
    <p class="note">${T("En cas de douleur qui dure, demande l'avis d'un médecin ou d'un kiné.")}</p>`;
  if (k === "prio") body = `<h2>${T("Des muscles à travailler en priorité ?")}</h2><p class="mute">${T("Choisis jusqu'à 3 muscles : ils auront une série de plus à chaque exercice. Les autres restent travaillés.")}</p>
    <div class="seg" style="margin-top:14px">${prioBtns(d.prio || [], "qprio")}</div>`;
  if (k === "resultat") body = resultHtml();
  return `<section class="wrap narrow sec onb"><div class="qbar"><i style="width:${Math.min(100, step / n * 100)}%"></i></div>
    <div class="row" style="justify-content:space-between;margin:10px 0 18px"><button class="btn sm ghost" data-qprev>‹ ${T("Retour")}</button><span class="mute small">${k === "resultat" ? T("Ton programme") : F("Question {0} sur {1}", step, n)}</span>${k === "resultat" ? "" : `<button class="btn sm ghost" data-qskip>${T("Passer")}</button>`}</div>
    ${body}
    ${k === "resultat" ? "" : `<button class="btn wide" data-qnext style="margin-top:22px">${T("Suivant")}</button>${k === "corps" ? "" : ""}`}</section>`;
}
const qProf = () => { const d = S.q.d, num = v => parseFloat(String(v).replace(",", ".")) || null; return {objectif: d.objectif, niveau: d.niveau, jours: d.joursSem.length, materiel: d.materiel, duree: +d.duree, eviter: d.eviter, prio: d.prio || [], taille: num(d.taille), age: num(d.age), poids: fromU(num(d.poids)) || null, poidsCible: fromU(num(d.poidsCible)) || null}; };
function resultHtml() {
  const d = S.q.d, p = qProf(), id = d.split || suggest(p.jours, p.niveau), sp = SPLITS.find(x => x.id === id), wk = planOf(sp, d.joursSem, true);
  const ses = Object.keys(sp.seances).map(nm => ({nm, ...adapt(sp.seances[nm], p)}));
  const chg = ses.reduce((a, x) => a + x.chg, 0), rm = ses.reduce((a, x) => a + x.rm, 0);
  const hasPerso = hasPersoOf(sp.id);
  const imc = p.poids && p.taille ? p.poids / (p.taille / 100) ** 2 : 0;
  const prot = p.poids && p.objectif !== "forme" ? [Math.round(p.poids * 1.6), Math.round(p.poids * 2.2)] : null;
  return `<p class="mute small">${T("Programme conseillé pour toi")}</p><h2 style="font-size:40px">${esc(T(sp.nom))}</h2>
    <p>${esc(T(POURQUOI[id] || sp.principe))}</p>
    <div class="week">${wk.map((x, i) => `<div class="${x === "Repos" ? "rest" : ""}"><span>${JOURS[i]}</span>${esc(T(x))}</div>`).join("")}</div>
    ${chg || rm || p.eviter.length || p.prio.length || NIVT[p.niveau] || p.objectif === "endurance" ? `<div class="card soft"><b>${T("Adapté à ton profil")}</b><ul class="small" style="margin:6px 0;padding-inline-start:18px">${NIVT[p.niveau] ? `<li>${T(NIVT[p.niveau])}</li>` : ""}${p.prio.length ? `<li>${T("Muscles prioritaires")} : ${p.prio.map(m => esc(EN.mNom(m))).join(", ")}</li>` : ""}${p.objectif === "endurance" ? `<li>${T("Endurance : séries longues et 1 minute de repos.")}</li>` : ""}${p.materiel !== "salle" ? `<li>${esc(T(MATL[p.materiel][0]))} : ${F("{0} exercices remplacés par un équivalent", chg)}</li>` : chg ? `<li>${F("{0} exercices remplacés par un équivalent", chg)}</li>` : ""}${p.eviter.map(z => `<li>${esc(T(ZONEC[z]))}</li>`).join("")}${rm ? `<li>${F("Séances raccourcies pour tenir en {0} min", p.duree)}</li>` : ""}</ul></div>` : ""}
    ${ses.map(x => `<details class="hist" style="margin-top:10px"><summary><span><b>${esc(T(x.nm))}</b><br><span class="mute small">${x.items.map(([i]) => esc(name(i))).slice(0, 3).join(", ")}${x.items.length > 3 ? "…" : ""}</span></span><span class="tag">${F("{0} exos", x.items.length)}</span></summary>
      <div class="list" style="margin-top:8px">${x.items.map(([i, c]) => `<button class="pick" data-open="${esc(i)}">${ph(i)}<span><b>${esc(name(i))}</b><br><span class="mute small">${esc(T(c))} · ${esc(T(EQ[BY[i]?.q] || ""))}</span></span></button>`).join("")}</div></details>`).join("")}
    ${imc || prot ? `<div class="kpis">${imc ? `<div><b>${T("IMC")}</b>${fmtNum(imc)}</div>` : ""}${prot ? `<div><b>${T("Protéines par jour")}</b>${F("{0} à {1} g", prot[0], prot[1])}</div>` : ""}${p.objectif === "perte" ? `<div><b>${T("Cardio")}</b>${T("2 à 3 × 20–30 min / semaine")}</div>` : ""}</div>` : ""}
    ${hasPerso ? `<p class="note">${T("Tes versions perso de ce split seront remplacées par ces séances adaptées.")}</p>` : ""}
    <div class="list" style="margin-top:16px"><button class="btn wide" data-qfollow="${id}">${T("Suivre ce programme")}</button>
    <button class="btn ghost wide" data-qown>${T("Créer ma propre séance")}</button></div>
    <p class="small mute" style="margin-top:18px">${T("Ou choisis un autre split :")}</p>
    <div class="chips">${SPLITS.map(x => `<button class="chip ${x.id === id ? "on" : ""}" data-qsplit="${x.id}">${esc(T(x.nom))}</button>`).join("")}</div>
    <p class="note" style="margin-top:14px">${T("Chaque séance garde ta version et tes derniers poids. Tu peux changer un exercice en un tap pendant la séance, et refaire ce questionnaire dans Paramètres.")}</p>`;
}
function qValid() {
  const {step, d} = S.q, k = QSTEPS[step];
  if (k === "objectif" && !d.objectif) return "Choisis ton objectif";
  if (k === "niveau" && !d.niveau) return "Choisis ton niveau";
  if (k === "jours" && !d.joursSem.length) return "Choisis au moins un jour";
  if (k === "jours" && d.joursSem.length > 6) return "Garde au moins un jour de repos.";
  if (k === "materiel" && !d.materiel) return "Choisis ton matériel";
  return "";
}
function saveDepart(splitId) {
  const q = qProf(), old = prof();
  const p = {...old, id: "profil", objectif: q.objectif, niveau: q.niveau, jours: q.jours, materiel: q.materiel, duree: q.duree, eviter: q.eviter, prio: q.prio, taille: q.taille, age: q.age, poidsCible: q.poidsCible, poidsDepart: old.objectif === q.objectif && old.poidsDepart ? old.poidsDepart : q.poids || old.poidsDepart || null};
  reposObj(old.objectif, p.objectif); put("profil", p); S.profil = [p];
  if (q.poids && Math.abs(q.poids - (S.poids.at(-1)?.kg || 0)) > 0.05) { put("poids", {id: uid(), date: today(), kg: q.poids}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); }
  S.prefs.joursSem = [...S.q.d.joursSem].sort((a, b) => a - b); S.prefs.onboarded = true; S.wiz = {j: p.jours, n: p.niveau};
  if (splitId) {
    S.prefs.split = splitId; delete S.prefs.plan?.[splitId]; adaptSplit(splitId, p);
  }
  saveLocal(); S.q = null; localStorage.removeItem("cm:q");
}

// ---------- Paramètres ----------
// Couleur principale : ses teintes sont dans index.html (:root[data-couleur=…]). Le vert est celui de départ.
const COULEURS = [["", "Vert", "#b5f33d"], ["bleu", "Bleu", "#2563ff"], ["rose", "Rose", "#ff5fa8"], ["orange", "Orange", "#ff8a1f"], ["violet", "Violet", "#7c4dff"]];
const couleurBtns = () => `<div class="seg">${COULEURS.map(([v, l, c]) => { const on = v === (S.prefs.couleur || ""); return `<button class="chip ${on ? "on" : ""}" data-pref="couleur" data-v="${v}" aria-pressed="${on}"><i class="past" style="background:${c}"></i>${T(l)}</button>`; }).join("")}</div>`;
const segBtns = (key, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="chip ${String(cur) === String(v) ? "on" : ""}" data-pref="${key}" data-v="${esc(v)}"><bdi>${esc(T(l))}</bdi></button>`).join("")}</div>`;
function vParametres() {
  const p = prof(), sp = SPLITS.find(x => x.id === S.prefs.split), js = S.prefs.joursSem || [];
  const line = (k, v) => v ? `<div><b>${esc(T(k))}</b>${v}</div>` : "";
  return `<section class="band"><div class="wrap"><h1>${T("Paramètres")}</h1></div></section>
  <section class="wrap sec narrow">
   <div class="card set"><div class="row" style="justify-content:space-between"><h3>${T("Mon profil")}</h3>${p.objectif || p.niveau ? `<button class="btn sm" data-depart="1">${T("Modifier mes réponses")}</button>` : ""}</div>
    ${p.objectif || p.niveau ? `<div class="kpis">${line("Objectif", esc(T(OBJ[p.objectif]?.nom || "")))}${line("Niveau", esc(T(p.niveau || "")))}${line("Poids", S.poids.length ? W(S.poids.at(-1).kg) : "")}${line("Taille", p.taille ? p.taille + " cm" : "")}${line("Âge", p.age ? p.age + " " + T("ans") : "")}${line("Matériel", p.materiel ? esc(T(MATL[p.materiel][0])) : "")}${line("Durée", p.duree ? F("{0} min", p.duree) : "")}${line("Zones à ménager", (p.eviter || []).map(z => esc(T(ZONES[z]))).join(", "))}${line("Muscles prioritaires", (p.prio || []).map(m => esc(EN.mNom(m))).join(", "))}</div>` : `<p class="mute">${T("Réponds au questionnaire pour recevoir un programme adapté.")}</p><button class="btn" data-reprendre>${T("Répondre au questionnaire")}</button>`}
   </div>
   ${PA.settings()}
   <div class="card set"><h3>${T("Programme et jours d'entraînement")}</h3><p class="small">${sp ? T("Split suivi :") + " <b>" + esc(T(sp.nom)) + "</b>" : T("Aucun split suivi.")} <a href="#splits">${T("Changer")}</a></p>
    <div class="days">${JOURS.map((j, i) => `<button class="${js.includes(i) ? "on" : ""}" data-pday="${i}" aria-pressed="${js.includes(i)}">${esc(j)}</button>`).join("")}</div>
    <p class="note">${js.length ? F("{0} jours par semaine", js.length) + (sp ? " · " + semaineAVenir(sp).filter(x => x.nom !== "Repos").map(x => esc(JOURS[x.wd] + " " + T(x.nom))).join(", ") : "") : T("Touche les jours où tu t'entraînes : ils s'affichent dans le calendrier et sur l'accueil.")}</p></div>
   ${EN.dlSettings()}
   <div class="card set"><h3>${T("Langue")}</h3>${segBtns("lang", Object.entries(LANGUES).map(([k, l]) => [k, l.nom]), LANG)}</div>
   <div class="card set"><h3>${T("Unités")}</h3>${segBtns("unit", [["kg", "Kilogrammes (kg)"], ["lb", "Livres (lb)"]], UN)}</div>
   <div class="card set"><h3>${T("Séance")}</h3>
    <label><b>${T("Temps de repos par défaut")}</b></label>${segBtns("repos", [60, 90, 120, 150, 180, 240].map(s => [s, Math.floor(s / 60) + ":" + pad(s % 60)]), S.prefs.repos)}
    <label style="margin-top:14px;display:block"><b>${T("Son de fin de repos")}</b></label>${segBtns("son", [["1", "Activé"], ["0", "Désactivé"]], S.prefs.son === false ? "0" : "1")}
    <p class="note">${T("Sur iPhone, le son ne sort pas si le mode silencieux est activé ou si l'écran est verrouillé.")}</p>
    <label style="margin-top:14px;display:block"><b>${T("Incrément de charge conseillé")}</b></label>${segBtns("inc", (UL ? [2.5, 5, 10] : [1, 2.5, 5]).map(v => [v, "+" + fmtNum(v) + KG]), incU())}
    <p class="note">${T("Quand tu réussis toutes tes reps, l'app te propose cette charge en plus à la séance suivante.")}</p></div>
   <div class="card set"><h3>${T("Thème")}</h3>${segBtns("theme", [["", "Sombre"], ["light", "Clair"], ["auto", "Automatique"]], S.prefs.theme === "dark" ? "" : S.prefs.theme || "")}<h3 style="margin-top:16px">${T("Couleur")}</h3>${couleurBtns()}</div>
   <div class="card set"><h3>${T("Rappels")}</h3>${MO.rappelsHtml()}<br>${BE.reglages()}</div>
   <div class="card set"><h3>${T("Sauvegarde")}</h3><p class="small">${T("Tes données sont enregistrées seulement sur ce téléphone. Fais une sauvegarde de temps en temps : tu pourras la restaurer si tu changes de téléphone ou si tu effaces les données du navigateur.")}</p>
    <div class="row"><button class="btn sm" data-export>${T("Exporter mes données")}</button><label class="btn sm ghost" style="cursor:pointer">${T("Restaurer une sauvegarde")}<input type="file" id="importF" accept=".json,application/json" hidden></label></div></div>
   <div class="card set danger"><h3>${T("Réinitialiser l'application")}</h3><p class="small">${T("Efface toutes tes séances, programmes, poids et réglages de ce téléphone. Tu repars de zéro avec le questionnaire.")}</p><button class="btn sm red" data-reset>${T("Réinitialiser")}</button></div>
   <p class="note" style="text-align:center">Musclario<br><a href="https://repdb.co" target="_blank" rel="noopener">Exercise data by RepDB (repdb.co)</a></p>
  </section>`;
}
// Charges de la séance en cours : elles sont dans l'unité affichée.
function convActive(v) { S.active?.exos.forEach(e => e.sets.forEach(x => { if (+x.kg) x.kg = String(v === "lb" ? Math.round(+x.kg / LBK * 2) / 2 : Math.round(+x.kg * LBK * 100) / 100); })); }
function setPref(k, v) {
  if (k === "lang") { S.prefs.lang = v; saveLocal(); return location.reload(); }
  if (k === "unit") {
    if (v === UN) return;
    convActive(v);
    S.prefs.unit = v; delete S.prefs.inc; saveLocal(); saveActive(); return location.reload();
  }
  if (k === "repos") S.prefs.repos = +v;
  if (k === "son") S.prefs.son = v === "1";
  if (k === "inc") S.prefs.inc = +v;
  if (k === "theme") { S.prefs.theme = v; applyTheme(); }
  if (k === "couleur") { S.prefs.couleur = v; applyTheme(); }
  saveLocal(); const y = scrollY; render(); scrollTo(0, y);
}
// Noir par défaut ; « Automatique » suit le réglage du téléphone.
const modeClair = matchMedia("(prefers-color-scheme: light)");
modeClair.addEventListener("change", () => applyTheme());
function applyTheme() {
  const t = S.prefs.theme, clair = t === "light" || (t === "auto" && modeClair.matches);
  if (clair) document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
  if (S.prefs.couleur) document.documentElement.dataset.couleur = S.prefs.couleur; else delete document.documentElement.dataset.couleur;
}
// Rappels : un fichier calendrier (.ics) avec des événements répétés et une alerte.
// Événement : {uid, d (Date de début), min (durée), titre, msg (texte de l'alerte), rrule, avant (minutes avant l'alerte), libre (n'occupe pas l'agenda)}
const icsTxt = s => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, " ");
// Une ligne fait 75 octets au plus ; la suite commence par une espace.
function icsFold(l) { const enc = new TextEncoder(); let out = "", n = 0; for (const c of l) { const k = enc.encode(c).length; if (n + k > 74) { out += "\r\n "; n = 1; } out += c; n += k; } return out; }
async function icsFile(evs, fichier) {
  const st = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
  const ev = evs.flatMap(e => {
    const ttl = icsTxt(e.titre), msg = icsTxt(e.msg || "");
    return ["BEGIN:VEVENT", "UID:cm-" + e.uid + "-" + uid() + "@carnet-muscu", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", "DTSTART:" + st(e.d), "DTEND:" + st(new Date(e.d.getTime() + e.min * 60000)), "RRULE:" + e.rrule, "SUMMARY:" + ttl, ...(msg ? ["DESCRIPTION:" + msg] : []), "URL:" + location.href.split("#")[0], ...(e.libre ? ["TRANSP:TRANSPARENT"] : []), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + (msg || ttl), "TRIGGER:" + (e.avant ? "-PT" + e.avant + "M" : "PT0M"), "END:VALARM", "END:VEVENT"];
  });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Musclario//FR", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].map(icsFold).join("\r\n") + "\r\n";
  await donner(new File([ics], fichier, {type: "text/calendar"}));
}
// Donne un fichier à la personne. Dans l'app installée sur l'écran d'accueil d'un iPhone, un téléchargement peut ne rien faire :
// on passe d'abord par la feuille de partage. Renvoie false si la personne a annulé.
async function donner(f) {
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({files: [f]})) {
    try { await navigator.share({files: [f]}); return true; } catch (e) { if (e.name === "AbortError") return false; }
  }
  const a = document.createElement("a"), url = URL.createObjectURL(f); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}
function resetSheet() {
  openSheet(`<h2 class="ttl">${T("Réinitialiser l'application ?")}</h2><p>${F("Toutes tes données seront effacées de ce téléphone : {0} séances, tes programmes, ton poids et tes réglages. Cette action est définitive.", S.seances.length)}</p>
   ${PG.nPhotos() ? `<p>${F("Tes {0} photos avant / après seront aussi effacées.", PG.nPhotos())}</p>` : ""}
   <p class="small mute">${T("Conseil : exporte d'abord une sauvegarde pour pouvoir tout récupérer.")}</p>
   <div class="list" style="margin-top:12px"><button class="btn ghost wide" data-export>${T("Exporter une sauvegarde d'abord")}</button>
   <label class="small" style="display:flex;gap:10px;align-items:center;margin:8px 0"><input type="checkbox" id="rstOk" style="width:22px;height:22px"> ${T("Je comprends que mes données seront effacées")}</label>
   <button class="btn red wide" data-resetgo>${T("Tout effacer")}</button><button class="btn ghost wide" data-close>${T("Annuler")}</button></div>`);
}
async function resetAll() {
  if (DB) for (const c of COLS) for (const x of S[c]) { try { await DB.doc(colPath(c) + "/" + x.id).delete(); } catch {} }
  await PG.wipe();
  const lang = S.prefs.lang;
  Object.keys(localStorage).filter(k => k.startsWith("cm:")).forEach(k => localStorage.removeItem(k));
  if (lang) store.set("prefs", {lang});
  // Sans passer par location.hash : l'accueil se réafficherait avant le rechargement et réenregistrerait les données effacées.
  history.replaceState(null, "", location.pathname); location.reload();
}

// ---------- Son de fin de repos ----------
let AC = null;
function unlockAudio() { if (S.prefs.son === false) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume?.(); } catch {} }
function beep() {
  if (S.prefs.son === false || !AC) return;
  try { const t = AC.currentTime; [0, .22, .44].forEach((o, i) => { const g = AC.createGain(), os = AC.createOscillator(); os.frequency.value = i === 2 ? 1320 : 880; g.gain.setValueAtTime(.0001, t + o); g.gain.exponentialRampToValueAtTime(.35, t + o + .02); g.gain.exponentialRampToValueAtTime(.0001, t + o + .18); os.connect(g).connect(AC.destination); os.start(t + o); os.stop(t + o + .2); }); } catch {}
}

// ---------- Boîte de confirmation intégrée ----------
function confirmBox(msg, ok, okLabel = "Confirmer") {
  openSheet(`<h3 class="ttl" style="margin-top:8px;margin-bottom:12px">${esc(T(msg))}</h3><div class="row"><button class="btn" id="cfOk">${esc(T(okLabel))}</button><button class="btn ghost" data-close>${T("Annuler")}</button></div>`);
  $("#cfOk").addEventListener("click", () => { closeSheet(); ok(); });
}

const keepScroll = fn => { const y = scrollY; fn(); scrollTo(0, y); };
// ---------- Progrès (progres.js) ----------
const PG = window.PROGRES({$, S, T, F, W, TN, UL, UN, UT, KG, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, toU, prof, put, del, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, setsTxt, histOf, volOf, recOf, weekStart, seanceCard, exportData, MOIS, STANDALONE, extra: () => EN.volHtml(), parcours: () => `<div class="card ligs" style="margin-top:14px">${ligne('href="#parcours"', JO.NOM, JO.home())}</div>`, share: () => PA.btn("progres", ""), objSem: () => MO.goalNow(), goalAt: w => MO.goalAt(w), joursActifs: (a, b) => MO.active(a, b)});
views.progres = PG.view; after.progres = PG.after;

// ---------- Événements ----------
document.addEventListener("click", ev => {
  const photo = ev.target.closest("[data-zoom]"); if (photo) return openZoom(photo);
  const t = ev.target.closest("button,a"); if (!t) { if (ev.target === $("#sheet")) closeSheet(); return; }
  // Lien vers une autre page depuis une fenêtre : elle se ferme.
  if (t.tagName === "A" && !$("#sheet").hidden && /^#[a-z]/.test(t.getAttribute("href") || "")) { closeSheet(); return; }
  const d = t.dataset, a = S.active;
  if ("close" in d) { if (BLD?.sub) return builder(); closeSheet(); if (t.tagName === "A") return; return; }
  if ("guide" in d) return guideSheet();
  if ("bases" in d) return basesSheet();
  if ("ouvgo" in d) { fermerOuverture(); return reprendreDepart(); }
  if ("ouvskip" in d) { if (!S.prefs.onboarded) { S.prefs.onboarded = "passé"; saveLocal(); } fermerOuverture(); if (current() === "accueil") render(); else location.hash = "#accueil"; return; }
  if ("reprendre" in d) return reprendreDepart();
  if (d.depart !== undefined) return startDepart(+d.depart);
  if ("qhide" in d) { S.prefs.onboarded = "plus tard"; saveLocal(); return render(); }
  // Passé avant la fin : les réponses déjà données sont gardées, et l'accueil propose de reprendre.
  if ("qskip" in d) { if (!S.prefs.onboarded || S.prefs.onboarded === "passé") { S.prefs.onboarded = "passé"; store.set("q", S.q); } else { S.q = null; localStorage.removeItem("cm:q"); } saveLocal(); location.hash = "#accueil"; return; }
  if ("qnext" in d || "qprev" in d) {
    if ("qprev" in d) { if (S.q.step <= 1 && S.prefs.onboarded) { S.q = null; localStorage.removeItem("cm:q"); return void history.back(); } if (S.q.step <= 1) { store.set("q", S.q); return ouvrirOuverture(); } S.q.step--; }
    else { const err = qValid(); if (err) return toast(T(err)); S.q.step++; if (QSTEPS[S.q.step] === "resultat") S.q.d.split = null; }
    store.set("q", S.q); render(); return scrollTo(0, 0); }
  if (d.qset) { S.q.d[d.qset] = d.qset === "duree" ? +d.v : d.v; store.set("q", S.q); if (d.qset !== "objectif") { S.q.step++; store.set("q", S.q); render(); return scrollTo(0, 0); } return render(); }
  if (d.qnj) { S.q.d.joursSem = [...DEFJ[+d.qnj]]; store.set("q", S.q); return render(); }
  if (d.qday) { const i = +d.qday, js = S.q.d.joursSem; S.q.d.joursSem = js.includes(i) ? js.filter(x => x !== i) : [...js, i].sort((a, b) => a - b); store.set("q", S.q); return render(); }
  if (d.qzone !== undefined) { const z = d.qzone, e = S.q.d.eviter; S.q.d.eviter = !z ? [] : e.includes(z) ? e.filter(x => x !== z) : [...e, z]; store.set("q", S.q); return render(); }
  if (d.qprio) { const l = S.q.d.prio || []; if (!l.includes(d.qprio) && l.length >= 3) return toast(T("3 muscles au maximum")); S.q.d.prio = l.includes(d.qprio) ? l.filter(x => x !== d.qprio) : [...l, d.qprio]; store.set("q", S.q); return keepScroll(render); }
  if (d.qsplit) { S.q.d.split = d.qsplit; store.set("q", S.q); const y = scrollY; render(); return scrollTo(0, y); }
  if (d.qfollow) { const sp = SPLITS.find(x => x.id === d.qfollow); saveDepart(d.qfollow); location.hash = "#accueil"; return toast(F("Programme suivi : {0}", T(sp.nom))); }
  if ("qown" in d) { saveDepart(null); location.hash = "#seance"; BLD = {id: uid(), nom: "", exos: []}; return setTimeout(builder, 50); }
  if (d.unit) { if (S.q && d.unit !== UN) { const c = v => { const n = parseFloat(String(v).replace(",", ".")); return n ? String(Math.round((d.unit === "lb" ? n / LBK : n * LBK) * 2) / 2) : v; }; S.q.d.poids = c(S.q.d.poids); S.q.d.poidsCible = c(S.q.d.poidsCible); store.set("q", S.q); } return setPref("unit", d.unit); }
  if (d.pref) return setPref(d.pref, d.v);
  if (d.pday) { const i = +d.pday, js = S.prefs.joursSem || []; S.prefs.joursSem = js.includes(i) ? js.filter(x => x !== i) : [...js, i].sort((a, b) => a - b); saveLocal(); const y = scrollY; render(); return scrollTo(0, y); }
  if ("reset" in d) return resetSheet();
  if ("resetgo" in d) { if (!$("#rstOk")?.checked) return toast(T("Coche la case pour confirmer")); return void resetAll(); }
  if (d.altpref) return altSheet(d.altpref, {type: "pref", key: d.altpref, cur: choix(d.altpref)});
  if (d.swap) { const e = a.exos[+d.swap]; return altSheet(e.id, {type: "swap", i: +d.swap, cur: e.id}); }
  if (d.alt) { const c = ALTCTX; if (c.type === "bld") { const x = BLD.exos[c.i], {s, ...o} = x[2]; if (d.alt !== x[0]) BLD.exos[c.i] = [d.alt, x[1], {...o, w: s.filter(y => y.t === "w").length, d: s.filter(y => y.t === "d").length}]; builder(); $("#bC-" + c.i)?.closest(".wex").scrollIntoView({block: "center"}); return; } closeSheet(); S.prefs.choix = S.prefs.choix || {};
    if (c.type === "pref") { S.prefs.choix[c.key] = d.alt; saveLocal(); const y = scrollY; render(); scrollTo(0, y); return toast(T("Exercice choisi :") + " " + name(d.alt)); }
    if (c.type === "coach") { const it = CO.draft?.items[c.i]; if (it) { it[0] = d.alt; CO.draft.own.push(d.alt); coRefresh(); } return; }
    // Remplacement pour cette séance seulement. jour : l'exercice prévu, gardé pour la séance par défaut.
    if (c.type === "swap" && a) { const e = a.exos[c.i], j = e.jour || (e.orig ? itemPlan(e) : null); if (d.alt === e.id) return;
      const n = j?.[0] === d.alt ? {...mkEx(...j), orig: e.orig} : {...mkEx(d.alt, e.cible, itemOf(e)[2]), orig: e.orig, ...(e.plan ? {plan: true} : {}), ...(j ? {jour: j} : {})};
      remplacer(a, c.i, n, j);
      saveActive(); rerenderWo(); return toast(T("Remplacé par") + " " + name(d.alt)); }
    return; }
  if (d.garder) { const e = a.exos[+d.garder]; if (e.entier) e.jour = e.entier; else delete e.jour; S.prefs.choix = {...S.prefs.choix, [e.orig]: e.id}; saveLocal(); saveActive(); rerenderWo(); return toast(T("Exercice choisi :") + " " + name(e.id)); }
  if (d.pas) return pas(t);
  if (d.menu) { MENU = MENU === +d.menu ? null : +d.menu; rerenderWo(); return document.querySelector(`[data-menu="${d.menu}"]`)?.focus({preventScroll: true}); }
  if ("sauvnon" in d) { S.prefs.sauvNon = today(); saveLocal(); return keepScroll(render); }
  if (d.spl) { S.spl = S.spl === d.spl ? null : d.spl; keepScroll(render); return document.querySelector(`[data-spl="${d.spl}"]`)?.focus({preventScroll: true}); }
  if ("obj" in d) return objSheet();
  if ("objv" in d) return openSheet(objCard());
  if ("objtips" in d) return objTips();
  if (d.cal) { S.cal.m += +d.cal; if (S.cal.m < 0) { S.cal.m = 11; S.cal.y--; } if (S.cal.m > 11) { S.cal.m = 0; S.cal.y++; } $("#calCard").innerHTML = calHtml(); return; }
  if (d.day) return openSheet(`<h2 class="ttl">${esc(fmtDate(d.day))}</h2><div class="list" style="margin-top:12px">${S.seances.filter(s => s.date === d.day).map(s => seanceCard(s, true)).join("")}</div>`);
  if (d.jump) { ev.preventDefault(); S.spl = d.jump; keepScroll(render); document.getElementById(d.jump)?.scrollIntoView({behavior: "smooth"}); return; }
  if ("bnew" in d) { BLD = {id: uid(), nom: "", exos: []}; return builder(); }
  if (d.bedit) { const p = S.programmes.find(x => x.id === d.bedit); return openBld({id: p.id, nom: p.nom, exos: p.exos}); }
  if (d.bsplit) return openSplit(d.bsplit, d.nom);
  if (d.addses) return newSeance(d.addses);
  if (d.bremet) { addSeance(SP(BLD.sp), d.bremet); BLD = null; saveLocal(); closeSheet(); keepScroll(render); return toast(F("« {0} » ajoutée à ton split", T(d.bremet))); }
  if (d.delses) { const sp = SP(d.delses), nm = d.nom; if (nomsDe(sp).length < 2) return toast(T("Garde au moins une séance dans ton split"));
    return confirmBox(F("Supprimer « {0} » de ton split ? Ton historique est gardé, et tu pourras remettre la séance.", T(nm)), () => { delSeance(sp, nm); BLD = null; saveLocal(); keepScroll(render); toast(T("Séance supprimée")); }, "Supprimer"); }
  if ("badd" in d) { BLD.sub = true; pickMode = "prog"; return openPicker(); }
  if (d.bswap) { const id = BLD.exos[+d.bswap][0]; BLD.sub = true; return altSheet(id, {type: "bld", i: +d.bswap, cur: id}); }
  if (d.baddset) { const l = BLD.exos[+d.baddset][2].s, k = l.findLastIndex(x => !x.t), x = l[k] || l.at(-1); l.splice(k < 0 ? l.length : k + 1, 0, {kg: x?.kg || "", reps: x?.reps || ""}); return builder(true); }
  if (d.brmset) { const [i, j] = d.brmset.split("-").map(Number); BLD.exos[i][2].s.splice(j, 1); return builder(true); }
  if (d.btype) { const [i, j] = d.btype.split("-").map(Number); EN.nextType(BLD.exos[i][2].s[j]); return builder(true); }
  if ("borig" in d) { const k = BLD.key; return confirmBox("Revenir à la séance d'origine ? Ta version perso sera effacée.", () => { S.prefs.perso = {...S.prefs.perso}; delete S.prefs.perso[k]; BLD = null; saveLocal(); keepScroll(render); }, "Rétablir"); }
  if ("saveonly" in d) { a.exos.forEach(e => { e.plan = true; }); const n = saveDefault(a, true); S.active = null; saveActive(); clearInterval(restT); clearInterval(chronoT); $("#timer").innerHTML = ""; closeSheet(); render(); scrollTo(0, 0); return toast(F("« {0} » enregistrée par défaut", n)); }
  if (d.bup) { const i = +d.bup; if (i > 0) [i - 2, i - 1, i].forEach(k => delete BLD.exos[k]?.[2]?.ss); if (i > 0) [BLD.exos[i - 1], BLD.exos[i]] = [BLD.exos[i], BLD.exos[i - 1]]; return builder(true); }
  if (d.brm) { const i = +d.brm, p = BLD.exos[i - 1]?.[2]; if (p?.ss && !BLD.exos[i][2].ss) delete p.ss; BLD.exos.splice(i, 1); return builder(true); }
  if ("bsave" in d) { if (!BLD.exos.length) return toast(T("Ajoute au moins un exercice")); const neuf = BLD.sp && !BLD.key, sp = BLD.sp, nm = bldSave(); if (sp && !nm) return; const k = sp && T(nm); BLD = null; closeSheet(); keepScroll(render); return toast(neuf ? F("« {0} » ajoutée à ton split", k) : k ? F("« {0} » enregistrée par défaut", k) : T("Programme enregistré")); }
  if ("video" in d) { if (navigator.onLine === false) { ev.preventDefault(); toast(T("Pas de connexion : les vidéos demandent internet")); } return; }
  if (d.eq) { S.lib.eq = S.lib.eq === d.eq ? "" : d.eq; S.lib.n = 30; const x = t.parentElement.scrollLeft; libRefresh(); $(".bib .chips").scrollLeft = x; return; }
  if ("libreset" in d || "libq" in d) { S.lib = {...BI.VIDE, q: "libq" in d ? S.lib.q : ""}; return libRefresh(); }
  if (d.open) { ev.preventDefault(); return exSheet(d.open); }
  if (d.startSplit) { const sp = SPLITS.find(x => x.id === d.startSplit); const go = () => newWorkout(d.nom, splitItems(sp, d.nom), sp.id); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if (d.say) return say(d.say);
  if ("coclear" in d) { CO.msgs = []; CO.draft = null; CO.last = []; saveCoach(); render(); return scrollTo(0, 0); }
  if (d.coswap) { const it = CO.draft.items[+d.coswap]; return altSheet(it[0], {type: "coach", i: +d.coswap, cur: it[0]}); }
  if (d.coup) { const i = +d.coup, l = CO.draft.items; if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; return coRefresh(); }
  if (d.corm) { CO.draft.items.splice(+d.corm, 1); return coRefresh(); }
  if ("coadd" in d) { pickMode = "coach"; return openPicker(); }
  if (d.coact) { const [i, k] = d.coact.split("-"); return coAct(CO.msgs[i].acts[k]); }
  if ("cosave" in d) { const c = CO.draft; put("programmes", {id: c.id, nom: c.nom.trim() || T("Ma séance"), exos: coItems(c)}); return toast(T("Enregistrée dans Séance › Mes programmes")); }
  if ("costart" in d) { const c = CO.draft, sv = S.programmes.some(p => p.id === c.id), go = () => newWorkout(c.key || c.nom.trim() || T("Ma séance"), coItems(c), c.split || null, sv ? c.id : null, true); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if ("comerge" in d) { CO.draft.items.forEach(([id, c]) => { if (!a.exos.some(e => e.id === id)) a.exos.push(mkEx(id, c)); }); saveActive(); location.hash = "#seance"; return toast(T("Ajouté à la séance")); }
  if ("free" in d) return newWorkout(T("Séance du") + " " + new Date().toLocaleDateString(LOC(), {day: "numeric", month: "long"}), []);
  if (d.startProg) { const p = S.programmes.find(x => x.id === d.startProg); const go = () => newWorkout(p.nom, p.exos, null, p.id); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if (d.delprog) return confirmBox("Supprimer ce programme ?", () => { del("programmes", d.delprog); render(); }, "Supprimer");
  if (d.repeat) { const s = S.seances.find(x => x.id === d.repeat); const go = () => newWorkout(s.nom, itemsOk(s), s.split); return a ? confirmBox("Une séance est déjà en cours. La remplacer ?", go, "Remplacer") : go(); }
  if (d.saveprog) { const s = S.seances.find(x => x.id === d.saveprog); put("programmes", {id: uid(), nom: s.nom, exos: itemsOk(s)}); return toast(T("Programme enregistré dans Séance")); }
  if (d.savedef) { const s = S.seances.find(x => x.id === d.savedef); if (s) { const n = saveDefault({nom: s.nom, split: s.split, exos: s.exos.map(e => ({...e, cible: ""}))}, true); t.remove(); toast(F("« {0} » enregistrée dans Mes programmes", n)); } return; }
  if (d.resetperso) { const sp = d.resetperso; return confirmBox("Revenir aux séances d'origine de ce split ? Tes versions perso et les séances ajoutées seront effacées.", () => { for (const k of Object.keys(S.prefs.perso || {})) if (k.startsWith(sp + "|")) delete S.prefs.perso[k]; delete S.prefs.plan?.[sp]; saveLocal(); render(); }, "Rétablir"); }
  if (d.delseance) return confirmBox("Supprimer cette séance de l'historique ?", () => { del("seances", d.delseance); render(); }, "Supprimer");
  if ("addex" in d) { pickMode = "seance"; return openPicker(); }
  if (d.pickm !== undefined) { pickM = pickM === d.pickm ? "" : d.pickm; $("#sheetIn").querySelectorAll("[data-pickm]").forEach(c => c.classList.toggle("on", c.dataset.pickm === pickM)); return refreshPicker(); }
  if (d.pick) { pickSel.has(d.pick) ? pickSel.delete(d.pick) : pickSel.add(d.pick); t.classList.toggle("sel"); return; }
  if ("pickdone" in d && pickMode === "edit") { pickMode = "seance"; return EN.editAdd([...pickSel]); }
  if ("pickdone" in d && pickMode === "coach") { pickMode = "seance"; pickSel.forEach(id => { if (!CO.draft.items.some(x => x[0] === id)) { CO.draft.items.push([id, coachEngine().cible(id, CO.draft.items.length)]); CO.draft.own.push(id); } }); closeSheet(); return coRefresh(); }
  if ("pickdone" in d) { if (pickMode === "prog") { pickMode = "seance"; pickSel.forEach(id => BLD.exos.push([id, isPdc(id) ? "3×max" : "3×10"])); builder(); $("#sheetIn").scrollTop = 1e6; return; } if (a) { pickSel.forEach(id => a.exos.push(mkEx(id))); saveActive(); } closeSheet(); return rerenderWo(); }
  if (d.addto) { if (a) { a.exos.push(mkEx(d.addto)); saveActive(); } closeSheet(); toast(T("Ajouté à la séance")); if (current() === "seance") rerenderWo(); return; }
  if (d.solo) { closeSheet(); return newWorkout(name(d.solo), [[d.solo, ""]]); }
  if (d.trad) return traduire(d.trad);
  if ("export" in d) return PG.askExport();
  if (d.prog) { S.progEx = d.prog; closeSheet(); return; }
  if (d.ok) { const [i, j] = d.ok.split("-").map(Number); const s = a.exos[i].sets[j];
    if (!s.ok) { if (s.kg === "") s.kg = EN.phKg(a.exos[i], s); if (s.reps === "") s.reps = s.ph?.reps ?? ""; if (s.kg !== "" && !(+s.kg >= 0)) { toast(T("Indique une charge valide")); document.getElementById("kg-" + i + "-" + j)?.focus(); return; } if (!(+s.reps > 0)) { toast(T("Indique le nombre de répétitions")); document.getElementById("rp-" + i + "-" + j)?.focus(); return; } s.ok = true; a.last = Date.now(); if (!a.debut) a.debut = a.last; unlockAudio(); saveActive(); rerenderWo(); return enchaine(EN.apresSerie(a.exos, i, j)); } else s.ok = false;
    saveActive(); return rerenderWo(); }
  if (d.addset) { const e = a.exos[+d.addset], l = e.sets.at(-1); e.sets.push({kg: l?.kg || "", reps: l?.reps || "", ok: false, ph: {kg: l?.ph?.kg || "", reps: l?.ph?.reps || ""}}); saveActive(); return rerenderWo(); }
  if (d.rmset) { const [i, j] = d.rmset.split("-").map(Number); a.exos[i].sets.splice(j, 1); saveActive(); return rerenderWo(); }
  if (d.rmex) { const p = a.exos[+d.rmex - 1]; if (p?.ss && !a.exos[+d.rmex].ss) delete p.ss; a.exos.splice(+d.rmex, 1); MENU = null; saveActive(); return rerenderWo(); }
  if (d.up) { const i = +d.up; if (i > 0) { [i - 2, i - 1, i].forEach(k => delete a.exos[k]?.ss); [a.exos[i - 1], a.exos[i]] = [a.exos[i], a.exos[i - 1]]; MENU = i - 1; saveActive(); rerenderWo(); } return; }
  if (d.rest !== undefined) { const v = +d.rest; if (v === 0) restEnd = Date.now(); else { restEnd += v * 1000; restLen = Math.max(restLen, Math.round((restEnd - Date.now()) / 1000)); } return; }
  if ("finish" in d) return void finishWorkout();
  if ("cancel" in d) return confirmBox("Abandonner la séance en cours ? Les séries non enregistrées seront perdues.", () => { S.active = null; saveActive(); $("#timer").innerHTML = ""; clearInterval(restT); render(); }, "Abandonner");
  if (d.muscle !== undefined) { S.muscle = d.muscle || null; render(); return scrollTo(0, 0); }
  if (d.wu !== undefined) { openSheet(BE.echaufSeance() + wuHtml(true)); return; }
  if (d.libm) { S.lib = {...BI.VIDE, m: d.libm}; location.hash = "#exercices"; return; }
  if ("more" in d) { S.lib.n += 30; const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.follow !== undefined) { S.prefs.split = d.follow || null; if (d.follow && prof().niveau && !hasPersoOf(d.follow)) adaptSplit(d.follow, prof()); saveLocal(); if (!$("#sheet").hidden) closeSheet(); render(); return toast(T(d.follow ? "Split suivi : il apparaît sur l'accueil" : "Split retiré")); }
  if (d.readapt) { adaptSplit(d.readapt, prof()); saveLocal(); closeSheet(); render(); return toast(T("Tes séances sont adaptées")); }
  if (d.delpoids) { del("poids", d.delpoids); const y = scrollY; render(); return scrollTo(0, y); }
});
// Champs de nombres : les chiffres arabes et persans deviennent 0-9, et ce qui n'est pas un nombre est retiré. En premier (capture), pour que tous les écrans lisent la valeur corrigée.
document.addEventListener("input", ev => {
  const t = ev.target; if (!["decimal", "numeric"].includes(t.inputMode) || t.type === "number") return;
  const v = t.value.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6F0).replace(/٫/g, ",").replace(/[^\d.,]/g, "");
  if (v !== t.value) t.value = v;
}, true);
let qT = null;
document.addEventListener("input", ev => {
  const t = ev.target, d = t.dataset, a = S.active;
  if (d.kg || d.reps) { const [i, j] = (d.kg || d.reps).split("-").map(Number); a.exos[i].sets[j][d.kg ? "kg" : "reps"] = t.value.replace(",", "."); saveActive(); if (d.kg) a.exos[i].sets.forEach((x, k) => { const el = x.pc && document.getElementById("kg-" + i + "-" + k); if (el) el.placeholder = EN.phKg(a.exos[i], x); }); return woSum(); }
  if (t.id === "woName") { a.nom = t.value; return saveActive(); }
  if (t.id === "bNom") { BLD.nom = t.value; return; }
  if (t.id === "coNom") { CO.draft.nom = t.value; delete CO.draft.key; return saveCoach(); }
  if (d.coc) { CO.draft.items[+d.coc][1] = t.value.replace(/\s*[x*]\s*/gi, "×"); return saveCoach(); }
  if (t.id === "coQ") { t.style.height = "auto"; t.style.height = Math.min(140, t.scrollHeight + 3) + "px"; return; }
  if (d.bc) { const x = BLD.exos[+d.bc]; x[1] = (parseInt(x[1]) || 1) + "×" + t.value.trim(); return; }
  if (d.bkg || d.brp) { const [i, j] = (d.bkg || d.brp).split("-").map(Number), x = BLD.exos[i][2].s[j], v = nombre(t.value); if (d.bkg) x.kg = v && fromU(v); else { x.reps = v && Math.round(v); x.e = true; } return; }
  if (t.id === "woNotes") { a.notes = t.value; return saveActive(); }
  if (d.qf) { S.q.d[d.qf] = t.value; return store.set("q", S.q); }
  if (t.id === "libQ") { chercheLib(t.value); S.lib.n = 30; clearTimeout(qT); qT = setTimeout(libRefresh, 200); return; }
  if (t.id === "pickQ") { if (!pickQ.trim() && t.value.trim() && pickM) { pickM = ""; $("#sheetIn").querySelectorAll("[data-pickm]").forEach(c => c.classList.remove("on")); } pickQ = t.value; clearTimeout(qT); qT = setTimeout(refreshPicker, 200); return; }
});
document.addEventListener("change", ev => {
  const t = ev.target;
  if (BI.CHAMP[t.id]) { S.lib[BI.CHAMP[t.id]] = t.value; if (t.id === "libC" && t.value === "warmup") S.lib = {...BI.VIDE, cat: "warmup"}; S.lib.n = 30; libRefresh(); }
  if (t.id === "importF" && t.files?.[0]) { importData(t.files[0]); t.value = ""; }
  if (t.id === "restSel") { S.prefs.repos = +t.value; saveLocal(); }
  if (t.id === "progSel") { S.progEx = t.value; const y = scrollY; render(); scrollTo(0, y); }
  if (t.id === "wJ" || t.id === "wN") { S.wiz = {j: +$("#wJ").value, n: $("#wN").value}; const y = scrollY; render(); scrollTo(0, y); }
});
document.addEventListener("submit", ev => {
  if (ev.target.id === "coF") { ev.preventDefault(); return say($("#coQ").value); }
  if (ev.target.id === "objF") { ev.preventDefault();
    const num = v => parseFloat(String(v).replace(",", ".")) || null;
    const cur = fromU(num($("#oCur").value)) || null, old = prof();
    const p = {...old, id: "profil", objectif: $("#oObj").value, poidsCible: fromU(num($("#oCib").value)) || null, poidsDepart: old.objectif === $("#oObj").value && old.poidsDepart ? old.poidsDepart : cur, jours: +$("#oJ").value, niveau: $("#oN").value};
    reposObj(old.objectif, p.objectif); put("profil", p); S.profil = [p]; saveLocal();
    if (cur && cur !== S.poids.at(-1)?.kg) { put("poids", {id: uid(), date: today(), kg: cur}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); }
    S.wiz = {j: p.jours, n: p.niveau};
    const sid = suggest(p.jours, p.niveau), sp = SPLITS.find(x => x.id === sid);
    openSheet(`<h2 class="ttl">${T("Objectif enregistré")}</h2><p>${F("Pour {0} séances par semaine au niveau {1}, le programme conseillé est :", p.jours, esc(T(p.niveau).toLowerCase()))}</p><h3 style="font-size:30px">${esc(T(sp.nom))}</h3><p class="mute">${esc(T(POURQUOI[sid]))}</p>${S.prefs.split && (old.niveau !== p.niveau || old.objectif !== p.objectif) ? `<p class="small">${T("Tu peux aussi garder ton split actuel et adapter ses séries, reps et exercices à ton nouvel objectif et à ton niveau. Tes versions perso de ce split seront remplacées.")}</p><button class="btn ghost wide" data-readapt="${S.prefs.split}" style="margin-bottom:10px">${T("Adapter mon split actuel")}</button>` : ""}<div class="row"><button class="btn" data-follow="${sid}">${T("Suivre ce programme")}</button><button class="btn ghost" data-close>${T("Plus tard")}</button></div>`);
    if (current() === "accueil") keepScroll(render);
    return; }
  if (ev.target.id !== "poidsF") return; ev.preventDefault();
  const kg = fromU(parseFloat($("#poidsKg").value.replace(",", "."))), date = $("#poidsD").value || today();
  if (!(kg > 20 && kg < 400)) return toast(T("Indique un poids valide"));
  // Une pesée par jour : une nouvelle saisie remplace celle du même jour.
  put("poids", {id: S.poids.find(x => x.date === date)?.id || uid(), date, kg}); S.poids.sort((a, b) => a.date.localeCompare(b.date)); const y = scrollY; render(); scrollTo(0, y); toast(T("Poids enregistré"));
});
document.addEventListener("keydown", ev => { if (ev.target.id === "coQ" && ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); return say(ev.target.value); } if (ZM) { if (ev.key === "Escape") closeZoom(); return; } if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-zoom]")) { ev.preventDefault(); return openZoom(ev.target); } if (ev.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
$("#sheet").addEventListener("click", ev => { if (ev.target.id === "sheet") closeSheet(); });

// ---------- Langue : sélecteur, sens d'écriture, menu ----------
function applyLang() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANGUES[LANG].dir || "ltr";
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = T(el.dataset.t));
  document.querySelectorAll("[data-ta]").forEach(el => el.setAttribute("aria-label", T(el.dataset.ta)));
  const sel = $("#langSel"); if (sel) { sel.innerHTML = Object.entries(LANGUES).map(([k, l]) => `<option value="${k}">${l.court}</option>`).join(""); sel.value = LANG; }
}
$("#langSel")?.addEventListener("change", ev => { S.prefs.lang = ev.target.value; saveLocal(); location.reload(); });
applyLang(); applyTheme();

// ---------- Entraînement avancé (entrainement.js) ----------
const EN = window.ENTRAINEMENT({$, S, T, F, W, UL, UN, KG, UT, esc, uid, today, parseDay, fmtNum, fmtDate, fromU, toU, roundU, prof, put, del, saveLocal, saveActive, render, current, openSheet, closeSheet, confirmBox, toast, name, choix, ph, okEx, histOf, isPdc, simIds, GRP, BY, EX: () => EX, MUS, EQ, FR, MUSCLES, ALTS: window.ALTS, LVLSUBS, DUREE_MAX, tune, weekStart, rerenderWo, openPicker, builder, newWorkout, itemOf,
  getBuilder: () => BLD, setBuilder: b => { BLD = b; }, bldGo, pick: m => { pickMode = m; openPicker(); }, pickerState: () => ({picker: true, q: pickQ.trim(), m: pickM}),
  backToPicker: id => { pickSel.add(id); pickQ = ""; pickM = BY[id].p[0]; openPicker(true); }});
// ---------- Nutrition (nutrition.js) ----------
const NUT = window.NUTRITION({$, S, T, F, W, UN, LANG, LOC, OBJ, esc, uid, today, parseDay, fmtNum, fromU, roundU, prof, put, del, saveLocal, render, current, openSheet, closeSheet, toast});
views.nutrition = NUT.view;
views.complements = NUT.complements;

// ---------- Bibliothèque d'exercices (biblio.js) ----------
const BI = window.BIBLIOTHEQUE({S, T, F, LANG, esc, name, nomLoc, ph, okEx, prof, rang, simIds, BY, EX: () => EX, GRP, TECH, FR, MUS, EQ, LVL, CAT, WU});

// ---------- Récupération et bien-être (bienetre.js) ----------
const BE = window.BIENETRE({$, S, T, F, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, prof, put, del, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, ph, BY, EVITER, rerenderWo, weekStart, icsFile, beep, unlockAudio, eau: NUT.eau, dlOn: EN.dlOn,
  // Rouvre le questionnaire à l'étape des zones à ménager, avec la zone déjà cochée.
  eviterZone: z => { startDepart(QSTEPS.indexOf("eviter")); const e = S.q.d.eviter; if (!e.includes(z)) e.push(z); store.set("q", S.q); render(); },
  voirEtirements: () => { S.lib = {...BI.VIDE, cat: "stretching", n: 30}; location.hash = "#exercices"; }});
views.recup = BE.view;

// ---------- Profil et partage (partage.js) ----------
const PA = window.PARTAGE({$, S, T, F, W, TN, LANG, LOC, esc, uid, today, parseDay, fmtNum, prof, put, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, histOf, volOf, BY, MUS, EQ, OBJ, SPLITS, splitItems, nomsDe, STANDALONE, register: () => EN.register()});
views.profil = PA.view;

// ---------- Motivation (motivation.js) ----------
const MO = window.MOTIVATION({$, S, T, F, W, TN, UN, KG, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, fromU, roundU, prof, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, histOf, volOf, recOf, e1rm, isPdc, weekStart, wdOf, nomsDe, semaineAVenir, SPLITS, BY, JOURS, MOIS, icsFile, regul: PG.regul, calHtml, dlOn: EN.dlOn, reposVoulu: BE.reposVoulu});
views.motivation = MO.view; after.motivation = MO.after;

// ---------- Your Progress Journey (parcours.js) ----------
const JO = window.PARCOURS({$, S, T, F, W, TN, UL, UN, KG, LANG, LOC, esc, today, parseDay, fmtNum, toU, saveLocal, render, openSheet, closeSheet, toast, name, volOf, MOIS, badges: () => MO.badges(), objNom: MO.oNom, photos: PG.photos, share: () => PA.btn("progres", "tout")});
views.parcours = JO.view;

// ---------- Ouverture ----------
// L'écran est dans index.html pour s'afficher tout de suite. Ses textes anglais viennent de l'image de Yassir et ne se traduisent pas.
const OUV = $("#ouverture"), derriere = v => document.querySelectorAll("header.top,#app").forEach(x => { x.inert = v; });
function ouvrirOuverture() { OUV.classList.remove("fin"); document.documentElement.dataset.ouv = "complet"; derriere(true); OUV.focus({preventScroll: true}); }
function fermerOuverture() {
  if (document.documentElement.dataset.ouv === "complet") { store.set("bienvenue", 1); try { sessionStorage.setItem("cm:ouv", "1"); } catch {} }
  derriere(false); OUV.classList.add("fin"); setTimeout(() => { if (OUV.classList.contains("fin")) delete document.documentElement.dataset.ouv; }, 350);
}
if (document.documentElement.dataset.ouv === "complet") ouvrirOuverture();
OUV.addEventListener("click", () => { if (document.documentElement.dataset.ouv === "court") fermerOuverture(); });
// Lancements suivants : la photo reste au moins 1,3 s, et tant que les exercices chargent.
const finOuverture = () => { if (document.documentElement.dataset.ouv === "court") setTimeout(fermerOuverture, Math.max(0, 1300 - performance.now())); };

// ---------- Démarrage ----------
window.claude?.hot?.snapshot?.(() => ({active: S.active}));
fetch("exercises.json").then(r => r.json()).then(list => {
  EX = list; list.forEach(e => BY[e.id] = e); EN.register();
  const boot = d => { if (d?.active && !S.active) { S.active = d.active; saveActive(); } autoFinish();
    render(); finOuverture(); proteger(); PA.ouvrir(); setInterval(autoFinish, 60000); setTimeout(chargerInstr, 1500); };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
  setSync(T("Enregistré sur cet appareil"));
  initDb();
}).catch(() => { finOuverture(); $("#app").innerHTML = `<div class="wrap sec"><p>${T("Impossible de charger les exercices. Recharge la page.")}</p></div>`; });
}
