// Profil sportif, partage (séance, programme, progrès, avant/après) et confidentialité. app.js fournit l'état et les outils (ctx).
// Aucun serveur : une image ou un lien est préparé sur le téléphone, puis la personne l'envoie elle-même avec la feuille de partage.
// Le contenu d'un lien est après le # : il n'est jamais envoyé au site. Il ne contient ni charges, ni notes, ni données du corps.
// Les boutons de ce fichier portent data-pa="action" (et data-v), les champs data-pai.
window.PARTAGE = ctx => {
const {$, S, T, F, W, TN, LANG, LOC, esc, uid, today, parseDay, fmtNum, prof, put, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, histOf, volOf, BY, MUS, EQ, OBJ, SPLITS, splitItems, nomsDe, STANDALONE, register} = ctx;
const keepY = fn => { const y = scrollY; fn(); scrollTo(0, y); };
const sp = () => S.prefs.sport || {};
const okSets = e => e.sets.filter(x => x.ok && x.reps > 0 && x.t !== "w");
const dLong = d => parseDay(d).toLocaleDateString(LOC(), {day: "numeric", month: "long", year: "numeric"});

// ---------- Confidentialité ----------
// Valeurs de départ : tout ce qui touche au corps est désactivé.
const PRIV = {
  pseudo: [true, "Mon pseudo"], date: [true, "Les dates"], charges: [true, "Mes charges et mes répétitions"],
  objectif: [false, "Mon objectif"], poids: [false, "Mon poids"], mesures: [false, "Mes mensurations"], photos: [false, "Mes photos avant / après"]
};
const priv = k => S.prefs.priv?.[k] ?? PRIV[k][0];
const setPriv = (k, v) => { S.prefs.priv = {...S.prefs.priv, [k]: v}; saveLocal(); };
const mineur = () => +prof().age > 0 && +prof().age < 18;
const photosOk = () => priv("photos") === true && !mineur();
const sw = (attr, k, on, txt, dis) => `<label class="pasw"><span>${T(txt)}</span><input type="checkbox" ${attr}="${k}" ${on ? "checked" : ""} ${dis ? "disabled" : ""}></label>`;

// ---------- Écran Profil ----------
const top3 = () => {
  const n = {}; S.seances.forEach(s => s.exos.forEach(e => { if (okSets(e).length) n[e.id] = (n[e.id] || 0) + 1; }));
  return Object.keys(n).filter(id => histOf(id).length).sort((a, b) => n[b] - n[a]);
};
// Meilleure série : la plus lourde, puis le plus de reps. Au poids du corps : le plus de reps.
const best = sets => sets.reduce((a, x) => (+x.kg || 0) > (+a.kg || 0) || ((+x.kg || 0) === (+a.kg || 0) && +x.reps > +a.reps) ? x : a);
const iso = s => "\u2068" + s + "\u2069", val = s => (LANG === "ar" ? "\u2067" : "\u2068") + s + "\u2069"; // gardent « 80 kg × 8 » et « 73 → 75 » dans le sens de lecture, arabe compris
const setT = x => +x.kg ? iso(W(+x.kg)) + " × " + x.reps : F("{0} reps", x.reps);
const recordOf = id => best(histOf(id).flatMap(h => h.sets));
const initiale = () => ([...(sp().pseudo || "")][0] || "?").toUpperCase();
function view() {
  const p = sp(), pr = prof(), ids = top3().slice(0, 3), last = S.seances[0], split = SPLITS.find(x => x.id === S.prefs.split);
  const act = (a, v, t, d) => `<button class="card pago" data-pa="${a}" data-v="${esc(v)}"><span><b>${T(t)}</b><br><span class="mute small">${d}</span></span><span aria-hidden="true" class="chev">›</span></button>`;
  return `<section class="band"><div class="wrap"><div class="row" style="flex-wrap:nowrap;gap:16px"><span class="paav" aria-hidden="true">${esc(initiale())}</span><div><h1 style="overflow-wrap:anywhere">${esc(p.pseudo || T("Mon profil sportif"))}</h1>${p.bio ? `<p class="mute">${esc(p.bio)}</p>` : ""}</div></div>
    <div class="stats" style="margin-top:18px"><div class="stat"><div class="big">${S.seances.length}</div><div class="mute small">${F("séances au total", S.seances.length)}</div></div>
    <div class="stat"><div class="big">${TN(S.seances.reduce((a, s) => a + volOf(s), 0))}</div><div class="mute small">${T("soulevées au total")}</div></div>
    ${p.depuis ? `<div class="stat"><div class="big">${esc(p.depuis)}</div><div class="mute small">${T("début de la muscu")}</div></div>` : ""}</div>
    ${ids.length ? `<h3 style="margin-top:20px">${T("Mes meilleures séries")}</h3>${ids.map(id => `<div class="parec"><span>${esc(name(id))}</span><b><bdi>${esc(setT(recordOf(id)))}</bdi></b></div>`).join("")}` : ""}</div></section>
  <section class="wrap sec narrow"><h2>${T("Mon profil sportif")}</h2><form id="paF" class="card list">
    <label><b>${T("Pseudo")}</b><input class="f" id="paN" maxlength="24" autocomplete="off" value="${esc(p.pseudo || "")}" placeholder="${T("Évite ton nom complet")}"></label>
    <label><b>${T("Ma phrase (facultatif)")}</b><input class="f" id="paB" maxlength="80" autocomplete="off" value="${esc(p.bio || "")}" placeholder="${T("Ex : objectif 100 kg au développé couché")}"></label>
    <label><b>${T("Année de début de la muscu (facultatif)")}</b><input class="f" id="paD" inputmode="numeric" maxlength="4" value="${esc(p.depuis || "")}" placeholder="2024"></label>
    <button class="btn">${T("Enregistrer")}</button></form></section>
  <section class="wrap sec narrow"><h2>${T("Partager")}</h2><p class="mute small">${T("Tu vois toujours l'image avant de l'envoyer, et tu choisis à qui.")}</p><div class="list">
    ${act("profil", "", "Mon profil", T("Une image avec ton pseudo et tes meilleures séries"))}
    ${last ? act("seance", last.id, "Ma dernière séance", esc(T(last.nom))) : ""}
    ${S.seances.length ? act("progres", "", "Mes progrès", T("Une image sur la période de ton choix")) : ""}
    ${split ? act("split", split.id, "Mon split complet", esc(T(split.nom)) + " · " + T("un lien à ouvrir dans l'app")) : ""}
    ${act("avap", "", "Mon avant / après", T(photosOk() ? "Tu confirmes à chaque partage" : "Bloqué par tes réglages de confidentialité"))}
    ${act("recevoir", "", "Recevoir un programme", T("Colle le lien envoyé par un ami"))}</div></section>
  <section class="wrap sec narrow" id="paPriv"><h2>${T("Confidentialité")}</h2><div class="card"><p class="small" style="margin-top:0">${T("Ce qui est coché d'avance quand tu partages. Tu peux toujours changer avant d'envoyer.")}</p>
    ${Object.entries(PRIV).map(([k, [, t]]) => sw("data-pai", k, k === "photos" ? photosOk() : priv(k), t, k === "photos" && mineur())).join("")}
    ${mineur() ? `<p class="note">${T("Le partage de photos du corps est réservé aux adultes.")}</p>` : ""}</div>
    <div class="card soft"><b>${T("Ce que l'app fait de tes données")}</b><ul class="ticks" style="margin-bottom:0"><li>${T("Rien n'est envoyé tout seul : tes données restent sur ce téléphone.")}</li><li>${T("Tes notes, ton âge, ta taille, ton sommeil, ta fatigue et tes douleurs ne sont jamais mis dans un partage.")}</li><li>${T("Un lien de programme contient les exercices, pas tes charges.")}</li><li>${T("Une fois envoyée, une image ne peut plus être reprise : la personne peut la garder ou la transférer.")}</li></ul></div></section>`;
}
function saveProfil() {
  const y = $("#paD").value.trim(), now = new Date().getFullYear();
  if (y && !(/^\d{4}$/.test(y) && +y >= 1950 && +y <= now)) { toast(F("Indique une année entre 1950 et {0}", now)); return $("#paD").focus(); }
  S.prefs.sport = {pseudo: $("#paN").value.trim(), bio: $("#paB").value.trim(), depuis: y ? +y : null};
  saveLocal(); keepY(render); toast(T("Profil enregistré"));
}
const settings = () => `<div class="card set"><h3>${T("Profil sportif et confidentialité")}</h3><p class="small">${T("Ton pseudo, tes partages et ce que les autres peuvent voir.")}</p><a class="btn sm" href="#profil">${T("Ouvrir mon profil")}</a></div>`;
const btn = (a, v, cls = "btn sm ghost", t = "Partager") => `<button class="${cls}" data-pa="${a}" data-v="${esc(v)}">${T(t)}</button>`;

// ---------- Images (1080 × 1350) ----------
const CW = 1080, CH = 1350, M = 72, AR = LANG === "ar";
// Couleur choisie dans Paramètres.
const teinte = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const FT = (px, w = 700, cond = true) => `${w} ${px}px ${cond ? 'Lexend, ' : ""}${AR ? "Cairo, " : ""}Lexend, Cairo, sans-serif`;
const fontsReady = () => Promise.all([FT(80), FT(30, 600, false), FT(30, 400, false)].map(f => document.fonts.load(f, AR ? "Aمرحبا" : "Aé"))).catch(() => {});
function canvas() {
  const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d");
  g.direction = AR ? "rtl" : "ltr"; g.fillStyle = "#101112"; g.fillRect(0, 0, CW, CH); g.fillStyle = teinte("--acc"); g.fillRect(0, 0, CW, 14);
  // Logo (mêmes tracés que marque/logo.svg) et nom de l'app, en bas.
  g.save(); g.translate(AR ? CW - M - 66 : M, CH - 88); g.scale(.087, .087); g.translate(-247, -389);
  const deg = (x1, y1, x2, y2, ...s) => { const d = g.createLinearGradient(x1, y1, x2, y2); s.forEach(([o, c]) => d.addColorStop(o, c)); return d; };
  for (const [f, d] of [[deg(330, 456, 290, 849, [0, "#f4f4f4"], [1, "#a9a9a9"]), "M319 456 424 569 415 566 379 752 247 849z"], ["#acf735", "M415 562 431 571 701 848 676 846z"],
    [deg(500, 380, 680, 850, [0, "#fafafa"], [.55, "#a6a6a6"], [.72, "#94d42c"], [1, "#b2fa3a"]), "M331 389 450 389 899 848 752 848z"],
    [deg(985, 389, 925, 846, [0, "#c6ff66"], [.3, "#b0f838"], [1, "#6b9a18"]), "M932 389 1005 389 955 846 863 741 887 541 739 664 681 606z"]]) { g.fillStyle = f; g.fill(new Path2D(d)); }
  g.restore(); g.fillStyle = "#ffffff";
  g.font = FT(40); txt(g, "Musclario", 82, CH - 54, {start: true});
  return [c, g];
}
// x compté depuis le bord de départ de la langue (gauche en français, droite en arabe).
function txt(g, s, x, y, {end, max, color, start} = {}) {
  s = String(s); if (color) g.fillStyle = color; g.textAlign = end ? "end" : "start";
  const px = start ? x + M - 0 : end ? CW - x : x;
  if (max && g.measureText(s).width > max) { const l = [...s]; while (l.length > 1 && g.measureText(l.join("") + "…").width > max) l.pop(); s = l.join("").trimEnd() + "…"; }
  g.fillText(s, AR ? CW - px : px, y); return g.measureText(s).width;
}
// Titre qui rétrécit puis se coupe.
function titre(g, s, y, px = AR ? 84 : 104) { if (AR) y -= 14; s = iso(s); while (px > 60) { g.font = FT(px); if (g.measureText(s).width <= CW - 2 * M) break; px -= 6; } g.font = FT(px); txt(g, s, M, y, {max: CW - 2 * M, color: "#ffffff"}); }
function stats(g, l, y) {
  const w = (CW - 2 * M - 24 * (l.length - 1)) / l.length;
  l.forEach(([v, n], i) => { const x = M + i * (w + 24); g.fillStyle = "#1f2223"; g.beginPath(); const rx = AR ? CW - x - w : x; g.roundRect ? g.roundRect(rx, y, w, 170, 24) : g.rect(rx, y, w, 170); g.fill();
    let px = 76; g.font = FT(px); while (px > 40 && g.measureText(v).width > w - 48) { px -= 4; g.font = FT(px); } txt(g, iso(v), x + 24, y + 86, {color: "#fff"});
    g.font = FT(28, 400, false); txt(g, n, x + 24, y + 138, {color: "#adb2ae", max: w - 48}); });
}
function rows(g, l, y, h) {
  l.forEach(([a, b, c], i) => { const yy = y + i * h;
    if (i) { g.fillStyle = "#2c2f30"; g.fillRect(M, yy - h * .62, CW - 2 * M, 2); }
    g.font = FT(38, 700, false); const wb = b ? txt(g, val(b), M, yy, {end: true, color: "#fff"}) : 0; let wc = 0;
    if (c) { g.font = FT(30, 700, false); wc = txt(g, c, M + wb + 18, yy, {end: true, color: teinte("--accn")}) + 18; }
    g.font = FT(36, 600, false); txt(g, iso(a), M, yy, {max: CW - 2 * M - wb - wc - 28, color: "#e6e8e6"}); });
}
const sous = (g, s, y) => { g.font = FT(36, 400, false); txt(g, s, M, y, {color: "#adb2ae", max: CW - 2 * M}); };
const signature = (g, o, y) => { if (o.pseudo && sp().pseudo) { g.font = FT(36, 700, false); txt(g, iso(sp().pseudo), M, y, {color: teinte("--accn"), max: CW - 2 * M}); } };

// Record : la meilleure série de la séance bat toutes les séances d'avant.
function isRec(e, s) { const old = histOf(e.id).filter(h => h.date < s.date).flatMap(h => h.sets), l = okSets(e); if (!old.length || !l.length) return false; const a = best(l), b = best(old); return (+a.kg || 0) > (+b.kg || 0) || ((+a.kg || 0) === (+b.kg || 0) && +a.reps > +b.reps); }
const DRAW = {
  seance(g, o, s) {
    const l = s.exos.filter(e => okSets(e).length), n = l.reduce((a, e) => a + okSets(e).length, 0), min = s.fin && s.debut ? Math.round((s.fin - s.debut) / 60000) : 0;
    signature(g, o, 110); titre(g, T(s.nom), 215); sous(g, [o.date ? dLong(s.date) : "", min > 0 && min < 240 ? F("{0} min", min) : ""].filter(Boolean).join(" · "), 275);
    stats(g, [[String(l.length), T("exercices")], [String(n), T("séries")], ...(o.charges ? [[TN(volOf(s)), T("volume soulevé")]] : [])], 325);
    const max = l.length > 8 ? 7 : 8, h = 80;
    rows(g, l.slice(0, max).map(e => [name(e.id), o.charges ? setT(best(okSets(e))) : F(okSets(e).length > 1 ? "{0} séries" : "{0} série", okSets(e).length), o.charges && isRec(e, s) ? T("Record") : ""]), 580, h);
    if (l.length > max) sous(g, F("+ {0} autres exercices", l.length - max), 580 + max * h);
  },
  profil(g, o) {
    const p = sp(), ids = o.charges ? top3().slice(0, 5) : [];
    g.fillStyle = teinte("--acc"); const ax = AR ? CW - M - 80 : M + 80; g.beginPath(); g.arc(ax, 180, 80, 0, 7); g.fill();
    g.font = FT(96); g.fillStyle = teinte("--onacc"); g.textAlign = "center"; g.fillText(o.pseudo ? initiale() : "★", ax, 213);
    titre(g, o.pseudo && p.pseudo ? p.pseudo : T("Mon profil sportif"), 370); if (p.bio) sous(g, iso(p.bio), 430);
    const inf = [o.objectif && OBJ[prof().objectif] ? T("Objectif :") + " " + T(OBJ[prof().objectif].nom) : "", prof().niveau ? T(prof().niveau) : ""].filter(Boolean).join(" · "); if (inf) sous(g, inf, p.bio ? 485 : 430);
    stats(g, [[String(S.seances.length), F("séances au total", S.seances.length)], ...(o.charges ? [[TN(S.seances.reduce((a, s) => a + volOf(s), 0)), T("soulevées au total")]] : []), ...(p.depuis ? [[String(p.depuis), T("début de la muscu")]] : [])], 530);
    if (ids.length) { g.font = FT(52); txt(g, T("Mes meilleures séries"), M, 790, {color: "#ffffff"}); rows(g, ids.map(id => [name(id), setT(recordOf(id))]), 865, 80); }
  },
  progres(g, o) {
    const [a, b] = periode(), inP = d => d >= a && d <= b, l = S.seances.filter(s => inP(s.date)), r = [], fl = AR ? " ← " : " → ";
    const ec = (x, y, u) => { const d = Math.round((y - x) * 10) / 10; return (d > 0 ? "+" : d < 0 ? "−" : "") + fmtNum(Math.abs(d)) + u; };
    if (o.poids) { const p = S.poids.filter(x => inP(x.date)); if (p.length) r.push([T("Poids"), (p.length > 1 ? iso(W(+p[0].kg)) + fl : "") + iso(W(+p.at(-1).kg))]); }
    if (o.mesures) for (const [k, n] of Object.entries(MES)) { const p = (S.mesures || []).filter(x => x[k] > 0 && inP(x.date)).sort((x, y) => x.date.localeCompare(y.date)); if (p.length && r.length < 4) r.push([T(n), (p.length > 1 ? fmtNum(p[0][k]) + fl : "") + iso(fmtNum(p.at(-1)[k]) + " cm")]); }
    for (const id of top3()) { if (r.length >= 7) break; const h = histOf(id).filter(x => inP(x.date) && !x.dl).reverse(); if (h.length < 2) continue;
      const pdc = h.every(x => !x.best), v = x => pdc ? x.reps : x.best, x = v(h[0]), y = v(h.at(-1)); if (!x || !y) continue;
      const pc = ec(0, (y - x) / x * 100, " %"); r.push(o.charges ? [name(id), pdc ? x + fl + F("{0} reps", y) : iso(W(x)) + fl + iso(W(y))] : [name(id), pc]); }
    signature(g, o, 110); titre(g, T("Mes progrès"), 215); sous(g, o.date ? dLong(l.length && a < l.at(-1).date ? l.at(-1).date : a) + " – " + dLong(b) : T(PER.find(p => p[0] === SH.per)[1]), 275);
    stats(g, [[String(l.length), T("séances")], ...(o.charges ? [[TN(l.reduce((x, s) => x + volOf(s), 0)), T("volume soulevé")]] : [])], 325);
    if (r.length) rows(g, r, 590, 92); else sous(g, T("Pas encore assez de séances sur cette période."), 590);
  },
  async avap(g, o) {
    const A = SH.ph.find(p => p.id === SH.a), B = SH.ph.find(p => p.id === SH.b), w = (CW - 2 * M - 24) / 2, h = 830, y = 265;
    signature(g, o, 110); titre(g, T("Avant / après"), 215);
    for (const [i, p] of [A, B].entries()) {
      const im = new Image(); im.src = p.img; await im.decode();
      const x = AR ? CW - M - w - i * (w + 24) : M + i * (w + 24), k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); g.restore();
      // Bande pleine, pas un flou : un flou peut parfois être inversé.
      if (SH.cache) { g.fillStyle = "#1f2223"; g.fillRect(x, y, w, h * SH.cache / 100); }
      const kg = o.poids && S.poids.filter(q => Math.abs(parseDay(q.date) - parseDay(p.date)) <= 7 * 864e5).at(-1)?.kg;
      const cx = M + i * (w + 24); g.font = FT(44); txt(g, T(i ? "Après" : "Avant"), cx, y + h + 60, {color: teinte("--accn")});
      g.font = FT(30, 400, false); txt(g, [o.date ? dLong(p.date) : "", kg ? W(kg) : ""].filter(Boolean).map(iso).join(" · "), cx, y + h + 106, {color: "#adb2ae", max: w});
    }
  }
};
const MES = {taille: "Tour de taille", bras: "Bras", poitrine: "Poitrine", hanches: "Hanches", cuisses: "Cuisses"};
const PER = [["30", "30 jours"], ["90", "3 mois"], ["365", "1 an"], ["tout", "Tout"]];
function periode() { const b = today(); if (SH.per === "tout") return ["0000-01-01", b]; const d = parseDay(b); d.setDate(d.getDate() + 1 - SH.per); return [today(d), b]; }

// ---------- Feuille de partage d'une image ----------
let SH = null, seq = 0;
const TITRES = {seance: "Partager ma séance", profil: "Partager mon profil", progres: "Partager mes progrès", avap: "Partager mon avant / après"};
const CHAMPS = {seance: ["pseudo", "date", "charges"], profil: ["pseudo", "charges", "objectif"], progres: ["pseudo", "date", "charges", "poids", "mesures"], avap: ["pseudo", "date", "poids"]};
const dispo = k => k === "pseudo" ? !!sp().pseudo : k === "poids" ? S.poids.length > 0 : k === "mesures" ? S.mesures?.length > 0 : k === "objectif" ? !!OBJ[prof().objectif] : true;
function openShare(type, extra = {}) {
  const ks = CHAMPS[type].filter(dispo);
  SH = {type, per: "90", o: Object.fromEntries(ks.map(k => [k, priv(k)])), ...extra};
  const sel = (k, t) => `<label><b>${T(t)}</b><select class="f" data-pasel="${k}">${SH.ph.map(p => `<option value="${esc(p.id)}" ${p.id === SH[k] ? "selected" : ""}>${esc(dLong(p.date))} · ${esc(T("pose:" + p.pose).replace("pose:", ""))}</option>`).join("")}</select></label>`;
  openSheet(`<h2 class="ttl">${T(TITRES[type])}</h2><div class="paimg" id="paImg" aria-live="polite"><p class="mute">${T("Préparation de l'image…")}</p></div>
   ${type === "progres" ? `<div class="seg">${PER.map(([k, t]) => `<button class="chip ${k === SH.per ? "on" : ""}" data-pa="per" data-v="${k}" aria-pressed="${k === SH.per}">${T(t)}</button>`).join("")}</div>` : ""}
   ${type === "avap" ? `<div class="paduo">${sel("a", "Avant")}${sel("b", "Après")}</div><label style="display:block;margin-top:12px"><b>${T("Cacher le haut des photos (visage)")}</b><input type="range" min="0" max="50" step="5" value="${SH.cache}" data-pasel="cache" style="width:100%;min-height:44px;accent-color:var(--acc2)"></label>` : ""}
   <div class="card" style="margin:12px 0"><b>${T("Montrer dans l'image")}</b>${ks.map(k => sw("data-paopt", k, SH.o[k], PRIV[k][1])).join("")}${sp().pseudo ? "" : `<p class="note">${T("Ajoute un pseudo dans ton profil pour signer tes images.")}</p>`}</div>
   ${type === "avap" ? `<label class="pasw paok"><span>${T("C'est moi sur ces photos, j'ai 18 ans ou plus et je veux les partager.")}</span><input type="checkbox" id="paOk"></label>` : ""}
   <div class="list"><button class="btn wide" data-pa="envoyer" id="paGo" disabled>${T(canFiles() ? "Partager l'image" : "Enregistrer l'image")}</button>
   ${type === "seance" ? btn("lienseance", SH.s.id, "btn ghost wide", "Envoyer la séance en lien, sans mes charges") : ""}</div>`);
  draw();
}
const canFiles = () => { try { return !!navigator.canShare?.({files: [new File([""], "a.png", {type: "image/png"})]}); } catch { return false; } };
const ready = () => { const b = $("#paGo"); if (b) b.disabled = !SH?.file || (SH.type === "avap" && !$("#paOk")?.checked); };
// L'image est prête avant l'appui : Safari n'ouvre la feuille de partage que si rien n'est à attendre.
async function draw() {
  const n = ++seq, h = SH; h.file = null; ready();
  try {
    await fontsReady(); const [c, g] = canvas(); await DRAW[h.type](g, h.o, h.s);
    const b = await new Promise((ok, ko) => c.toBlob(x => x ? ok(x) : ko(new Error("toBlob")), h.type === "avap" ? "image/jpeg" : "image/png", .9));
    if (n !== seq || h !== SH || !$("#paImg")) return;
    h.file = new File([b], "musclario-" + h.type + (h.type === "avap" ? ".jpg" : ".png"), {type: b.type});
    if (h.url) URL.revokeObjectURL(h.url); h.url = URL.createObjectURL(b);
    $("#paImg").innerHTML = `<img src="${h.url}" alt="${T("Aperçu de l'image à partager")}">`; ready();
  } catch (e) { console.error(e); if (n === seq && $("#paImg")) $("#paImg").innerHTML = `<p>${T("L'image n'a pas pu être créée.")}</p>`; }
}
async function envoyer() {
  const f = SH?.file; if (!f || (SH.type === "avap" && (!photosOk() || !$("#paOk")?.checked))) return;
  if (canFiles()) { try { await navigator.share({files: [f]}); } catch (e) { if (e.name !== "AbortError") telecharger(f); } return; }
  telecharger(f);
}
function telecharger(f) { const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); toast(T("Image enregistrée")); }

// ---------- Avant / après ----------
// Même base que l'écran Progrès (cm-photos), en lecture seule ; créée à l'identique si elle n'existe pas encore.
const photos = () => new Promise((ok, ko) => { const r = indexedDB.open("cm-photos", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos", {keyPath: "id"}); r.onerror = () => ko(r.error);
  r.onsuccess = () => { const db = r.result, q = db.transaction("photos").objectStore("photos").getAll(); q.onsuccess = () => { db.close(); ok(q.result.sort((a, b) => a.date.localeCompare(b.date))); }; q.onerror = () => { db.close(); ko(q.error); }; }; });
async function avap() {
  if (mineur()) return toast(T("Le partage de photos du corps est réservé aux adultes."));
  if (!photosOk()) return openSheet(`<h2 class="ttl">${T("Photos avant / après")}</h2><p>${T("Le partage de tes photos est bloqué. C'est le réglage de départ, pour éviter tout partage par erreur.")}</p><p class="small mute">${T("Si tu l'autorises, rien n'est envoyé : tu choisiras les photos et tu confirmeras à chaque partage.")}</p><div class="list"><button class="btn wide" data-pa="autoriser">${T("Autoriser le partage de photos")}</button><button class="btn ghost wide" data-close>${T("Garder bloqué")}</button></div>`);
  let l = []; try { l = await photos(); } catch (e) { console.error(e); }
  if (l.length < 2) { closeSheet(); return toast(T("Ajoute d'abord deux photos dans Progrès › Corps")); }
  const b = l.at(-1), a = l.find(p => p.pose === b.pose && p !== b) || l[0];
  openShare("avap", {ph: l, a: a.id, b: b.id, cache: 25});
}

// ---------- Liens de programme ----------
// #p=<JSON en base64url> : [version, titre, auteur, [[nom, [[code, cible, options]…]]…]].
// code = empreinte courte de l'identifiant ; un exercice perso est décrit en clair : ["=nom", muscle, matériel, type].
const code = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => new TextDecoder("utf-8", {fatal: true}).decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const pack = ([id, c, op]) => { const {s, ...o} = op || {}; // s : charges de la personne, jamais partagées
  const e = BY[id], k = e?.perso ? ["=" + e.n, e.p[0], e.q, e.m] : code(id); return o && Object.keys(o).length ? [k, c, o] : [k, c]; };
const lien = (titre, l, qui) => (STANDALONE ? location.origin + location.pathname : "https://yassiouta.github.io/carnet-muscu/") + "#p=" + b64(JSON.stringify([1, titre, qui ? sp().pseudo || "" : "", l.map(([n, it]) => [n, it.filter(x => BY[x[0]]).map(pack)])]));
const clean = (s, n) => typeof s === "string" ? s.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n) : "";
// Le lien vient de quelqu'un d'autre : tout est vérifié, et ce qui est inconnu est ignoré.
function lire(texte) {
  const m = String(texte).match(/(?:#|^|\s)p=([A-Za-z0-9_-]+)/); if (!m || m[1].length > 30000) return null;
  let d; try { d = JSON.parse(unb64(m[1])); } catch { return null; }
  if (!Array.isArray(d) || d[0] !== 1 || !Array.isArray(d[3])) return null;
  const IDS = {}; for (const id in BY) if (!BY[id].perso) IDS[code(id)] = id;
  let perdu = 0; const own = (o, k) => typeof k === "string" && Object.hasOwn(o, k);
  const l = d[3].slice(0, 10).filter(Array.isArray).map(([n, it]) => ({nom: clean(n, 60) || T("Mon programme"), exos: (Array.isArray(it) ? it : []).slice(0, 40).map(x => {
    if (!Array.isArray(x)) { perdu++; return null; }
    const [k, c, o] = x, cible = clean(c, 20).replace(/["'&]/g, "") || "3×10", op = {}; let ex = null;
    if (own(IDS, k)) ex = {id: IDS[k]};
    else if (S.exos && Array.isArray(k) && typeof k[0] === "string" && k[0][0] === "=" && own(MUS, k[1])) { const n = clean(k[0].slice(1), 80); if (n) ex = {neuf: {n, p: [k[1]], q: own(EQ, k[2]) ? k[2] : "other", m: k[3] === "compound" ? "compound" : "isolation"}}; }
    if (!ex) { perdu++; return null; }
    for (const z of ["w", "d"]) if (Number.isInteger(o?.[z]) && o[z] > 0 && o[z] <= 3) op[z] = o[z]; if (o?.ss) op.ss = 1;
    return {...ex, cible, op};
  }).filter(Boolean)})).filter(s => s.exos.length);
  return l.length ? {titre: clean(d[1], 60), qui: clean(d[2], 24), l, perdu} : null;
}
let RX = null;
function recu(texte) {
  RX = lire(texte); if (!RX) { toast(T("Ce lien n'est pas un programme valide")); return false; }
  const safari = STANDALONE && !navigator.standalone && /iPhone|iPad/.test(navigator.userAgent);
  openSheet(`<h2 class="ttl">${esc(RX.titre || RX.l[0].nom)}</h2><p class="mute">${RX.qui ? F("Programme envoyé par {0}", `<b><bdi>${esc(RX.qui)}</bdi></b>`) : T("Programme reçu")}</p>
   ${RX.l.map(s => `<div class="card" style="margin-top:10px">${RX.l.length > 1 ? `<h3>${esc(s.nom)}</h3>` : ""}${s.exos.map(x => `<div class="parec"><span>${esc(x.id ? name(x.id) : x.neuf.n)}${x.op.ss ? ` <span class="tag">${T("Superset")}</span>` : ""}</span><b><bdi>${esc(x.cible)}</bdi></b></div>`).join("")}</div>`).join("")}
   ${RX.perdu ? `<p class="note">${F("{0} exercices de ce lien ne sont pas dans ton app et seront ignorés.", RX.perdu)}</p>` : ""}
   ${safari ? `<div class="card soft"><p class="small" style="margin:0">${T("Ton app est sur l'écran d'accueil ? Elle ne partage pas ses données avec Safari. Copie ce lien, ouvre l'app, puis Séance › Recevoir un programme.")}</p><button class="btn sm ghost" data-pa="copier" data-v="${esc(location.href.includes("#p=") ? location.href : texte)}" style="margin-top:10px">${T("Copier le lien")}</button></div>` : ""}
   <div class="list" style="margin-top:14px"><button class="btn wide" data-pa="garder">${T("Ajouter à mes programmes")}</button><button class="btn ghost wide" data-close>${T("Non merci")}</button></div>`);
  return true;
}
function garder() {
  if (!RX) return;
  for (const s of RX.l) {
    const exos = s.exos.map(x => {
      let id = x.id;
      if (!id) { const same = S.exos.find(e => !e.off && e.n.toLowerCase() === x.neuf.n.toLowerCase() && e.p[0] === x.neuf.p[0]); id = same?.id; if (!id) { id = "perso_" + uid(); put("exos", {id, perso: true, f: "", l: "", s: [], i: [], c: "strength", k: 0, ...x.neuf}); } }
      return Object.keys(x.op).length ? [id, x.cible, x.op] : [id, x.cible];
    });
    put("programmes", {id: uid(), nom: s.nom, exos});
  }
  register?.(); const n = RX.l.length; RX = null; closeSheet(); if (current() === "seance") render(); else location.hash = "#seance";
  toast(n > 1 ? F("{0} programmes ajoutés", n) : T("Programme ajouté"));
}
// Une séance devient un programme : séries faites et reps de la meilleure série, sans les charges.
const itemsS = s => s.exos.filter(e => okSets(e).length).map(e => { const l = okSets(e), base = l.filter(x => !x.t), w = e.sets.filter(x => x.ok && x.t === "w").length, d = l.length - base.length, o = {}; if (w) o.w = w; if (d && base.length) o.d = d; if (e.ss) o.ss = 1; return [e.id, (base.length || l.length) + "×" + best(base.length ? base : l).reps, o]; });
let LK = null;
function lienSheet(titre, l) {
  l = l.filter(x => x[1].length); if (!l.length) return toast(T("Ce programme est vide"));
  LK = {titre, l, qui: priv("pseudo")};
  openSheet(`<h2 class="ttl">${T("Envoyer un programme")}</h2><p><b>${esc(titre)}</b><br><span class="mute small">${l.length > 1 ? F("{0} séances", l.length) + " · " : ""}${F("{0} exercices", l.reduce((a, x) => a + x[1].length, 0))}</span></p>
   <p class="small">${T("Le lien contient les exercices, les séries et les répétitions. Tes charges et tes notes n'y sont pas.")}</p>
   ${sp().pseudo ? sw("data-paopt", "qui", LK.qui, "Mon pseudo") : ""}
   <div class="list" style="margin-top:12px">${navigator.share ? `<button class="btn wide" data-pa="lienenvoi">${T("Envoyer le lien")}</button>` : ""}<button class="btn ${navigator.share ? "ghost " : ""}wide" data-pa="copier">${T("Copier le lien")}</button></div>
   <p class="note">${T("La personne ouvre le lien, ou le colle dans Séance › Recevoir un programme.")}</p>`);
}
const url = () => lien(LK.titre, LK.l, LK.qui);
async function copier(v) { const u = v || url(); try { await navigator.clipboard.writeText(u); toast(T("Lien copié")); } catch { openSheet(`<h2 class="ttl">${T("Copier le lien")}</h2><textarea class="f" rows="6" readonly style="padding:12px" onfocus="this.select()">${esc(u)}</textarea>`); } }
const recevoir = () => openSheet(`<h2 class="ttl">${T("Recevoir un programme")}</h2><form id="paR" class="list" style="margin-top:12px"><label><b>${T("Colle le lien envoyé par un ami")}</b><textarea class="f" id="paL" rows="4" style="padding:12px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…#p=…"></textarea></label><button class="btn wide">${T("Voir le programme")}</button></form>`);

// ---------- Événements ----------
const ACT = {
  seance: v => { const s = S.seances.find(x => x.id === v); if (s) openShare("seance", {s}); },
  profil: () => openShare("profil"), progres: v => openShare("progres", v ? {per: v} : {}), avap,
  autoriser: () => { setPriv("photos", true); if (current() === "profil") keepY(render); avap(); },
  per: v => { SH.per = v; $("#sheetIn").querySelectorAll("[data-pa=per]").forEach(b => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); draw(); },
  envoyer, recevoir, garder, copier,
  prog: v => { const p = S.programmes.find(x => x.id === v); if (p) lienSheet(p.nom, [[p.nom, p.exos]]); },
  split: v => { const x = SPLITS.find(y => y.id === v); if (x) lienSheet(T(x.nom), nomsDe(x).map(n => [T(n), splitItems(x, n)])); },
  lienseance: v => { const s = S.seances.find(x => x.id === v); if (s) lienSheet(T(s.nom), [[T(s.nom), itemsS(s)]]); },
  lienenvoi: () => navigator.share({title: LK.titre, url: url()}).catch(e => { if (e.name !== "AbortError") copier(); })
};
document.addEventListener("click", ev => { const t = ev.target.closest("[data-pa]"); if (t) ACT[t.dataset.pa]?.(t.dataset.v); });
document.addEventListener("change", ev => {
  const t = ev.target, d = t.dataset;
  if (d.pai) {
    if (d.pai !== "photos" || !t.checked) { setPriv(d.pai, t.checked); if (d.pai === "photos") keepY(render); return; }
    t.checked = false; return confirmBox("Autoriser le partage de tes photos avant / après ? Rien n'est envoyé maintenant : tu choisiras les photos et tu confirmeras à chaque fois.", () => { setPriv("photos", true); keepY(render); }, "Autoriser");
  }
  if (d.paopt === "qui") { LK.qui = t.checked; return; }
  if (d.paopt) { SH.o[d.paopt] = t.checked; return void draw(); }
  if (d.pasel) { SH[d.pasel] = d.pasel === "cache" ? +t.value : t.value; const ok = $("#paOk"); if (ok) ok.checked = false; return void draw(); }
  if (t.id === "paOk") ready();
});
document.addEventListener("submit", ev => {
  if (ev.target.id === "paF") { ev.preventDefault(); saveProfil(); }
  if (ev.target.id === "paR") { ev.preventDefault(); recu($("#paL").value.trim()); }
});
// Lien ouvert dans le navigateur : au démarrage, puis si l'app est déjà ouverte. Le lien est retiré de l'adresse.
function ouvrir() { if (!location.hash.startsWith("#p=")) return; const h = location.hash; if (recu(h)) { const c = $("#sheetIn [data-pa=copier]"); if (c) c.dataset.v = location.href; } history.replaceState(null, "", "#seance"); render(); }
addEventListener("hashchange", ouvrir);
window.GUIDE?.push(["Partage avec tes amis", "Après une séance, appuie sur « Partager » pour envoyer une image ou un lien. Dans Paramètres › Profil sportif, tu choisis ton pseudo et ce que les autres peuvent voir. Tes photos du corps restent bloquées tant que tu ne les autorises pas.", "profil"]);
return {view, settings, btn, ouvrir};
};
