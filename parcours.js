// Écran « Your Progress Journey » : le chemin parcouru depuis la première séance.
// Tout est recalculé depuis l'historique, le poids, les mensurations et les photos : rien n'est copié.
// Seule la phrase « pourquoi j'ai commencé » est enregistrée, dans S.prefs.parcours.
// app.js fournit l'état et les outils (ctx). Les boutons de ce fichier portent data-jo="action".
window.PARCOURS = ctx => {
const {$, S, T, F, W, TN, UL, UN, LANG, LOC, KG, esc, today, parseDay, fmtNum, toU, saveLocal, render, openSheet, closeSheet, toast, name, volOf, MOIS, badges, objNom, photos, share} = ctx;
const NOM = "Your Progress Journey"; // nom choisi par Yassir, gardé tel quel dans toutes les langues
const bdi = s => `<bdi>${s}</bdi>`, FL = LANG === "ar" ? "←" : "→";
const dLong = d => bdi(esc(parseDay(d).toLocaleDateString(LOC(), {day: "numeric", month: "long", year: "numeric"})));
const nJours = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
const asc = () => [...S.seances].sort((a, b) => a.date.localeCompare(b.date) || a.debut - b.debut);
const nSea = n => F(n > 1 ? "{0} séances" : "{0} séance", n);
const jour1 = () => S.seances.reduce((a, s) => !a || s.date < a ? s.date : a, "");
const numJour = () => nJours(jour1(), today()) + 1;

// ---------- Du premier jour à aujourd'hui ----------
// Meilleure série : la plus lourde, puis le plus de reps.
const mieux = (x, y) => (+x.kg || 0) > (+y.kg || 0) || ((+x.kg || 0) === (+y.kg || 0) && +x.reps > +y.reps);
const top = e => e.sets.filter(x => x.ok && x.reps > 0 && x.t !== "w").reduce((a, x) => !a || mieux(x, a) ? x : a, null);
const serT = x => +x.kg ? bdi(esc(W(+x.kg))) + " × " + bdi(x.reps) : F("{0} reps", x.reps);
// Pour chaque exercice : la première fois (a) et la meilleure fois (b). Les semaines de décharge ne comptent pas.
function exos(list = asc()) {
  const o = {};
  for (const s of list) if (!s.dl) for (const e of s.exos) {
    const x = top(e); if (!x) continue;
    const r = o[e.id] ||= {id: e.id, n: 0, a: {d: s.date, x}, b: {d: s.date, x}};
    r.n++; if (mieux(x, r.b.x)) r.b = {d: s.date, x};
  }
  return Object.values(o).sort((a, b) => b.n - a.n);
}
const gain = (a, b) => {
  const k = Math.round((toU(+b.kg || 0) - toU(+a.kg || 0)) * 10) / 10;
  return `<bdi dir="ltr">+${k > 0 ? fmtNum(k) + KG : esc(F("{0} reps", b.reps - a.reps))}</bdi>`;
};
const progres = l => l.filter(r => mieux(r.b.x, r.a.x));
// Longueur des barres : charge si les deux séries en ont une, sinon répétitions.
const largeur = r => { const k = +r.a.x.kg && +r.b.x.kg ? "kg" : "reps"; return Math.max(6, Math.min(100, r.a.x[k] / r.b.x[k] * 100)); };
function comparerHtml(l) {
  const p = progres(l); if (!p.length) return `<div class="empty">${T("Refais tes exercices : dès que tu dépasses ta première fois, l'écart s'affiche ici.")}</div>`;
  const row = r => `<div class="card joX"><div class="row moH"><b>${esc(name(r.id))}</b><span class="tag joG">${gain(r.a.x, r.b.x)}</span></div>
   ${[["Première fois", r.a, largeur(r), ""], ["Meilleure série", r.b, 100, "on"]].map(([t, v, w, c]) => `<div class="joL"><span class="mute small">${T(t)} · ${dLong(v.d)}</span><b>${serT(v.x)}</b></div><div class="joB ${c}"><i style="width:${w}%"></i></div>`).join("")}</div>`;
  return `<div class="grid">${p.slice(0, 4).map(row).join("")}</div>${p.length > 4 ? `<details class="hist" style="margin-top:10px"><summary><b>${T("Tous mes exercices en progrès")}</b><span class="tag">${p.length}</span></summary><div class="grid">${p.slice(4).map(row).join("")}</div></details>` : ""}`;
}
// Le corps est montré sans jugement : ni vert, ni rouge, ni « bien » ou « mal ».
const MES = {taille: "Tour de taille", bras: "Bras", poitrine: "Poitrine", hanches: "Hanches", cuisses: "Cuisses"};
function corpsHtml() {
  const rows = [], add = (n, l, f) => { if (l.length > 1) rows.push(`<div class="parec"><span>${T(n)}<br><span class="mute small">${dLong(l[0].d)} ${FL} ${dLong(l.at(-1).d)}</span></span><b>${bdi(f(l[0].v))} ${FL} ${bdi(f(l.at(-1).v))}</b></div>`); };
  const tri = l => l.sort((a, b) => a.d.localeCompare(b.d));
  add("Poids", tri(S.poids.map(p => ({d: p.date, v: +p.kg}))), W);
  for (const [k, n] of Object.entries(MES)) add(n, tri(S.mesures.filter(m => m[k] > 0).map(m => ({d: m.date, v: +m[k]}))), v => fmtNum(v) + " cm");
  const P = photos(), z = P.at(-1), a = z && P.find(p => p.pose === z.pose && p.date < z.date);
  if (!rows.length && !a) return "";
  // Photos repliées : l'écran peut être montré à quelqu'un sans les dévoiler.
  return `<section class="wrap sec"><h2>${T("Mon corps")}</h2>${rows.length ? `<div class="card joC">${rows.join("")}</div>` : ""}
   ${a ? `<details class="hist" style="margin-top:10px"><summary><b>${T("Voir ma première et ma dernière photo")}</b></summary><div class="pgcmp">${[["Avant", a], ["Après", z]].map(([t, p]) => `<figure><figcaption><b>${T(t)}</b><br><span class="mute small">${dLong(p.date)}</span></figcaption><img src="${esc(p.img)}" alt="${T(t)}"></figure>`).join("")}</div></details>` : ""}</section>`;
}

// ---------- Volume en image ----------
// Poids arrondis, donnés comme ordre de grandeur.
const OBJETS = [[42000, "avions de ligne"], [6000, "éléphants"], [1400, "voitures"], [450, "pianos à queue"]];
function imageVol(kg) { const o = OBJETS.find(x => kg >= x[0] * 2); return o ? F("Tu as soulevé à peu près le poids de {0} {1}.", bdi(Math.round(kg / o[0]).toLocaleString(LOC())), T(o[1])) : ""; }

// ---------- Étapes ----------
const NOMS = {
  sea: n => F("{0} séances terminées", n), vol: n => F("{0} soulevées au total", bdi(TN(n))),
  rec: n => n === 1 ? T("Premier record battu") : F("{0} records battus", n), serie: n => F("{0} jours de série", n)
};
const plusMois = (d, n) => { const x = parseDay(d), y = new Date(x.getFullYear(), x.getMonth() + n, 1); y.setDate(Math.min(x.getDate(), new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate())); return today(y); };
function etapes(list, l, B) {
  const ev = [], add = (d, t, s = "") => ev.push({d, t, s}), td = today(), d1 = list[0].date;
  for (const f of B) if (NOMS[f.k]) for (const b of f.l) if (b.d && !(f.k === "sea" && b.p === 1)) add(b.d, NOMS[f.k](b.p));
  for (const o of S.prefs.mot?.objs || []) if (/^\d{4}-\d\d-\d\d$/.test(o.ok || "") && o.ok >= d1) add(o.ok, T("Objectif atteint"), esc(objNom(o)));
  for (const m of [1, 3, 6, ...Array.from({length: 40}, (_, i) => 12 * (i + 1))]) {
    const d = plusMois(d1, m); if (d > td) break;
    add(d, F("Déjà {0}", m < 12 ? T(m + " mois") : m === 12 ? T("1 an") : F("{0} ans", m / 12)), F("{0} depuis ton premier jour", nSea(list.filter(s => s.date <= d).length)));
  }
  // Une longue absence fait partie du chemin : on retient le retour, pas l'arrêt.
  list.forEach((s, i) => { const n = i ? nJours(list[i - 1].date, s.date) - 1 : 0; if (n >= 21) add(s.date, T("De retour à l'entraînement"), F("Après {0} jours de pause. Reprendre, c'est avancer.", n)); });
  // Nouvelle dizaine de kg (25 lb) sur les six exercices les plus pratiqués : une seule par exercice et par mois.
  const pas = UL ? 25 : 10, suivis = new Set(l.slice(0, 6).map(r => r.id)), max = {}, cap = {};
  for (const s of list) if (!s.dl) for (const e of s.exos) {
    const x = suivis.has(e.id) && top(e), v = x ? toU(+x.kg || 0) : 0; if (!v) continue;
    if (max[e.id] && Math.floor(v / pas + 1e-6) > Math.floor(max[e.id] / pas + 1e-6)) cap[e.id + s.date.slice(0, 7)] = {d: s.date, id: e.id, kg: +x.kg};
    max[e.id] = Math.max(max[e.id] || 0, v);
  }
  for (const c of Object.values(cap)) add(c.d, F("{0} pour la première fois", bdi(esc(W(c.kg)))), esc(name(c.id)));
  return ev;
}
function cheminHtml(list, l, B) {
  const ev = etapes(list, l, B), d1 = list[0].date, mois = {};
  for (const s of list) (mois[s.date.slice(0, 7)] ||= {s: [], j: {}}).s.push(s);
  for (const e of ev) { const m = mois[e.d.slice(0, 7)] ||= {s: [], j: {}}; (m.j[e.d] ||= []).push(e); }
  const ks = Object.keys(mois).sort().reverse(), p = list[0], n = p.exos.filter(top).length, kd = d1.slice(0, 7);
  const depart = `<li class="deb"><span class="mute small">${dLong(d1)}</span><b>${T("Jour 1 : ta première séance")}</b><span class="small">${bdi(esc(T(p.nom)))} · ${F(n > 1 ? "{0} exercices" : "{0} exercice", n)}${volOf(p) ? " · " + bdi(W(volOf(p))) : ""}</span></li>`;
  return ks.map((k, i) => {
    const m = mois[k], js = Object.keys(m.j).sort().reverse(), vol = m.s.reduce((a, s) => a + volOf(s), 0);
    const li = js.map(d => `<li><span class="mute small">${dLong(d)}</span>${m.j[d].map(e => `<b>${e.t}</b>${e.s ? `<span class="small">${e.s}</span>` : ""}`).join("")}</li>`).join("") + (k === kd ? depart : "");
    return `<details class="joM" ${i < 2 || k === kd ? "open" : ""}><summary><b>${MOIS[+k.slice(5) - 1]} ${bdi(k.slice(0, 4))}</b><span class="mute small">${m.s.length ? nSea(m.s.length) + (vol ? " · " + bdi(TN(vol)) : "") : T("Pas de séance")}</span></summary>${li ? `<ol class="joT">${li}</ol>` : `<p class="note">${T("Un mois de travail, sans nouvelle étape. Il compte aussi.")}</p>`}</details>`;
  }).join("");
}
// L'étape la plus proche, parmi les séances, le volume et les records.
function suiteHtml(B) {
  const c = B.filter(f => ["sea", "vol", "rec"].includes(f.k)).map(f => ({k: f.k, v: f.v, p: f.l.find(b => !b.d)?.p})).filter(x => x.p).sort((a, b) => b.v / b.p - a.v / a.p)[0]; if (!c) return "";
  const f = v => c.k === "vol" ? TN(v) : v;
  return `<section class="wrap sec"><h2>${T("Prochaine étape")}</h2><div class="card"><b>${NOMS[c.k](c.p)}</b><div class="moB"><i style="width:${Math.min(100, c.v / c.p * 100)}%"></i></div><p class="note"><bdi dir="ltr">${f(c.v)} / ${f(c.p)}</bdi></p></div></section>`;
}

// ---------- Pourquoi j'ai commencé ----------
const mot = () => S.prefs.parcours || {};
const motHtml = () => mot().txt ? `<div class="card soft joP"><span class="mute small">${T("Pourquoi j'ai commencé")} · ${dLong(mot().d)}</span><p>${bdi(esc(mot().txt))}</p><button class="btn sm ghost" data-jo="mot">${T("Modifier")}</button></div>`
  : `<div class="card soft joP"><b>${T("Pourquoi as-tu commencé ?")}</b><p class="small">${T("Écris une phrase pour toi. Tu la retrouveras ici dans quelques mois.")}</p><button class="btn sm" data-jo="mot">${T("Écrire ma phrase")}</button></div>`;
const motSheet = () => openSheet(`<h2 class="ttl">${T("Pourquoi j'ai commencé")}</h2><form id="joF" class="list" style="margin-top:12px"><label><b>${T("Ma phrase")}</b><textarea class="f" id="joTxt" rows="4" maxlength="240" style="padding:12px" placeholder="${T("Ex : je veux me sentir plus fort et tenir dans la durée")}">${esc(mot().txt || "")}</textarea></label><p class="note">${T("Elle reste sur ce téléphone et n'est jamais mise dans un partage.")}</p><button class="btn wide">${T("Enregistrer")}</button></form>`);

// ---------- Écran ----------
// Au-delà de 100 t (ou 100 k lb), sans décimale : le chiffre tient sur une ligne.
const rond = kg => { const u = toU(kg) / 1000; return u >= 100 ? kg * Math.round(u) / u : kg; };
function view() {
  const list = asc();
  if (!list.length) return `<section class="band"><div class="wrap"><p class="joN" lang="en">${NOM}</p><h1>${T("Ton jour 1 t'attend")}</h1><p class="mute">${T("Dès ta première séance, l'app garde tes performances et te montre le chemin parcouru.")}</p><a class="btn" href="#seance" style="margin-top:14px">${T("Commencer une séance")}</a></div></section><section class="wrap sec narrow">${motHtml()}</section>`;
  const l = exos(list), B = badges(), vol = list.reduce((a, s) => a + volOf(s), 0), min = list.reduce((a, s) => a + (s.fin > s.debut ? Math.min(s.fin - s.debut, 144e5) : 0), 0) / 6e4;
  const tile = (v, t) => `<div class="stat"><div class="big">${v}</div><div class="mute small">${t}</div></div>`;
  return `<section class="band"><div class="wrap"><div class="row" style="justify-content:space-between"><p class="joN" lang="en">${NOM}</p>${share()}</div><h1>${F("Jour {0}", numJour())}</h1><p class="mute">${F("Ton chemin a commencé le {0}.", dLong(list[0].date))}</p>
    <div class="stats joS" style="margin-top:18px">${tile(list.length, T(list.length > 1 ? "séances" : "séance"))}${tile(min < 60 ? Math.round(min) : bdi(fmtNum(Math.round(min / 60))), T(min < 60 ? "minutes d'effort" : "heures d'effort"))}${tile(bdi(TN(rond(vol))), T("volume soulevé"))}</div>${imageVol(vol) ? `<p class="small" style="margin-top:12px">${imageVol(vol)}</p>` : ""}</div></section>
  <section class="wrap sec"><h2>${T("Du premier jour à aujourd'hui")}</h2>${comparerHtml(l)}</section>
  ${corpsHtml()}
  <section class="wrap sec narrow" style="margin-inline:auto">${motHtml()}</section>
  ${suiteHtml(B)}
  <section class="wrap sec"><h2>${T("Mon chemin")}</h2>${cheminHtml(list, l, B)}</section>`;
}
// Ligne de l'accueil et de Progrès : le jour, et le plus gros gain parmi les exercices les plus pratiqués.
function home() {
  if (!S.seances.length) return T("Ton jour 1 commence à ta première séance");
  const g = r => (+r.b.x.kg || 0) - (+r.a.x.kg || 0), r = progres(exos().slice(0, 6)).sort((a, b) => g(b) - g(a))[0];
  return F("Jour {0}", numJour()) + (r ? ` · ${bdi(esc(name(r.id)))} ${gain(r.a.x, r.b.x)}` : "");
}
// Fin de séance : l'exercice du jour qui a le plus progressé depuis sa première fois, si elle date d'au moins deux semaines.
function fin(s) {
  if (s.dl) return "";
  const O = Object.fromEntries(exos().map(r => [r.id, r])), c = s.exos.map(e => ({r: O[e.id], x: top(e)})).filter(({r, x}) => r && x && nJours(r.a.d, s.date) >= 14 && mieux(x, r.a.x));
  const k = ({r, x}) => +r.a.x.kg ? x.kg / r.a.x.kg : x.reps / r.a.x.reps, m = c.sort((a, b) => k(b) - k(a))[0]; if (!m) return "";
  return `<div class="card soft joP"><b>${bdi(esc(name(m.r.id)))} ${gain(m.r.a.x, m.x)}</b><p class="small">${F("Le {0}, tu commençais à {1}. Aujourd'hui : {2}.", dLong(m.r.a.d), serT(m.r.a.x), serT(m.x))}</p><a class="btn sm ghost" href="#parcours" data-close>${T("Voir mon chemin")}</a></div>`;
}

document.addEventListener("click", ev => { if (ev.target.closest("[data-jo=mot]")) motSheet(); });
document.addEventListener("submit", ev => {
  if (ev.target.id !== "joF") return;
  ev.preventDefault(); const txt = $("#joTxt").value.trim(), y = scrollY;
  if (txt) S.prefs.parcours = {txt, d: mot().d || today()}; else delete S.prefs.parcours;
  saveLocal(); closeSheet(); render(); scrollTo(0, y); toast(T("Phrase enregistrée"));
});
window.GUIDE?.push([NOM, "Retrouve ton chemin depuis ta première séance : tes premières charges comparées à aujourd'hui, et chaque étape franchie, mois par mois.", "parcours"]);
return {view, home, fin, NOM};
};
