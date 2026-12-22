// Écran Motivation : série, objectifs de la semaine, défis du mois, objectifs perso, badges, régularité, pauses, rappels, encouragements.
// app.js fournit l'état et les outils (ctx). Les boutons portent data-mo="action" (et data-v), les champs data-moi.
// Série, défis et badges sont recalculés depuis l'historique. S.prefs.mot garde seulement ce qui ne s'en déduit pas :
// goals (objectif selon la date), pauses, objs (objectifs perso), hebdo, vus (badges déjà montrés), cache (carte masquée sur l'accueil).
window.MOTIVATION = ctx => {
const {$, S, T, F, W, TN, UN, KG, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, fromU, roundU, prof, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, histOf, volOf, recOf, e1rm, isPdc, weekStart, wdOf, planOf, SPLITS, BY, JOURS, MOIS, regul, calHtml, dlOn, icsFile, reposVoulu} = ctx;
const addD = (d, n) => { const x = parseDay(d); x.setDate(x.getDate() + n); return today(x); };
const nDays = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5) + 1;
const wk = d => today(weekStart(parseDay(d)));
const bdi = s => `<bdi>${s}</bdi>`;
const keepY = fn => { const y = scrollY; fn(); scrollTo(0, y); };
const pl = (n, un, plus) => F(n > 1 ? plus : un, n);
const jrs = n => pl(n, "{0} jour", "{0} jours"), sea = n => pl(n, "{0} séance", "{0} séances");
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d || "");
const M = () => { const m = S.prefs.mot = S.prefs.mot || {}; for (const k of ["goals", "pauses", "objs"]) if (!Array.isArray(m[k])) m[k] = []; return m; };
const save = () => { saveLocal(); keepY(render); };
const asc = () => [...S.seances].sort((a, b) => a.date.localeCompare(b.date) || a.debut - b.debut);
const countBy = () => S.seances.reduce((o, s) => { o[s.date] = (o[s.date] || 0) + 1; return o; }, {});
const nSets = s => s.exos.reduce((a, e) => a + e.sets.filter(x => x.ok && x.t !== "w").length, 0);

// ---------- Objectif de séances ----------
// Six séances au plus : une semaine garde toujours un jour de repos.
const goalNow = () => Math.min(6, S.prefs.joursSem?.length || +prof().jours || 3);
// L'objectif est daté : le changer ne casse ni la série ni les badges déjà gagnés.
// Une baisse vaut dès cette semaine, une hausse à partir de lundi prochain.
function syncGoal() {
  const m = M(), g = goalNow(), ws = wk(today()); if (m.goals.at(-1)?.g === g) return;
  const old = m.goals.filter(x => x.d < ws), prev = old.at(-1);
  if (!prev || !S.seances.some(s => s.date < ws)) m.goals = [{d: "", g}];
  else m.goals = prev.g === g ? old : [...old, {d: g < prev.g ? ws : addD(ws, 7), g}];
  saveLocal();
}
const goalAt = w => M().goals.filter(x => x.d <= w).at(-1)?.g || goalNow();

// ---------- Pauses (vacances, maladie, blessure) ----------
const paused = d => M().pauses.some(p => d >= p.a && d <= p.b);
function active(a, b) { let n = 0; for (let d = a; d <= b; d = addD(d, 1)) if (!paused(d)) n++; return n; }
// Séances attendues du jour f à la fin de sa semaine, au prorata des jours disponibles.
const need = f => { const w = wk(f), n = active(f, addD(w, 6)); return n === 7 ? goalAt(w) : Math.floor(goalAt(w) * n / 7); };

// ---------- Série ----------
// Les jours de repos comptent : la série continue tant que l'objectif de la semaine reste atteignable, quels que soient les jours choisis.
// Un joker toutes les 4 semaines pardonne une séance manquée. Les jours de pause ne comptent pas et ne cassent rien.
const PALIERS = [7, 30, 90, 180, 365];
function serie() {
  const n = countBy(), first = Object.keys(n).sort()[0], td = today(), hits = {}, weeks = [];
  if (!first) return {len: 0, best: 0, hits, weeks, cur: null, joker: true};
  let on = false, len = 0, best = 0, jok = "", nd = 0, done = 0;
  const jokOk = w => !jok || nDays(jok, w) > 28;
  for (let w = wk(first); w <= td; w = addD(w, 7)) {
    const end = addD(w, 6); let st = ""; done = 0; if (on) nd = need(w);
    for (let d = w; d <= end && d <= td; d = addD(d, 1)) {
      if (!on) { if (!n[d]) continue; on = true; len = 0; nd = need(d); done = 0; }
      done += n[d] || 0;
      if (!paused(d) || n[d]) { len++; best = Math.max(best, len); if (PALIERS.includes(len) && !hits[len]) hits[len] = d; }
      if (d === td) break; // aujourd'hui n'est pas fini
      const left = d < end ? active(addD(d, 1), end) : 0;
      if (done + left < nd) {
        if (nd > 1 && done + left === nd - 1 && jokOk(w)) { nd--; jok = w; st = "joker"; }
        else { on = false; len = 0; st = "no"; }
      }
    }
    let tot = 0; for (let d = w; d <= end; d = addD(d, 1)) tot += n[d] || 0;
    weeks.push({w, n: tot, g: need(w), s: !active(w, end) ? "pause" : st || (end >= td ? "cur" : on ? "ok" : "no")});
  }
  const end = addD(wk(td), 6);
  return {len: on ? len : 0, best, hits, weeks, joker: jokOk(wk(td)), cur: on ? {reste: Math.max(0, nd - done), jours: active(n[td] ? addD(td, 1) : td, end)} : null};
}
// Jours d'entraînement de suite jusqu'à aujourd'hui (ou hier).
function dAffilee() { const n = countBy(); let d = today(), k = 0; if (!n[d]) d = addD(d, -1); while (n[d]) { k++; d = addD(d, -1); } return k; }

// ---------- Défis du mois ----------
const LEGS = ["quadriceps", "hamstrings", "glutes", "calves", "abductors", "adductors"];
const mFirst = d => d.slice(0, 7) + "-01";
const mLast = d => { const x = parseDay(d); return today(new Date(x.getFullYear(), x.getMonth() + 1, 0)); };
// Records battus par séance : même calcul que l'écran de fin de séance (1RM estimé, séries d'échauffement exclues).
function records(list) {
  const top = {}, out = {};
  for (const s of list) for (const e of s.exos) {
    const rm = Math.max(0, ...e.sets.filter(x => x.ok && x.t !== "w").map(x => e1rm(+x.kg || 0, +x.reps))); if (!rm) continue;
    if (top[e.id] && rm > top[e.id]) out[s.id] = (out[s.id] || 0) + 1;
    top[e.id] = Math.max(top[e.id] || 0, rm);
  }
  return out;
}
// Trois défis par mois, calés sur l'objectif et le mois d'avant. Jamais plus de volume que d'habitude.
function defis(mois, list = asc(), rec = records(list)) {
  const a = mFirst(mois), b = mLast(mois), first = list[0]?.date || today(), from = first > a ? first : a, act = from > b ? 0 : active(from, b);
  if (!act) return [];
  const inM = list.filter(s => s.date >= a && s.date <= b);
  let t = 0; for (let d = from; d <= b; d = addD(d, 1)) if (!paused(d)) t += goalAt(wk(d)) / 7;
  const nS = Math.max(1, Math.floor(t + 1e-9)), pa = mFirst(addD(a, -1)), pf = first > pa ? first : pa, pAct = pf < a ? active(pf, addD(a, -1)) : 0;
  const pSets = list.filter(s => s.date >= pa && s.date < a).reduce((x, s) => x + nSets(s), 0);
  const sets = Math.max(5, Math.round((pAct >= 14 && pSets ? Math.min(pSets / pAct * act * .9, nS * 20) : nS * 10) / 5) * 5);
  const mk = (k, n, d, cible, val) => { let v = 0, ok = ""; for (const s of inM) { v += val(s); if (!ok && v >= cible) ok = s.date; } return {k, n, d, cible, v, ok}; };
  const seen = new Set(list.filter(s => s.date < a).flatMap(s => s.exos.map(e => e.id))), court = act < 14;
  const x = [
    () => mk("rec", "Chasseur de records", "Bats {0} de tes records", court ? 1 : 2, s => rec[s.id] || 0),
    () => mk("neuf", "Nouveaux mouvements", "Essaie {0} exercices que tu n'as jamais faits", court ? 1 : 3, s => { let k = 0; for (const e of s.exos) if (!seen.has(e.id)) { seen.add(e.id); k++; } return k; }),
    () => mk("legs", "Jambes solides", "Travaille tes jambes dans {0} séances", Math.max(1, Math.min(nS, Math.round(act / 7))), s => s.exos.some(e => LEGS.includes(BY[e.id]?.p[0])) ? 1 : 0),
    () => mk("ech", "Bien échauffé", "Note des séries d'échauffement dans {0} séances", Math.max(1, Math.round(nS / 2)), s => s.exos.some(e => e.sets.some(q => q.ok && q.t === "w")) ? 1 : 0)
  ][(+a.slice(5, 7) - 1) % 4]();
  return [mk("sea", "Rendez-vous tenu", "Termine {0} séances ce mois-ci", nS, () => 1), mk("sets", "Garde le rythme", "Valide {0} séries ce mois-ci", sets, nSets), x];
}
function defisFinis() {
  const list = asc(), out = []; if (!list.length) return out; const rec = records(list);
  for (let m = mFirst(list[0].date); m <= today(); m = addD(mLast(m), 1)) for (const d of defis(m, list, rec)) if (d.ok) out.push({...d, m});
  return out.sort((a, b) => a.ok.localeCompare(b.ok));
}

// ---------- Badges ----------
const FAM = [
  ["sea", "Séances terminées", [1, 10, 25, 50, 100, 250]], ["serie", "Jours de série", PALIERS], ["vol", "Volume soulevé au total", [1e4, 5e4, 1e5, 5e5, 1e6]],
  ["rec", "Records battus", [1, 10, 25, 50]], ["exo", "Exercices différents", [10, 25, 50]], ["defi", "Défis réussis", [1, 5, 15, 30]], ["obj", "Objectifs perso atteints", [1, 3, 10]], ["dl", "Semaine de décharge suivie", [1]]
];
function badges(sr = serie()) {
  const list = asc(), rec = records(list), v = {serie: sr.best}, at = {}, ex = new Set();
  const add = (k, n, d) => { v[k] = (v[k] || 0) + n; for (const p of FAM.find(f => f[0] === k)[2]) if (v[k] >= p && !at[k + p]) at[k + p] = d; };
  for (const s of list) {
    add("sea", 1, s.date); add("vol", volOf(s), s.date); add("rec", rec[s.id] || 0, s.date); if (s.dl) add("dl", 1, s.date);
    for (const e of s.exos) if (!ex.has(e.id)) { ex.add(e.id); add("exo", 1, s.date); }
  }
  for (const [p, d] of Object.entries(sr.hits)) at["serie" + p] = d;
  defisFinis().forEach(d => add("defi", 1, d.ok));
  M().objs.filter(o => isDay(o.ok)).sort((a, b) => a.ok.localeCompare(b.ok)).forEach(o => add("obj", 1, o.ok));
  return FAM.map(([k, n, ps]) => ({k, n, v: v[k] || 0, l: ps.map(p => ({id: k + p, p, d: at[k + p] || ""}))}));
}
const gagnes = B => B.flatMap(f => f.l.filter(b => b.d).map(b => ({...b, k: f.k, n: f.n})));
const neufs = B => gagnes(B).filter(b => !(M().vus || []).includes(b.id));
const bVal = (k, p) => k === "vol" ? TN(p) : String(p);
const bNom = b => T(b.n) + (b.k === "dl" ? "" : T(" : ") + bVal(b.k, b.p));
const medal = (k, p, ok) => `<span class="moM ${ok ? "ok" : ""} ${k === "vol" ? "s" : ""}" aria-hidden="true">${k === "dl" ? "✓" : bdi(bVal(k, p))}</span>`;

// ---------- Objectifs personnels ----------
const TYPES = {charge: "Une charge sur un exercice", reps: "Des répétitions sur un exercice", sea: "Un nombre de séances", serie: "Une série de jours", libre: "Autre (je le coche moi-même)"};
const oVal = o => {
  if (o.type === "charge") return Math.max(0, ...histOf(o.ex).map(h => h.best));
  if (o.type === "reps") return Math.max(0, ...histOf(o.ex).map(h => h.reps));
  if (o.type === "sea") return S.seances.filter(s => s.date >= o.d).length;
  if (o.type === "serie") return serie().len;
  return 0;
};
const oNom = o => o.type === "charge" ? name(o.ex) + T(" : ") + W(+o.cible) : o.type === "reps" ? name(o.ex) + T(" : ") + F("{0} reps", +o.cible) : o.type === "sea" ? sea(+o.cible) : o.type === "serie" ? F("{0} jours de série", +o.cible) : o.txt || "";
function checkObjs() {
  const out = M().objs.filter(o => !o.ok && o.type !== "libre" && +o.cible > 0 && oVal(o) >= +o.cible);
  out.forEach(o => o.ok = today()); if (out.length) saveLocal(); return out;
}
function objSheetP(id, type) {
  const o = M().objs.find(x => x.id === id) || {type: type || "charge"}, t = type || o.type;
  const n = {}; S.seances.forEach(s => s.exos.forEach(e => n[e.id] = (n[e.id] || 0) + 1));
  const ids = [...new Set([...(o.ex ? [o.ex] : []), ...Object.keys(n).sort((a, b) => n[b] - n[a]), "Barbell_Bench_Press_-_Medium_Grip", "Barbell_Squat", "Barbell_Deadlift", "Pullups", "Pushups"])].filter(x => BY[x] && (t !== "charge" || !isPdc(x)));
  const lab = {charge: F("Charge visée ({0})", UN), reps: T("Répétitions visées"), sea: T("Séances à terminer à partir d'aujourd'hui"), serie: T("Jours de série visés")}[t];
  openSheet(`<h2 class="ttl">${T(id ? "Modifier l'objectif" : "Nouvel objectif")}</h2><form id="moF" class="list" data-id="${esc(id || "")}" style="margin-top:12px">
   ${id ? `<input type="hidden" id="moT" value="${esc(t)}">` : `<label><b>${T("Type d'objectif")}</b><select class="f" id="moT" data-moi="type">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}" ${k === t ? "selected" : ""}>${T(l)}</option>`).join("")}</select></label>`}
   ${t === "charge" || t === "reps" ? `<label><b>${T("Exercice")}</b><select class="f" id="moE" data-moi="ex">${ids.map(x => `<option value="${esc(x)}" ${x === o.ex ? "selected" : ""}>${esc(name(x))}</option>`).join("")}</select></label><p class="note" id="moR">${recTxt(o.ex || ids[0])}</p>` : ""}
   ${t === "libre" ? `<label><b>${T("Ton objectif")}</b><input class="f" id="moX" maxlength="80" value="${esc(o.txt || "")}" placeholder="${T("Ex : 10 tractions strictes d'affilée")}"></label>` : `<label><b>${lab}</b><input class="f" id="moC" inputmode="decimal" value="${esc(o.cible ? (t === "charge" ? roundU(o.cible) : o.cible) : "")}"></label>`}
   <label><b>${T("Pour quand ? (facultatif)")}</b><input class="f" type="date" id="moB" min="${today()}" value="${esc(o.by || "")}"></label>
   <label><b>${T("Ma récompense quand j'y arrive (facultatif)")}</b><input class="f" id="moW" maxlength="80" value="${esc(o.rec || "")}" placeholder="${T("Ex : de nouvelles chaussures")}"></label>
   <button class="btn wide">${T("Enregistrer")}</button></form>`);
}
const recTxt = id => { const r = id && recOf(id); return r ? T("Mon record") + T(" : ") + bdi(esc(r.txt)) : T("Pas encore fait"); };
function saveObj(form) {
  const t = $("#moT").value, m = M(), old = m.objs.find(x => x.id === form.dataset.id), by = $("#moB").value;
  const o = {...(old || {id: uid(), d: today()}), type: t, by: isDay(by) ? by : "", rec: $("#moW").value.trim()};
  if (t === "libre") { o.txt = $("#moX").value.trim(); if (!o.txt) return toast(T("Écris ton objectif")); }
  else {
    let v = parseFloat($("#moC").value.replace(",", ".")); if (t !== "charge") v = Math.round(v);
    if (!(v > 0 && v < 5000)) return toast(T("Indique un nombre valide"));
    o.cible = t === "charge" ? fromU(v) : v; if (t === "charge" || t === "reps") o.ex = $("#moE").value;
    if (oVal(o) >= o.cible) return toast(T("Tu l'as déjà atteint : vise un peu plus haut"));
  }
  m.objs = old ? m.objs.map(x => x === old ? o : x) : [...m.objs, o];
  closeSheet(); save(); toast(T("Objectif enregistré"));
}
const barre = (v, c) => `<div class="moB"><i style="width:${Math.max(0, Math.min(100, v / c * 100))}%"></i></div>`;
function objRow(o) {
  const v = o.type === "libre" ? 0 : oVal(o), late = !o.ok && o.by && o.by < today(), u = x => o.type === "charge" ? W(x) : String(x);
  return `<div class="card"><div class="row moH"><b>${esc(oNom(o))}</b>${o.ok ? `<span class="tag moOk">${T("Atteint")}</span>` : ""}</div>
   ${o.type === "libre" || o.ok ? "" : barre(v, +o.cible) + `<p class="note"><bdi dir="ltr">${bdi(esc(u(v)))} / ${bdi(esc(u(+o.cible)))}</bdi></p>`}
   <p class="note">${o.ok ? F("Atteint le {0}", bdi(esc(fmtDate(o.ok)))) : o.by ? (late ? T("Date dépassée : choisis une nouvelle date, l'objectif reste bon.") : F("Avant le {0}", bdi(esc(fmtDate(o.by))))) : ""}${o.rec ? `<br>${T("Récompense")}${T(" : ")}<b>${bdi(esc(o.rec))}</b>` : ""}</p>
   <div class="row" style="margin-top:8px">${o.ok ? "" : (o.type === "libre" ? `<button class="btn sm" data-mo="objok" data-v="${esc(o.id)}">${T("C'est fait")}</button>` : "") + `<button class="btn sm ghost" data-mo="obj" data-v="${esc(o.id)}">${T("Modifier")}</button>`}<button class="btn sm ghost" data-mo="objdel" data-v="${esc(o.id)}">${T("Supprimer")}</button></div></div>`;
}

// ---------- Encouragements ----------
// Un seul message, choisi selon la situation du jour. Le repos est toujours encouragé avant une séance de plus.
function message(sr = serie()) {
  const td = today(), l = S.seances[0]?.date, w = sr.weeks.at(-1), c = sr.cur, fait = S.seances.some(s => s.date === td), n = S.seances.length;
  if (!n) return T("Ta première séance lance ta série. Même courte, elle compte.");
  if (paused(td)) return T("Tu es en pause : ta série t'attend. Prends le temps qu'il faut.");
  const k = dAffilee(); if (k >= 5) return F("{0} jours d'entraînement de suite : prends un jour de repos, tes muscles se construisent en récupérant.", k);
  const abs = nDays(l, td) - 1; if (abs >= 10) return F("Content de te revoir ! Après {0} jours sans séance, reprends un peu plus léger : la force revient vite.", abs);
  if (dlOn()) return T("Semaine de décharge : lever le pied maintenant, c'est ce qui te fera progresser ensuite.");
  if (!fait && reposVoulu(td)) return T("Jour de repos : ton corps récupère, et ta série continue si tu tiens ton objectif de la semaine.");
  if (w.n >= w.g) return fait ? T("Objectif de la semaine atteint. Mange bien, dors bien, tu l'as mérité.") : T("Objectif de la semaine atteint. Tu peux te reposer sans perdre ta série.");
  if (c && c.reste > 0 && c.reste >= c.jours && !fait) {
    if (c.reste > 2) return T("La semaine est chargée : ne rattrape pas tout d'un coup. Fais une séance, ton corps a aussi besoin de repos.");
    return sr.joker ? T("Une séance aujourd'hui garde ta série. Si tu es fatigué, repose-toi : ton joker est là pour ça.") : F("Une séance aujourd'hui garde ta série de {0}. Même courte, elle compte.", jrs(sr.len));
  }
  if (fait) return T("Séance faite, bien joué. Maintenant, récupère : c'est là que tu progresses.");
  const b = FAM[0][2].find(p => p > n); if (b && b - n <= 2) return F("Plus que {0} avant ton badge {1}.", sea(b - n), sea(b));
  const js = S.prefs.joursSem; if (js?.length && !js.includes(wdOf())) return T("Jour de repos prévu : ta série continue quand même.");
  const p = progres(); if (p) return F("{0} : {1} en un mois. Ton travail paie.", bdi(esc(name(p.id))), `<bdi dir="ltr">+${esc(fmtNum(roundU(p.v)))}</bdi>${KG}`);
  if (!sr.len) return T("Une nouvelle série commence à ta prochaine séance. Ce que tu as déjà fait reste acquis.");
  return F("Encore {0} pour atteindre ton objectif de la semaine.", sea(Math.max(1, w.g - w.n)));
}
// Plus forte hausse de charge sur 30 jours.
function progres() {
  const lim = addD(today(), -30); let out = null;
  for (const id of new Set(S.seances.filter(s => s.date >= lim).flatMap(s => s.exos.map(e => e.id)))) {
    const h = histOf(id).filter(x => !x.dl && x.best > 0), a = h.filter(x => x.date < lim), b = h.filter(x => x.date >= lim); if (!a.length || !b.length) continue;
    const v = Math.max(...b.map(x => x.best)) - Math.max(...a.map(x => x.best)); if (v > 0 && (!out || v > out.v)) out = {id, v};
  }
  return out;
}

// ---------- Rappels ----------
// Sans serveur, une app web ne peut pas programmer de notification : l'app Calendrier du téléphone s'en charge.
const AVANT = [[0, "À l'heure de la séance"], [15, "15 min avant"], [30, "30 min avant"], [60, "1 h avant"], [120, "2 h avant"], [1440, "La veille, à la même heure"]];
const okH = h => /^([01]\d|2[0-3]):[0-5]\d$/.test(h || "");
const heure = wd => [S.prefs.rapH?.[wd], S.prefs.rappel].find(okH) || "18:00";
const avant = () => AVANT.some(a => a[0] === S.prefs.rapAv) ? S.prefs.rapAv : 30;
function rappelsHtml() {
  const js = S.prefs.joursSem || [];
  return `<p class="small">${T("Une app web ne peut pas envoyer de notifications programmées sur iPhone. À la place, ajoute tes jours d'entraînement à l'app Calendrier : tu recevras une alerte avant chaque séance.")}</p>
   ${js.length ? `<div class="moR">${js.map(i => `<label><b>${esc(JOURS[i])}</b><input class="f" type="time" data-moi="h" data-v="${i}" value="${esc(heure(i))}"></label>`).join("")}</div>
   <label style="display:block;margin-top:12px"><b>${T("M'alerter")}</b><select class="f" data-moi="av">${AVANT.map(([v, l]) => `<option value="${v}" ${v === avant() ? "selected" : ""}>${T(l)}</option>`).join("")}</select></label>
   <label style="display:block;margin-top:12px"><b>${T("Mon message (facultatif)")}</b><input class="f" data-moi="txt" maxlength="80" value="${esc(S.prefs.rapTxt || "")}" placeholder="${T("Ex : Pense à ta gourde !")}"></label>` : `<p class="note">${T("Choisis d'abord tes jours d'entraînement ci-dessus.")}</p>`}
   <button class="btn sm" data-mo="ics" style="margin-top:12px" ${js.length ? "" : "disabled"}>${T("Ajouter à mon calendrier")}</button>
   <p class="note">${T("Sur iPhone : choisis Calendrier s'il est proposé, sinon « Enregistrer dans Fichiers », puis ouvre le fichier et ajoute les événements. Si tu changes tes horaires, supprime d'abord les anciens événements dans Calendrier.")}</p>`;
}
function ics() {
  const js = S.prefs.joursSem || [], sp = SPLITS.find(x => x.id === S.prefs.split), plan = sp ? planOf(sp) : null, BYD = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  icsFile(js.map(wd => {
    const [hh, mm] = heure(wd).split(":").map(Number), d = new Date(); d.setHours(hh, mm, 0, 0); d.setDate(d.getDate() + (wd - wdOf(d) + 7) % 7);
    return {uid: wd, d, min: prof().duree || 75, titre: T("Muscu") + (plan ? " : " + T(plan[wd]) : ""), msg: (S.prefs.rapTxt || "").trim(), rrule: "FREQ=WEEKLY;BYDAY=" + BYD[wd], avant: avant()};
  }), "rappels-muscu.ics");
}

// ---------- Pause ----------
function pauseSheet() {
  const l = [...M().pauses].sort((a, b) => b.a.localeCompare(a.a));
  openSheet(`<h2 class="ttl">${T("Mettre ma série en pause")}</h2><p class="small mute">${T("Vacances, maladie, blessure : ces jours ne comptent pas et ne cassent pas ta série. Tu peux aussi indiquer une période passée.")}</p>
   <form id="moPF" class="list"><div class="pgfields"><label><b>${T("Du")}</b><input class="f" type="date" id="moPa" value="${today()}" required></label><label><b>${T("Au (inclus)")}</b><input class="f" type="date" id="moPb" value="${addD(today(), 6)}" required></label></div><button class="btn wide">${T("Enregistrer")}</button></form>
   ${l.length ? `<h3 style="margin:18px 0 8px">${T("Mes pauses")}</h3>${l.map(p => `<div class="row moH"><span>${bdi(esc(fmtDate(p.a)))} – ${bdi(esc(fmtDate(p.b)))}</span><button class="x" data-mo="pausedel" data-v="${esc(p.id)}" aria-label="${T("Supprimer")}">×</button></div>`).join("")}` : ""}`);
}

// ---------- Écran ----------
const anneau = (v, c) => { const r = 34, p = 2 * Math.PI * r, k = c ? Math.min(1, v / c) : 1; return `<svg class="moA" viewBox="0 0 80 80" role="img" aria-label="${F("{0} séances sur {1} cette semaine", v, c)}"><circle cx="40" cy="40" r="${r}" fill="none" stroke="var(--moL)" stroke-width="8"/>${k ? `<circle cx="40" cy="40" r="${r}" fill="none" stroke="${k === 1 ? "var(--ok)" : "var(--acc)"}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${p * k} ${p}" transform="rotate(-90 40 40)"/>` : ""}<text x="40" y="47" text-anchor="middle" direction="ltr">${v}/${c}</text></svg>`; };
const semaine = sr => sr.weeks.at(-1) || {n: 0, g: need(wk(today()))};
function home() {
  syncGoal(); checkObjs(); if (M().cache || S.active) return "";
  const sr = serie(), w = semaine(sr), nv = neufs(badges(sr)).length;
  return `<section class="wrap" style="padding-top:20px"><a class="card moC" href="#motivation">${anneau(w.n, w.g)}<span class="moX"><b class="moS">${sr.len ? F("Série : {0}", jrs(sr.len)) : T("Ma motivation")}</b><span class="mute small">${message(sr)}</span>${nv ? `<span class="tag">${pl(nv, "{0} nouveau badge", "{0} nouveaux badges")}</span>` : ""}</span><span aria-hidden="true" class="chev" style="font-size:22px">›</span></a></section>`;
}
const ETAT = {ok: "objectif tenu", joker: "joker utilisé", no: "objectif manqué", pause: "pause", cur: "en cours"};
function hebdoHtml() {
  const h = M().hebdo || {}, a = wk(today()), l = S.seances.filter(s => s.date >= a);
  const v = {sets: l.reduce((x, s) => x + nSets(s), 0), min: Math.round(l.reduce((x, s) => x + (s.fin > s.debut ? Math.min(s.fin - s.debut, 144e5) : 0), 0) / 6e4)};
  return [["sets", "Séries validées", [20, 30, 40, 50, 60, 80, 100]], ["min", "Minutes d'entraînement", [60, 90, 120, 180, 240, 300, 360]]].map(([k, n, o]) => `<div class="moO"><label><b>${T(n)}</b><select class="f" data-moi="hebdo" data-v="${k}"><option value="">${T("Pas d'objectif")}</option>${o.map(x => `<option ${+h[k] === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>${+h[k] ? barre(v[k], +h[k]) + `<p class="note"><bdi dir="ltr">${v[k]} / ${+h[k]}</bdi>${v[k] >= +h[k] ? " · " + T("Atteint") : ""}</p>` : ""}</div>`).join("");
}
function regHtml(sr) {
  const td = today(), rg = n => regul([addD(td, 1 - n), td]), pc = v => v == null ? "—" : `<bdi dir="ltr">${v} %</bdi>`, first = asc()[0]?.date;
  const jour = Array(7).fill(0); S.seances.forEach(s => jour[wdOf(parseDay(s.date))]++); const mx = Math.max(...jour);
  const moy = first ? S.seances.length / Math.max(1, nDays(first, td) / 7) : 0;
  const tile = (v, l) => `<div class="stat card"><div class="big">${v}</div><div class="mute small">${l}</div></div>`;
  return `<div class="stats">${tile(pc(rg(30)), T("régularité sur 30 jours"))}${tile(pc(rg(90)), T("régularité sur 3 mois"))}${tile(sr.best, T("meilleure série (jours)"))}${tile(first ? bdi(fmtNum(moy)) : "—", T("séances par semaine en moyenne"))}</div>
   ${mx ? `<div class="card" style="margin-top:12px"><b>${T("Tes jours d'entraînement")}</b><div class="moJ">${jour.map((n, i) => `<span><i style="height:${Math.round(n / mx * 56)}px"></i><b>${n}</b><small>${esc(JOURS[i])}</small></span>`).join("")}</div></div>` : ""}`;
}
function view() {
  syncGoal(); checkObjs();
  const sr = serie(), w = semaine(sr), B = badges(sr), nv = neufs(B), nvId = new Set(nv.map(b => b.id)), js = S.prefs.joursSem || [], g = goalNow(), gw = goalAt(wk(today())), D = defis(today()), passes = defisFinis().filter(d => d.m < mFirst(today()));
  const objs = [...M().objs].sort((a, b) => !!a.ok - !!b.ok || (a.by || "9").localeCompare(b.by || "9"));
  return `<section class="band"><div class="wrap"><h1>${T("Motivation")}</h1>
    <div class="moT">${anneau(w.n, w.g)}<div><div class="big moBig">${jrs(sr.len)}</div><div class="mute">${T("de série")}${sr.best > sr.len ? " · " + F("record : {0}", jrs(sr.best)) : ""}</div></div></div>
    <p>${message(sr)}</p>
    ${sr.weeks.length ? `<div class="moW">${sr.weeks.slice(-12).map(x => `<span class="${x.s}" title="${esc(F("Semaine du {0}", fmtDate(x.w)))}"><i aria-hidden="true">${{ok: "✓", joker: "J", no: "·", pause: "II", cur: x.n >= x.g ? "✓" : "…"}[x.s]}</i><small aria-label="${esc(F("Semaine du {0}", fmtDate(x.w)) + ", " + T(ETAT[x.s]))}"><bdi dir="ltr">${x.n}/${x.g}</bdi></small></span>`).join("")}</div>` : ""}
    <div class="row" style="margin-top:14px"><button class="btn sm ghost" data-mo="regles">${T("Comment marche la série ?")}</button><button class="btn sm ghost" data-mo="pause">${T("Mettre en pause")}</button></div></div></section>
   <section class="wrap sec"><h2>${F("Défis de {0}", LANG === "fr" || LANG === "es" ? MOIS[parseDay(today()).getMonth()].toLowerCase() : MOIS[parseDay(today()).getMonth()])}</h2>
    ${D.length ? `<div class="grid">${D.map(d => `<div class="card"><div class="row moH"><h3>${T(d.n)}</h3>${d.ok ? `<span class="tag moOk">${T("Réussi")}</span>` : ""}</div><p class="small">${F(d.d, d.cible)}</p>${barre(d.v, d.cible)}<p class="note"><bdi dir="ltr">${d.v} / ${d.cible}</bdi></p></div>`).join("")}</div>` : `<div class="empty">${T("Tu es en pause ce mois-ci : pas de défi.")}</div>`}
    ${passes.length ? `<details class="hist" style="margin-top:10px"><summary><b>${T("Défis réussis avant")}</b><span class="tag">${passes.length}</span></summary>${passes.reverse().map(d => `<p class="small"><b>${T(d.n)}</b> <span class="mute">${MOIS[+d.m.slice(5, 7) - 1]} ${d.m.slice(0, 4)}</span></p>`).join("")}</details>` : ""}</section>
   <section class="wrap sec"><h2>${T("Objectifs de la semaine")}</h2><div class="card"><b>${T("Mes jours d'entraînement")}</b>
    <div class="days">${JOURS.map((j, i) => `<button class="${js.includes(i) ? "on" : ""}" data-pday="${i}" aria-pressed="${js.includes(i)}">${esc(j)}</button>`).join("")}</div>
    <p class="note">${F("Objectif : {0} par semaine.", sea(g))} ${gw < g ? F("Il passe de {0} à {1} lundi prochain.", gw, g) : ""} ${T("Tu peux décaler une séance dans la semaine, la série continue.")}${js.length > 6 ? " " + T("Garde au moins un jour de repos.") : ""}</p>
    <div class="two" style="margin-top:12px">${hebdoHtml()}</div></div></section>
   <section class="wrap sec"><div class="row pghd"><h2>${T("Mes objectifs perso")}</h2><button class="btn sm" data-mo="obj" data-v="">${T("+ Ajouter")}</button></div>
    ${objs.length ? `<div class="grid">${objs.map(objRow).join("")}</div>` : `<div class="empty">${T("Une charge à atteindre, un nombre de séances… Fixe-toi un but, et une récompense si tu veux.")}</div>`}
    <p class="note">${T("Ton objectif de poids se règle sur l'accueil.")}</p></section>
   <section class="wrap sec"><h2>${T("Badges")} <span class="tag"><bdi dir="ltr">${gagnes(B).length} / ${B.reduce((a, f) => a + f.l.length, 0)}</bdi></span></h2>
    <div class="grid">${B.map(f => { const nx = f.l.find(b => !b.d); return `<div class="card"><b>${T(f.n)}</b><div class="moG">${f.l.map(b => `<span class="${nvId.has(b.id) ? "new" : ""}" role="img" aria-label="${esc(bNom({...b, k: f.k, n: f.n}) + ", " + (b.d ? F("gagné le {0}", fmtDate(b.d)) : T("à gagner")))}">${medal(f.k, b.p, b.d)}<small>${b.d ? esc(parseDay(b.d).toLocaleDateString(LOC(), {day: "numeric", month: "numeric", year: "2-digit"})) : ""}</small></span>`).join("")}</div>${nx && f.k !== "dl" ? barre(f.v, nx.p) + `<p class="note"><bdi dir="ltr">${bdi(esc(bVal(f.k, f.v)))} / ${bdi(esc(bVal(f.k, nx.p)))}</bdi></p>` : ""}</div>`; }).join("")}</div></section>
   <section class="wrap sec"><h2>${T("Ma régularité")}</h2>${regHtml(sr)}<div class="card" id="calCard" style="margin-top:12px">${calHtml()}</div><p class="note"><a href="#progres">${T("Voir tous mes progrès")}</a></p></section>
   <section class="wrap sec"><h2>${T("Rappels")}</h2><div class="card">${rappelsHtml()}</div></section>
   <section class="wrap sec"><label class="row small"><input type="checkbox" data-moi="cache" style="width:22px;height:22px" ${M().cache ? "" : "checked"}> ${T("Afficher ma série et mon message sur l'accueil")}</label></section>`;
}
// Les badges affichés ne sont plus « nouveaux » à la visite suivante.
function after() { const m = M(), l = gagnes(badges()).map(b => b.id), v = m.vus || []; if (l.some(x => !v.includes(x))) { m.vus = [...new Set([...v, ...l])]; saveLocal(); } }

// Bilan ajouté à l'écran de fin de séance.
function fin(s) {
  syncGoal();
  const ob = checkObjs(), sr = serie(), nv = neufs(badges(sr)), w = semaine(sr), rec = records(asc())[s.id] || 0;
  const df = defis(today()).filter(d => { if (!d.ok) return false; const sans = defis(today(), asc().filter(x => x.id !== s.id)).find(x => x.k === d.k); return !sans?.ok; });
  M().vus = [...new Set([...(M().vus || []), ...nv.map(b => b.id)])]; saveLocal();
  return `<div class="card moFin"><p><b>${sr.len ? F("Série : {0}", jrs(sr.len)) : ""}</b> <span class="mute small">${F("{0} sur {1} cette semaine", w.n, w.g)}</span></p><p class="small">${rec && w.n < w.g ? T("Tu es plus fort que la dernière fois. Récupère bien avant la prochaine.") : message(sr)}</p>
   ${ob.map(o => `<p class="pr">${T("Objectif atteint")}${T(" : ")}${esc(oNom(o))}${o.rec ? `<br>${T("Récompense")}${T(" : ")}${bdi(esc(o.rec))}` : ""}</p>`).join("")}
   ${df.map(d => `<p class="pr">${T("Défi réussi")}${T(" : ")}${T(d.n)}</p>`).join("")}
   ${nv.length ? `<div class="moG">${nv.slice(0, 6).map(b => `<span>${medal(b.k, b.p, 1)}<small>${T(b.n)}</small></span>`).join("")}</div>${nv.length > 6 ? `<p class="note">${F("et {0} autres badges", nv.length - 6)}</p>` : ""}` : ""}
   <a class="btn sm ghost" href="#motivation" data-close>${T("Voir ma motivation")}</a></div>`;
}

// ---------- Événements ----------
const ACT = {
  regles: () => openSheet(`<h2 class="ttl">${T("Comment marche la série ?")}</h2><ul class="err">${["Les jours de repos comptent : ta série avance chaque jour tant que tu tiens ton objectif de la semaine.", "Les jours choisis sont souples : une séance de lundi faite mardi compte pareil.", "Un joker toutes les 4 semaines : une séance manquée ne casse pas la série.", "En pause (vacances, maladie, blessure), la série est gelée.", "T'entraîner plus que ton objectif ne rapporte rien de plus : récupère."].map(x => `<li>${T(x)}</li>`).join("")}</ul><p class="small">${T(serie().joker ? "Ton joker est disponible." : "Ton joker est déjà utilisé, il reviendra bientôt.")}</p><button class="btn wide" data-close>${T("Compris")}</button>`),
  pause: pauseSheet, ics,
  pausedel: v => { const m = M(); m.pauses = m.pauses.filter(p => p.id !== v); saveLocal(); keepY(render); pauseSheet(); },
  obj: v => objSheetP(v),
  objok: v => { const o = M().objs.find(x => x.id === v); if (!o) return; o.ok = today(); save(); toast(o.rec ? T("Objectif atteint") + T(" : ") + o.rec : T("Objectif atteint")); },
  objdel: v => confirmBox("Supprimer cet objectif ?", () => { const m = M(); m.objs = m.objs.filter(o => o.id !== v); save(); }, "Supprimer")
};
document.addEventListener("click", ev => { const t = ev.target.closest("[data-mo]"); if (t) ACT[t.dataset.mo]?.(t.dataset.v); });
document.addEventListener("change", ev => {
  const t = ev.target, k = t.dataset.moi, v = t.dataset.v; if (!k) return;
  if (k === "type") return objSheetP("", t.value);
  if (k === "ex") { $("#moR").innerHTML = recTxt(t.value); return; }
  if (k === "h") { if (okH(t.value)) S.prefs.rapH = {...S.prefs.rapH, [v]: t.value}; return saveLocal(); }
  if (k === "av") { S.prefs.rapAv = +t.value; return saveLocal(); }
  if (k === "txt") { S.prefs.rapTxt = t.value; return saveLocal(); }
  if (k === "hebdo") { const m = M(); m.hebdo = {...m.hebdo, [v]: +t.value || 0}; return save(); }
  if (k === "cache") { M().cache = !t.checked; saveLocal(); }
});
document.addEventListener("submit", ev => {
  if (ev.target.id === "moF") { ev.preventDefault(); saveObj(ev.target); }
  if (ev.target.id === "moPF") {
    ev.preventDefault(); const a = $("#moPa").value, b = $("#moPb").value; if (!isDay(a) || !isDay(b) || b < a) return toast(T("La date de début doit être avant la date de fin."));
    if (nDays(a, b) > 366) return toast(T("Une pause dure un an au maximum")); M().pauses.push({id: uid(), a, b}); closeSheet(); save(); toast(T("Pause enregistrée"));
  }
});
return {view, after, home, fin, rappelsHtml, paused, active, goalAt, goalNow, serie, defis, badges};
};
