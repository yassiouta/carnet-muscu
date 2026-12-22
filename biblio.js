// Bibliothèque d'exercices : famille de mouvement, matériel, difficulté, schéma des muscles,
// variantes, alternatives, vidéo et filtres. Les textes sont dans biblio-data.js ; app.js fournit l'état (ctx).
window.BIBLIOTHEQUE = ctx => {
const {S, T, F, LANG, esc, name, nomLoc, ph, okEx, prof, rang, simIds, BY, EX, GRP, TECH, FR, MUS, EQ, LVL, CAT, WU} = ctx;
const D = window.BIBLIO, L = window.TRI;

// ---------- Famille ----------
// Première règle qui correspond à l'identifiant ; l'ordre compte (du plus précis au plus général).
// « gen » : mouvement à part, sans étapes communes ; GENT donne alors son type pour le filtre.
const GENT = [[/Handstand|Anti-Gravity/, "pv"], [/Svend|Isometric_(Chest|Wipers)/, "ph"], [/Halo|Crucifix|Iron_Cross|Car_Drivers|Cuban|Battling/, "el"], [/Middle_Back_Shrug/, "th"], [/Scapular|Incline_Pushdown/, "tv"], [/Kneeling_Squat/, "sq"], [/Seated_Good/, "ch"],
  [/Hip_Flexion|Ham_Raise|Reverse_Calf|Balance/, "jb"], [/Wrist/, "ap"], [/_Pull$|Jammer|Mountain|Arm_Drill/, "ex"], [/Windmill|Bent_Press|Turkish|Wind_Sprints|Spider_Crawl|Figure_8|Pass_Between|Pirate/, "ab"]];
const R = [
  [/^(Kneeling_Arm_Drill|Mountain_Climbers|Middle_Back_Shrug|Scapular_Pull-Up|Cable_Incline_Pushdown|Kneeling_Squat|Seated_Good_Mornings|Hip_Flexion_with_Band|Smith_Machine_Reverse_Calf_Raises|Crucifix|Iron_Cross|Car_Drivers|Cuban_Press|Clean_Pull|Snatch_Pull|Kettlebell_Sumo_High_Pull|Wrist_Roller|Wrist_Rotations_with_Straight_Bar|Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl)$|Ham_Raise|Linear_Jammer/, "gen"],
  [/Bent_Over_Low-Pulley_Side/, "rear"], [/Dip_Machine/, "dip"],
  [/SMR/, "smr"], [/^Adductor$/, "smr"],
  [/Isometric_Neck|Neck_Resistance/, "neck"],
  [/Circles|Arm_Drill|Inchworm|Groiners|Dynamic_|Worlds_Greatest|Cat_Stretch|Iron_Crosses|Round_The_World|Windmills|Torso_Rotation|Toe_Touchers|Standing_Pelvic_Tilt|Leg_Raises$|Shoulder_Raise$|Crossover_Reverse_Lunge|Scissor_Kick|Lower_Back_Curl/, "mobil", "stretching"],
  [/^Superman/, "backext"], [/Pelvic_Tilt_Into_Bridge/, "bridge"], [/^Split_Squats/, "lunge"], [/^Sit_Squats/, "squat"], [/^Frog_Hops/, "jump"],
  [/./, "stretch", "stretching"], [/./, "cardio", "cardio"],
  [/Wind_Sprints|Spider_Crawl/, "gen"], [/Flutter_Kicks/, "glute"], [/Balance_Board|Downward_Facing_Balance/, "gen"],
  // Explosif
  [/Plyo.*Push|Drop_Push|Push-Up_Depth/, "pushup"], [/Isometric_Chest_Squeezes|Svend_Press|Isometric_Wipers/, "gen"],
  [/Chest_Push|Chest_Pass|_Throw|Slam|Sledgehammer|Heavy_Bag|Return_Push|Medicine_Ball_Full_Twist/, "throw"], [/Kettlebell_Swings|Vertical_Swing/, "swing"],
  [/./, "jump", "plyometrics"], [/Jump_Squat|Lunge_Sprint/, "jump"],
  // Force athlétique, haltérophilie, strongman
  [/Jerk_Dip_Squat|Olympic_Squat|Overhead_Squat|Frankenstein|Overhead_Kettlebell_Squats/, "squat"], [/Clean_Shrug|Snatch_Shrug/, "shrug"],
  [/Clean_Deadlift|Snatch_Deadlift/, "deadlift"], [/Turkish|Pirate/, "gen"], [/Bottoms-Up_Clean|Clean|Snatch|Jerk|Push_Press|Rack_Delivery|Thruster/, "oly", null, /Front_Squat_Clean/],
  [/Car_Deadlift|Rickshaw_Deadlift|Axle_Deadlift|Atlas|Keg|Sandbag|Tire_Flip/, "deadlift"], [/Log_Lift|Circus_Bell/, "oly"],
  [/./, "carry", "strongman"], [/^Sled_Overhead_Backward/, "carry"],
  // Épaules
  [/Rotation/, "cuff", null, /Reverse_Flyes|Pallof|Wrist/], [/Upright.*Row|Row_To_Neck/, "upright"], [/Shrug/, "shrug"],
  [/Face_Pull|Rear.*Delt|Rear_Lateral|Reverse.*Fly|Pull_Apart|Back_Flyes|Y_Raise/, "rear"], [/Anti-Gravity|Halo|Battling|Kettlebell_Figure|Pass_Between|Handstand/, "gen"],
  [/Front.*Raise$|Front_.*Raise|Front_Delt_Raise|Front_Barbell_Raise|Incline_Shoulder_Raise|Straight_Raises|Alternating_Deltoid|Single_Dumbbell_Raise/, "front", null, /Pullover/],
  [/Lateral_Raise|Side_Lateral|Side_Laterals|Scaption|Power_Partials|Low-Pulley_Deltoid|^Dumbbell_Raise/, "lateral"],
  // Abdos, avant-bras
  [/Windmill|Bent_Press/, "gen"], [/Side_Bend/, "sidebend", null, /Crunch/], [/Twist|Wood_Chop|Judo|Landmine_180|Pallof_Press_With|Cable_Lift$|Spell/, "twist", null, /Crunch|Flyes/],
  [/Rollout|Ab_Roller|Fallout/, "rollout"], [/^Plank|Side_Bridge|Pallof|Dead_Bug/, "plank"],
  [/Leg_Raise|Hip_Raise|Reverse_Crunch|Leg_Pull|Pull-In|Hanging_Pike|Butt-Ups|Bottoms_Up$|Knee_Hip|Leg_Tucks|Gorilla/, "legraise"], [/Crunch|Sit-Up|Air_Bike|Heel_Touchers|Cocoons|Jackknife|Elbow_to_Knee|Otis/, "crunch"],
  [/Wrist|Pronation$|Supination$/, "wrist"], [/Pinch|Squeeze|Finger_Curls/, "grip"],
  // Bras
  [/Kickback/, "kickback", null, /Glute|Cable_Kickback/], [/Bent-Over.*Triceps_Extension/, "kickback"], [/Pushdown/, "pushdown"],
  [/Tricep.*Extension|Triceps_Press|Triceps_Overhead|Skull|Tate|Overhead_Triceps|Body-Up|Body_Tricep|Chain_Handle/, "triext", null, /Halo/],
  [/Curl/, "curl", null, /Leg|Hamstring/],
  // Poitrine
  [/Dips|_Dip/, "dip"], [/Push-?_?[Uu]p|Pushups/, "pushup"], [/Pullover/, "pullover"], [/Fly|Crossover|Cross_Over|Butterfly|Cable_Iron|Around_The_Worlds/, "fly"], [/Floor_Press/, "floor"],
  [/Shoulder_Press|Military|Arnold|Press_Behind|Bradford|Palms?-In|Seated_Dumbbell_Press|See-?[Ss]aw|Kettlebell_(Seated_)?Press|Para_Press|Standing_(Alternating_)?Dumbbell_Press/, "ohp"],
  [/Leg_Press/, "legpress", null, /Calf/], [/Bench_Press|Incline.*Press|Bench_With_Palms|Chest_Press|Guillotine|Neck_Press|Smith_Press|Decline.*Press|Board_Press|Pin_Presses|Chain_Press|JM_Press|Close-Grip.*Press/, "bench"],
  // Dos
  [/Straight-Arm/, "straightpull"], [/Pulldown/, "pulldown", null, /Pull-Ups/], [/Pull-?_?[Uu]p|Chin|Muscle_Up|London|Rope_Climb/, "pullup"], [/Row|Bench_Pull/, "row"],
  // Jambes
  [/Calf|Calves/, "calf"], [/Leg_Extension/, "legext"], [/Leg_Curl|Hamstring_Curl|Hamstring_Slides|Prone_Manual/, "legcurl"], [/Adduct|^Thigh_Adductor/, "adduct"], [/Abductor|Monster/, "abduct"],
  [/Step.[Uu]p/, "stepup"], [/Hip_Thrust|Glute_Bridge|Lift_Bridge|Hip_Bridge|Hip_Lift/, "bridge"], [/Kickback|Leg_Lift|Hip_Extension/, "glute"],
  [/Hyperext|Back_Extension/, "backext"], [/Romanian|Stiff|Good_Morning|Pull_Through|One-Legged_Deadlift/, "hinge", null, /Lunge/], [/Deadlift|Rack_Pull/, "deadlift"],
  [/Lunge|Split_Squat/, "lunge"], [/Squat/, "squat"]
];
const FAM = {};
const fam = id => FAM[id] ||= (() => { const e = BY[id]; if (!e || e.perso) return "gen"; const r = R.find(([re, , cat, non]) => (!cat || e.c === cat) && re.test(id) && !(non && non.test(id))); return r ? r[1] : "gen"; })();
const fiche = id => D.F[fam(id)];
const type = id => fiche(id).g || (BY[id]?.perso ? "" : GENT.find(([re]) => re.test(id))?.[1] || "");

// ---------- Muscles, matériel, difficulté ----------
const second = e => { const s = e.s.length || e.perso || !["strength", "powerlifting", "olympic weightlifting", "strongman", "plyometrics"].includes(e.c) ? e.s : fiche(e.id).s; return s.filter(m => !e.p.includes(m)); };
const NIV = ["beginner", "intermediate", "expert"];
// La base classe « débutant » des mouvements très techniques : on relève ceux-là.
const MINI = [[/Muscle_Up|One_Arm_Chin|Single-Arm_Push-Up|Handstand|Pistol|Turkish|Hanging_Pike/, 2], [/^(Pullups|Chin-Up|Weighted_Pull|Wide-Grip_Rear_Pull|V-Bar_Pullup|Barbell_Squat|Barbell_Full_Squat|Front_Barbell_Squat|Barbell_Deadlift|Sumo_Deadlift|Dips_|Ring_Dips|Bent_Over_Barbell_Row)/, 1]];
const niveau = e => { if (!e.l) return ""; let n = NIV.indexOf(e.l); if (["oly", "swing"].includes(fam(e.id))) n = Math.max(n, 1); for (const [re, v] of MINI) if (re.test(e.id)) n = Math.max(n, v); return NIV[n] || e.l; };
const XR = [
  ["smith", /Smith/], ["trap", /Trap_Bar/], ["pup", /Preacher/], ["bi", /Incline_(?!Push)/], ["bd", /Decline_(?!Push)/], ["b", /Bench|Flyes|Pullover|Skullcrusher|Seated_.*(Dumbbell|Barbell)/],
  ["par", /Dips_-|Parallel_Bar/], ["bar", /Pull-?_?[Uu]ps?$|Pullups|Chin-Up|Chins|(Grip|Arm|Gorilla)_Chin|Hanging_(Leg|Pike)|Muscle_Up|Scapular/], ["box", /Box(?!ing)|Step.[Uu]p|Depth_Jump|Bench_Jump/], ["corde", /Rope_(?!Climb|Jump)|_Rope(?!s)|^Face_Pull/],
  ["ball", /Exercise_Ball|Stability_Ball|Physioball|Ball_Leg_Curl/], ["plate", /Plate_(?!Movers)/], ["strap", /Suspended|with_Straps/], ["ring", /Ring_Dips/], ["chain", /Chain/], ["band", /Bands?(_|$)/], ["sled", /Sled(?!ge)|Prowler|Drag_(?!Curl)/], ["wheel", /Ab_Roller/],
  ["rack", /^(Barbell_(Full_)?Squat|Front_Barbell_Squat|Box_Squat|Rack_Pull|Standing_Military_Press|Barbell_Bench_Press|Pin_Presses)/], ["mur", /Wall/], ["chaise", /Chair_(?!Squat)/]
];
function materiel(e) {
  const x = e.perso ? [] : XR.filter(([, re]) => re.test(e.id)).map(r => r[0]), out = [];
  const garde = x.filter(k => !(k === "b" && (x.includes("bi") || x.includes("bd") || x.includes("pup") || ["cable", "machine", "body only"].includes(e.q) && !/Bench_(?!Press)/.test(e.id))) && !((k === "bi" || k === "bd") && e.q === "machine" && !x.includes("smith")) && !(k === "ball" && e.q === "exercise ball") && !(k === "band" && e.q === "bands"));
  if (!(garde.length && (e.q === "other" || !e.q)) && !garde.includes("smith")) out.push(T(EQ[e.q] || "Sans matériel"));
  return [...out, ...garde.map(k => L(D.X[k]))];
}

// ---------- Schéma des muscles ----------
function corps(e) {
  const zones = l => new Set(l.flatMap(m => m === "upper back" ? ["traps", "middle back"] : m)), p = zones(e.p), s = zones(second(e)), cl = m => { const l = m.split(" "), has = set => [...set].some(x => m === x || (!["lower back", "middle back"].includes(m) && l.includes(x))); return has(p) ? "p" : has(s) ? "s" : ""; };
  const vue = (k, lab) => `<figure><svg viewBox="0 0 100 200" aria-hidden="true">${D.CORPS[k].map(([m, ps]) => ps.map(pt => `<polygon class="${m ? cl(m) : ""}" points="${pt}"/>`).join("")).join("")}</svg><figcaption>${T(lab)}</figcaption></figure>`;
  const noms = l => l.map(m => esc(T(MUS[m] || m))).join(LANG === "ar" ? "، " : ", ");
  return `<h3 class="bh">${T("Muscles sollicités")}</h3><div class="card corps"><div class="vues" dir="ltr">${vue("av", "Face")}${vue("ar", "Dos (vue arrière)")}</div>
    <dl><div><dt><i class="p"></i>${T("Muscles principaux")}</dt><dd>${noms(e.p)}</dd></div><div><dt><i class="s"></i>${T("Muscles secondaires")}</dt><dd>${second(e).length ? noms(second(e)) : T("Aucun : le travail est ciblé")}</dd></div></dl></div>`;
}

// ---------- Variantes et alternatives ----------
const mots = id => new Set(id.toLowerCase().split(/[_\-]+/).filter(x => x.length > 2));
const proche = (a, b) => { const A = mots(a), B = mots(b); let n = 0; A.forEach(x => B.has(x) && n++); return n / Math.max(A.size, B.size, 1); };
// Versions qui mettent le cou ou les épaules en danger : elles restent dans la liste, mais ne sont jamais conseillées ici.
const RISQUE = /Neck_Press|Guillotine|Behind_(The_)?Neck|Kipping/;
const COURANT = ["barbell", "dumbbell", "machine", "cable", "body only"];
// Variante : même mouvement avec le même matériel (prise, angle, appui différents).
function variantes(id) {
  const e = BY[id], f = fam(id); if (e.perso || f === "gen") return [];
  return EX().filter(x => x.id !== id && !x.perso && !RISQUE.test(x.id) && x.p[0] === e.p[0] && x.q === e.q && fam(x.id) === f && (x.c === e.c || (x.c !== "stretching" && e.c !== "stretching")))
    .sort((a, b) => rang(b) - rang(a) || proche(id, b.id) - proche(id, a.id)).slice(0, 5).map(x => x.id);
}
// Alternative : même muscle avec un autre matériel ou un autre mouvement ; tient compte du profil (matériel, zones à éviter).
function alternatives(id, sauf) {
  const e = BY[id], p = prof(), non = new Set([id, ...sauf]);
  const meme = ["stretching", "cardio", "plyometrics"].includes(e.c) ? EX().filter(x => x.id !== id && x.c === e.c && !x.perso && (e.c === "cardio" || x.p[0] === e.p[0])).sort((a, b) => proche(id, b.id) - proche(id, a.id)).map(x => x.id).filter(x => !non.has(x)) : [];
  const base = meme.length ? meme : [...(GRP[id]?.ids || []), ...simIds(id, true).sort((a, b) => (fam(b) === fam(id)) - (fam(a) === fam(id)) || rang(BY[b]) - rang(BY[a]))];
  const l = [...new Set(base)].filter(x => BY[x] && !non.has(x) && !RISQUE.test(x)), ok = l.filter(x => okEx(x, p)), src = ok.length ? ok : l, out = [], vu = {};
  // D'abord un exercice par matériel, puis on complète.
  for (const x of src) if (COURANT.includes(BY[x].q) && !vu[BY[x].q] && out.length < 6) { vu[BY[x].q] = 1; out.push(x); }
  for (const x of src) if (out.length < 6 && !out.includes(x)) out.push(x);
  return out;
}
const liste = ids => `<div class="list" style="margin:8px 0">${ids.map(y => `<button class="pick" data-open="${esc(y)}">${ph(y)}<span><b>${esc(name(y))}</b><br><span class="mute small">${esc(materiel(BY[y]).join(" · "))}${niveau(BY[y]) ? " · " + esc(T(LVL[niveau(BY[y])])) : ""}</span></span></button>`).join("")}</div>`;

// ---------- Fiche ----------
const VIDEO = {fr: " musculation technique", es: " técnica gimnasio"}; // mots ajoutés au nom pour trouver des vidéos dans la langue
const videoUrl = e => "https://www.youtube.com/results?search_query=" + encodeURIComponent((nomLoc(e.id) || e.perso) && VIDEO[LANG] ? name(e.id) + VIDEO[LANG] : e.n + " exercise proper form");
const video = e => `<a class="btn ghost wide" data-video href="${esc(videoUrl(e))}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>${T("Voir des vidéos de démonstration")}</a><p class="note" style="margin:6px 0 0">${T("Ouvre une recherche YouTube, avec internet. Le reste de la fiche marche hors ligne.")}</p>`;
function resume(e) {
  const lignes = [["Matériel", materiel(e).join(", ")], ["Difficulté", niveau(e) ? T(LVL[niveau(e)]) : ""], ["Mouvement", [type(e.id) ? L(D.G[type(e.id)]) : "", e.m ? T(e.m === "compound" ? "Polyarticulaire" : "Isolation") : ""].filter(Boolean).join(" · ")]];
  return `<dl class="card infos">${lignes.filter(l => l[1]).map(([k, v]) => `<div><dt>${T(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
const ol = (l, attr = "") => `<ol class="steps" ${attr}>${l.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`, ul = (l, c) => `<ul class="${c}">${l.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`;
// tr : instructions détaillées déjà traduites ; bouton : bouton de traduction (version claude.ai).
function technique(e, tr, bouton) {
  if (e.perso) return e.i.length ? `<h3 class="bh">${T("Notes")}</h3>${e.i.map(x => `<p>${esc(x)}</p>`).join("")}` : "";
  const t = TECH[e.id], f = fiche(e.id), g = !t && LANG !== "en" && f.st.length;
  const etapes = t ? ol(t.etapes.map(T)) : g ? ol(f.st.map(L)) : "", detail = tr ? ol(tr) : ol(e.i, `lang="en" dir="ltr"`) + bouton;
  const erreurs = t ? t.erreurs.map(T) : f.er.map(L);
  return `<h3 class="bh">${T("Étapes")}</h3>${etapes || `<div id="instr" data-id="${esc(e.id)}">${detail}</div>`}
    ${!etapes && LANG !== "en" && !tr && !bouton ? `<p class="note">${T("(texte d'origine en anglais)")}</p>` : ""}
    ${g ? `<p class="note">${T("Repères communs à ce type de mouvement.")}</p>` : ""}
    ${etapes && e.i.length ? `<details class="card det"><summary>${T(LANG === "en" || tr ? "Instructions détaillées" : "Instructions détaillées (en anglais)")}</summary><div id="instr" data-id="${esc(e.id)}">${detail}</div></details>` : ""}
    <h3 class="bh">${T("Respiration")}</h3><p class="card resp">${esc(L(D.B[f.b]))}</p>
    <h3 class="bh">${T("Erreurs fréquentes")}</h3>${ul(erreurs, "err")}
    <h3 class="bh">${T("Conseils")}</h3>${ul(f.ti.map(L), "ticks")}`;
}
function liens(e) {
  const v = variantes(e.id), a = alternatives(e.id, v);
  return (v.length ? `<h3 class="bh">${T("Variantes")}</h3><p class="note">${T("Le même mouvement avec une autre prise, un autre angle ou un autre appui.")}</p>${liste(v)}` : "")
    + (a.length ? `<h3 class="bh">${T("Exercices alternatifs")}</h3><p class="note">${T("Pour travailler le même muscle autrement, si la machine est prise ou si le mouvement te gêne.")}</p>${liste(a)}` : "");
}

// ---------- Recherche et filtres ----------
const plat = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").toLowerCase();
const PLAT = {};
const cherche = (e, t) => { const s = PLAT[e.id] && !e.perso ? PLAT[e.id] : PLAT[e.id] = plat(e.n + " " + (FR[e.id] || "") + " " + (nomLoc(e.id) || "") + " " + (window.AR_NAMES?.[e.id] || "")); return plat(t).split(/\s+/).every(m => s.includes(m)); };
const barre = q => q === "barbell" || q === "e-z curl bar";
const VIDE = {q: "", m: "", eq: "", cat: "", lvl: "", mv: "", n: 30};
function filtered() {
  const l = S.lib, t = l.q.trim();
  return EX().filter(e => (l.cat === "warmup" ? WU.has(e.id) : !l.cat || e.c === l.cat) && (!l.m || viseMuscle(e, l.m)) && (!l.eq || e.q === l.eq || (l.eq === "barbell" && barre(e.q)))
    && (!l.lvl || niveau(e) === l.lvl) && (!l.mv || (l.mv === "compound" || l.mv === "isolation" ? e.m === l.mv : type(e.id) === l.mv)) && (!t || cherche(e, t)))
    .sort((a, b) => rang(b) - rang(a) || name(a.id).localeCompare(name(b.id)));
}
const RAPIDE = [["machine", "Machine"], ["dumbbell", "Haltères"], ["barbell", "Barre"], ["body only", "Poids du corps"], ["cable", "Poulie"]];
function filtres() {
  const l = S.lib, opt = (o, v, tout) => `<option value="">${T(tout)}</option>` + o.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(n)}</option>`).join(""), tr = o => Object.entries(o).map(([k, n]) => [k, T(n)]);
  const sel = (id, lab, html, v) => `<select class="f ${v ? "act" : ""}" id="${id}" aria-label="${T(lab)}">${html}</select>`;
  const n = [l.m, l.eq, l.cat, l.lvl, l.mv].filter(Boolean).length;
  return `<div class="filters bib">
    <input class="f q" id="libQ" type="search" placeholder="${T("Rechercher (ex : squat, curl, développé…)")}" value="${esc(l.q)}" aria-label="${T("Rechercher un exercice")}">
    <div class="chips q" role="group" aria-label="${T("Matériel")}">${RAPIDE.map(([k, n]) => `<button class="chip ${l.eq === k ? "on" : ""}" aria-pressed="${l.eq === k}" data-eq="${k}">${T(n)}</button>`).join("")}</div>
    ${sel("libM", "Muscle", opt(tr(MUS), l.m, "Tous les muscles"), l.m)}
    ${sel("libE", "Matériel", opt(tr(EQ), l.eq, "Tout le matériel"), l.eq)}
    ${sel("libL", "Difficulté", opt(tr(LVL), l.lvl, "Tous les niveaux"), l.lvl)}
    ${sel("libV", "Mouvement", opt([["compound", T("Polyarticulaire")], ["isolation", T("Isolation")], ...Object.entries(D.G).map(([k, v]) => [k, L(v)])], l.mv, "Tous les mouvements"), l.mv)}
    ${sel("libC", "Type", opt(tr(CAT), l.cat, "Tous les types"), l.cat)}
    <button class="btn ghost" data-libreset ${n || l.q ? "" : "disabled"}>${n ? F("Tout effacer ({0})", n) : T("Tout effacer")}</button></div>`;
}
const CHAMP = {libM: "m", libE: "eq", libL: "lvl", libV: "mv", libC: "cat"};
return {fam, type, fiche, niveau, materiel, second, corps, resume, video, technique, etapes: ol, liens, variantes, alternatives, filtered, filtres, cherche, VIDE, CHAMP};
};
