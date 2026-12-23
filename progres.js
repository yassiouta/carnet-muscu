// Écran Progrès : tableau de bord, poids, mensurations, photos avant/après, charges, volume, régularité, comparaison.
// app.js fournit l'état et les outils (ctx). Les boutons de ce fichier portent data-pg="action" (et data-v), les champs data-pgi.
// Tout est en kg et en cm dans les données. Les photos sont dans IndexedDB : localStorage est trop petit pour elles.
window.PROGRES = ctx => {
const {$, S, T, F, W, TN, UL, UN, UT, KG, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, toU, prof, put, del, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, setsTxt, histOf, volOf, recOf, weekStart, seanceCard, exportData, MOIS, STANDALONE, extra, parcours, share, objSem, goalAt, joursActifs} = ctx;
const num = v => parseFloat(String(v ?? "").replace(",", ".")) || 0;
const keepY = fn => { const y = scrollY; fn(); scrollTo(0, y); };
const ms = d => parseDay(d).getTime();
const addD = (d, n) => { const x = parseDay(d); x.setDate(x.getDate() + n); return today(x); };
const nDays = (a, b) => Math.round((ms(b) - ms(a)) / 864e5) + 1;
const avg = l => l.reduce((a, x) => a + x, 0) / l.length;
const bdi = s => `<bdi>${s}</bdi>`;
const FL = LANG === "ar" ? "←" : "→";
const sgn = (n, unit = "") => { const t = fmtNum(Math.abs(n)); return `<bdi dir="ltr">${t === "0" ? "=" : (n > 0 ? "+" : "−") + t + unit}</bdi>`; };
const pct = (a, b) => sgn((b - a) / a * 100, " %");
const r1 = v => Math.round(v * 10) / 10; // les écarts se calculent sur les valeurs affichées
const CM = " cm";
const G = S.pg = {tab: "resume", mes: "taille", exM: "charge", poidsM: "jour", cmp: "mois", ...S.pg};

// ---------- Période ----------
const PER = [["30", "30 jours"], ["90", "3 mois"], ["180", "6 mois"], ["365", "1 an"], ["tout", "Tout"]];
const per = () => S.prefs.pgP || "90";
const firstSeance = () => S.seances.reduce((a, s) => !a || s.date < a ? s.date : a, "");
function range() {
  const b = today(); if (per() !== "tout") return [addD(b, 1 - per()), b];
  return [[firstSeance(), S.poids[0]?.date, mesures()[0]?.date].filter(Boolean).sort()[0] || b, b];
}
const inR = (d, [a, b]) => d >= a && d <= b;
const perHtml = () => `<div class="chips pgper" role="group" aria-label="${T("Période")}">${PER.map(([k, l]) => `<button class="chip ${k === per() ? "on" : ""}" data-pg="per" data-v="${k}" aria-pressed="${k === per()}">${T(l)}</button>`).join("")}</div>`;

// Première et dernière valeur sur la période. S'il n'y en a qu'une, on part de la dernière valeur d'avant.
function span(list, r) {
  const l = list.filter(x => inR(x.date, r)); if (!l.length) return null;
  const a = l.length > 1 ? l[0] : list.filter(x => x.date < r[0]).at(-1);
  return {a: a || null, b: l.at(-1)};
}

// ---------- Mensurations ----------
const MES = {taille: "Tour de taille", bras: "Bras", poitrine: "Poitrine", hanches: "Hanches", cuisses: "Cuisses"};
const mesures = () => [...S.mesures].sort((a, b) => a.date.localeCompare(b.date));
const mesList = k => mesures().filter(m => m[k] > 0).map(m => ({date: m.date, v: m[k]}));
function mesSheet(id) {
  const l = mesures(), m = l.find(x => x.id === id), last = k => mesList(k).at(-1)?.v;
  openSheet(`<h2 class="ttl">${T(m ? "Modifier mes mensurations" : "Mes mensurations")}</h2><p class="small mute">${T("Remplis seulement ce que tu veux suivre. Mesure le matin, mètre à plat sans serrer, toujours au même endroit.")}</p>
   <form id="mesF" class="list" data-id="${esc(m?.id || "")}"><label><b>${T("Date")}</b><input class="f" type="date" id="mesD" value="${esc(m?.date || today())}" max="${today()}" required></label>
   <div class="pgfields">${Object.entries(MES).map(([k, n]) => `<label><b>${T(n)} (cm)</b><input class="f" inputmode="decimal" data-mes="${k}" value="${esc(m?.[k] ?? "")}" placeholder="${esc(last(k) ?? "")}"></label>`).join("")}</div>
   <button class="btn wide">${T("Enregistrer")}</button>${m ? `<button type="button" class="btn ghost wide" data-pg="mesdel" data-v="${esc(m.id)}">${T("Supprimer")}</button>` : ""}</form>`);
}
function saveMes(form) {
  const date = $("#mesD").value || today(), o = {};
  for (const el of form.querySelectorAll("[data-mes]")) { if (!el.value.trim()) continue; const v = num(el.value); if (!(v >= 10 && v <= 250)) { el.focus(); return toast(T("Indique une mesure entre 10 et 250 cm")); } o[el.dataset.mes] = Math.round(v * 10) / 10; }
  if (!Object.keys(o).length) return toast(T("Remplis au moins une mesure"));
  // Une seule fiche par jour : une nouvelle saisie complète celle du même jour.
  const id = form.dataset.id, same = S.mesures.find(x => x.date === date && x.id !== id);
  if (id && same) del("mesures", same.id);
  put("mesures", {...(same || {}), ...o, id: id || same?.id || uid(), date});
  closeSheet(); keepY(render); toast(T("Mensurations enregistrées"));
}

// ---------- Photos ----------
const POSES = ["Face", "Profil", "Dos"];
let PH = [], phErr = false;
const idb = () => new Promise((ok, ko) => { const r = indexedDB.open("cm-photos", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos", {keyPath: "id"}); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
async function tx(mode, fn) {
  const db = await idb();
  try { return await new Promise((ok, ko) => { const t = db.transaction("photos", mode), q = fn(t.objectStore("photos")); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => ko(t.error); }); } finally { db.close(); }
}
const sortPh = l => l.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
async function loadPhotos() {
  try { PH = sortPh(await tx("readonly", s => s.getAll())); phErr = false; } catch (e) { console.error(e); phErr = true; }
  if (PH.length && (current() === "parcours" || current() === "progres" && G.tab === "corps") && $("#sheet").hidden) keepY(render);
}
// Réduite à 1000 px et réencodée : environ 150 Ko, et sans les infos de lieu du fichier d'origine.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", .8);
  } finally { URL.revokeObjectURL(url); }
}
let NEWPH = null;
async function photoSheet(file) {
  try { NEWPH = await shrink(file); } catch { return toast(T("Cette image n'a pas pu être lue")); }
  openSheet(`<h2 class="ttl">${T("Nouvelle photo")}</h2><form id="phF" class="list" style="margin-top:12px"><img class="pgbig" src="${NEWPH}" alt="">
   <label><b>${T("Date de la photo")}</b><input class="f" type="date" id="phD" value="${today()}" max="${today()}" required></label>
   <label><b>${T("Pose")}</b><select class="f" id="phP">${POSES.map(p => `<option value="${p}">${poseT(p)}</option>`).join("")}</select></label>
   <button class="btn wide">${T("Enregistrer")}</button></form>`);
}
async function savePhoto() {
  const p = {id: uid(), date: $("#phD").value || today(), pose: $("#phP").value, img: NEWPH};
  try { await tx("readwrite", s => s.put(p)); } catch (e) { console.error(e); return toast(T("Photo non enregistrée : pas assez de place sur ce téléphone")); }
  navigator.storage?.persist?.().catch(() => {});
  PH = sortPh([...PH, p]); NEWPH = null; G.phA = G.phB = null; closeSheet(); keepY(render); toast(T("Photo enregistrée"));
}
const poseT = p => T("pose:" + p).replace("pose:", "");
const poidsLe = d => { const l = S.poids.filter(p => Math.abs(ms(p.date) - ms(d)) <= 7 * 864e5); return l.length ? l.reduce((a, x) => Math.abs(ms(x.date) - ms(d)) < Math.abs(ms(a.date) - ms(d)) ? x : a) : null; };
const dLong = d => parseDay(d).toLocaleDateString(LOC(), {day: "numeric", month: "short", year: "numeric"});
const phCap = p => `${esc(dLong(p.date))}${poidsLe(p.date) ? " · " + bdi(W(poidsLe(p.date).kg)) : ""}`;
function photosHtml() {
  const sel = (k, cur) => `<select class="f" data-pgi="${k}" aria-label="${T(k === "phA" ? "Avant" : "Après")}">${PH.map(p => `<option value="${esc(p.id)}" ${p === cur ? "selected" : ""}>${esc(dLong(p.date))} · ${esc(poseT(p.pose))}</option>`).join("")}</select>`;
  const b = PH.find(p => p.id === G.phB) || PH.at(-1), a = PH.find(p => p.id === G.phA) || PH.find(p => p.pose === b?.pose && p !== b) || PH[0];
  const fig = (p, k, t) => `<figure><figcaption><b>${T(t)}</b></figcaption>${sel(k, p)}<img src="${esc(p.img)}" alt="${T(t)}, ${esc(dLong(p.date))}"><p class="note">${phCap(p)}</p></figure>`;
  return `<section class="wrap sec" id="pgPhotos"><div class="row pghd"><h2>${T("Photos avant / après")}</h2><label class="btn sm" style="cursor:pointer">${T("+ Ajouter une photo")}<input type="file" accept="image/*" data-pgi="photo" class="pghide"></label></div>
   <p class="mute small">${T("Facultatif. Tes photos restent sur ce téléphone, personne d'autre ne les voit.")}</p>
   ${phErr ? `<p class="small">${T("Le stockage des photos n'est pas disponible ici.")}</p>` : ""}
   ${PH.length > 1 ? `<div class="pgcmp">${fig(a, "phA", "Avant")}${fig(b, "phB", "Après")}</div>` : ""}
   ${PH.length ? `<div class="pgthumbs">${[...PH].reverse().map(p => `<button data-pg="ph" data-v="${esc(p.id)}" aria-label="${esc(dLong(p.date))} · ${esc(poseT(p.pose))}"><img src="${esc(p.img)}" alt="" loading="lazy"></button>`).join("")}</div>` : `<div class="empty">${T("Prends une première photo aujourd'hui : tu verras la différence dans quelques semaines.")}</div>`}</section>`;
}
const phOk = p => p && typeof p.id === "string" && /^\d{4}-\d\d-\d\d$/.test(p.date) && POSES.includes(p.pose) && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.img);
async function importPhotos(list) {
  if (!Array.isArray(list)) return; // sauvegarde sans photos : on garde celles du téléphone
  const l = list.filter(phOk).map(({id, date, pose, img}) => ({id, date, pose, img}));
  try { await tx("readwrite", s => { s.clear(); l.forEach(p => s.put(p)); }); } catch (e) { console.error(e); toast(T("Photo non enregistrée : pas assez de place sur ce téléphone")); }
  await loadPhotos();
}
async function wipe() { try { await tx("readwrite", s => s.clear()); } catch {} }
function askExport() {
  if (!PH.length) return exportData();
  const mo = PH.reduce((a, p) => a + p.img.length, 0) / 1e6;
  openSheet(`<h2 class="ttl">${T("Exporter mes données")}</h2><p>${F("Tu as {0} photos avant / après. Les mettre dans la sauvegarde ?", PH.length)}</p><p class="small mute">${T("Toute personne qui a le fichier peut voir les photos qu'il contient.")}</p>
   <div class="list"><button class="btn wide" data-pg="exp" data-v="1">${F("Avec mes photos (environ {0} Mo)", bdi(fmtNum(Math.max(.1, mo))))}</button><button class="btn ghost wide" data-pg="exp" data-v="0">${T("Sans mes photos")}</button></div>`);
}

// ---------- Charges, volume, régularité ----------
function practiced() {
  const n = {}; S.seances.forEach(s => s.exos.forEach(e => { if (e.sets.some(x => x.ok)) n[e.id] = (n[e.id] || 0) + 1; }));
  return {n, ids: Object.keys(n).filter(id => histOf(id).length).sort((a, b) => n[b] - n[a])};
}
// Charge max de chaque séance (reps max au poids du corps), de la plus ancienne à la plus récente, sans les décharges.
function serie(id) {
  const h = histOf(id).filter(x => !x.dl).reverse(), pdc = h.every(x => !x.best);
  return {pdc, h, l: h.map(x => ({date: x.date, v: pdc ? x.reps : x.best})).filter(x => x.v > 0)};
}
const BASE = ["Barbell_Bench_Press_-_Medium_Grip", "Barbell_Squat", "Barbell_Deadlift"];
function dash() {
  const {ids} = practiced(), own = (S.prefs.dash || []).filter(id => ids.includes(id));
  return own.length ? own : [...BASE.filter(id => ids.includes(id)), ...ids.filter(id => !BASE.includes(id))].slice(0, 3);
}
const seancesIn = r => S.seances.filter(s => inR(s.date, r));
// Régularité : chaque semaine compte au plus son objectif, donc une grosse semaine ne rattrape pas une semaine vide.
// Les semaines coupées par la période ou par une pause comptent au prorata des jours. L'objectif est celui de l'époque.
function regul([a, b]) {
  const f = firstSeance(); if (!f || f > b) return null; if (f > a) a = f;
  let done = 0, prevu = 0;
  for (let w = today(weekStart(parseDay(a))); w <= b; w = addD(w, 7)) {
    const x = w < a ? a : w, end = addD(w, 6), y = end > b ? b : end, t = goalAt(w) * joursActifs(x, y) / 7;
    prevu += t; done += Math.min(seancesIn([x, y]).length, Math.ceil(t));
  }
  return prevu ? Math.min(100, Math.round(done / prevu * 100)) : null;
}
function progCharge(r) {
  const l = practiced().ids.map(serie).filter(s => !s.pdc).map(s => span(s.l, r)).filter(s => s?.a).map(s => (s.b.v - s.a.v) / s.a.v * 100);
  return l.length ? {v: avg(l), n: l.length} : null;
}
const volIn = r => seancesIn(r).reduce((a, s) => a + volOf(s), 0);
const setsIn = r => seancesIn(r).reduce((a, s) => a + s.exos.reduce((b, e) => b + e.sets.filter(x => x.ok && x.t !== "w").length, 0), 0);

// Semaines jusqu'à 3 mois environ, mois au-delà.
function buckets(r) {
  const out = [], start = firstSeance() > r[0] ? firstSeance() : r[0], wk = nDays(start, r[1]) <= 100;
  if (wk) for (let w = today(weekStart(parseDay(start))); w <= r[1]; w = addD(w, 7)) { const d = parseDay(w); out.push({r: [w, addD(w, 6)], x: d.getDate() + "/" + (d.getMonth() + 1), t: F("Semaine du {0}", fmtDate(w))}); }
  else for (let d = new Date(parseDay(start).getFullYear(), parseDay(start).getMonth(), 1); today(d) <= r[1]; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push({r: [today(d), today(new Date(d.getFullYear(), d.getMonth() + 1, 0))], x: d.toLocaleDateString(LOC(), {month: "narrow"}), t: MOIS[d.getMonth()] + " " + d.getFullYear()});
  return {wk, l: out};
}

// ---------- Graphiques ----------
// Un seul axe par graphique ; toucher ou survoler affiche la valeur exacte. Les tracés sont relancés quand la largeur change.
const CH = {};
const chartBox = (key, label) => `<div class="pgch" data-ch="${key}"><svg role="img" aria-label="${esc(label)}"></svg><div class="pgtip" hidden></div></div>`;
const H = 210, L = 42, R = 14, TP = 14, B = 26;
function ticks(lo, hi) {
  const raw = (hi - lo) / 4 || 1, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw), out = [];
  for (let v = Math.ceil(lo / st - 1e-9) * st || 0; v <= hi + 1e-9; v += st) out.push(v || 0); return out;
}
const gridY = (tk, Y, w) => tk.map(v => `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v.toLocaleString(LOC(), {maximumFractionDigits: 2})}</text>`).join("");
function wire(box, xs, w, tip) {
  const svg = box.querySelector("svg"), t = box.querySelector(".pgtip"), cur = svg.querySelector(".cur");
  const show = ev => { const x = ev.clientX - svg.getBoundingClientRect().left; let i = 0; xs.forEach((v, k) => { if (Math.abs(v - x) < Math.abs(xs[i] - x)) i = k; });
    t.innerHTML = tip(i); t.hidden = false; cur.setAttribute("x1", xs[i]); cur.setAttribute("x2", xs[i]); cur.style.opacity = 1;
    t.style.left = Math.max(0, Math.min(w - t.offsetWidth, xs[i] - t.offsetWidth / 2)) + "px"; };
  const hide = () => { t.hidden = true; cur.style.opacity = 0; };
  svg.onpointermove = svg.onpointerdown = show; svg.onpointerleave = ev => { if (ev.pointerType === "mouse") hide(); };
}
const CUR = `<line class="cur" y1="${TP}" y2="${H - B}" stroke="var(--mute)" stroke-dasharray="3 3" style="opacity:0"/>`;
// series : [{l: [{date, v}], col, n}], ref : {v, n} ligne d'objectif, f : texte d'une valeur
function lines(box, {series, ref, f}) {
  const svg = box.querySelector("svg"), w = box.clientWidth || 340, all = series.flatMap(s => s.l), vs = all.map(p => p.v).concat(ref ? [ref.v] : []);
  let lo = Math.min(...vs), hi = Math.max(...vs); const pd = Math.max((hi - lo) * .12, Math.abs(hi) * .01, .5); lo = Math.max(0, lo - pd); hi += pd;
  let x0 = Math.min(...all.map(p => ms(p.date))), x1 = Math.max(...all.map(p => ms(p.date))); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
  const X = d => L + (d - x0) / (x1 - x0) * (w - L - R), Y = v => TP + (hi - v) / (hi - lo) * (H - TP - B), long = x1 - x0 > 300 * 864e5;
  let g = gridY(ticks(lo, hi), Y, w); const n = Math.min(4, Math.max(2, Math.floor(w / 100)), Math.round((x1 - x0) / 864e5) + 1);
  for (let i = 0; i < n; i++) { const v = x0 + (x1 - x0) * i / (n - 1), d = new Date(v); g += `<text x="${X(v)}" y="${H - 7}" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}">${long ? d.getMonth() + 1 + "/" + String(d.getFullYear()).slice(2) : d.getDate() + "/" + (d.getMonth() + 1)}</text>`; }
  if (ref) g += `<line x1="${L}" x2="${w - R}" y1="${Y(ref.v)}" y2="${Y(ref.v)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5"/>`;
  g += CUR;
  for (const s of [...series].reverse()) g += `<polyline fill="none" stroke="${s.col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${s.l.map(p => X(ms(p.date)) + "," + Y(p.v)).join(" ")}"/>` + (s.l.length <= 40 ? s.l.map(p => `<circle cx="${X(ms(p.date))}" cy="${Y(p.v)}" r="4" fill="${s.col}" stroke="var(--card)" stroke-width="2"/>`).join("") : "");
  svg.setAttribute("viewBox", `0 0 ${w} ${H}`); svg.innerHTML = g;
  const ds = [...new Set(all.map(p => p.date))].sort();
  wire(box, ds.map(d => X(ms(d))), w, i => `<span>${esc(fmtDate(ds[i]))}</span>` + series.map(s => { const p = s.l.find(q => q.date === ds[i]); return p ? `<b>${s.n ? esc(s.n) + " " : ""}${bdi(f(p.v))}</b>` : ""; }).join(""));
}
// data : [{v, x, t}], ref : objectif
function bars(box, {data, f, ref}) {
  const svg = box.querySelector("svg"), w = box.clientWidth || 340, hi = Math.max(...data.map(d => d.v), ref?.v || 0) * 1.08 || 1, st = (w - L - R) / data.length, bw = Math.min(28, Math.max(2, st - 2)), Y = v => TP + (1 - v / hi) * (H - TP - B), X = i => L + st * (i + .5);
  let g = gridY(ticks(0, hi).filter(v => !ref || Number.isInteger(v)), Y, w); const every = Math.ceil(data.length / Math.floor((w - L) / 34));
  data.forEach((d, i) => { const h = H - B - Y(d.v), r = Math.min(4, h, bw / 2), x = X(i) - bw / 2, y = Y(d.v);
    if (d.v) g += `<path fill="var(--acc2)" d="M${x} ${H - B}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - B}z"/>`;
    if ((data.length - 1 - i) % every === 0) g += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle">${esc(d.x)}</text>`; });
  if (ref) g += `<line x1="${L}" x2="${w - R}" y1="${Y(ref.v)}" y2="${Y(ref.v)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5"/>`;
  svg.setAttribute("viewBox", `0 0 ${w} ${H}`); svg.innerHTML = g + CUR;
  wire(box, data.map((_, i) => X(i)), w, i => `<span>${esc(data[i].t)}</span><b>${bdi(f(data[i].v))}</b>`);
}
let ro = null;
function after() {
  ro?.disconnect();
  ro = new ResizeObserver(es => es.forEach(e => CH[e.target.dataset.ch]?.(e.target)));
  document.querySelectorAll("#app [data-ch]").forEach(el => ro.observe(el));
}
const legend = (n, c, dash) => `<span class="small"><i class="pgleg" style="border-top:3px ${dash ? "dashed" : "solid"} ${c}"></i>${n}</span>`;

// ---------- Tableau de bord ----------
function boardHtml() {
  const r = range(), rows = [];
  const row = (tab, v, n, s, val, delta, vide) => rows.push(`<button class="pgrow" data-pg="go" data-v="${esc(tab + ":" + v)}"><span class="pgn">${esc(n)}</span><span class="pgv">${s ? `${s.a && s.a !== s.b ? `${bdi(val(s.a.v))} <i>${FL}</i> ` : ""}<b>${bdi(val(s.b.v))}</b>` : `<span class="mute small">${T(vide)}</span>`}</span><span class="pgd">${s?.a ? delta(s) : ""}</span></button>`);
  row("corps", "pgPoids", T("Poids"), span(S.poids.map(p => ({date: p.date, v: +p.kg})), r), W, s => sgn(r1(toU(s.b.v)) - r1(toU(s.a.v)), KG), "à noter");
  row("corps", "pgMes", T("Tour de taille"), span(mesList("taille"), r), v => fmtNum(v) + CM, s => sgn(s.b.v - s.a.v, CM), "à noter");
  for (const id of dash()) { const x = serie(id); row("perf", id, name(id), span(x.l, r), x.pdc ? v => F("{0} reps", v) : W, s => pct(s.a.v, s.b.v), "pas fait sur la période"); }
  const mois = today().slice(0, 7), nM = S.seances.filter(s => s.date.startsWith(mois)).length, reg = regul(r), pc = progCharge(r), vol = volIn(r);
  const tile = (v, l, n) => `<div class="stat"><div class="big">${v}</div><div class="mute small">${l}${n ? `<br>${n}` : ""}</div></div>`;
  return `<div class="pgboard">${rows.join("")}</div><button class="btn sm ghost" data-pg="dash" style="margin-top:10px">${T("Choisir les exercices affichés")}</button>
   <div class="stats pgstats">${tile(nM, F("séances ce mois-ci", nM), F("{0} sur la période", seancesIn(r).length))}
   ${tile(reg == null ? "—" : `<bdi dir="ltr">${reg} %</bdi>`, T("taux de régularité"), F("objectif : {0} par semaine", objSem()))}
   ${tile(pc ? sgn(pc.v, " %") : "—", T("progression des charges"), pc ? F("moyenne sur {0} exercices", pc.n) : T("dès 2 séances du même exercice"))}
   ${tile(bdi(TN(vol)), T("volume soulevé"), T("sur la période"))}</div>`;
}
function dashSheet() {
  const {ids} = practiced(), cur = dash();
  if (!ids.length) return toast(T("Termine d'abord une séance"));
  openSheet(`<h2 class="ttl">${T("Exercices du tableau de bord")}</h2><p class="small mute">${T("Choisis jusqu'à 6 exercices.")}</p><div class="list pgchk">${ids.map(id => `<label><input type="checkbox" data-pgi="dash" value="${esc(id)}" ${cur.includes(id) ? "checked" : ""}> ${esc(name(id))}</label>`).join("")}</div><button class="btn wide" data-pg="dashok" style="margin-top:12px">${T("Enregistrer")}</button>`);
}

// ---------- Comparaison ----------
const CMP = [["mois", "Ce mois-ci et le mois dernier"], ["30", "30 derniers jours et les 30 d'avant"], ["90", "3 derniers mois et les 3 d'avant"], ["perso", "Choisir les dates"]];
// Le mois en cours est comparé aux mêmes jours du mois dernier, sinon il paraîtrait toujours en retard.
function cmpRanges() {
  const b = today();
  if (G.cmp === "perso" && G.cr) return G.cr;
  if (G.cmp === "mois") { const d = parseDay(b), y = d.getFullYear(), m = d.getMonth(), last = new Date(y, m, 0).getDate(); return [[today(new Date(y, m - 1, 1)), today(new Date(y, m - 1, Math.min(d.getDate(), last)))], [today(new Date(y, m, 1)), b]]; }
  const n = G.cmp === "90" ? 90 : 30; return [[addD(b, 1 - 2 * n), addD(b, -n)], [addD(b, 1 - n), b]];
}
const dShort = d => parseDay(d).toLocaleDateString(LOC(), {day: "numeric", month: "short", ...(d.slice(0, 4) !== today().slice(0, 4) ? {year: "2-digit"} : {})});
function cmpHtml() {
  const [A, Z] = cmpRanges(), ok = A[0] <= A[1] && Z[0] <= Z[1], rows = [];
  const add = (n, fn, f, d) => { const a = fn(A), z = fn(Z); if (a == null && z == null) return; rows.push(`<tr><th scope="row">${esc(n)}</th><td>${a == null ? "—" : bdi(f(a))}</td><td><b>${z == null ? "—" : bdi(f(z))}</b></td><td class="pgd">${a == null || z == null ? "" : d === "%" ? (a ? pct(a, z) : "") : d(z - a)}</td></tr>`); };
  if (ok) {
    const moy = r => { const n = seancesIn(r).length; return n ? volIn(r) / n : null; }, body = r => { const l = S.poids.filter(p => inR(p.date, r)); return l.length ? avg(l.map(p => +p.kg)) : null; };
    const sc = (n, u) => sgn(n, u);
    add(T("Séances"), r => seancesIn(r).length, String, d => sc(d, ""));
    add(T("Régularité"), regul, v => `<span dir="ltr">${v} %</span>`, d => sc(d, " pts"));
    add(T("Séries"), setsIn, String, "%"); add(T("Volume total"), volIn, TN, "%"); add(T("Volume par séance"), moy, W, "%");
    add(T("Poids moyen"), r => { const v = body(r); return v == null ? null : r1(toU(v)); }, v => fmtNum(v) + KG, d => sc(d, KG));
    add(T("Tour de taille"), r => mesList("taille").filter(m => inR(m.date, r)).at(-1)?.v, v => fmtNum(v) + CM, d => sc(d, CM));
    for (const id of dash()) { const x = serie(id); add(name(id), r => { const l = x.l.filter(p => inR(p.date, r)).map(p => p.v); return l.length ? Math.max(...l) : null; }, x.pdc ? v => F("{0} reps", v) : W, "%"); }
  }
  const di = (k, v) => `<input class="f" type="date" data-pgi="cr" data-v="${k}" value="${v}" max="${today()}" aria-label="${T(k[0] === "0" ? "Avant" : "Maintenant")}, ${T(k[1] === "0" ? "début" : "fin")}">`;
  return `<section class="wrap sec"><h2>${T("Comparer deux périodes")}</h2><select class="f" data-pgi="cmp" style="max-width:420px" aria-label="${T("Comparer deux périodes")}">${CMP.map(([k, l]) => `<option value="${k}" ${k === G.cmp ? "selected" : ""}>${T(l)}</option>`).join("")}</select>
   ${G.cmp === "perso" ? `<div class="pgdates"><b>${T("Avant")}</b><span>${di("00", A[0])}${di("01", A[1])}</span><b>${T("Maintenant")}</b><span>${di("10", Z[0])}${di("11", Z[1])}</span></div>` : ""}
   ${ok ? `<div class="card pgtblw"><table class="pgtbl"><thead><tr><td></td><th scope="col">${T("Avant")}<br><small>${esc(dShort(A[0]))} – ${esc(dShort(A[1]))}</small></th><th scope="col">${T("Maintenant")}<br><small>${esc(dShort(Z[0]))} – ${esc(dShort(Z[1]))}</small></th><th scope="col">${T("Écart")}</th></tr></thead><tbody>${rows.join("")}</tbody></table></div><p class="note">${T("Pour chaque exercice : la charge la plus lourde de la période.")}</p>` : `<div class="empty">${T("La date de début doit être avant la date de fin.")}</div>`}</section>`;
}

// ---------- Onglets ----------
function resume() {
  const r = range(), {wk, l} = buckets(r);
  CH.freq = box => bars(box, {data: l.map(b => ({...b, v: seancesIn(b.r).length})), f: v => F(v > 1 ? "{0} séances" : "{0} séance", v), ref: wk ? {v: objSem()} : null});
  return (S.seances.length ? `<section class="wrap sec"><h2>${T(wk ? "Séances par semaine" : "Séances par mois")}</h2><div class="card">${wk ? legend(T("Objectif"), "var(--ok)", 1) : ""}${chartBox("freq", T(wk ? "Séances par semaine" : "Séances par mois"))}</div></section>`
    : `<section class="wrap sec"><div class="empty">${T("Termine ta première séance pour voir tes courbes de progression.")}</div></section>`) + (S.seances.length || S.poids.length ? cmpHtml() : "");
}
const none = `<p class="mute small">${T("Rien sur cette période. Choisis une période plus longue.")}</p>`;
function corps() {
  const r = range(), all = S.poids.map(p => ({date: p.date, v: toU(+p.kg)})), cib = prof().poidsCible, inP = all.filter(p => inR(p.date, r)); let l = inP;
  if (G.poidsM === "sem") { const w = {}; l.forEach(p => { const k = today(weekStart(parseDay(p.date))); (w[k] = w[k] || []).push(p.v); }); l = Object.keys(w).sort().map(k => ({date: k, v: avg(w[k])})); }
  CH.poids = box => lines(box, {series: [{l, col: "var(--acc2)"}], ref: cib ? {v: toU(cib)} : null, f: v => fmtNum(v) + KG});
  const M = mesures(), ml = mesList(G.mes).filter(m => inR(m.date, r));
  CH.mes = box => lines(box, {series: [{l: ml, col: "var(--acc2)"}], f: v => fmtNum(v) + CM});
  const seg = (act, opts, cur) => `<div class="seg">${opts.map(([k, n]) => `<button class="chip ${k === cur ? "on" : ""}" data-pg="${act}" data-v="${k}" aria-pressed="${k === cur}">${T(n)}</button>`).join("")}</div>`;
  return `<section class="wrap sec" id="pgPoids"><h2>${T("Poids de corps")}</h2>
    <form class="pgform" id="poidsF"><input class="f" id="poidsKg" inputmode="decimal" placeholder="${UT("Ton poids (kg)")}" aria-label="${UT("Ton poids (kg)")}"><input class="f" id="poidsD" type="date" value="${today()}" max="${today()}" aria-label="${T("Date")}"><button class="btn">${T("Ajouter")}</button></form>
    <p class="note">${T("Pèse-toi le matin à jeun, chaque jour ou une fois par semaine. La moyenne par semaine lisse les variations d'eau.")}</p>
    ${S.poids.length ? `<div class="card">${seg("poidsm", [["jour", "Chaque pesée"], ["sem", "Moyenne par semaine"]], G.poidsM)}<div class="row" style="margin-top:8px">${legend(T("Poids") + " (" + UN + ")", "var(--acc2)")}${cib ? legend(T("Poids visé"), "var(--ok)", 1) : ""}</div>${l.length ? chartBox("poids", T("Courbe de poids")) : none}</div>
    <details class="hist" style="margin-top:10px"><summary><b>${T("Toutes mes pesées")}</b><span class="tag">${S.poids.length}</span></summary><div class="row">${[...S.poids].reverse().map(p => `<span class="chip">${esc(fmtDate(p.date))} · ${bdi(W(p.kg))} <button class="x" style="height:34px;width:30px" data-delpoids="${esc(p.id)}" aria-label="${T("Supprimer")}">×</button></span>`).join("")}</div></details>` : `<div class="empty">${T("Note ton poids pour voir ta courbe.")}</div>`}</section>
   <section class="wrap sec" id="pgMes"><div class="row pghd"><h2>${T("Mensurations")}</h2><button class="btn sm" data-pg="mes">${T("+ Noter")}</button></div>
    ${M.length ? `<div class="card pgtblw"><table class="pgtbl"><thead><tr><td></td><th scope="col">${T("Début")}</th><th scope="col">${T("Dernière")}</th><th scope="col">${T("Écart")}</th></tr></thead><tbody>${Object.keys(MES).map(k => { const s = span(mesList(k), r); return s ? `<tr><th scope="row">${T(MES[k])}</th><td>${s.a ? bdi(fmtNum(s.a.v) + CM) : "—"}</td><td><b>${bdi(fmtNum(s.b.v) + CM)}</b></td><td class="pgd">${s.a ? sgn(s.b.v - s.a.v, CM) : ""}</td></tr>` : ""; }).join("")}</tbody></table>${M.some(m => inR(m.date, r)) ? "" : none}</div>
    <div class="card" style="margin-top:12px">${seg("mesk", Object.entries(MES), G.mes)}<div style="margin-top:8px">${legend(T(MES[G.mes]) + " (cm)", "var(--acc2)")}</div>${ml.length ? chartBox("mes", T(MES[G.mes])) : `<p class="mute small">${T("Pas de mesure sur cette période.")}</p>`}</div>
    <details class="hist" style="margin-top:10px"><summary><b>${T("Toutes mes mesures")}</b><span class="tag">${M.length}</span></summary><div class="list">${[...M].reverse().map(m => `<button class="pgm" data-pg="mes" data-v="${esc(m.id)}"><b>${esc(fmtDate(m.date))}</b><span class="mute small">${Object.keys(MES).filter(k => m[k]).map(k => T(MES[k]) + " " + bdi(fmtNum(m[k]) + CM)).join(" · ")}</span></button>`).join("")}</div></details>` : `<div class="empty">${T("Note ton tour de taille, tes bras, ta poitrine, tes hanches et tes cuisses, une fois toutes les 2 à 4 semaines.")}</div>`}</section>
   ${photosHtml()}`;
}
function perf() {
  const {n, ids} = practiced(); if (!ids.length) return `<section class="wrap sec"><div class="empty">${T("Termine ta première séance pour voir tes courbes de progression.")}</div></section>` + (extra?.() || "");
  if (!ids.includes(S.progEx)) S.progEx = dash()[0];
  const r = range(), {wk, l} = buckets(r), k = v => toU(v) / 1000, x = serie(S.progEx), all = histOf(S.progEx), h = x.h.filter(y => inR(y.date, r)), rec = recOf(S.progEx);
  CH.vol = box => bars(box, {data: l.map(b => ({...b, v: k(volIn(b.r))})), f: v => fmtNum(v) + (UL ? " k lb" : " " + T("t"))});
  const pts = f => h.map(y => ({date: y.date, v: f(y)}));
  CH.ex = box => lines(box, G.exM === "vol" && !x.pdc ? {series: [{l: pts(y => toU(y.vol)), col: "var(--acc2)"}], f: v => Math.round(v).toLocaleString(LOC()) + KG}
    : x.pdc ? {series: [{l: pts(y => y.reps), col: "var(--acc2)"}], f: v => F("{0} reps", v)}
    : {series: [{l: pts(y => toU(y.best)), col: "var(--acc2)", n: T("Charge max")}, {l: pts(y => toU(y.rm)), col: "var(--mute)", n: T("1RM estimé")}], f: v => fmtNum(v) + KG});
  const s = span(x.l, r);
  return `<section class="wrap sec" id="pgEx"><h2>${T("Évolution des charges")}</h2><select class="f" id="progSel" style="max-width:420px" aria-label="${T("Exercice")}">${ids.map(id => `<option value="${esc(id)}" ${id === S.progEx ? "selected" : ""}>${esc(name(id))} (${n[id]})</option>`).join("")}</select>
    <div class="kpis"><div><b>${T("Sur la période")}</b>${s ? (s.a ? `${bdi(x.pdc ? s.a.v : W(s.a.v))} ${FL} ` : "") + `<span class="pr">${bdi(x.pdc ? F("{0} reps", s.b.v) : W(s.b.v))}</span>${s.a ? " (" + pct(s.a.v, s.b.v) + ")" : ""}` : "—"}</div><div><b>${T("Mon record")}</b><span class="pr">${bdi(esc(rec.txt))}</span></div><div><b>${T("Dernière séance")}</b>${bdi(esc(setsTxt(all[0].sets)))}</div></div>
    <div class="card">${x.pdc ? legend(T("Répétitions max par séance"), "var(--acc2)") : `<div class="seg" style="margin-bottom:8px">${[["charge", "Charge"], ["vol", "Volume"]].map(([a, b]) => `<button class="chip ${G.exM === a ? "on" : ""}" data-pg="exm" data-v="${a}" aria-pressed="${G.exM === a}">${T(b)}</button>`).join("")}</div><div class="row">${G.exM === "vol" ? legend(F("Volume par séance ({0})", UN), "var(--acc2)") : legend(T("Charge max") + " (" + UN + ")", "var(--acc2)") + legend(T("1RM estimé"), "var(--mute)")}</div>`}${h.length ? chartBox("ex", name(S.progEx)) : none}</div>
    <details class="hist" style="margin-top:10px"><summary><b>${T("Historique de l'exercice")}</b><span class="tag">${all.length}</span></summary>${all.slice(0, 60).map(y => `<p class="small"><b>${esc(fmtDate(y.date))}</b> ${y.date === rec.date ? `<span class="pr">${T("Record")}</span>` : ""}<br><span class="mute">${bdi(esc(setsTxt(y.sets)))}</span></p>`).join("")}</details></section>
   <section class="wrap sec"><h2>${T("Volume d'entraînement")}</h2><div class="card">${legend(T(wk ? "Par semaine" : "Par mois") + " (" + (UL ? "k lb" : T("t")) + ")", "var(--acc2)")}${chartBox("vol", T("Volume d'entraînement"))}</div><p class="note">${T("Volume = charge × répétitions, additionné sur toutes tes séries validées.")}</p></section>
   ${extra?.() || ""}
   <section class="wrap sec"><h2>${T("Mes records")}</h2><div class="card pgtblw"><table class="pgtbl pgrec"><thead><tr><th scope="col">${T("Exercice")}</th><th scope="col">${T("Meilleure série")}</th></tr></thead><tbody>${ids.map(id => { const q = recOf(id); return `<tr><th scope="row"><a href="#" data-open="${esc(id)}">${esc(name(id))}</a><br><small>${esc(dLong(q.date))}</small></th><td class="pr">${bdi(esc(q.txt))}</td></tr>`; }).join("")}</tbody></table></div></section>`;
}
function historique() {
  return `<section class="wrap sec"><h2>${T("Historique des séances")}</h2>${S.seances.length ? `<p class="mute">${F("{0} séances au total", S.seances.length)} · ${bdi(TN(S.seances.reduce((a, s) => a + volOf(s), 0)))} ${T("soulevées au total")}</p><div class="list">${S.seances.map(s => seanceCard(s)).join("")}</div>` : `<div class="empty">${T("Aucune séance pour le moment.")}</div>`}</section>`;
}
const TABS = {resume: ["Résumé", resume], corps: ["Corps", corps], perf: ["Performances", perf], histo: ["Historique", historique]};
function view() {
  const t = TABS[G.tab] ? G.tab : "resume";
  return `<section class="band pgband"><div class="wrap"><div class="row" style="justify-content:space-between"><h1>${T("Mes progrès")}</h1>${share?.() || ""}</div><div class="chips pgtabs">${Object.entries(TABS).map(([k, [n]]) => `<button class="${k === t ? "on" : ""}" data-pg="tab" data-v="${k}" aria-pressed="${k === t}">${T(n)}</button>`).join("")}</div>
    ${t === "histo" ? "" : perHtml()}${t === "resume" ? boardHtml() + parcours() : ""}</div></section>${TABS[t][1]()}
   ${STANDALONE ? `<section class="wrap sec"><p class="note">${T("Sauvegarde et restauration de tes données :")} <a href="#parametres">${T("Paramètres")}</a></p></section>` : ""}`;
}

// ---------- Événements ----------
const ACT = {
  tab: v => { G.tab = v; render(); scrollTo(0, 0); },
  per: v => { S.prefs.pgP = v; saveLocal(); keepY(render); },
  go: v => { const [tab, ...x] = v.split(":"), id = x.join(":"); G.tab = tab; if (tab === "perf") S.progEx = id; else if (id === "pgMes") G.mes = "taille"; render(); $(tab === "perf" ? "#pgEx" : "#" + id)?.scrollIntoView(); },
  dash: dashSheet,
  dashok: () => { S.prefs.dash = [...document.querySelectorAll("[data-pgi=dash]:checked")].map(x => x.value); saveLocal(); closeSheet(); keepY(render); },
  poidsm: v => { G.poidsM = v; keepY(render); }, mesk: v => { G.mes = v; keepY(render); }, exm: v => { G.exM = v; keepY(render); },
  mes: v => mesSheet(v),
  mesdel: v => { del("mesures", v); closeSheet(); keepY(render); },
  ph: v => { const p = PH.find(x => x.id === v); if (p) openSheet(`<h2 class="ttl">${esc(poseT(p.pose))}</h2><p class="mute">${phCap(p)}</p><img class="pgbig" src="${esc(p.img)}" alt=""><button class="btn ghost wide" data-pg="phdel" data-v="${esc(p.id)}" style="margin-top:12px">${T("Supprimer")}</button>`); },
  phdel: v => confirmBox("Supprimer cette photo ?", async () => { try { await tx("readwrite", s => s.delete(v)); } catch (e) { console.error(e); return toast(T("La photo n'a pas pu être supprimée")); } PH = PH.filter(p => p.id !== v); keepY(render); }, "Supprimer"),
  exp: v => { closeSheet(); exportData(v === "1" ? {photos: PH} : {}); }
};
document.addEventListener("click", ev => { const t = ev.target.closest("[data-pg]"); if (t) ACT[t.dataset.pg]?.(t.dataset.v); });
document.addEventListener("change", ev => {
  const t = ev.target, k = t.dataset.pgi; if (!k) return;
  if (k === "photo") { const f = t.files?.[0]; t.value = ""; if (f) photoSheet(f); return; }
  if (k === "dash") { if (document.querySelectorAll("[data-pgi=dash]:checked").length > 6) { t.checked = false; toast(T("6 exercices maximum")); } return; }
  if (k === "cr") { if (t.value) G.cr[+t.dataset.v[0]][+t.dataset.v[1]] = t.value; return keepY(render); }
  if (k === "cmp") { if (t.value === "perso") G.cr = cmpRanges().map(x => [...x]); G.cmp = t.value; return keepY(render); }
  G[k] = t.value; keepY(render);
});
document.addEventListener("submit", ev => {
  if (ev.target.id === "mesF") { ev.preventDefault(); saveMes(ev.target); }
  if (ev.target.id === "phF") { ev.preventDefault(); savePhoto(); }
});
loadPhotos();
return {view, after, regul, regulJ: j => regul([addD(today(), 1 - j), today()]), askExport, importPhotos, wipe, nPhotos: () => PH.length, photos: () => PH};
};
