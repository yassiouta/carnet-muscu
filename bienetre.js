// Récupération et bien-être : sommeil, eau, repos, fatigue, récupération ressentie, douleurs et routines guidées.
// app.js fournit l'état et les outils (ctx). Les boutons de ce fichier portent data-be="action" (et data-v), les champs data-bei.
// L'eau reste dans le journal de Nutrition (S.nutri, via ctx.eau) : un seul compteur pour les deux écrans.
//
// S.bien contient trois sortes de fiches :
//   {id: "r-2026-12-22", t: "r", d, cou, lev, som, q, rec, fat, cour, repos, note}   un jour. som : minutes dormies, nuit finie ce jour-là
//   {id, t: "d", z, cote, debut, fin, j: [{d, n, ty, mo, ex, note}]}                  une douleur, du premier signalement à « c'est passé »
//   {id, t: "m", d, r, s}                                                            une routine faite (r : clé, s : secondes)
window.BIENETRE = ctx => {
const {$, S, T, F, LANG, LOC, esc, uid, today, parseDay, fmtNum, fmtDate, prof, put, del, saveLocal, render, current, openSheet, closeSheet, confirmBox, toast, name, ph, BY, EVITER, rerenderWo, weekStart, icsFile, beep, unlockAudio, eau, dlOn, eviterZone} = ctx;
const IL = {fr: 1, en: 2, ar: 3}[LANG] || 1;
const MVT = window.BIENETRE_MVT, ROUT = window.BIENETRE_ROUTINES, RT = Object.fromEntries(ROUT.map(r => [r[0], r]));
const keepY = fn => { const y = scrollY; fn(); scrollTo(0, y); };
const refresh = () => keepY(render);
const addD = (d, n) => { const x = parseDay(d); x.setDate(x.getDate() + n); return today(x); };
const nDays = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
const wd = d => (parseDay(d).getDay() + 6) % 7;
const avg = l => l.length ? l.reduce((a, x) => a + x, 0) / l.length : null;
const bdi = s => `<bdi>${s}</bdi>`;
const litres = ml => F("{0} L", (ml / 1000).toLocaleString(LOC(), {maximumFractionDigits: 2}));
const hm = m => { m = Math.round(m); return m % 60 ? F("{0} h {1}", Math.floor(m / 60), String(m % 60).padStart(2, "0")) : F("{0} h", m / 60); };
const mvNom = id => BY[id] ? name(id) : T(MVT[id][0]);

// ---------- Fiches ----------
const jour = d => S.bien.find(x => x.id === "r-" + d) || {id: "r-" + d, t: "r", d};
function garder(j) {
  const vide = !["cou", "lev", "som", "q", "rec", "fat", "cour", "repos", "note"].some(k => j[k]);
  if (!vide) put("bien", j); else if (S.bien.some(x => x.id === j.id)) del("bien", j.id);
}
const noter = (d, o) => garder({...jour(d), ...o});
const douleurs = ouvertes => S.bien.filter(x => x.t === "d" && !!x.fin !== ouvertes).sort((a, b) => b.j.at(-1).d.localeCompare(a.j.at(-1).d));
const jourBE = () => { if (!S.beD || S.beD > today()) S.beD = today(); return S.beD; };

// ---------- Échelles de 1 à 5 ----------
const ECH = {
  rec: ["Je me sens récupéré", ["Pas du tout", "Un peu", "Moyennement", "Bien", "Complètement"]],
  fat: ["Fatigue", ["Aucune fatigue", "Légère", "Moyenne", "Forte", "Épuisement"]],
  cour: ["Courbatures", ["Aucune courbature", "Légères", "Moyennes", "Fortes", "Très fortes"]],
  q: ["Qualité du sommeil", ["Très mauvaise", "Mauvaise", "Correcte", "Bonne", "Très bonne"]]
};
const boutons = (k, v, act = "note") => `<div class="be5">${ECH[k][1].map((l, i) => `<button class="${v === i + 1 ? "on" : ""}" data-be="${act}" data-v="${k}-${i + 1}" aria-pressed="${v === i + 1}" aria-label="${esc(T(l))}">${i + 1}</button>`).join("")}</div>`;
const echelle = (k, v) => `<div class="beq"><div class="row" style="justify-content:space-between"><b>${T(ECH[k][0])}</b><span class="small ${v ? "" : "mute"}">${T(v ? ECH[k][1][v - 1] : "Pas noté")}</span></div>${boutons(k, v)}<div class="row note" style="justify-content:space-between"><span>${T(ECH[k][1][0])}</span><span>${T(ECH[k][1][4])}</span></div></div>`;

// ---------- Sommeil ----------
// Repères courants : 8 à 10 h avant 18 ans, 7 à 9 h ensuite.
const besoinSom = () => prof().age && prof().age < 18 ? [8, 10] : [7, 9];
function dureeSom(cou, lev) {
  const m = s => { const [h, n] = String(s || "").split(":").map(Number); return h * 60 + n; }, d = (m(lev) - m(cou) + 1440) % 1440;
  return d || 0;
}
const somTxt = j => !j.som ? T("Indique tes heures de coucher et de lever.") : j.som > 15 * 60 ? F("{0} : vérifie tes heures.", hm(j.som)) : F("{0} dans ton lit. Conseillé : {1} à {2} h.", hm(j.som), ...besoinSom());
const nuits = (n, d = today()) => Array.from({length: n}, (_, i) => jour(addD(d, i - n + 1)));
const somOk = j => j.som && j.som <= 15 * 60;

// ---------- Jours de repos ----------
const aSeance = d => S.seances.some(s => s.date === d);
const debut = () => S.seances.reduce((a, s) => !a || s.date < a ? s.date : a, "");
// Un jour sans séance est un jour de repos ; avec une routine de mobilité ou d'étirements, c'est un repos actif.
function etatJour(d) {
  if (aSeance(d)) return "seance";
  const actif = S.bien.some(x => x.t === "m" && x.d === d);
  if (d < today()) return debut() && d > debut() ? actif ? "actif" : "repos" : "";
  if (d === today() && (jour(d).repos || actif)) return actif ? "actif" : "repos";
  if (jour(d).repos) return "repos";
  const js = S.prefs.joursSem; if (!js?.length) return "";
  return js.includes(wd(d)) ? "prevu" : "libre";
}
function serie() { let d = today(), n = 0; if (!aSeance(d)) d = addD(d, -1); while (aSeance(d)) { n++; d = addD(d, -1); } return n; }
const reposVoulu = d => !!jour(d).repos && !aSeance(d);
const ETAT = {seance: ["Faite", "s"], repos: ["Repos", "r"], actif: ["Repos actif", "a"], prevu: ["Prévue", "p"], libre: ["Repos", "l"], "": ["", ""]};
function reposHtml(d) {
  const l = today(weekStart(parseDay(d))), js = Array.from({length: 7}, (_, i) => addD(l, i)), e = js.map(etatJour);
  const n = e.filter(x => x === "repos" || x === "actif").length, k = serie(), td = d === today();
  return `<div class="card set"><h3>${T("Jours de repos")}</h3>
    <div class="beweek">${js.map((x, i) => `<div class="${ETAT[e[i]][1]} ${x === d ? "td" : ""}"><b>${esc(parseDay(x).toLocaleDateString(LOC(), {weekday: "narrow"}))}</b><span>${T(ETAT[e[i]][0]) || "–"}</span></div>`).join("")}</div>
    <p class="small">${F(n > 1 || (LANG === "en" && !n) ? "{0} jours de repos sur cette semaine." : "{0} jour de repos sur cette semaine.", n)} ${td && k > 1 ? F("Tu t'es entraîné {0} jours de suite.", k) : ""}</p>
    ${td && !aSeance(d) ? `<button class="btn sm ${jour(d).repos ? "ghost" : ""}" data-be="repos">${T(jour(d).repos ? "Annuler le repos d'aujourd'hui" : "Je me repose aujourd'hui")}</button>` : ""}
    <p class="note">${T("Un jour sans séance compte comme repos. Une routine de mobilité ou d'étirements ce jour-là en fait un repos actif.")}</p></div>`;
}

// ---------- Conseil du jour ----------
// Des règles simples et lisibles, à partir de ce qui est noté. Le premier conseil qui s'applique est affiché.
function conseil() {
  const j = jour(today()), k = serie(), l7 = nuits(7);
  const bas = l7.filter(x => (x.rec && x.rec <= 2) || (x.fat && x.fat >= 4)).length;
  if (bas >= 4 && !dlOn()) return ["bas", "Fatigue qui dure", F("Tu as noté une forte fatigue ou une faible récupération {0} jours sur les 7 derniers. Une semaine plus légère t'aiderait à récupérer. Si la fatigue continue malgré le repos, parles-en à un médecin.", bas), `<button class="btn sm" data-en="dlgo">${T("Commencer la décharge")}</button>`];
  if (j.rec === 1 || j.fat === 5 || (j.rec === 2 && j.fat === 4)) return ["bas", "Journée calme conseillée", T("Ton corps n'a pas récupéré. Repose-toi, ou fais seulement de la mobilité ou une marche."), `<button class="btn sm" data-be="go" data-v="m-matin">${T("Réveil en douceur")}</button>`];
  if (j.cour >= 4) return ["moy", "Muscles encore courbaturés", T("Travaille d'autres muscles aujourd'hui, ou bouge en douceur : ça soulage souvent les courbatures."), ""];
  if (somOk(j) && j.som < 360) return ["moy", "Nuit courte", T("Garde 2 ou 3 reps de marge à chaque série et ne cherche pas de record aujourd'hui."), ""];
  if (j.rec === 2 || j.fat === 4) return ["moy", "Séance plus légère conseillée", T("Entraîne-toi si tu en as envie, avec moins de séries et de la marge."), ""];
  if (k >= 4) return ["moy", "Pense à te reposer", F("Tu t'es entraîné {0} jours de suite. Un jour de repos aide tes muscles à se reconstruire.", k), ""];
  if (j.rec >= 4 && (!j.fat || j.fat <= 2)) return ["ok", "Feu vert", T("Tu es bien récupéré : c'est le bon jour pour une séance normale ou un record."), ""];
  if (j.rec || j.fat) return ["ok", "Récupération correcte", T("Séance normale. Échauffe-toi bien et adapte les charges à tes sensations."), ""];
  return null;
}
const conseilHtml = () => { const c = jourBE() === today() && conseil(); return c ? `<div class="card set bec ${c[0]}"><h3>${T(c[1])}</h3><p class="small">${esc(c[2])}</p>${c[3]}</div>` : ""; };

// ---------- Eau ----------
const eauBut = d => eau.but(d) || 2000;
const eauHtml = d => { const v = eau.get(d), b = eauBut(d); return `<div class="card set"><div class="row" style="justify-content:space-between"><h3>${T("Eau")}</h3><b>${bdi(litres(v) + " / " + litres(b))}</b></div>
  <div class="nprog gros"><i style="width:${Math.min(100, v / b * 100)}%;background:#3f9fd9"></i></div>
  <div class="row">${[250, 500].map(q => `<button class="btn sm ghost" data-be="eau" data-v="${q}"><bdi>+ ${q} ml</bdi></button>`).join("")}<button class="btn sm ghost" data-be="eau" data-v="-250" ${v ? "" : "disabled"}><bdi>− 250 ml</bdi></button></div>
  <p class="note">${T("Même compteur que dans Nutrition.")} <button class="nlink" data-be="rappel">${T("Rappels pour boire")}</button></p></div>`; };
// Retard sur la journée (de 8 h à 22 h), seulement pour quelqu'un qui note son eau.
function retardEau() {
  const h = new Date().getHours(), d = today(); if (h < 10 || h >= 22) return false;
  if (!S.prefs.eauR && !Array.from({length: 7}, (_, i) => eau.get(addD(d, -i))).some(Boolean)) return false;
  return eau.get(d) < eauBut(d) * (h - 8) / 14 * .6;
}
const heuresRappel = () => { const r = {a: "09:00", b: "21:00", h: 2, ...S.prefs.eauR}, m = s => { const [h, n] = s.split(":").map(Number); return h * 60 + n; }, l = []; for (let x = m(r.a); x <= m(r.b) && l.length < 16; x += r.h * 60) l.push(x); return {r, l}; };
const hhmm = x => String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0");
const rappelListe = () => { const {l} = heuresRappel(); return l.length ? F(l.length > 1 ? "{0} rappels par jour : {1}" : "{0} rappel par jour : {1}", l.length, bdi(l.map(hhmm).join(", "))) : T("L'heure de fin doit être après l'heure de début."); };
function rappelSheet() {
  const {r, l} = heuresRappel();
  openSheet(`<h2 class="ttl">${T("Rappels pour boire")}</h2>
   <p class="small">${T("Sur iPhone, cette app ne peut pas envoyer de notification toute seule. Les rappels passent donc par ton app Calendrier : elle t'alerte chaque jour, même si l'app est fermée.")}</p>
   <div class="pgform"><label><b>${T("De")}</b><input class="f" type="time" data-bei="ra" value="${esc(r.a)}"></label><label><b>${T("À")}</b><input class="f" type="time" data-bei="rb" value="${esc(r.b)}"></label></div>
   <div class="seg" style="margin-top:12px">${[1, 2, 3, 4].map(h => `<button class="chip ${r.h === h ? "on" : ""}" data-be="rh" data-v="${h}" aria-pressed="${r.h === h}">${T(h === 1 ? "Toutes les heures" : `Toutes les ${h} h`)}</button>`).join("")}</div>
   <p class="small" id="beRl">${rappelListe()}</p>
   <button class="btn wide" data-be="rics" ${l.length ? "" : "disabled"} id="beRb">${T("Ajouter à mon calendrier")}</button>
   <p class="note">${T("Pour changer les heures, supprime d'abord les anciens rappels dans Calendrier : ouvre un rappel, touche « Supprimer l'événement », puis « Supprimer les événements futurs ». Le mode Concentration ou le silencieux peut masquer l'alerte.")}</p>`);
}
function rappelIcs() {
  const {l} = heuresRappel(); if (!l.length) return;
  icsFile(l.map(x => { const d = new Date(); d.setHours(Math.floor(x / 60), x % 60, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); return {uid: "eau-" + hhmm(x).replace(":", ""), d, min: 5, titre: T("Boire un verre d'eau"), rrule: "FREQ=DAILY", avant: 0, libre: true}; }), "rappels-eau.ics");
}

// ---------- Douleurs ----------
const ZONES = {cou: "Cou", epaules: "Épaule", coudes: "Coude", poignets: "Poignet", hautdos: "Haut du dos", dos: "Bas du dos", poitrine: "Muscle de la poitrine", hanches: "Hanche ou aine", genoux: "Genou", chevilles: "Cheville ou pied", autre: "Autre muscle"};
const COTE = {"": "Sans côté précis", g: "Gauche", d: "Droite", gd: "Les deux côtés"};
const TYPES = ["Gêne", "Raideur", "Pincement", "Brûlure", "Douleur vive"], MOM = ["Pendant l'exercice", "Après la séance", "Au repos ou la nuit"];
// Zones du questionnaire qui remplacent des exercices (voir EVITER dans app.js).
const MENAGE = {epaules: "epaules", genoux: "genoux", dos: "dos", coudes: "coudes", poignets: "coudes"};
const zoneNom = x => esc(T(ZONES[x.z])) + (x.cote ? " · " + esc(T(COTE[x.cote])) : "");
// À montrer à un professionnel : forte, ou toujours là après une semaine.
const aVoir = x => !x.fin && (x.j.at(-1).n >= 7 || nDays(x.debut, today()) >= 7);
const URG = "Douleur dans la poitrine, malaise ou souffle anormalement court : arrête l'effort et appelle les urgences (15 ou 112, ou le numéro de ton pays).";
const PRO = "Montre-la à un médecin ou à un kiné avant de charger à nouveau cette zone.";
const conseilMal = n => n >= 7 ? "Arrête les exercices qui sollicitent cette zone et consulte un médecin ou un kiné." : n >= 4 ? "Arrête cet exercice aujourd'hui. Choisis un mouvement qui ne fait pas mal, avec une charge légère." : "Allège la charge et surveille. Si la gêne augmente pendant la série, arrête l'exercice.";
const curseur = n => `<label class="berg"><span class="row" style="justify-content:space-between"><b>${T("Intensité")}</b><b id="beN">${bdi(n + "/10")}</b></span><input type="range" min="1" max="10" step="1" value="${n}" data-bei="n" name="n" aria-label="${T("Intensité")}"><span class="row note" style="justify-content:space-between"><span>${T("À peine sensible")}</span><span>${T("Insupportable")}</span></span></label>`;
const options = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(T(t))}</option>`).join("");
function malSheet(ex, x) {
  const p = x?.j.at(-1);
  S.beEx = ex || "";
  openSheet(`<h2 class="ttl">${x ? zoneNom(x) : T("Signaler une douleur ou une gêne")}</h2>${ex ? `<p class="mute small">${T("Exercice :")} <bdi>${esc(name(ex))}</bdi></p>` : ""}
   <form id="beMal" class="list" data-id="${esc(x?.id || "")}" style="margin-top:12px">
    ${x ? "" : `<div class="pgfields"><label><b>${T("Où ?")}</b><select class="f" name="z" required><option value="">${T("Choisir")}</option>${options(Object.entries(ZONES))}</select></label><label><b>${T("Côté")}</b><select class="f" name="cote">${options(Object.entries(COTE), "")}</select></label></div>`}
    ${curseur(p?.n || 3)}
    <div class="pgfields"><label><b>${T("Sensation")}</b><select class="f" name="ty">${options(TYPES.map(t => [t, t]), p?.ty)}</select></label><label><b>${T("Quand ?")}</b><select class="f" name="mo">${options(MOM.map(t => [t, t]), p?.mo)}</select></label></div>
    <label><b>${T("Note (facultatif)")}</b><input class="f" name="note" maxlength="200" placeholder="${T("Ex : en bas du mouvement")}"></label>
    <button class="btn">${T("Enregistrer")}</button></form>
   <p class="note">${T(URG)}</p>`);
}
function enregistrerMal(f) {
  const v = k => f.elements[k]?.value || "", n = +v("n"), ex = S.beEx, d = today();
  let x = f.dataset.id ? S.bien.find(y => y.id === f.dataset.id) : douleurs(true).find(y => y.z === v("z") && y.cote === v("cote"));
  x = x ? {...x} : {id: uid(), t: "d", z: v("z"), cote: v("cote"), debut: d, j: []};
  // Un point par jour et par exercice : une nouvelle saisie remplace la précédente.
  x.j = [...x.j.filter(p => p.d !== d || (p.ex || "") !== ex), {d, n, ty: v("ty"), mo: v("mo"), ...(ex ? {ex} : {}), ...(v("note").trim() ? {note: v("note").trim()} : {})}];
  put("bien", x);
  const i = ex && S.active ? S.active.exos.findIndex(e => e.id === ex) : -1;
  openSheet(`<h2 class="ttl">${T("C'est noté")}</h2><p><b>${zoneNom(x)} · ${bdi(n + "/10")}</b></p><p>${T(conseilMal(n))}</p>${aVoir(x) && n < 7 ? `<p>${T("Cette douleur dure depuis une semaine ou plus.")} ${T(PRO)}</p>` : ""}<p class="note">${T(URG)}</p>
   <div class="list">${i >= 0 && n >= 4 ? `<button class="btn wide" data-swap="${i}">⇄ ${T("Changer d'exercice")}</button>` : ""}<button class="btn ghost wide" data-close>${T("Fermer")}</button></div>`);
  if (current() === "seance" && S.active) rerenderWo(); else refresh();
}
function malCarte(x) {
  const p = x.j.at(-1), k = nDays(x.debut, today()), exs = [...new Set(x.j.map(y => y.ex).filter(y => BY[y]))], notes = x.j.filter(y => y.note).slice(-3), m = MENAGE[x.z];
  return `<div class="card set ${x.fin ? "" : "bemal"}"><div class="row" style="justify-content:space-between"><h3>${zoneNom(x)}</h3><b class="big" style="font-size:26px">${bdi(p.n + "/10")}</b></div>
   <p class="mute small">${x.fin ? F("Du {0} au {1}", esc(fmtDate(x.debut)), esc(fmtDate(x.fin))) : F(k > 1 ? "Depuis {0} jours" : k ? "Depuis hier" : "Depuis aujourd'hui", k)} · ${esc(T(p.ty))} · ${esc(T(p.mo))}</p>
   ${x.j.length > 1 ? `<div class="bemini" role="img" aria-label="${T("Intensité")} : ${x.j.slice(-14).map(y => y.n).join(", ")}">${x.j.slice(-14).map(y => `<i style="height:${y.n * 10}%"></i>`).join("")}</div>` : ""}
   ${exs.length ? `<p class="small">${T("Exercices concernés :")} ${exs.map(id => `<button class="nlink" data-open="${esc(id)}"><bdi>${esc(name(id))}</bdi></button>`).join(", ")}</p>` : ""}
   ${notes.map(y => `<p class="small mute">${esc(fmtDate(y.d))} : ${esc(y.note)}</p>`).join("")}
   ${aVoir(x) ? `<div class="bewarn small"><b>${T(p.n >= 7 ? "Douleur forte." : "Cette douleur dure depuis une semaine ou plus.")}</b> ${T(PRO)}</div>` : ""}
   <div class="row" style="margin-top:10px">${x.fin ? "" : `<button class="btn sm" data-be="malmaj" data-v="${esc(x.id)}">${T("Mettre à jour")}</button><button class="btn sm ghost" data-be="malfin" data-v="${esc(x.id)}">${T("C'est passé")}</button>`}<button class="btn sm ghost" data-be="malsup" data-v="${esc(x.id)}">${T("Supprimer")}</button></div>
   ${!x.fin && m && !(prof().eviter || []).includes(m) ? `<p class="note"><button class="nlink" data-be="menager" data-v="${m}">${T("Adapter mon programme pour ménager cette zone")}</button></p>` : ""}</div>`;
}
function vDouleurs() {
  const o = douleurs(true), f = douleurs(false);
  return `<section class="wrap sec narrow"><button class="btn wide" data-be="mal">${T("Signaler une douleur ou une gêne")}</button>
   <p class="note">${T("Pendant une séance, le bouton « Gêne ou douleur » sous chaque exercice fait la même chose et retient l'exercice.")}</p>
   ${o.map(malCarte).join("") || `<div class="empty">${T("Aucune douleur en cours.")}</div>`}
   <div class="card soft"><p class="small" style="margin:0">${T("Ce suivi t'aide à repérer ce qui fait mal et à l'expliquer à un professionnel. Il ne donne pas de diagnostic. Consulte aussi en cas de gonflement, d'engourdissement, de perte de force ou après un choc.")}</p><p class="small">${T(URG)}</p></div>
   ${f.length ? `<details class="det"><summary>${F("Douleurs passées ({0})", f.length)}</summary><div style="margin-top:12px">${f.map(malCarte).join("")}</div></details>` : ""}</section>`;
}
// Sous un exercice de la séance : rappel d'une douleur en cours qui le concerne.
function wexMal(id) {
  const x = douleurs(true).find(y => y.j.some(p => p.ex === id)) || douleurs(true).find(y => MENAGE[y.z] && EVITER[MENAGE[y.z]].test(id));
  return x ? `<div class="last bewarn">${F(x.j.some(p => p.ex === id) ? "Gêne notée sur cet exercice : {0}, {1}. Allège ou change d'exercice si elle revient." : "Cet exercice sollicite une zone sensible : {0}, {1}. Allège ou change d'exercice si ça fait mal.", zoneNom(x), bdi(x.j.at(-1).n + "/10"))}</div>` : "";
}
const wexBtn = id => `<button class="btn sm ghost" data-be="mal" data-v="${esc(id)}">${T("Gêne ou douleur")}</button>`;

// ---------- Routines guidées ----------
const CATR = {echauf: ["Échauffements", "Avant la séance : du mouvement, pas d'étirement long. Termine par tes séries d'approche."], mob: ["Mobilité", "Pour bouger plus librement, à tout moment. Reste dans une amplitude confortable."], etir: ["Étirements", "Après la séance ou à un autre moment, muscles chauds. Tu dois sentir un étirement, jamais une douleur."], calme: ["Retour au calme", "Juste après la séance, pour faire redescendre le souffle et le cœur."]};
const PREP = 5;
const etapes = r => r[4].flatMap(([id, s, c]) => c ? [{id, s, c: "Premier côté"}, {id, s, c: "Deuxième côté"}] : [{id, s}]);
const minutes = r => Math.max(1, Math.round(etapes(r).reduce((a, x) => a + x.s + PREP, 0) / 60));
const rCarte = r => `<button class="pick" data-be="rout" data-v="${r[0]}">${ph(r[4][r[4].length >> 1][0])}<span style="flex:1"><b>${T(r[2])}</b><br><span class="mute small">${T(r[3])}</span></span><span class="tag">${F("{0} min", minutes(r))}</span></button>`;
function vRoutines() {
  return `<section class="wrap sec narrow">${Object.entries(CATR).map(([k, [t, d]]) => `<div style="margin-bottom:26px"><h2 style="margin-bottom:4px">${T(t)}</h2><p class="mute small">${T(d)}</p><div class="list">${ROUT.filter(r => r[1] === k).map(rCarte).join("")}</div></div>`).join("")}
   <button class="btn ghost wide" data-be="lib">${T("Voir tous les étirements de la bibliothèque")}</button></section>`;
}
function routSheet(k) {
  const r = RT[k];
  openSheet(`<h2 class="ttl">${T(r[2])}</h2><p class="mute">${T(r[3])} · ${F("{0} min", minutes(r))}</p>
   <button class="btn wide" data-be="go" data-v="${k}" style="margin:10px 0">${T("Commencer")}</button>
   <div class="list">${r[4].map(([id, s, c]) => `<div class="pick" style="align-items:flex-start">${BY[id] ? ph(id) : ""}<span style="flex:1"><b><bdi>${esc(mvNom(id))}</bdi></b> <span class="tag g">${c ? F("{0} s de chaque côté", s) : F("{0} s", s)}</span><br><span class="mute small">${esc(MVT[id][IL])}</span></span></div>`).join("")}</div>
   <p class="note">${T("Arrête un mouvement qui fait mal.")}</p>`);
}
// Lecteur : chaque étape commence par quelques secondes pour se placer. Le temps est calculé sur l'horloge, pas sur les tics.
let P = null, tic = null, lock = null;
const veille = async on => { try { if (on) lock = await navigator.wakeLock?.request("screen"); else { await lock?.release(); lock = null; } } catch {} };
function stop() { clearInterval(tic); tic = null; P = null; veille(false); }
function jouer(k) { stop(); unlockAudio(); P = {k, l: etapes(RT[k]), i: 0, t0: Date.now()}; veille(true); etape(0); tic = setInterval(tick, 250); }
function etape(i) {
  P.i = i; P.prep = true; P.fin = Date.now() + PREP * 1000; P.pause = 0;
  const x = P.l[i], n = P.l[i + 1];
  openSheet(`<div id="bePlay"><p class="mute small ttl">${T(RT[P.k][2])} · ${bdi(i + 1 + "/" + P.l.length)}</p>
   ${BY[x.id] ? `<div style="max-width:420px;margin:0 auto">${ph(x.id, "anim")}</div>` : `<div class="beair" aria-hidden="true"></div>`}
   <h2 style="margin-top:12px"><bdi>${esc(mvNom(x.id))}</bdi></h2>${x.c ? `<span class="tag">${T(x.c)}</span>` : ""}
   <p class="small">${esc(MVT[x.id][IL])}</p>
   <div style="text-align:center"><span class="mute small" id="beE"></span><div class="big" id="beT" style="font-size:72px"></div></div>
   <div class="nprog gros"><i id="beB" style="background:var(--acc)"></i></div>
   <div class="bectl"><button class="btn ghost" data-be="prec" ${i ? "" : "disabled"}>${T("Précédent")}</button><button class="btn" data-be="pause" id="beP">${T("Pause")}</button><button class="btn ghost" data-be="suiv">${T(n ? "Suivant" : "Terminer")}</button></div>
   ${n ? `<p class="note">${T("Ensuite :")} <bdi>${esc(mvNom(n.id))}</bdi>${n.c ? " · " + T(n.c) : ""}</p>` : ""}</div>`);
  tick();
}
function tick() {
  if (!P || !$("#bePlay")) return stop();
  const x = P.l[P.i], left = Math.max(0, (P.pause || P.fin) - (P.pause ? 0 : Date.now()));
  if (!P.pause && left <= 0) {
    if (P.prep) { P.prep = false; P.fin = Date.now() + x.s * 1000; vibre(); return tick(); }
    beep(); vibre(); return suivant();
  }
  $("#beT").textContent = Math.ceil(left / 1000);
  $("#beE").textContent = T(P.pause ? "En pause" : P.prep ? "Place-toi" : "Tiens ou continue le mouvement");
  $("#beB").style.width = (P.prep ? 0 : 100 - left / x.s / 10) + "%";
}
const vibre = () => { try { navigator.vibrate?.(150); } catch {} };
function suivant() {
  if (P.i + 1 < P.l.length) return etape(P.i + 1);
  const k = P.k, s = Math.round((Date.now() - P.t0) / 1000); stop();
  put("bien", {id: uid(), t: "m", d: today(), r: k, s});
  openSheet(`<h2 class="ttl">${T("Routine terminée")}</h2><p>${F("« {0} » est ajoutée à ton suivi.", T(RT[k][2]))}</p><button class="btn wide" data-close>${T("Fermer")}</button>`);
  if (current() !== "seance") refresh();
}
function pause() {
  if (P.pause) { P.fin = Date.now() + P.pause; P.pause = 0; } else P.pause = Math.max(1, P.fin - Date.now());
  $("#beP").textContent = T(P.pause ? "Reprendre" : "Pause"); tick();
}
// L'écran peut se verrouiller pendant une routine : la demande de rester allumé est à refaire au retour.
document.addEventListener("visibilitychange", () => { if (P && !document.hidden) veille(true); });

// Routine adaptée aux muscles d'une séance.
const BAS = new Set(["quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"]), HAUT = new Set(["chest", "lats", "middle back", "shoulders", "biceps", "triceps", "forearms", "traps", "neck"]);
function zoneDe(exos) { const m = exos.map(e => BY[e.id]?.p[0]), b = m.some(x => BAS.has(x)), h = m.some(x => HAUT.has(x)); return b && !h ? "bas" : h && !b ? "haut" : "tout"; }
const reco = (p, exos, titre) => { const r = RT[p + "-" + zoneDe(exos)]; return `<div class="card soft"><h3>${T(titre)}</h3><p class="small">${T(r[2])} · ${F("{0} min", minutes(r))}</p><button class="btn sm" data-be="rout" data-v="${r[0]}">${T("Voir la routine")}</button></div>`; };
const echaufSeance = () => S.active ? reco("w", S.active.exos, "Guidé pour ta séance") : "";
const finSeance = s => reco("c", s.exos, "Retour au calme") + `<p class="small"><button class="nlink" data-be="mal">${T("Signaler une douleur ou une gêne")}</button></p>`;

// ---------- Suivi ----------
function barres(l, titre, mx, txt, seuil, note) {
  return `<div class="card set"><b class="small">${T(titre)}</b><div class="bars nbars">${l.map(x => `<button data-be="voir" data-v="${x.d}" aria-label="${esc(parseDay(x.d).toLocaleDateString(LOC(), {day: "numeric", month: "long"}))} : ${x.v ? txt(x.v) : T("Pas noté")}"><i style="height:${Math.min(100, x.v / mx * 100)}%;background:${x.c || "var(--acc)"};${x.v ? "" : "min-height:0"}"></i>${parseDay(x.d).getDate()}</button>`).join("")}${seuil ? `<span class="nseuil" style="bottom:calc(18px + (100% - 18px) * ${seuil / mx})"></span>` : ""}</div>${note ? `<p class="note">${note}</p>` : ""}</div>`;
}
function vSuivi() {
  const n = S.beP === 30 ? 30 : 7, l = nuits(n), q = nuits(14), so = l.filter(somOk).map(x => x.som), val = k => l.map(x => x[k]).filter(Boolean), e = l.map(x => etatJour(x.d));
  const ea = l.map(x => eau.get(x.d)).filter(Boolean), m = S.bien.filter(x => x.t === "m" && x.d > addD(today(), -n)), k = (t, v, s = "") => `<div><b>${T(t)}</b>${v}${s ? `<br><span class="note">${s}</span>` : ""}</div>`;
  const s5 = v => v == null ? "—" : bdi(fmtNum(v) + "/5"), sur = c => c ? F(c > 1 ? "sur {0} jours notés" : "sur {0} jour noté", c) : "";
  // Lien sommeil / récupération : seulement avec assez de jours des deux côtés.
  const min = besoinSom()[0], t = nuits(90).filter(x => somOk(x) && x.rec), A = t.filter(x => x.som >= min * 60).map(x => x.rec), B = t.filter(x => x.som < min * 60).map(x => x.rec);
  const j = S.bien.filter(x => x.t === "r").sort((a, b) => b.d.localeCompare(a.d)), lim = S.beH || 7;
  return `<section class="wrap sec narrow"><div class="seg" style="margin-bottom:14px">${[[7, "7 jours"], [30, "30 jours"]].map(([v, x]) => `<button class="chip ${n === v ? "on" : ""}" data-be="per" data-v="${v}" aria-pressed="${n === v}">${T(x)}</button>`).join("")}</div>
   <div class="kpis">${k("Sommeil moyen", so.length ? hm(avg(so)) : "—", sur(so.length))}${k("Récupération", s5(avg(val("rec"))), sur(val("rec").length))}${k("Fatigue", s5(avg(val("fat"))), sur(val("fat").length))}${k("Eau par jour", ea.length ? litres(avg(ea)) : "—", sur(ea.length))}${k("Jours de repos", e.filter(x => x === "repos" || x === "actif").length)}${k("Routines faites", m.length)}</div>
   ${barres(q.map(x => ({d: x.d, v: somOk(x) ? x.som / 60 : 0})), "Sommeil des 14 derniers jours", 11, v => hm(v * 60), min, F("Ligne : {0} h, le minimum conseillé", min))}
   ${barres(q.map(x => ({d: x.d, v: x.rec || 0, c: "var(--ok)"})), "Récupération des 14 derniers jours", 5, v => v + "/5")}
   ${A.length >= 5 && B.length >= 5 ? `<div class="card soft"><p class="small" style="margin:0">${F("Après au moins {0} h de sommeil, tu notes ta récupération {1} en moyenne, contre {2} après une nuit plus courte.", min, s5(avg(A)), s5(avg(B)))}</p></div>` : ""}
   <h2 style="margin:22px 0 12px">${T("Journal")}</h2>
   <div class="list">${j.slice(0, lim).map(x => `<button class="pick nlib" data-be="voir" data-v="${x.d}"><span style="flex:1"><b>${esc(fmtDate(x.d))}</b><br><span class="mute small">${[x.som ? T("Sommeil") + " " + hm(x.som) : "", x.rec ? T("Récupération") + " " + bdi(x.rec + "/5") : "", x.fat ? T("Fatigue") + " " + bdi(x.fat + "/5") : "", x.cour ? T("Courbatures") + " " + bdi(x.cour + "/5") : "", x.repos ? T("Repos") : ""].filter(Boolean).join(" · ")}${x.note ? `<br>${esc(x.note)}` : ""}</span></span><span class="chev" aria-hidden="true">›</span></button>`).join("") || `<div class="empty">${T("Note ta première journée dans l'onglet Jour.")}</div>`}</div>
   ${j.length > lim ? `<button class="btn ghost wide" data-be="plus" style="margin-top:12px">${T("Voir plus")}</button>` : ""}</section>`;
}

// ---------- Jour ----------
function vJour() {
  const d = jourBE(), j = jour(d), td = d === today();
  return `<section class="wrap sec narrow"><div class="row ndate"><button class="btn sm ghost chev" data-be="jour" data-v="-1" aria-label="${T("Jour précédent")}">‹</button><b>${td ? T("Aujourd'hui") : esc(parseDay(d).toLocaleDateString(LOC(), {weekday: "long", day: "numeric", month: "long"}))}</b><button class="btn sm ghost chev" data-be="jour" data-v="1" aria-label="${T("Jour suivant")}" ${td ? "disabled" : ""}>›</button></div>
   <div id="beCons">${conseilHtml()}</div>
   <div class="card set"><h3>${T("Comment tu te sens")}</h3>${echelle("rec", j.rec)}${echelle("fat", j.fat)}${echelle("cour", j.cour)}
    <label style="display:block;margin-top:14px"><b>${T("Note (facultatif)")}</b><textarea class="f" rows="2" data-bei="note" maxlength="500" placeholder="${T("Stress, humeur, travail, maladie…")}" style="padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);width:100%">${esc(j.note || "")}</textarea></label></div>
   <div class="card set"><h3>${T("Sommeil")}</h3><div class="pgfields"><label><b>${T("Couché à")}</b><input class="f" type="time" data-bei="cou" value="${esc(j.cou || "")}"></label><label><b>${T("Levé à")}</b><input class="f" type="time" data-bei="lev" value="${esc(j.lev || "")}"></label></div>
    <p class="small" id="beSom">${somTxt(j)}</p>${echelle("q", j.q)}</div>
   ${eauHtml(d)}${reposHtml(d)}</section>`;
}
const ONG = {jour: ["Jour", vJour], mal: ["Douleurs", vDouleurs], rout: ["Routines", vRoutines], suivi: ["Suivi", vSuivi]};
function view() {
  const v = ONG[S.beV] ? S.beV : "jour";
  return `<section class="band nband"><div class="wrap"><h1>${T("Récupération")}</h1><p class="mute">${T("Sommeil, eau, repos, fatigue, douleurs et mobilité")}</p>
    <div class="nong">${Object.entries(ONG).map(([k, [l]]) => `<button class="${k === v ? "on" : ""}" data-be="onglet" data-v="${k}" aria-pressed="${k === v}">${T(l)}</button>`).join("")}</div></div></section>${ONG[v][1]()}`;
}

// ---------- Accueil ----------
function home() {
  const d = today(), j = jour(d), w = eau.get(d), c = conseil(), mal = douleurs(true).filter(aVoir).length;
  const l = [j.rec ? T("Récupération") + " " + bdi(j.rec + "/5") : "", somOk(j) ? T("Sommeil") + " " + hm(j.som) : "", w ? T("Eau") + " " + bdi(litres(w)) : ""].filter(Boolean).join(" · ");
  return `<section class="wrap" style="padding-top:20px"><div class="card" style="border:2px solid var(--acc)"><a class="ncta" href="#recup" style="border:0">
    <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>
    <span style="flex:1"><b style="font-size:18px">${T("Récupération et bien-être")}</b><br><span class="mute small">${l || T("Sommeil, eau, repos, fatigue, douleurs et mobilité")}</span></span><span aria-hidden="true" style="font-size:22px" class="chev">›</span></a>
    ${j.rec ? c ? `<p class="small" style="margin-bottom:0"><b>${T(c[1])}.</b> ${esc(c[2])}</p>` : "" : `<div class="beq"><b class="small">${T("À quel point as-tu récupéré aujourd'hui ?")}</b>${boutons("rec", 0, "vite")}<div class="row note" style="justify-content:space-between"><span>${T(ECH.rec[1][0])}</span><span>${T(ECH.rec[1][4])}</span></div></div>`}
    ${retardEau() ? `<div class="row" style="justify-content:space-between;margin-top:10px"><span class="small">${F("Pense à boire : {0} sur {1}", bdi(litres(w)), bdi(litres(eauBut(d))))}</span><button class="btn sm ghost" data-be="eauj" data-v="250"><bdi>+ 250 ml</bdi></button></div>` : ""}
    ${mal ? `<p class="small bewarn">${T("Une douleur forte ou qui dure est notée.")} <button class="nlink" data-be="onglet" data-v="mal">${T("Voir")}</button></p>` : ""}</div></section>`;
}
const reglages = () => `<button class="btn sm ghost" data-be="rappel" style="margin-top:10px">${T("Rappels pour boire")}</button>`;

// ---------- Événements ----------
const ACT = {
  onglet: v => { S.beV = v; if (current() !== "recup") location.hash = "#recup"; else { render(); scrollTo(0, 0); } },
  jour: v => { S.beD = addD(jourBE(), +v); refresh(); },
  voir: v => { S.beD = v; ACT.onglet("jour"); },
  note: v => { const [k, n] = v.split("-"), d = jourBE(); noter(d, {[k]: jour(d)[k] === +n ? 0 : +n}); refresh(); },
  vite: v => { noter(today(), {rec: +v.split("-")[1]}); refresh(); },
  eau: v => { eau.add(jourBE(), +v); refresh(); }, eauj: v => { eau.add(today(), +v); refresh(); },
  repos: () => { const d = today(); noter(d, {repos: !jour(d).repos}); refresh(); },
  rappel: rappelSheet, rh: v => { S.prefs.eauR = {...heuresRappel().r, h: +v}; saveLocal(); rappelSheet(); }, rics: rappelIcs,
  mal: v => malSheet(v), malmaj: v => malSheet("", S.bien.find(x => x.id === v)),
  malfin: v => { put("bien", {...S.bien.find(x => x.id === v), fin: today()}); refresh(); toast(T("Douleur terminée")); },
  malsup: v => confirmBox("Supprimer cette douleur de ton suivi ?", () => { del("bien", v); refresh(); }, "Supprimer"),
  menager: v => eviterZone(v),
  rout: routSheet, go: jouer, prec: () => P && etape(P.i - 1), suiv: () => P && suivant(), pause: () => P && pause(),
  lib: () => ctx.voirEtirements(),
  per: v => { S.beP = +v; refresh(); }, plus: () => { S.beH = (S.beH || 7) + 14; refresh(); }
};
document.addEventListener("click", ev => { const t = ev.target.closest("[data-be]"); if (t && !t.disabled) ACT[t.dataset.be]?.(t.dataset.v); });
// Les champs d'heure n'affichent que leur résultat : redessiner l'écran fermerait la roulette de l'iPhone.
document.addEventListener("input", ev => {
  const t = ev.target, k = t.dataset.bei; if (!k) return;
  if (k === "n") $("#beN").innerHTML = bdi(t.value + "/10");
  if (k === "note") noter(jourBE(), {note: t.value.trim() ? t.value : ""});
  if (k === "cou" || k === "lev") {
    const j = {...jour(jourBE()), [k]: t.value}; j.som = j.cou && j.lev ? dureeSom(j.cou, j.lev) : 0;
    garder(j); $("#beSom").innerHTML = somTxt(j); $("#beCons").innerHTML = conseilHtml();
  }
  if ((k === "ra" || k === "rb") && t.value) { S.prefs.eauR = {...heuresRappel().r, [k[1]]: t.value}; saveLocal(); $("#beRl").innerHTML = rappelListe(); $("#beRb").disabled = !heuresRappel().l.length; }
});
document.addEventListener("submit", ev => { if (ev.target.id === "beMal") { ev.preventDefault(); enregistrerMal(ev.target); } });

return {view, home, reposVoulu, wexMal, wexBtn, echaufSeance, finSeance, reglages};
};
