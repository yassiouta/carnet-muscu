// Coach intégré : comprend une demande en langage courant (FR / EN / AR), prépare une séance avec les exercices
// de la base et répond aux questions de musculation. Aucun service externe : tout marche hors ligne.
// Ce fichier ne touche pas à la page : COACH(ctx).reply(texte, état) renvoie {t: [paragraphes], ex: [ids], chips, acts, draft}.
{
// ---------- Exercices : façons de les appeler → variante selon le matériel ----------
// b barre, d haltères, m machine, c poulie, s Smith machine, w poids du corps, e élastique, z barre EZ. La première variante est celle par défaut.
const X = [
  ["developpe couche|developpe|developper couche|dev couche|dc|couche|bench press|bench|flat bench|chest press|developpe pec|بنش|بنش برس|بنش مستوي", {b: "Barbell_Bench_Press_-_Medium_Grip", d: "Dumbbell_Bench_Press", m: "Leverage_Chest_Press", s: "Smith_Machine_Bench_Press", c: "Cable_Chest_Press", w: "Pushups"}],
  ["developpe incline|developper incline|developpe couche incline|developpe incline couche|developper couche incline|dev incline|dev couche incline|couche incline|incline couche|incline|di|incline bench press|incline press|incline bench|incline chest press|بنش مايل|بنش علوي|بنش اعلي|مايل", {b: "Barbell_Incline_Bench_Press_-_Medium_Grip", d: "Incline_Dumbbell_Press", m: "Leverage_Incline_Chest_Press", s: "Smith_Machine_Incline_Bench_Press", c: "Incline_Cable_Chest_Press", w: "Push-Ups_With_Feet_Elevated"}],
  ["developpe decline|developpe couche decline|developper decline|decline|couche decline|decline bench press|decline press|decline bench|بنش سفلي", {b: "Decline_Barbell_Bench_Press", d: "Decline_Dumbbell_Bench_Press", m: "Leverage_Decline_Chest_Press"}],
  ["developpe couche prise serree|developpe serre|developpe prise serree|couche serre|close grip bench press|close grip bench", {b: "Close-Grip_Barbell_Bench_Press", s: "Smith_Machine_Close-Grip_Bench_Press"}],
  ["presse pec|presse pectorale|presse pectoraux|chest press machine|machine pec", {m: "Leverage_Chest_Press"}],
  ["ecarte|ecarte couche|ecarte pec|fly|flye|chest fly|pec fly|تفتيح|تفتيح صدر", {d: "Dumbbell_Flyes", m: "Butterfly", c: "Cable_Crossover", e: "Cross_Over_-_With_Bands"}],
  ["ecarte incline|incline fly|incline flye", {d: "Incline_Dumbbell_Flyes", c: "Incline_Cable_Flye"}],
  ["butterfly|pec deck|papillon|pec dec|فراشه", {m: "Butterfly"}],
  ["vis a vis|poulie vis a vis|crossover|cable crossover|cross over|cable fly|كروس اوفر", {c: "Cable_Crossover"}],
  ["pompe|push up|pushup|press up|تمرين ضغط|بوش اب", {w: "Pushups"}],
  ["dip|dip pec|chest dip|متوازي", {w: "Dips_-_Chest_Version", m: "Dip_Machine"}],
  ["dip triceps|tricep dip", {w: "Dips_-_Triceps_Version", m: "Dip_Machine"}],
  ["pull over|pullover", {d: "Bent-Arm_Dumbbell_Pullover", c: "Straight-Arm_Pulldown"}],
  ["traction|pull up|pullup|traction pronation|عقله", {w: "Pullups", e: "Band_Assisted_Pull-Up"}],
  ["traction supination|chin up|chinup", {w: "Chin-Up"}],
  ["tirage|tirage vertical|tirage poitrine|tirage haut|tirage dos|poulie haute|lat pulldown|pulldown|pull down|سحب|سحب امامي|سحب عالي|سحب ظهر", {c: "Wide-Grip_Lat_Pulldown", e: "Band_Assisted_Pull-Up"}],
  ["tirage serre|tirage prise serree|tirage poitrine serre|close grip pulldown", {c: "Close-Grip_Front_Lat_Pulldown"}],
  ["tirage horizontal|tirage bas|tirage assis|poulie basse|seated row|seated cable row|cable row|سحب ارضي|تجديف جالس", {c: "Seated_Cable_Rows", m: "Leverage_Iso_Row"}],
  ["rowing|row|rowing barre|bent over row|barbell row|تجديف", {b: "Bent_Over_Barbell_Row", d: "One-Arm_Dumbbell_Row", c: "Seated_Cable_Rows", m: "Leverage_Iso_Row", s: "Smith_Machine_Bent_Over_Row", w: "Inverted_Row"}],
  ["rowing unilateral|rowing un bras|one arm row|dumbbell row|bucheron", {d: "One-Arm_Dumbbell_Row", c: "Seated_One-arm_Cable_Pulley_Rows"}],
  ["t bar|tbar|rowing t bar|t bar row", {b: "T-Bar_Row_with_Handle", m: "Lying_T-Bar_Row"}],
  ["developpe militaire|developpe epaule|developper epaule|militaire|developpe assis|presse epaule|press epaule|shoulder press|overhead press|military press|ohp|ضغط كتف|ضغط اكتاف", {b: "Standing_Military_Press", d: "Seated_Dumbbell_Press", m: "Machine_Shoulder_Military_Press", c: "Seated_Cable_Shoulder_Press", s: "Smith_Machine_Overhead_Shoulder_Press", e: "Shoulder_Press_-_With_Bands"}],
  ["arnold|developpe arnold|arnold press", {d: "Arnold_Dumbbell_Press"}],
  ["elevation laterale|elevation laterales|laterale|elevation|lateral raise|side raise|رفرفه|رفرفه جانبي|رفع جانبي|جانبي", {d: "Side_Lateral_Raise", c: "Cable_Seated_Lateral_Raise", e: "Lateral_Raise_-_With_Bands"}],
  ["elevation frontale|frontale|elevation avant|front raise|رفرفه امامي|رفع امامي", {d: "Front_Dumbbell_Raise", c: "Front_Cable_Raise"}],
  ["oiseau|arriere epaule ecarte|reverse fly|reverse flye|rear delt fly|رفرفه خلفي", {d: "Reverse_Flyes", m: "Reverse_Machine_Flyes", c: "Cable_Rear_Delt_Fly", e: "Band_Pull_Apart"}],
  ["butterfly inverse|pec deck inverse|reverse pec deck", {m: "Reverse_Machine_Flyes"}],
  ["face pull|facepull|فيس بول", {c: "Face_Pull"}],
  ["tirage menton|rowing menton|upright row", {c: "Upright_Cable_Row", b: "Upright_Barbell_Row"}],
  ["shrug|haussement epaule|هز اكتاف|شراغ", {b: "Barbell_Shrug", d: "Dumbbell_Shrug", c: "Cable_Shrugs", m: "Leverage_Shrug"}],
  ["curl|curl biceps|flexion biceps|biceps curl|كيرل|تبادل بايسبس", {b: "Barbell_Curl", d: "Dumbbell_Alternate_Bicep_Curl", z: "EZ-Bar_Curl", c: "Standing_Biceps_Cable_Curl", m: "Machine_Bicep_Curl"}],
  ["curl incline|incline curl", {d: "Incline_Dumbbell_Curl"}],
  ["curl marteau|marteau|prise marteau|hammer|hammer curl|هامر", {d: "Hammer_Curls", c: "Cable_Hammer_Curls_-_Rope_Attachment"}],
  ["curl pupitre|pupitre|larry scott|preacher|preacher curl", {z: "Preacher_Curl", m: "Machine_Preacher_Curls", c: "Cable_Preacher_Curl"}],
  ["curl concentre|curl concentration|concentration curl", {d: "Concentration_Curls"}],
  ["extension triceps|extension poulie|triceps poulie|poulie triceps|extension poulie haute|triceps corde|corde triceps|pushdown|triceps pushdown|triceps extension|rope pushdown|بوش داون|ترايسبس كيبل", {c: "Triceps_Pushdown_-_Rope_Attachment", d: "Standing_Dumbbell_Triceps_Extension", m: "Machine_Triceps_Extension"}],
  ["extension nuque|extension au dessus tete|overhead extension|overhead triceps extension", {c: "Cable_Rope_Overhead_Triceps_Extension", d: "Standing_Dumbbell_Triceps_Extension"}],
  ["barre front|barre au front|skullcrusher|skull crusher", {z: "EZ-Bar_Skullcrusher"}],
  ["kickback triceps|triceps kickback|tricep kickback", {d: "Tricep_Dumbbell_Kickback"}],
  ["squat|back squat|سكوات|قرفصاء", {b: "Barbell_Squat", d: "Goblet_Squat", s: "Smith_Machine_Squat", m: "Hack_Squat", w: "Bodyweight_Squat"}],
  ["squat avant|front squat", {b: "Front_Barbell_Squat"}],
  ["goblet|goblet squat", {d: "Goblet_Squat"}],
  ["hack squat|hack", {m: "Hack_Squat"}],
  ["presse|presse cuisse|presse jambe|leg press|legpress|مكبس|ليج برس|مكبس ارجل", {m: "Leg_Press"}],
  ["leg extension|extension jambe|extension quadriceps|extension cuisse|ليج اكستنشن", {m: "Leg_Extensions"}],
  ["leg curl|curl jambe|curl ischio|ischio machine|hamstring curl|ليج كيرل", {m: "Lying_Leg_Curls", w: "Ball_Leg_Curl", e: "Seated_Band_Hamstring_Curl"}],
  ["fente|fente avant|lunge|لانجز|طعن", {d: "Dumbbell_Lunges", b: "Barbell_Walking_Lunge", w: "Bodyweight_Walking_Lunge"}],
  ["fente bulgare|bulgare|squat bulgare|split squat|bulgarian split squat|bulgarian", {d: "Split_Squat_with_Dumbbells", s: "Smith_Single-Leg_Split_Squat"}],
  ["souleve terre|soulever terre|sdt|deadlift|ديدليفت|رفعه ميته", {b: "Barbell_Deadlift", d: "Stiff-Legged_Dumbbell_Deadlift"}],
  ["souleve terre roumain|souleve roumain|sdt roumain|roumain|rdl|romanian deadlift|souleve terre jambe tendue|jambe tendue", {b: "Romanian_Deadlift", d: "Stiff-Legged_Dumbbell_Deadlift", s: "Smith_Machine_Stiff-Legged_Deadlift"}],
  ["sumo|souleve terre sumo|sumo deadlift", {b: "Sumo_Deadlift"}],
  ["hip thrust|hipthrust|releve bassin|pont fessier|glute bridge|هيب ثرست", {b: "Barbell_Hip_Thrust", w: "Butt_Lift_Bridge"}],
  ["kickback|kickback fessier|glute kickback", {c: "One-Legged_Cable_Kickback", w: "Glute_Kickback"}],
  ["abducteur|abduction|machine abducteur|hip abduction", {m: "Thigh_Abductor"}],
  ["adducteur|adduction|machine adducteur|hip adduction", {m: "Thigh_Adductor"}],
  ["mollet debout|extension mollet|calf raise|standing calf raise", {m: "Standing_Calf_Raises", d: "Standing_Dumbbell_Calf_Raise", s: "Smith_Machine_Calf_Raise"}],
  ["mollet assis|seated calf raise", {m: "Seated_Calf_Raise"}],
  ["mollet presse|presse mollet", {m: "Calf_Press_On_The_Leg_Press_Machine"}],
  ["crunch|abdo poulie|كرنش", {w: "Crunches", c: "Cable_Crunch", m: "Ab_Crunch_Machine"}],
  ["releve jambe|leg raise|hanging leg raise|رفع ارجل", {w: "Hanging_Leg_Raise"}],
  ["releve genou|chaise romaine|knee raise", {w: "Knee_Hip_Raise_On_Parallel_Bars"}],
  ["planche|gainage|plank|بلانك", {w: "Plank"}],
  ["roue|roue abdo|roue abdominale|ab wheel|ab roller", {o: "Ab_Roller"}],
  ["russian twist|rotation russe", {w: "Russian_Twist"}],
  ["extension lombaire|banc lombaire|hyperextension|back extension", {w: "Hyperextensions_Back_Extensions"}],
  ["good morning", {b: "Good_Morning"}]
];
// ---------- Matériel ----------
const EQW = {b: "barre|barbell|بار", d: "haltere|altere|dumbbell|db|دمبل|دمبلز|دامبل", m: "machine|جهاز|اجهزه|الات", c: "poulie|cable|كيبل|كابل", s: "smith|smith machine|barre guidee|سميث", w: "poids corps|poid corps|sans materiel|sans equipement|maison|bodyweight|no equipment|home|بدون معدات|بيت|منزل|وزن جسم", e: "elastique|band|resistance band", z: "barre ez|ez|ez bar"};
const EQQ = {b: ["barbell", "e-z curl bar"], d: ["dumbbell"], m: ["machine"], c: ["cable"], s: ["machine", "barbell"], w: ["body only"], e: ["bands"], z: ["e-z curl bar"]};
const EQN = {b: "Barre", d: "Haltères", m: "Machine", c: "Poulie", s: "Smith machine", w: "Poids du corps", e: "Élastiques", z: "Barre EZ"};
// ---------- Muscles : nom, fiche du guide, muscles de la base, poids dans une séance, cibles (groupes d'alternatives ou listes) ----------
const TG = {
  pecs: ["Pectoraux", "pectoraux", ["chest"], 2, ["Milieu des pecs", "Haut des pecs", "Pecs en isolation (écarté)", "Bas des pecs", ["Low_Cable_Crossover", "Incline_Dumbbell_Flyes", "Pushups"]], "pec|pectoraux|pectoral|poitrine|torse|chest|صدر"],
  hautpecs: ["Haut des pecs", "pectoraux", ["chest"], 2, ["Haut des pecs", ["Incline_Dumbbell_Flyes", "Low_Cable_Crossover", "Incline_Cable_Flye"], "Milieu des pecs"], "haut pec|haut pectoraux|haut poitrine|upper chest|صدر علوي|اعلي صدر"],
  dos: ["Dos", "dos", ["lats", "middle back"], 2, ["Dos : largeur (tirage vertical)", "Dos : épaisseur (rowing)", "Dos : grand dorsal en isolation", ["Close-Grip_Front_Lat_Pulldown", "Leverage_High_Row", "Inverted_Row"]], "dos|dorsaux|dorsal|grand dorsal|back|lat|ظهر"],
  hautdos: ["Haut du dos", "hautdos", ["upper back"], 1.2, [["Wide-Grip_Seated_Cable_Row", "Chest_Supported_Machine_Row", "Dumbbell_Incline_Row", "Lying_T-Bar_Row", "Inverted_Row"], "Arrière d'épaule", "Trapèzes", ["Middle_Back_Shrug", "Suspended_Y_Raise", "Band_Pull_Apart"]], "haut dos|rhomboide|upper back|rhomboid|اعلي ظهر|ظهر علوي"],
  quads: ["Quadriceps", "quadriceps", ["quadriceps"], 2, ["Quadriceps : squat", "Quadriceps : machine", "Quadriceps en isolation", "Jambes : unilatéral (fentes)"], "quadriceps|quadri|quad|cuisse"],
  ischios: ["Ischio-jambiers", "ischios", ["hamstrings"], 1.5, ["Ischios : charnière de hanche", "Ischios : leg curl"], "ischio|ischio jambier|hamstring"],
  fessiers: ["Fessiers", "fessiers", ["glutes", "abductors", "adductors"], 1.4, ["Fessiers", "Jambes : unilatéral (fentes)", ["One-Legged_Cable_Kickback", "Glute_Kickback"], ["Thigh_Abductor", "Single_Leg_Glute_Bridge"]], "fessier|fesse|glute|booty|موخره|موخرات"],
  epaules: ["Épaules", "epaules", ["shoulders"], 1.5, ["Épaules : développé", "Épaules : côté (largeur)", "Arrière d'épaule", ["Front_Dumbbell_Raise", "Front_Cable_Raise"]], "epaule|deltoide|shoulder|delt|كتف|اكتاف"],
  arriere: ["Arrière d'épaule", "epaules", ["shoulders"], 1, ["Arrière d'épaule", ["Face_Pull", "Cable_Rear_Delt_Fly", "Band_Pull_Apart"]], "arriere epaule|deltoide posterieur|rear delt|كتف خلفي"],
  triceps: ["Triceps", "triceps", ["triceps"], 1, ["Triceps à la poulie", "Triceps chef long (bras en haut)", "Triceps lourd"], "triceps|tri|ترايسبس|تراي"],
  biceps: ["Biceps", "biceps", ["biceps"], 1, ["Biceps", "Biceps et avant-bras (marteau)", "Biceps en étirement"], "biceps|bi|بايسبس|باي"],
  mollets: ["Mollets", "mollets", ["calves"], .8, ["Mollets", ["Seated_Calf_Raise", "Calf_Press_On_The_Leg_Press_Machine", "Standing_Dumbbell_Calf_Raise"]], "mollet|calf|calve|سمانه"],
  abdos: ["Abdominaux", "abdos", ["abdominals"], .8, ["Abdominaux", "Gainage", ["Hanging_Leg_Raise", "Crunches", "Russian_Twist"]], "abdo|abdominaux|ventre|ab|abs|core|six pack|بطن|معده"],
  trapezes: ["Trapèzes", "trapezes", ["traps", "neck"], .8, ["Trapèzes", ["Upright_Cable_Row", "Upright_Barbell_Row"]], "trapeze|trap|ترابيس"],
  lombaires: ["Lombaires", "lombaires", ["lower back"], .8, [["Hyperextensions_Back_Extensions", "Superman"]], "lombaire|bas dos|lower back|اسفل ظهر|قطنيه"],
  avantbras: ["Avant-bras", "avantbras", ["forearms"], .8, [["Palms-Up_Barbell_Wrist_Curl_Over_A_Bench", "Seated_Dumbbell_Palms-Up_Wrist_Curl"], ["Reverse_Barbell_Curl", "Wrist_Roller"]], "avant bras|forearm|ساعد"]
};
// L'exercice (fiche de la base) travaille-t-il ce muscle ?
const vise = (t, e) => !!e && TG[t][2].some(m => m === "upper back" ? viseMuscle(e, m) : e.p[0] === m);
const SESS = {
  Push: [["pecs", "epaules", "triceps"], "push|push day|poussee|بوش|دفع"],
  Pull: [["dos", "arriere", "biceps"], "pull|pull day|بول"],
  Jambes: [["quads", "ischios", "fessiers", "mollets"], "jambe|leg|leg day|legs|bas corps|bas|lower|lower body|ارجل|رجل|ساق|جزء سفلي"],
  Haut: [["pecs", "dos", "epaules", "biceps", "triceps"], "haut corps|haut|upper|upper body|جزء علوي"],
  Bras: [["biceps", "triceps"], "bras|arm|ذراع|اذرع"],
  "Full body": [["quads", "pecs", "dos", "ischios", "epaules", "abdos", "biceps", "triceps"], "full body|fullbody|corps entier|corps complet|tout corps|whole body|total body|جسم كامل|كامل جسم|فول بودي"]
};
const SPW = {fullbody: "split full body", halfbody: "haut bas|upper lower|half body|halfbody|علوي سفلي", ppl: "ppl|push pull leg|push pull|بوش بول ليج", arnold: "arnold split|split arnold", bro: "bro split|split classique|un muscle par jour|muscle par jour"};
const ZW = {epaules: "epaule|shoulder|كتف|اكتاف", genoux: "genou|genoux|knee|ركبه", dos: "dos|bas dos|lombaire|back|lower back|ظهر|اسفل ظهر", coudes: "coude|poignet|elbow|wrist|كوع|معصم"};
const SW = {
  neg: "sans|pas|sauf|ni|without|no|not|except|dont|evite|eviter|avoid|deteste|بدون|ماعدا|غير|لا",
  add: "ajoute|ajouter|rajoute|rajouter|add|اضف|ضيف|زيد",
  del: "enleve|enlever|retire|retirer|supprime|supprimer|vire|remove|delete|drop|احذف|شيل|ازل",
  rep: "remplace|remplacer|change|changer|echange|replace|swap|switch|استبدل|غير|بدل",
  verb: "fais|fait|cree|creer|prepare|preparer|genere|generer|construis|compose|organise|planifie|propose|programme|programmer|veux|voudrais|aimerais|envie|want|make|create|build|plan|give|donne|اريد|ابغي|عايز|اعمل|سوي|جهز|اعطني|انشي",
  noun: "seance|entrainement|training|workout|session|programme|program|حصه|تمرين|تمرينه|برنامج",
  hard: "comment|pourquoi|combien|difference|mieux|meilleur|meilleure|quoi|quel|quelle|quand|how|why|what|which|when|best|better|versus|vs|faut|dois|should|كيف|لماذا|ليش|كم|ما|ماذا|ايش|اي|متي|افضل|احسن|فرق|يجب",
  soft: "est|peut|peux|puis|can|is|are|does|هل",
  exs: "exercice|exo|exercise|mouvement|تمارين|تمرين",
  only: "seulement|juste|uniquement|only|just|que|فقط",
  start: "demarre|demarrer|lance|lancer|commence|commencer|start|go|ابدا",
  save: "enregistre|enregistrer|sauvegarde|sauvegarder|save|احفظ",
  other: "autre|different|differente|differemment|another|other|اخري|ثانيه|مختلف",
  short: "court|courte|rapide|vite|moins|short|shorter|quick|less|قصير|قصيره|اقصر|سريع|سريعه",
  long: "long|longue|longer|more|complete|completer|اطول|اكمل|كمل",
  pain: "mal|douleur|douloureux|blessure|blesse|bobo|fragile|hurt|pain|injury|injured|sore|الم|اصابه|يولمني|وجع",
  rec: "record|pr|1rm|dernier|derniere|last|رقمي|قياسي|اخر",
  tech: "comment|technique|executer|execution|erreur|position|posture|how|form|mistake|كيف|طريقه|تقنيه|اخطاء|خطا",
  alt: "alternative|remplacer|equivalent|place|instead|substitute|بديل|بدل",
  hello: "bonjour|salut|hello|hi|hey|coucou|slt|bonsoir|salam|سلام|مرحبا|اهلا|السلام عليكم",
  thx: "merci|thank|thanks|thx|super|parfait|genial|شكرا|ممتاز",
  yes: "oui|ok|yes|daccord|valide|نعم|تمام",
  today: "aujourd|today|prochaine|next|اليوم|قادم|قادمه"
};
// ---------- Traductions des phrases du coach (clé = français) ----------
const TR = [
  ["Bonjour ! Dis-moi ce que tu veux travailler, ou cite tes exercices, et je prépare ta séance. Je réponds aussi à tes questions de musculation.", "Hi! Tell me what you want to train, or list your exercises, and I'll build your workout. I also answer your lifting questions.", "مرحبًا! أخبرني بما تريد تدريبه أو اذكر تمارينك، وسأجهّز لك الحصة. كما أجيب عن أسئلتك حول كمال الأجسام."],
  ["Avec plaisir. Bon entraînement !", "You're welcome. Have a good workout!", "على الرحب والسعة. تمرينًا موفقًا!"],
  ["Je n'ai pas compris, ou ce n'est pas de la musculation. Je m'occupe seulement de l'entraînement : préparer ta séance, la technique d'un exercice, les muscles, les splits, la récupération et la nutrition du sportif.", "I didn't understand, or that isn't about lifting. I only cover training: building your workout, exercise technique, muscles, splits, recovery and sports nutrition.", "لم أفهم، أو أن هذا ليس عن كمال الأجسام. أهتم بالتدريب فقط: تجهيز حصتك، تقنية التمارين، العضلات، تقسيمات التدريب، الاستشفاء وتغذية الرياضي."],
  ["Voici ta séance : {0} exercices, environ {1} min.", "Here's your workout: {0} exercises, about {1} min.", "هذه حصتك: {0} تمارين، حوالي {1} دقيقة."],
  ["J'ai gardé ce que tu as demandé et complété avec : {0}.", "I kept what you asked for and added: {0}.", "أبقيت على ما طلبته وأضفت: {0}."],
  ["Je n'ai pas reconnu : {0}. Écris-le autrement ou ajoute-le avec le bouton « + ».", "I didn't recognise: {0}. Try other words or add it with the “+” button.", "لم أتعرّف على: {0}. اكتبه بطريقة أخرى أو أضفه بزر «+»."],
  ["Attention : {0} sollicite une zone que tu veux ménager. Touche ⇄ pour choisir un autre exercice.", "Careful: {0} loads an area you want to protect. Tap ⇄ to choose another exercise.", "انتبه: {0} يضغط على منطقة تريد إراحتها. اضغط ⇄ لاختيار تمرين آخر."],
  ["Tu peux tout modifier ci-dessous avant de démarrer.", "You can change anything below before starting.", "يمكنك تعديل كل شيء أدناه قبل البدء."],
  ["Je n'ai pas trouvé d'exercice qui correspond à tous ces critères. Essaie avec un autre matériel ou un autre muscle.", "I couldn't find an exercise matching all of that. Try other equipment or another muscle.", "لم أجد تمرينًا يطابق كل هذه الشروط. جرّب معدات أخرى أو عضلة أخرى."],
  ["Ajouté : {0}.", "Added: {0}.", "تمت إضافة: {0}."], ["Retiré : {0}.", "Removed: {0}.", "تم حذف: {0}."],
  ["C'est fait : {0} remplacé par {1}.", "Done: {0} replaced with {1}.", "تم: استبدال {0} بـ {1}."],
  ["C'est noté, j'ai changé les séries.", "Got it, I changed the sets.", "تم، غيّرت المجموعات."],
  ["Cet exercice n'est pas dans ta séance.", "That exercise isn't in your workout.", "هذا التمرين ليس في حصتك."],
  ["Voici une autre version de ta séance.", "Here's another version of your workout.", "هذه نسخة أخرى من حصتك."],
  ["Tu n'as pas encore de séance en préparation. Dis-moi quels muscles ou quels exercices tu veux faire.", "You don't have a workout in progress yet. Tell me which muscles or exercises you want.", "ليس لديك حصة قيد التحضير بعد. أخبرني بالعضلات أو التمارين التي تريدها."],
  ["{0} travaille surtout : {1}.", "{0} mainly works: {1}.", "{0} يعمل أساسًا على: {1}."], ["Il aide aussi : {0}.", "It also involves: {0}.", "ويشارك أيضًا: {0}."],
  ["Les erreurs à éviter : {0}.", "Mistakes to avoid: {0}.", "أخطاء يجب تجنبها: {0}."],
  ["Touche l'exercice pour voir les photos et toutes les instructions.", "Tap the exercise for photos and full instructions.", "اضغط على التمرين لرؤية الصور وكل التعليمات."],
  ["Pour remplacer {0}, tu peux faire :", "To replace {0}, you can do:", "لاستبدال {0} يمكنك أداء:"],
  ["Ton record sur {0} : {1}.", "Your record on {0}: {1}.", "رقمك القياسي في {0}: {1}."], ["Dernière fois : {0}.", "Last time: {0}.", "آخر مرة: {0}."],
  ["Tu n'as pas encore enregistré {0}. Ton record apparaîtra après ta première séance.", "You haven't logged {0} yet. Your record will show after your first workout.", "لم تسجّل {0} بعد. سيظهر رقمك بعد أول حصة."],
  ["De quel exercice veux-tu voir le record ? Écris par exemple « mon record au squat ». Tous tes records sont aussi dans Progrès.", "Which exercise's record do you want? For example, write “my record on squat”. All your records are also in Progress.", "لأي تمرين تريد رقمك القياسي؟ اكتب مثلًا «رقمي في السكوات». كل أرقامك موجودة أيضًا في صفحة التقدم."],
  ["Volume : {0}. Répétitions : {1}. Fréquence : {2}.", "Volume: {0}. Reps: {1}. Frequency: {2}.", "الحجم: {0}. التكرارات: {1}. الوتيرة: {2}."],
  ["Les meilleurs exercices pour : {0}", "The best exercises for: {0}", "أفضل التمارين لـ: {0}"],
  ["Pour {0} séances par semaine, je te conseille : {1}.", "For {0} workouts per week, I recommend: {1}.", "لعدد {0} حصص في الأسبوع أنصحك بـ: {1}."],
  ["Pour qui : {0}", "Who it's for: {0}", "لمن: {0}"],
  ["Avec ton poids actuel, cela fait environ {0} à {1} g par jour.", "At your current weight, that's about {0} to {1} g per day.", "بوزنك الحالي، هذا يعادل حوالي {0} إلى {1} غ يوميًا."],
  ["Si tu as mal pendant un exercice, arrête-le : on ne force pas sur une douleur d'articulation. Garde les mouvements qui ne font pas mal, avec une charge légère. Si la douleur dure plus de quelques jours, est forte ou suit un choc, vois un médecin ou un kiné.", "If an exercise hurts, stop it: never push through joint pain. Keep the movements that don't hurt, with light weight. If the pain lasts more than a few days, is strong or follows an impact, see a doctor or physio.", "إذا شعرت بألم أثناء تمرين فتوقف عنه: لا تضغط على ألم المفاصل. حافظ على الحركات غير المؤلمة بوزن خفيف. إذا استمر الألم أكثر من بضعة أيام أو كان قويًا أو بعد صدمة، فراجع طبيبًا أو أخصائي علاج طبيعي."],
  ["J'ai adapté la séance pour ménager cette zone : {0}.", "I adapted the workout to protect this area: {0}.", "عدّلت الحصة لإراحة هذه المنطقة: {0}."],
  ["Je peux préparer une séance qui évite cette zone : dis-moi quel muscle tu veux travailler.", "I can build a workout that avoids this area: tell me which muscle you want to train.", "يمكنني تجهيز حصة تتجنب هذه المنطقة: أخبرني بالعضلة التي تريد تدريبها."],
  ["Douleur dans la poitrine, malaise ou essoufflement anormal : arrête tout de suite l'effort et appelle les urgences (15 ou 112, ou le numéro de ton pays). Ne reprends pas l'entraînement avant d'avoir vu un médecin.", "Chest pain, feeling faint or unusual breathlessness: stop exercising right away and call emergency services (112, or your country's number). Don't train again before seeing a doctor.", "ألم في الصدر أو دوخة أو ضيق تنفس غير طبيعي: أوقف المجهود فورًا واتصل بالطوارئ (112 أو رقم بلدك). لا تعد إلى التدريب قبل مراجعة طبيب."],
  ["Ta prochaine séance est {0}. La voici :", "Your next workout is {0}. Here it is:", "حصتك القادمة هي {0}. ها هي:"],
  ["Touche « Démarrer » sous la séance quand tu es prêt.", "Tap “Start” under the workout when you're ready.", "اضغط «ابدأ» أسفل الحصة عندما تكون جاهزًا."],
  ["Touche « Enregistrer » sous la séance pour la garder dans Mes programmes.", "Tap “Save” under the workout to keep it in My programs.", "اضغط «حفظ» أسفل الحصة للاحتفاظ بها في برامجي."],
  // Suggestions : elles sont renvoyées au coach telles quelles
  ["Séance pecs et triceps", "Chest and triceps workout", "حصة صدر وترايسبس"], ["Séance dos et biceps en 45 min", "Back and biceps workout in 45 min", "حصة ظهر وبايسبس في 45 دقيقة"], ["Séance jambes sans squat", "Leg workout without squat", "حصة أرجل بدون سكوات"],
  ["Séance full body avec haltères", "Full body workout with dumbbells", "حصة جسم كامل بالدمبل"],
  ["Combien de protéines par jour ?", "How much protein per day?", "كم بروتين في اليوم؟"], ["Combien de repos entre les séries ?", "How much rest between sets?", "كم راحة بين المجموعات؟"], ["Quel split pour 4 jours ?", "Which split for 4 days?", "أي تقسيمة لـ 4 أيام؟"],
  ["Développé incliné, écarté poulie et dips", "Incline press, cable fly and dips", "بنش مايل، تفتيح كيبل ومتوازي"],
  ["Une autre version", "Another version", "نسخة أخرى"], ["Plus courte", "Shorter", "أقصر"], ["Ajoute des abdos", "Add abs", "أضف بطن"], ["Garde seulement mes exercices", "Only my exercises", "تماريني فقط"], ["Complète la séance", "Complete the workout", "أكمل الحصة"],
  ["Comment faire : {0} ?", "How to do: {0}?", "كيف أؤدي: {0}؟"], ["Alternative : {0}", "Alternative: {0}", "بديل: {0}"], ["Ajoute : {0}", "Add: {0}", "أضف: {0}"], ["Fais une séance : {0}", "Make a workout: {0}", "اعمل حصة: {0}"], ["Comment travailler : {0} ?", "How to train: {0}?", "كيف أدرّب: {0}؟"],
  ["Suivre ce split", "Follow this split", "اتباع هذه التقسيمة"], ["Voir les splits", "See the splits", "عرض التقسيمات"], ["Bas des pecs", "Lower chest", "أسفل الصدر"], ["Haut", "Upper body", "الجزء العلوي"], ["Bras", "Arms", "الذراعان"], ["Jambes", "Legs", "الأرجل"], ["Fessiers", "Glutes", "المؤخرة"], ["Smith machine", "Smith machine", "سميث"], ["Ma séance", "My workout", "حصتي"]
];
// ---------- Questions fréquentes : [mots (tous présents), réponse FR, EN, AR] ----------
const QA = [
  ["prot", "proteine|proteines|protein|whey|manger muscle|بروتين|واي بروتين", "Vise 1,6 à 2,2 g de protéines par kg de poids de corps par jour, réparties sur 3 à 5 repas : viande, poisson, œufs, laitages, légumineuses, tofu. La whey est pratique mais pas obligatoire.", "Aim for 1.6 to 2.2 g of protein per kg of body weight per day, over 3 to 5 meals: meat, fish, eggs, dairy, legumes, tofu. Whey is handy but not required.", "استهدف 1.6 إلى 2.2 غ من البروتين لكل كغ من وزن الجسم يوميًا، على 3 إلى 5 وجبات: لحم، سمك، بيض، ألبان، بقوليات، توفو. الواي عملي لكنه ليس ضروريًا."],
  ["crea", "creatine|كرياتين", "La créatine monohydrate est le complément le mieux étudié : 3 à 5 g par jour, tous les jours, à n'importe quelle heure. Pas besoin de phase de charge. Si tu as un problème aux reins, si tu es enceinte ou si tu suis un traitement, demande d'abord à ton médecin.", "Creatine monohydrate is the best studied supplement: 3 to 5 g per day, every day, at any time. No loading phase needed. If you have kidney problems, are pregnant or take medication, ask your doctor first.", "الكرياتين مونوهيدرات هو المكمل الأكثر دراسة: 3 إلى 5 غ يوميًا، كل يوم وفي أي وقت. لا حاجة لمرحلة تحميل. إذا كانت لديك مشكلة في الكلى أو كنتِ حاملًا أو تتناول علاجًا، فاسأل طبيبك أولًا."],
  ["dop", "steroide|dopage|anabolisant|testosterone|sarm|steroid|trenbolone|ستيرويد|هرمون|منشطات", "Je déconseille les stéroïdes et les SARM : risques pour le cœur, le foie et les hormones, et produits souvent falsifiés. Un bon entraînement, assez de protéines et du sommeil donnent déjà de très bons résultats. Si tu en prends déjà, parles-en à un médecin, sans jugement.", "I advise against steroids and SARMs: risks for the heart, liver and hormones, and products are often fake. Good training, enough protein and sleep already give great results. If you already use them, talk to a doctor.", "لا أنصح بالستيرويدات ولا بالـ SARM: مخاطر على القلب والكبد والهرمونات، والمنتجات كثيرًا ما تكون مغشوشة. التدريب الجيد والبروتين الكافي والنوم تعطي نتائج ممتازة. إذا كنت تستعملها فتحدث مع طبيب."],
  ["complement", "complement|supplement|bcaa|pre workout|booster|مكمل|مكملات", "Les compléments viennent après l'entraînement, l'alimentation et le sommeil. Les seuls vraiment utiles pour la plupart : créatine (3 à 5 g par jour), whey si tu manques de protéines, et caféine avant la séance si tu la supportes. Les BCAA sont inutiles si tu manges assez de protéines.", "Supplements come after training, food and sleep. The only ones really useful for most people: creatine (3 to 5 g per day), whey if you lack protein, and caffeine before training if you tolerate it. BCAAs are useless if you eat enough protein.", "المكملات تأتي بعد التدريب والتغذية والنوم. المفيد فعلًا لمعظم الناس: الكرياتين (3 إلى 5 غ يوميًا)، الواي إذا نقصك البروتين، والكافيين قبل الحصة إذا كنت تتحمله. لا فائدة من BCAA إذا كنت تأكل بروتينًا كافيًا."],
  ["repos", "combien repos|temps repos|repos entre serie|repos serie|minute repos|pause serie|rest between set|rest time|how rest|كم راحه|راحه مجموعات", "2 à 3 minutes sur les gros exercices (squat, développé, soulevé de terre), 1 à 2 minutes sur l'isolation. En force pure, 3 à 5 minutes. Tu peux régler le minuteur dans Paramètres.", "2 to 3 minutes on big lifts (squat, bench, deadlift), 1 to 2 minutes on isolation. For pure strength, 3 to 5 minutes. You can set the timer in Settings.", "2 إلى 3 دقائق في التمارين الكبيرة (سكوات، بنش، ديدليفت)، ودقيقة إلى دقيقتين في تمارين العزل. للقوة القصوى 3 إلى 5 دقائق. يمكنك ضبط المؤقت في الإعدادات."],
  ["jourrepos", "combien jour repos|how many rest day|how many day rest|كم يوم راحه|jour repos|jours repos|tous jour|chaque jour|rest day|every day|train everyday|يوم راحه|كل يوم", "Garde au moins 1 à 2 jours de repos par semaine, et laisse environ 48 heures à un muscle avant de le retravailler lourd. La marche et la mobilité sont très bien les jours de repos.", "Keep at least 1 to 2 rest days per week, and give a muscle about 48 hours before training it hard again. Walking and mobility are great on rest days.", "خذ يومًا إلى يومين راحة على الأقل في الأسبوع، واترك للعضلة حوالي 48 ساعة قبل تدريبها بقوة مجددًا. المشي وتمارين المرونة ممتازة في أيام الراحة."],
  ["series", "combien serie|nombre serie|volume|serie par semaine|how many set|set per week|كم مجموعه|عدد مجموعات", "Vise 10 à 20 séries par muscle et par semaine, réparties sur 2 séances. Débutant : commence à 8 ou 10. Par exercice, 3 à 4 séries suffisent.", "Aim for 10 to 20 sets per muscle per week, spread over 2 workouts. Beginner: start at 8 to 10. Per exercise, 3 to 4 sets are enough.", "استهدف 10 إلى 20 مجموعة لكل عضلة في الأسبوع، موزعة على حصتين. للمبتدئ: ابدأ بـ 8 إلى 10. لكل تمرين تكفي 3 إلى 4 مجموعات."],
  ["reps", "combien rep|combien repetition|nombre repetition|nombre rep|how many rep|كم تكرار|كم عده|عدد تكرارات", "Pour le muscle : 6 à 12 reps sur les exercices de base, 10 à 20 sur l'isolation. Pour la force : 3 à 6 reps lourdes. Le plus important est de finir proche de l'échec, avec 1 à 3 reps en réserve.", "For muscle: 6 to 12 reps on compound lifts, 10 to 20 on isolation. For strength: 3 to 6 heavy reps. What matters most is finishing close to failure, with 1 to 3 reps in reserve.", "للعضلات: 6 إلى 12 تكرارًا في التمارين الأساسية و10 إلى 20 في العزل. للقوة: 3 إلى 6 تكرارات ثقيلة. الأهم أن تنهي قريبًا من الفشل مع ترك 1 إلى 3 تكرارات."],
  ["exparseance", "combien exercice|combien exo|nombre exercice|how many exercise|كم تمرين", "4 à 7 exercices par séance suffisent : 2 ou 3 exercices de base lourds d'abord, puis l'isolation. Au-delà, la qualité baisse.", "4 to 7 exercises per workout are enough: 2 or 3 heavy compound lifts first, then isolation. Beyond that, quality drops.", "تكفي 4 إلى 7 تمارين في الحصة: تمرينان أو ثلاثة أساسية ثقيلة أولًا ثم العزل. أكثر من ذلك تنخفض الجودة."],
  ["duree", "combien temps seance|duree seance|combien temps entrainement|combien temps entrainer|how long workout|how long train|كم مده حصه|مده حصه|مده تمرين", "45 à 75 minutes suffisent, échauffement compris. Une séance plus longue n'est pas meilleure si les dernières séries sont bâclées.", "45 to 75 minutes is enough, warm-up included. A longer workout isn't better if the last sets are sloppy.", "تكفي 45 إلى 75 دقيقة مع الإحماء. الحصة الأطول ليست أفضل إذا كانت المجموعات الأخيرة سيئة."],
  ["echauf", "echauffement|echauffer|chauffer|warm up|warmup|احماء|تسخين", "8 à 12 minutes : 5 min de cardio léger, un peu de mobilité, puis 2 à 4 séries de montée en charge sur ton premier exercice (50 %, 70 %, puis 85 % de ta charge). La routine complète est dans Exercices, type « Échauffement ».", "8 to 12 minutes: 5 min of light cardio, some mobility, then 2 to 4 ramp-up sets on your first exercise (50%, 70%, then 85% of your working weight). The full routine is in Exercises, type “Warm-up”.", "8 إلى 12 دقيقة: 5 دقائق كارديو خفيف، قليل من المرونة، ثم 2 إلى 4 مجموعات تصاعدية في تمرينك الأول (50% ثم 70% ثم 85% من وزنك). الروتين الكامل في صفحة التمارين، نوع «الإحماء»."],
  ["etirement", "etirement|etirer|stretching|stretch|souplesse|اطاله|تمدد", "Évite les longs étirements statiques juste avant de soulever lourd : fais plutôt de la mobilité. Étire-toi après la séance ou à un autre moment, 30 à 60 secondes par muscle.", "Avoid long static stretches right before lifting heavy: do mobility instead. Stretch after the workout or at another time, 30 to 60 seconds per muscle.", "تجنب الإطالة الثابتة الطويلة قبل رفع الأوزان الثقيلة: مارس تمارين الحركة بدلًا منها. مدد عضلاتك بعد الحصة أو في وقت آخر، 30 إلى 60 ثانية لكل عضلة."],
  ["echec", "echec|echec musculaire|failure|rir|rpe|فشل عضلي|فشل", "Arrête la plupart des séries avec 1 à 3 reps en réserve. L'échec complet se garde pour la dernière série d'un exercice d'isolation, pas pour le squat ou le soulevé de terre.", "Stop most sets with 1 to 3 reps in reserve. Save full failure for the last set of an isolation exercise, not for squats or deadlifts.", "أوقف معظم المجموعات مع ترك 1 إلى 3 تكرارات. اترك الفشل الكامل للمجموعة الأخيرة من تمرين عزل، وليس للسكوات أو الديدليفت."],
  ["progres", "progresser|progresse|surcharge progressive|stagne|stagner|stagnation|plateau|bloque|augmenter charge|augmenter poids|progress|progressive overload|stuck|stronger|ازيد وزن|تطور|ثبات", "Garde les mêmes exercices plusieurs semaines et fais un peu mieux à chaque fois : une rep de plus, puis 2,5 kg quand tu atteins le haut de la fourchette sur toutes les séries. Si tu stagnes : dors plus, mange assez, et fais une semaine allégée.", "Keep the same exercises for several weeks and do a little better each time: one more rep, then 2.5 kg once you hit the top of the range on every set. If you're stuck: sleep more, eat enough, and take a lighter week.", "حافظ على نفس التمارين عدة أسابيع وتحسّن قليلًا كل مرة: تكرار إضافي، ثم 2.5 كغ عندما تصل إلى أعلى النطاق في كل المجموعات. إذا توقف تقدمك: نم أكثر، كل ما يكفي، وخذ أسبوعًا أخف."],
  ["charge", "quelle charge|quel poids|combien kg|choisir charge|choisir poids|what weight|which weight|how heavy|اي وزن|كم وزن", "Prends une charge avec laquelle tu finis tes séries en pouvant faire encore 1 à 3 reps propres. Si tu dépasses le haut de la fourchette partout, ajoute 2,5 kg. Si la technique casse, allège.", "Pick a weight that leaves you 1 to 3 clean reps in reserve at the end of each set. If you beat the top of the range on every set, add 2.5 kg. If your form breaks, go lighter.", "اختر وزنًا تنهي به مجموعاتك ويبقى لك 1 إلى 3 تكرارات نظيفة. إذا تجاوزت أعلى النطاق في كل المجموعات أضف 2.5 كغ. إذا ساءت التقنية خفف الوزن."],
  ["deload", "deload|decharge|semaine legere|semaine allegee|اسبوع خفيف|ديلود", "Une semaine allégée toutes les 6 à 8 semaines, ou quand la fatigue s'accumule : mêmes exercices, environ moitié moins de séries et 10 à 20 % de charge en moins.", "Take a lighter week every 6 to 8 weeks, or when fatigue builds up: same exercises, about half the sets and 10 to 20% less weight.", "خذ أسبوعًا أخف كل 6 إلى 8 أسابيع أو عندما يتراكم التعب: نفس التمارين، حوالي نصف المجموعات ووزن أقل بنسبة 10 إلى 20%."],
  ["courb", "courbature|courbatures|doms|soreness|muscle sore|تصلب عضلات|وجع عضلات", "Les courbatures sont normales, surtout au début ou avec un nouvel exercice. Elles passent en 2 à 4 jours. Tu peux t'entraîner si elles sont légères, sinon travaille un autre muscle. Elles ne mesurent pas la qualité d'une séance.", "Soreness is normal, especially early on or with a new exercise. It goes away in 2 to 4 days. You can train if it's mild; otherwise work another muscle. It doesn't measure how good a workout was.", "ألم العضلات بعد التمرين طبيعي، خاصة في البداية أو مع تمرين جديد، ويزول خلال 2 إلى 4 أيام. يمكنك التمرن إذا كان خفيفًا، وإلا فدرّب عضلة أخرى. وهو لا يقيس جودة الحصة."],
  ["masse", "prise masse|prendre muscle|prendre masse|gagner muscle|grossir|prendre poids|bulk|build muscle|gain muscle|gain weight|زياده وزن|بناء عضلات|تضخيم", "@masse", "", ""],
  ["perte", "perdre poids|perdre gras|perdre ventre|perte poids|perte gras|seche|secher|maigrir|deficit|lose weight|lose fat|fat loss|cut|cutting|weight loss|انقاص وزن|خساره وزن|تنشيف|حرق دهون|كرش", "@perte", "", ""],
  ["force", "gagner force|prendre force|devenir fort|plus fort|get stronger|gain strength|strength training|زياده قوه|قوه", "@force", "", ""],
  ["recomp", "recomposition|perdre gras prendre muscle|muscle perdre gras|recomp", "Oui, c'est possible, surtout si tu débutes ou reprends : garde un petit déficit (200 à 300 kcal) ou tes besoins, environ 2 g de protéines par kg, et un entraînement lourd et régulier. C'est plus lent qu'une vraie prise de masse.", "Yes, it's possible, especially if you're new or coming back: eat at maintenance or a small deficit (200 to 300 kcal), about 2 g of protein per kg, and train heavy and regularly. It's slower than a real bulk.", "نعم، ممكن، خاصة إذا كنت مبتدئًا أو عائدًا: عجز صغير (200 إلى 300 سعرة) أو احتياجك اليومي، حوالي 2 غ بروتين لكل كغ، وتدريب ثقيل ومنتظم. لكنه أبطأ من التضخيم."],
  ["calories", "calorie|kcal|maintenance|combien manger|سعرات|سعره|كم اكل", "Point de départ : ton poids en kg × 30 à 33 kcal par jour si tu es actif. Ajoute 200 à 300 kcal pour prendre du muscle, enlève 300 à 500 kcal pour perdre du gras, puis ajuste selon ta balance sur 2 à 3 semaines.", "Starting point: your weight in kg × 30 to 33 kcal per day if you're active. Add 200 to 300 kcal to gain muscle, remove 300 to 500 kcal to lose fat, then adjust based on your scale over 2 to 3 weeks.", "نقطة البداية: وزنك بالكغ × 30 إلى 33 سعرة يوميًا إذا كنت نشيطًا. أضف 200 إلى 300 سعرة لبناء العضلات، أو أنقص 300 إلى 500 لخسارة الدهون، ثم عدّل حسب الميزان خلال أسبوعين إلى ثلاثة."],
  ["avant", "manger avant|repas avant|avant seance|avant entrainement|eat before|before workout|pre workout meal|قبل تمرين|اكل قبل", "Un repas avec glucides et protéines 2 à 3 heures avant (riz et poulet, pâtes et thon), ou un encas facile à digérer 30 à 60 minutes avant (banane, yaourt). Bois de l'eau.", "A meal with carbs and protein 2 to 3 hours before (rice and chicken, pasta and tuna), or an easy snack 30 to 60 minutes before (banana, yoghurt). Drink water.", "وجبة بالكربوهيدرات والبروتين قبل ساعتين إلى ثلاث (أرز ودجاج، معكرونة وتونة)، أو وجبة خفيفة سهلة الهضم قبل 30 إلى 60 دقيقة (موز، زبادي). واشرب الماء."],
  ["apres", "manger apres|repas apres|apres seance|apres entrainement|eat after|after workout|post workout|بعد تمرين|اكل بعد", "Un repas complet dans les 2 à 3 heures suffit : 25 à 40 g de protéines, des glucides et de l'eau. Le total de la journée compte plus que l'heure exacte.", "A full meal within 2 to 3 hours is enough: 25 to 40 g of protein, carbs and water. The daily total matters more than the exact timing.", "تكفي وجبة كاملة خلال ساعتين إلى ثلاث: 25 إلى 40 غ بروتين، كربوهيدرات وماء. مجموع اليوم أهم من التوقيت الدقيق."],
  ["ramadan", "ramadan|jeune|jeuner|fasting|intermittent|رمضان|صيام", "Tu peux garder ton muscle en jeûnant : entraîne-toi juste avant la rupture du jeûne ou 1 à 2 heures après, réduis un peu le volume, garde tes charges, et répartis protéines et eau entre les repas autorisés. Arrête si tu as des vertiges.", "You can keep your muscle while fasting: train just before breaking the fast or 1 to 2 hours after, cut volume a little, keep your weights, and spread protein and water over your eating window. Stop if you feel dizzy.", "يمكنك الحفاظ على عضلاتك أثناء الصيام: تمرّن قبل الإفطار مباشرة أو بعده بساعة إلى ساعتين، قلّل الحجم قليلًا، حافظ على أوزانك، ووزّع البروتين والماء بين الإفطار والسحور. توقف إذا شعرت بدوخة."],
  ["eau", "boire|hydratation|combien eau|litre eau|hydration|drink water|how water|شرب ماء|كم ماء|ماء", "Environ 2 à 3 litres d'eau par jour, un peu plus s'il fait chaud ou si tu transpires beaucoup, et quelques gorgées entre les séries. Une urine claire est un bon repère.", "About 2 to 3 litres of water per day, a bit more in the heat or if you sweat a lot, and a few sips between sets. Pale urine is a good sign.", "حوالي 2 إلى 3 لترات ماء يوميًا، وأكثر قليلًا في الحر أو إذا كنت تتعرق كثيرًا، مع رشفات بين المجموعات. لون البول الفاتح علامة جيدة."],
  ["sommeil", "sommeil|dormir|recuperation|recuperer|sleep|recovery|recover|نوم|استشفاء", "Dors 7 à 9 heures : c'est là que le muscle se construit. Mange assez de protéines, laisse environ 48 heures à un muscle avant de le retravailler, et garde des jours plus légers.", "Sleep 7 to 9 hours: that's when muscle is built. Eat enough protein, give a muscle about 48 hours before training it again, and keep some lighter days.", "نم 7 إلى 9 ساعات: هناك تُبنى العضلات. كل بروتينًا كافيًا، واترك للعضلة حوالي 48 ساعة قبل تدريبها مجددًا، واحتفظ بأيام أخف."],
  ["cardio", "cardio|courir|course pied|tapis|velo|running|treadmill|كارديو|جري", "Le cardio et la musculation vont bien ensemble. Fais-le après la musculation ou un autre jour, 2 à 3 fois 20 à 30 minutes par semaine. Avant de soulever, garde-le court et léger.", "Cardio and lifting go well together. Do it after lifting or on another day, 20 to 30 minutes 2 to 3 times a week. Before lifting, keep it short and light.", "الكارديو وكمال الأجسام يتكاملان جيدًا. قم به بعد الأوزان أو في يوم آخر، 2 إلى 3 مرات من 20 إلى 30 دقيقة أسبوعيًا. قبل الأوزان اجعله قصيرًا وخفيفًا."],
  ["resp", "respirer|respiration|souffler|breathe|breathing|تنفس|اتنفس", "Inspire pendant la descente, souffle pendant l'effort. Sur une série très lourde, prends une grande inspiration, gaine le ventre, puis souffle une fois le passage difficile franchi. Évite de bloquer ta respiration si tu as de la tension.", "Breathe in on the way down, out during the effort. On a very heavy set, take a big breath, brace your abs, then exhale after the hard part. Avoid holding your breath if you have high blood pressure.", "شهيق أثناء النزول وزفير أثناء الجهد. في المجموعة الثقيلة جدًا خذ نفسًا عميقًا وشدّ بطنك ثم ازفر بعد تجاوز الجزء الصعب. تجنب حبس النفس إذا كان لديك ضغط مرتفع."],
  ["tempo", "tempo|vitesse|descente|lentement|excentrique|slow|eccentric|سرعه|بطيء", "Descends en 2 à 3 secondes en contrôlant, puis monte avec énergie sans élan. L'amplitude complète compte plus que la charge.", "Lower in 2 to 3 seconds under control, then lift with intent and no swinging. Full range of motion matters more than the weight.", "انزل خلال 2 إلى 3 ثوانٍ بتحكم، ثم ارفع بقوة دون تأرجح. المدى الكامل للحركة أهم من الوزن."],
  ["superset", "superset|super set|super serie|biset|bi set|سوبر سيت", "Un superset, c'est deux exercices enchaînés sans repos. Le mieux est d'associer deux muscles opposés (biceps et triceps, pecs et dos) : tu gagnes du temps sans perdre en charge.", "A superset is two exercises back to back without rest. It works best with opposite muscles (biceps and triceps, chest and back): you save time without losing strength.", "السوبر سيت هو تمرينان متتاليان دون راحة. الأفضل الجمع بين عضلتين متعاكستين (بايسبس وترايسبس، صدر وظهر): توفر الوقت دون خسارة القوة."],
  ["dropset", "dropset|drop set|degressive|serie degressive|دروب سيت", "Un dropset : à la fin d'une série, tu baisses la charge de 20 à 30 % et tu continues sans repos. Garde-le pour la dernière série d'un exercice d'isolation ou à la machine.", "A drop set: at the end of a set, cut the weight by 20 to 30% and keep going without rest. Save it for the last set of an isolation or machine exercise.", "الدروب سيت: في نهاية المجموعة خفّض الوزن 20 إلى 30% وواصل دون راحة. اتركه للمجموعة الأخيرة من تمرين عزل أو على الجهاز."],
  ["ordre", "ordre exercice|quel ordre|commencer par|exercise order|which first|ترتيب تمارين|ابدا باي", "Commence par les exercices de base les plus lourds (squat, développé, tirage), puis les exercices secondaires, et finis par l'isolation. Mets en premier le muscle que tu veux améliorer.", "Start with the heaviest compound lifts (squat, press, pull), then secondary exercises, and finish with isolation. Put the muscle you want to improve first.", "ابدأ بالتمارين الأساسية الأثقل (سكوات، ضغط، سحب)، ثم التمارين الثانوية، واختم بالعزل. ضع العضلة التي تريد تحسينها أولًا."],
  ["freq", "combien fois semaine|combien seance|fois par semaine|frequence|how many time week|how often|how many day|كم مره|كم حصه|كم يوم اسبوع", "Travaille chaque muscle environ 2 fois par semaine. Au total, 3 séances suffisent pour débuter, 4 à 5 pour aller plus loin. Le meilleur rythme est celui que tu tiens toute l'année.", "Train each muscle about twice a week. Overall, 3 workouts are enough to start, 4 to 5 to go further. The best schedule is the one you can keep all year.", "درّب كل عضلة حوالي مرتين في الأسبوع. إجمالًا تكفي 3 حصص للبداية، و4 إلى 5 للتقدم أكثر. أفضل وتيرة هي التي تستطيع الالتزام بها طوال السنة."],
  ["debut", "debutant|debuter|commencer musculation|commencer muscu|beginner|start lifting|new gym|مبتدي|ابدا كمال اجسام", "Commence par 3 séances full body par semaine, avec 5 ou 6 exercices de base et des charges légères pour apprendre la technique. Augmente petit à petit. Le questionnaire de l'app te prépare un programme adapté.", "Start with 3 full body workouts a week, with 5 or 6 basic exercises and light weights to learn the technique. Increase gradually. The app's questionnaire builds a suitable program for you.", "ابدأ بـ 3 حصص للجسم كامل في الأسبوع، مع 5 أو 6 تمارين أساسية وأوزان خفيفة لتعلم التقنية، ثم زد تدريجيًا. استبيان التطبيق يجهّز لك برنامجًا مناسبًا."],
  ["resultat", "voir resultat|combien temps resultat|temps prendre muscle|quand resultat|see result|how long result|متي نتايج|نتايج", "Tu gagnes en force dès les 2 à 4 premières semaines. Les changements visibles arrivent en général après 8 à 12 semaines d'entraînement régulier avec assez de protéines.", "You get stronger within the first 2 to 4 weeks. Visible changes usually come after 8 to 12 weeks of regular training with enough protein.", "ستزداد قوتك خلال أول 2 إلى 4 أسابيع. التغيرات المرئية تأتي عادة بعد 8 إلى 12 أسبوعًا من التدريب المنتظم مع بروتين كافٍ."],
  ["femme", "femme|fille|women|woman|female|girl|نساء|امراه|بنات", "Les mêmes principes marchent pour les femmes : exercices de base, charges qui progressent, assez de protéines. Soulever lourd ne rend pas « trop musclée » par accident, cela prend des années de travail.", "The same principles work for women: compound lifts, progressive weights, enough protein. Lifting heavy won't make you “bulky” by accident; that takes years of work.", "نفس المبادئ تنطبق على النساء: تمارين أساسية، أوزان متدرجة، وبروتين كافٍ. رفع الأوزان الثقيلة لا يجعل الجسم ضخمًا بالصدفة، فهذا يحتاج سنوات من العمل."],
  ["materiel", "ceinture|sangle|gant|genouillere|belt|strap|glove|حزام|قفاز", "La ceinture aide sur les séries très lourdes de squat et de soulevé de terre, pas avant de savoir gainer sans elle. Les sangles sont utiles quand ta prise lâche avant ton dos. Les gants sont une question de confort.", "A belt helps on very heavy squat and deadlift sets, once you can brace without it. Straps are useful when your grip fails before your back. Gloves are just comfort.", "الحزام يساعد في مجموعات السكوات والديدليفت الثقيلة جدًا، بعد أن تتعلم شد البطن بدونه. الأربطة مفيدة عندما تضعف قبضتك قبل ظهرك. القفازات مسألة راحة فقط."],
  ["ensemble", "ensemble|associer muscle|quel muscle avec|combiner|muscle together|together|combine|مع بعض|معا", "Les associations qui marchent bien : pecs, épaules et triceps (ils poussent), dos et biceps (ils tirent), ou pecs et dos (muscles opposés). Évite de fatiguer les triceps juste avant les pecs, ou les biceps juste avant le dos.", "Combinations that work well: chest, shoulders and triceps (they push), back and biceps (they pull), or chest and back (opposite muscles). Avoid tiring triceps right before chest, or biceps right before back.", "تركيبات ناجحة: الصدر والكتف والترايسبس (عضلات الدفع)، الظهر والبايسبس (عضلات السحب)، أو الصدر والظهر (متعاكستان). تجنب إرهاق الترايسبس قبل الصدر أو البايسبس قبل الظهر."],
  ["libre", "machine ou poids libre|poids libre|poids libres|machine ou haltere|machine ou barre|free weight|machine or|اوزان حره", "Les deux font du muscle. Les poids libres travaillent aussi l'équilibre et la coordination ; les machines sont plus simples, stables et pratiques pour aller près de l'échec. Un mélange est idéal.", "Both build muscle. Free weights also train balance and coordination; machines are simpler, stable and handy for going close to failure. A mix is ideal.", "كلاهما يبني العضلات. الأوزان الحرة تدرب أيضًا التوازن والتنسيق، والأجهزة أبسط وأكثر ثباتًا وعملية للاقتراب من الفشل. المزج بينهما مثالي."],
  ["rm", "c est quoi 1rm|1rm|calculer 1rm|charge max|one rep max|max rep", "Le 1RM est la charge maximale que tu peux soulever une seule fois. L'app l'estime à partir de tes séries (charge × (1 + reps ÷ 30)) : regarde dans Progrès. Pas besoin de le tester en vrai.", "Your 1RM is the most weight you can lift once. The app estimates it from your sets (weight × (1 + reps ÷ 30)): see Progress. No need to test it for real.", "الـ 1RM هو أقصى وزن يمكنك رفعه مرة واحدة. يقدّره التطبيق من مجموعاتك (الوزن × (1 + التكرارات ÷ 30)): انظر صفحة التقدم. لا حاجة لاختباره فعليًا."],
  ["malade", "malade|fievre|rhume|sick|fever|flu|مريض|حمي", "Avec de la fièvre, de la toux ou une grosse fatigue : repos. Avec un simple rhume, une séance légère est possible. Reprends ensuite avec environ 10 à 20 % de charge en moins.", "With a fever, cough or heavy fatigue: rest. With a simple cold, a light workout is fine. Then come back with about 10 to 20% less weight.", "مع الحمى أو السعال أو التعب الشديد: استرح. مع زكام بسيط يمكن أداء حصة خفيفة. ثم عد بوزن أقل بنسبة 10 إلى 20%."],
  ["nutri", "quoi manger|manger quoi|alimentation|nutrition|regime|repas type|what eat|diet|ماذا اكل|تغذيه|حميه", "La base : une source de protéines à chaque repas (viande, poisson, œufs, laitages, légumineuses), des féculents autour de l'entraînement (riz, pâtes, pommes de terre, avoine), des légumes et des fruits, un peu de bon gras (huile d'olive, noix) et de l'eau. Pour un régime lié à une maladie, vois un médecin ou un diététicien.", "The basics: a protein source at every meal (meat, fish, eggs, dairy, legumes), starches around training (rice, pasta, potatoes, oats), vegetables and fruit, some healthy fat (olive oil, nuts) and water. For a diet related to a medical condition, see a doctor or dietitian.", "الأساس: مصدر بروتين في كل وجبة (لحم، سمك، بيض، ألبان، بقوليات)، نشويات حول وقت التمرين (أرز، معكرونة، بطاطس، شوفان)، خضار وفواكه، قليل من الدهون الجيدة (زيت زيتون، مكسرات) والماء. إذا كانت لديك حالة صحية تتطلب حمية، فراجع طبيبًا أو أخصائي تغذية."],
  ["qui", "vraie ia|es ia|intelligence artificielle|chatgpt|qui es tu|tu es qui|are you ai|real ai|who are you|من انت|ذكاء اصطناعي", "Je suis le coach intégré à l'app : je reconnais tes exercices et tes questions de musculation avec des règles et la base d'exercices, sans internet. Je ne suis pas une IA de conversation comme ChatGPT ou Claude, donc des phrases simples marchent mieux.", "I'm the coach built into the app: I recognise your exercises and lifting questions using rules and the exercise database, offline. I'm not a conversational AI like ChatGPT or Claude, so simple sentences work best.", "أنا المدرب المدمج في التطبيق: أتعرف على تمارينك وأسئلتك بقواعد محددة وقاعدة التمارين، بدون إنترنت. لست ذكاءً اصطناعيًا للمحادثة مثل ChatGPT أو Claude، لذلك الجمل البسيطة تعمل أفضل."],
  ["alcool", "alcool|biere|alcohol|beer|كحول", "L'alcool ralentit la récupération et la construction du muscle, et gêne le sommeil. Garde-le occasionnel, et évite-le juste après une grosse séance.", "Alcohol slows recovery and muscle building, and hurts sleep. Keep it occasional and avoid it right after a hard workout.", "الكحول يبطئ الاستشفاء وبناء العضلات ويضر بالنوم. من الأفضل تجنبه، خاصة بعد حصة قوية."]
];

// ---------- Texte → mots ----------
const DROP = new Set("de du d la le l les des a au aux un une of the with avec en sur on in for pour to et and j je".split(" "));
const NUM = {deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, douze: 12, quinze: 15, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, ten: 10, twelve: 12};
const base = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "").replace(/œ/g, "oe").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه")
  .replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[–—]/g, "-");
const stem = w => /^[؀-ۿ]/.test(w) ? (w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, "") : w) : w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w;
const words = s => base(s).replace(/[^a-z0-9؀-ۿ#@!%|]+/g, " ").trim().split(" ").filter(Boolean).map(stem).filter(w => !DROP.has(w));
const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };

for (const [fr, en, ar] of [...TR, ...QA.map(q => q.slice(2))]) { window.I18N.en[fr] ??= en; window.I18N.ar[fr] ??= ar; }

// ---------- Langues ajoutées (langues/) ----------
// Prépare la phrase avant l'analyse. Un nom d'exercice cité en entier devient un mot de passage (jeton) : sa virgule ou
// ses parenthèses ne coupent plus la phrase. Le coach lit le français, l'anglais et l'arabe ; dans une autre langue, la phrase
// est ensuite ramenée au français : suggestions du coach (traduction inverse), noms d'exercices, vocabulaire de langues/coach-xx.js.
function lecteur(ctx, jeton) {
  const lu = ["fr", "en", "ar"].includes(ctx.LANG), mots = lu ? x => x : versFrancais(ctx, jeton), tr = ctx.LANG === "fr" ? null : window.I18N[ctx.LANG];
  const plat = s => base(s).replace(/[^a-z0-9{}\u0080-\uffff]+/g, " ").trim(), noms = new Map(ctx.EX.map((e, i) => [plat(ctx.name(e.id)), jeton(i)]));
  const longs = ctx.EX.map((e, i) => [base(ctx.name(e.id)), jeton(i)]).filter(x => /[,(/]/.test(x[0])).sort((a, b) => b[0].length - a[0].length);
  const cites = s => { let b = base(s), ok = false; for (const [n, j] of longs) { const i = b.indexOf(n); if (i >= 0 && !/[a-z0-9]/.test(b[i - 1] || " ") && !/[a-z0-9]/.test(b[i + n.length] || " ")) { b = b.slice(0, i) + " " + j + " " + b.slice(i + n.length); ok = true; } } return ok ? b : s; };
  // Suggestions du coach dans la langue choisie → phrase française, avec son {0}.
  const inv = new Map(), mod = [];
  for (const fr of [...TR.map(x => x[0]), ...(window.COACH_PHRASES || [])]) { const s = tr ? tr[fr] : fr; if (!s || s.length > 60) continue; if (!s.includes("{")) inv.set(plat(s), fr); else if (s.replace(/\{\d\}/g, "").trim().length > 4 && !s.includes("{1}")) mod.push([...s.split("{0}").map(x => base(x).trim()), fr]); }
  return texte => {
    if (!lu && inv.has(plat(texte))) return inv.get(plat(texte));
    const b = base(texte).trim();
    for (const [a, z, fr] of mod) if (b.length > a.length + z.length && b.startsWith(a) && b.endsWith(z)) { const x = b.slice(a.length, b.length - z.length), j = noms.get(plat(x)); if (j || !lu) return (lu ? a + " {0} " + z : fr).replace("{0}", j || mots(cites(x))); }
    return mots(cites(texte));
  };
}
function versFrancais(ctx, jeton) {
  const D = window.COACH_MOTS || {}, rac = D.racine || stem;
  const vides = new Map((D.vides || "").split(/\s+/).filter(Boolean).map(x => { const [a, b] = x.split("="); return [a, b || ""]; }));
  const dic = new Map(), voc = new Set(), fautes = new Set(); let max = 1;
  const cle = s => base(s).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(w => w && !vides.has(w)).map(rac);
  const add = (s, fr, mot) => { const w = cle(s), k = w.join(" "); if (!w.length || dic.has(k)) return; dic.set(k, fr); max = Math.max(max, w.length); w.forEach(x => { voc.add(x); if (mot && x.length >= 5) fautes.add(x); }); };
  for (const l of (D.mots || "").split("\n")) { const [a, b] = l.split(" = "); if (b) a.split("|").forEach(x => add(x, b, true)); }
  ctx.EX.forEach((e, i) => { const n = ctx.nomLoc(e.id); if (n) [n, n.replace(/\([^)]*\)/g, " ")].forEach(x => add(x, jeton(i))); });
  const fix = w => { if (w.length < 5 || voc.has(w) || /\d|^zq/.test(w)) return w; const mx = w.length >= 8 ? 2 : 1; let best = w, bd = mx + 1; for (const v of fautes) { if (v[0] !== w[0]) continue; const d = lev(w, v, mx); if (d < bd) { bd = d; best = v; } } return best; };
  return texte => {
    // Une expression ne passe pas par-dessus une ponctuation ; les petits mots entre deux mots reconnus sont ignorés.
    return (base(texte).match(/[a-z0-9]+|[^a-z0-9]+/g) || []).reduce((l, x) => { if (/[a-z0-9]/.test(x)) l.at(-1).push(x); else if (x.trim()) l.push(x, []); return l; }, [[]]).map(seg => {
      if (typeof seg === "string") return seg;
      const w = seg.map(x => fix(rac(x))), out = [];
      for (let i = 0; i < seg.length;) {
        if (vides.has(seg[i])) { out.push(vides.get(seg[i++])); continue; }
        let hit = null, fin = i;
        for (let j = i, k = []; j < seg.length && k.length < max; j++) { if (vides.has(seg[j])) continue; k.push(w[j]); const v = dic.get(k.join(" ")); if (v != null) { hit = v; fin = j + 1; } }
        if (hit == null) out.push(seg[i++]); else { out.push(hit); i = fin; }
      }
      return out.join(" ");
    }).join(" ");
  };
}

window.COACH = function (ctx) {
  const {BY, EX, T, F, name, okEx, cands, prof, GRP, TECH, MUS} = ctx;
  // Lexique : phrase (mots normalisés) → {k: genre, v: valeur}. Les expressions ci-dessus passent avant les noms de la base.
  const LEX = new Map(), VOC = new Set(), WORDS = {};
  let maxLen = 1;
  const add = (phrase, val, voc = true) => { const w = words(phrase).map(x => String(NUM[x] ?? x)); if (!w.length || w.length > 9) return; const k = w.join(" "); if (!LEX.has(k)) { LEX.set(k, val); maxLen = Math.max(maxLen, w.length); } if (voc) w.forEach(x => VOC.add(x)); };
  X.forEach(([al, v]) => al.split("|").forEach(a => add(a, {k: "ex", v})));
  for (const [k, v] of Object.entries(EQW)) v.split("|").forEach(a => add(a, {k: "eq", v: k}));
  for (const [k, v] of Object.entries(SPW)) v.split("|").forEach(a => add(a, {k: "sp", v: k}));
  for (const [k, v] of Object.entries(SESS)) v[1].split("|").forEach(a => add(a, {k: "se", v: k}));
  for (const [k, v] of Object.entries(TG)) { v[5].split("|").forEach(a => add(a, {k: "mu", v: k})); }
  for (const id of Object.keys(ctx.FR)) if (BY[id]) [ctx.FR[id], ...ctx.FR[id].replace(/\([^)]*\)/g, " ").split(" / ")].forEach(a => { if (words(a).length > 1) add(a, {k: "id", v: id}); });
  for (const e of EX) add(e.n, {k: "id", v: e.id}, false);
  // Noms dans la langue choisie, et mots de passage de lecteur().
  const jeton = i => "zq" + [...String(i)].map(c => "bcdfghjklm"[c]).join(""), lire = lecteur(ctx, jeton);
  EX.forEach((e, i) => { const n = ctx.nomLoc(e.id); add(jeton(i), {k: "id", v: e.id}, false); if (n && ctx.LANG === "fr") [n, n.replace(/\([^)]*\)/g, " ")].forEach(a => { if (words(a).length > 1) add(a, {k: "id", v: e.id}, false); }); });
  // Fautes de frappe : on ne corrige que vers les mots d'exercices et de muscles, et quelques mots clés (sinon « avoir » deviendrait « avoid »).
  const FIXV = new Set([...VOC, ..."seance ajoute enleve remplace entrainement echauffement proteine creatine".split(" ")]);
  for (const [k, v] of Object.entries(SW)) { WORDS[k] = new Set(); v.split("|").forEach(p => { const w = words(p); w.forEach(x => VOC.add(x)); if (w.length === 1) WORDS[k].add(w[0]); }); }
  const topics = QA.map(q => ({id: q[0], txt: q[2], ph: q[1].split("|").map(words)}));
  topics.forEach(t => t.ph.forEach(p => p.forEach(x => VOC.add(x))));
  const VL = [...FIXV].filter(w => w.length >= 5);
  const fix = w => { if (w.length < 5 || VOC.has(w) || /[0-9#@!%|]/.test(w)) return w; const mx = w.length >= 8 ? 2 : 1; let best = w, bd = mx + 1; for (const v of VL) { if (v[0] !== w[0]) continue; const d = lev(w, v, mx); if (d < bd) { bd = d; best = v; } } return best; };

  // ---------- Analyse d'une phrase ----------
  function parse(text) {
    let s = " " + base(text).replace(/؟/g, "?").replace(/،/g, ",").replace(/؛/g, ";").replace(/\bplus de(?=\s)|\bmore(?=\s)/g, " ajoute ") + " ";
    s = s.replace(/[a-z]+/g, w => NUM[w] ?? w);
    // Durées, jours, nombre d'exercices et séries × reps deviennent des mots spéciaux (@45, %4, !5, #4k8~10).
    s = s.replace(/(\d+)\s*h(?:eures?)?\s*(\d{2})\b/g, (_, h, m) => ` @${+h * 60 + +m} `).replace(/(\d+)\s*(?:h|heures?|hours?|ساعات|ساعه)(?![a-z؀-ۿ])/g, (_, h) => +h <= 4 ? ` @${h * 60} ` : " ").replace(/\b(?:une demi|demi|half an?|half)[ -]?(?:heure|hour)\b/g, " @30 ").replace(/\b(?:une|an|one|1) (?:heure|hour)\b/g, " @60 ")
      .replace(/(\d+)\s*(?:min(?:ute)?s?|mn|دقيقه|دقايق)(?![a-z؀-ۿ])/g, " @$1 ")
      .replace(/(\d+)\s*(?:jours?|days?|fois|times|x)?\s*(?:par|\/|per|a)\s*(?:semaine|week|sem)\b/g, " %$1 ").replace(/(\d+)\s*(?:jours?|days?|ايام|يوم|seances?|workouts?|حصص)(?![a-z؀-ۿ])/g, " %$1 ")
      .replace(/(\d+)\s*(?:exercices?|exos?|exercises?|تمارين)(?![a-z؀-ۿ])/g, " !$1 ")
      .replace(/(\d+)\s*(?:series?|sets?|مجموعات)\s*(?:de|of|x|par|من)?\s*(\d+)(?:\s*(?:-|a|to)\s*(\d+))?\s*(?:reps?|repetitions?|تكرارات?|تكرار)?/g, (_, a, b, c) => ` #${a}k${b}${c ? "~" + c : ""} `)
      .replace(/(\d+)\s*[x×*]\s*(\d+)(?:\s*(?:-|a|to)\s*(\d+))?\s*(?:reps?\b)?/g, (_, a, b, c) => ` #${a}k${b}${c ? "~" + c : ""} `)
      .replace(/(\d+)\s*(?:series?|sets?|مجموعات)/g, " #$1k ").replace(/(\d+)(?:\s*(?:-|a|to)\s*(\d+))?\s*(?:reps?|repetitions?|تكرارات?|تكرار)(?![a-z؀-ۿ])/g, (_, a, b) => ` #k${a}${b ? "~" + b : ""} `)
      .replace(/\d+(?:[.,]\d+)?\s*(?:kg|kilos?|lb|lbs|كغ|كيلو)(?![a-z])/g, " ");
    s = s.replace(/(!\d.*)$/, x => x.replace(/(?:\s(?:et|and|puis)|,)\s(\d)(?=\s+(?:pour|for|de|sur)?\s*[a-z])/g, " | !$1 "));
    // Séparateurs : « ni / ou » gardent la négation en cours, les autres l'arrêtent.
    s = s.replace(/[,;.\n:!?،؛؟](?!\d)|•|\+|&/g, " | ").replace(/\s(?:et|puis|ensuite|apres ca|and|then|ثم|و|mais|but)(?=\s)/g, " | ").replace(/\s(?:ni|ou|or|nor|او)(?=\s)/g, " || ").replace(/\sو(?=[؀-ۿ]{3})/g, " | ");
    let raw = s.split(/\s+/).filter(Boolean).flatMap(w => /^(\|+$|[#@%!]\d|#k)/.test(w) ? [w] : words(w).filter(x => !/^[|#@%!]/.test(x)));
    const toks = raw.map(w => /^[|#@%!]/.test(w) ? w : fix(w));
    const P = {ex: [], mu: [], se: [], sp: [], eq: [], no: {ex: [], mu: [], eq: []}, per: {}, set: null, min: 0, n: 0, days: 0, set0: new Set(toks), unk: [], text};
    let seg = {it: [], un: []}, neg = false; const segs = [seg];
    for (let i = 0; i < toks.length;) {
      const w = toks[i];
      if (w === "|" || w === "||") { if (w === "|") neg = false; seg = {it: [], un: []}; segs.push(seg); i++; continue; }
      if (w[0] === "@") { P.min = +w.slice(1); i++; continue; }
      if (w[0] === "%") { P.days = +w.slice(1); i++; continue; }
      if (w[0] === "!") { P.n = seg.n = Math.min(12, +w.slice(1)); i++; continue; }
      if (w[0] === "#") { const m = w.match(/^#(\d*)k(\d*)(?:~(\d+))?/); seg.it.push({k: "set", v: [m[1] ? Math.min(10, +m[1]) : 0, m[2] ? m[2] + (m[3] ? "–" + m[3] : "") : ""]}); i++; continue; }
      let hit = null, L = Math.min(maxLen, toks.length - i);
      for (; L > 0; L--) { const k = toks.slice(i, i + L).join(" "), kr = raw.slice(i, i + L).join(" "); hit = LEX.get(kr) || LEX.get(k); if (hit) break; }
      if (hit) { seg.it.push({...hit, neg}); i += L; continue; }
      if (WORDS.neg.has(w)) neg = true; else if (!VOC.has(w)) seg.un.push(raw[i]);
      i++;
    }
    for (const g of segs) {
      const exs = g.it.filter(x => x.k === "ex" || x.k === "id");
      // Une précision de matériel ou de séries va à l'exercice voisin : celui d'avant s'il est libre, sinon celui d'après.
      g.it.forEach((x, i) => {
        if (x.k !== "eq" && x.k !== "set") return;
        if (x.k === "eq" && x.neg) { P.no.eq.push(x.v); return; }
        const f = x.k === "eq" ? "eq" : "sets", bef = g.it.slice(0, i).reverse().find(y => exs.includes(y)), aft = g.it.slice(i).find(y => exs.includes(y));
        const to = bef && !bef[f] ? bef : aft && !aft[f] ? aft : null;
        if (to) to[f] = x.v; else if (f === "eq") P.eq.push(x.v); else P.set = x.v;
      });
      for (const x of g.it) {
        if (x.k === "ex" || x.k === "id") { const ids = x.k === "id" ? [x.v] : Object.values(x.v); (x.neg ? P.no.ex : P.ex).push({ids, v: x.k === "ex" ? x.v : null, id: x.k === "id" ? x.v : null, eq: x.eq, sets: x.sets}); }
        if (x.k === "mu") { if (x.neg) P.no.mu.push(x.v); else if (!exs.some(y => !y.neg && (y.k === "id" ? [y.v] : Object.values(y.v)).some(id => vise(x.v, BY[id])))) P.mu.push(x.v); else P.mu0 = x.v; }
        if (x.k === "se" && !x.neg) P.se.push(x.v);
        if (x.k === "sp" && !x.neg) P.sp.push(x.v);
      }
      const ms = g.it.filter(x => x.k === "mu" && !x.neg); if (g.n && ms.length === 1) P.per[ms[0].v] = g.n;
      if (!g.it.length && g.un.length && g.un.length <= 4) P.unk.push(g.un.join(" "));
    }
    P.mu = [...new Set(P.mu)];
    // « 3 exos triceps et 2 biceps » : un nombre par muscle.
    if (Object.keys(P.per).length > 1 || (Object.keys(P.per).length && P.mu.length > 1)) P.n = 0; else P.per = {};
    P.is = k => [...WORDS[k]].some(w => P.set0.has(w));
    P.q = /[?؟]/.test(text);
    return P;
  }

  // ---------- Choix des exercices ----------
  const fits = (id, c) => BY[id] && okEx(id, c.p) && !c.no.has(id) && !(c.eq.length && !c.eq.some(k => EQQ[k].includes(BY[id].q))) && !c.noeq.some(k => EQQ[k].includes(BY[id].q)) && !c.nomu.some(m => vise(m, BY[id]));
  const cons = (P, d) => { const o = d?.c || {}, p = {...prof()}; const eq = P.eq.length ? P.eq : o.eq || [], ev = [...new Set([...(p.eviter || []), ...(o.zones || []), ...(P.zones || [])])]; if (eq.length) p.materiel = "salle"; p.eviter = ev;
    return {p, eq, zones: [...new Set([...(o.zones || []), ...(P.zones || [])])], noeq: [...(o.noeq || []), ...P.no.eq], nomu: [...(o.nomu || []), ...P.no.mu], no: new Set([...(o.no || []), ...P.no.ex.flatMap(x => x.id ? [x.id] : x.eq ? [x.v[x.eq]] : squatLike(x))])}; };
  // « sans squat » écarte aussi les variantes proches (même groupe d'alternatives que l'exercice principal).
  const squatLike = x => [...x.ids, ...(GRP[x.ids[0]]?.ids || [])];
  function resolve(x, c) {
    if (x.id) return x.id;
    if (x.eq && x.v[x.eq]) return x.v[x.eq];
    if (x.eq) { const g = GRP[x.ids[0]]?.ids.find(id => EQQ[x.eq].includes(BY[id]?.q)); if (g) return g; }
    return x.ids.find(id => fits(id, c)) || x.ids[0];
  }
  const lab = id => GRP[id]?.lab;
  function fromSlot(slot, c, used, seed) {
    const g = Array.isArray(slot) ? slot : ctx.ALTS.find(a => a[0] === slot)[1];
    const first = ctx.choix(g[0]), l = [...new Set([first, ...g])].filter(id => fits(id, c) && !used.has(id));
    if (l.length) return l[seed % l.length];
    return cands(g[0]).find(id => fits(id, c) && !used.has(id) && BY[id].p[0] === BY[g[0]].p[0] && BY[id].f === BY[g[0]].f);
  }
  const tgOf = id => Object.keys(TG).find(k => k !== "hautpecs" && k !== "arriere" && (k !== "hautdos" || BY[id]?.p[0] === "upper back") && vise(k, BY[id]));
  const countOf = (min, p) => { min = min || p.duree || 60; return min <= 20 ? 2 : min <= 30 ? 3 : min <= 45 ? 4 : min <= 60 ? 5 : min <= 75 ? 6 : min <= 90 ? 7 : 8; };
  function cible(id, i, p) {
    const e = BY[id], beg = p.niveau === "Débutant";
    if (/Plank/.test(id)) return "3×45 s";
    if (e.q === "body only") return e.p[0] === "abdominals" || e.m === "isolation" ? "3×12–15" : ["lats", "upper back", "middle back", "chest", "triceps", "biceps", "shoulders"].includes(e.p[0]) ? (beg ? "3×max" : "4×max") : "3×12–20";
    if (e.p[0] === "calves") return beg ? "3×12–15" : "4×12–15";
    if (e.m !== "compound" || /Fly/.test(id) || lab(id) === "Arrière d'épaule") return "3×12–15";
    if (p.objectif === "force") return i === 0 ? "5×5" : "4×5–6";
    return i === 0 ? (beg ? "3×6–8" : "4×6–8") : "3×8–10";
  }
  const setsTo = (v, def) => { const [n, r] = def.split("×"); return (v[0] || n) + "×" + (v[1] || r); };
  // Complète une liste d'exercices jusqu'à n, en équilibrant les muscles visés.
  function fill(items, tgs, n, c, seed = 0, focus = []) {
    const used = new Set(items.map(x => x[0])), labs = new Set(items.map(x => lab(x[0])).filter(Boolean)), cnt = {}, slots = {}, add = {};
    tgs = tgs.filter(t => !c.nomu.includes(t)); if (!tgs.length) return [];
    for (const t of tgs) { cnt[t] = items.filter(x => vise(t, BY[x[0]])).length; slots[t] = TG[t][4].filter(s => !labs.has(s)); add[t] = []; }
    const wt = t => TG[t][3] * (focus.includes(t) ? 2.5 : 1);
    for (let k = items.length; k < n;) {
      const t = tgs.filter(x => slots[x].length).sort((a, b) => (cnt[a] ? 1 : 0) - (cnt[b] ? 1 : 0) || cnt[a] / wt(a) - cnt[b] / wt(b) || tgs.indexOf(a) - tgs.indexOf(b))[0]; if (!t) break;
      const sl = slots[t].shift(), id = fromSlot(sl, c, used, seed); if (!id || (!Array.isArray(sl) && lab(id) && labs.has(lab(id)))) continue;
      used.add(id); if (lab(id)) labs.add(lab(id)); add[t].push(id); cnt[t]++; k++;
    }
    return tgs.flatMap(t => add[t]);
  }
  const title = tgs => tgs.length ? tgs.slice(0, 3).map(t => T(TG[t][0])).join(" + ") : T("Ma séance");
  const minutes = items => Math.round((8 + items.reduce((a, [id, cb]) => a + (parseInt(cb) || 3) * (40 + (ctx.repos() || 90)) / 60 + 1, 0)) / 5) * 5;
  // Temps demandé : on retire des séries, en partant de la fin, jusqu'à tenir dedans (2 séries au moins).
  const tenir = (items, min) => { while (minutes(items) > min) { const mx = Math.max(...items.map(i => parseInt(i[1]) || 0)), x = mx > 2 && items.findLast(i => parseInt(i[1]) === mx); if (!x) break; x[1] = x[1].replace(/^\d+/, mx - 1); } };
  const names = ids => ids.map(name).join(", ");
  const pack = c => ({eq: c.eq, zones: c.zones, noeq: c.noeq, nomu: c.nomu, no: [...c.no]});

  function build(P, st, o = {}) {
    const c = cons(P, null); if (P.goal) c.p.objectif = P.goal; const sess = P.se[0], cited = [], seen = new Set();
    let tgs = [...new Set([...P.se.flatMap(s => SESS[s][0]), ...P.mu])];
    // « jambes, surtout quadriceps » : un muscle déjà couvert par la séance n'ajoute rien.
    if (tgs.includes("hautpecs")) tgs = tgs.filter(t => t !== "pecs");
    for (const x of P.ex) { const id = resolve(x, c); if (!seen.has(id)) { seen.add(id); cited.push([id, x]); } }
    const items = cited.map(([id, x], i) => [id, setsTo(x.sets || P.set || [], cible(id, i, c.p))]);
    const own = items.map(x => x[0]), only = P.is("only") && own.length && !tgs.length;
    if (!tgs.length) tgs = [...new Set(own.map(tgOf).filter(Boolean))];
    const n = P.n || Math.max(countOf(P.min, c.p) + (sess === "Full body" && !P.min ? 1 : 0), Math.min(8, new Set(P.se.length ? [] : P.mu).size));
    const cap = P.n || P.min ? n : tgs.length === 1 ? Math.min(n, 5) : n;
    let extra = [];
    if (!only && (P.mu.length || P.se.length || own.length < 3 || P.n || o.full)) {
      const per = Object.keys(P.per); if (per.length) for (const t of tgs) { const have = items.filter(x => vise(t, BY[x[0]])); extra.push(...fill(have, [t], P.per[t] || 2, c)); }
      else extra = fill(items, tgs, cap, c, o.seed || 0, P.se.length ? P.mu : []);
    }
    extra.forEach(id => items.push([id, setsTo(P.set || [], cible(id, items.length, c.p))]));
    if (P.min && !P.set && !P.ex.some(x => x.sets)) tenir(items, P.min);
    if (!items.length) return {t: [T("Je n'ai pas trouvé d'exercice qui correspond à tous ces critères. Essaie avec un autre matériel ou un autre muscle.")]};
    st.draft = {id: ctx.uid(), nom: P.se.length ? [...P.se.map(x => T(x)), ...P.mu.map(m => T(TG[m][0]))].slice(0, 3).join(" + ") : title(tgs), items, own, tgs, n: cap, c: pack(c), seed: o.seed || 0, set: P.set};
    st.last = own.slice(0, 1);
    const t = [F("Voici ta séance : {0} exercices, environ {1} min.", items.length, minutes(items))];
    if (own.length && extra.length) t.push(F("J'ai gardé ce que tu as demandé et complété avec : {0}.", names(extra)));
    if (P.unk.length && own.length) t.push(F("Je n'ai pas reconnu : {0}. Écris-le autrement ou ajoute-le avec le bouton « + ».", P.unk.join(", ")));
    const risk = own.find(id => c.p.eviter.length && !okEx(id, {eviter: c.p.eviter, materiel: "salle"}));
    if (risk) t.push(F("Attention : {0} sollicite une zone que tu veux ménager. Touche ⇄ pour choisir un autre exercice.", name(risk)));
    else t.push(T("Tu peux tout modifier ci-dessous avant de démarrer."));
    return {t, draft: true, chips: [T("Une autre version"), T("Plus courte"), T(own.length && extra.length ? "Garde seulement mes exercices" : own.length ? "Complète la séance" : "Ajoute des abdos")]};
  }
  // Recherche libre dans toute la base : tous les mots doivent être dans le nom.
  function search(u) { const w = words(u).filter(x => x.length > 2); if (!w.length || (w.length === 1 && w[0].length < 5)) return null; return EX.filter(e => e.c !== "stretching" && e.c !== "cardio").map(e => ({e, n: words((ctx.FR[e.id] || "") + " " + (ctx.nomLoc(e.id) || "") + " " + e.n)})).filter(x => w.every(y => x.n.includes(y))).sort((a, b) => a.n.length - b.n.length)[0]?.e.id || null; }

  // ---------- Modifier la séance en préparation ----------
  const inDraft = (x, d) => { const e = d.items.filter(i => x.ids.includes(i[0])); if (e.length) return e; const g = lab(x.ids[0]); return d.items.filter(i => g && lab(i[0]) === g); };
  const shown = (t, chips) => ({t: [].concat(t), draft: true, chips: chips || [T("Une autre version"), T("Plus courte"), T("Ajoute des abdos")]});
  function edit(P, st) {
    const d = st.draft, c = cons(P, d);
    if (P.is("del")) {
      const out = new Set([...P.ex, ...P.no.ex].flatMap(x => inDraft(x, d).map(i => i[0]))); [...P.mu, P.mu0].filter(Boolean).forEach(m => d.items.forEach(i => { if (vise(m, BY[i[0]])) out.add(i[0]); }));
      P.eq.forEach(k => d.items.forEach(i => { if (EQQ[k].includes(BY[i[0]].q)) out.add(i[0]); }));
      if (!P.ex.length && !P.mu.length && !P.eq.length && !P.no.ex.length && !P.mu0) return null;
      if (!out.size) return shown(T("Cet exercice n'est pas dans ta séance."));
      d.items = d.items.filter(i => !out.has(i[0])); d.own = d.own.filter(id => !out.has(id)); d.c = {...pack(c), no: [...new Set([...c.no, ...out])]}; return shown(F("Retiré : {0}.", names([...out])));
    }
    if (P.is("rep") && P.ex.length) {
      const from = inDraft(P.ex[0], d)[0]; if (!from) return shown(T("Cet exercice n'est pas dans ta séance."));
      const used = new Set(d.items.map(i => i[0])), to = P.ex[1] ? resolve(P.ex[1], c) : P.ex[0].eq && resolve(P.ex[0], c) !== from[0] ? resolve(P.ex[0], c) : cands(from[0]).find(id => id !== from[0] && !used.has(id) && fits(id, c));
      if (!to) return shown(T("Je n'ai pas trouvé d'exercice qui correspond à tous ces critères. Essaie avec un autre matériel ou un autre muscle."));
      const old = from[0]; from[0] = to; d.own = [...d.own.filter(id => id !== old), to]; if (P.ex[1]?.sets) from[1] = setsTo(P.ex[1].sets, from[1]); d.items = d.items.filter((i, k) => d.items.findIndex(j => j[0] === i[0]) === k);
      return shown(F("C'est fait : {0} remplacé par {1}.", name(old), name(to)));
    }
    const have = P.ex.map(x => [x, inDraft(x, d)]);
    if (P.ex.length && have.every(([x, l]) => l.length && x.sets)) { have.forEach(([x, l]) => l.forEach(i => { i[1] = setsTo(x.sets, i[1]); })); return shown(T("C'est noté, j'ai changé les séries.")); }
    if (P.is("add") && (P.ex.length || P.mu.length || P.se.length)) {
      const add = []; for (const x of P.ex) { const id = resolve(x, c); if (!d.items.some(i => i[0] === id)) { d.items.push([id, setsTo(x.sets || P.set || [], cible(id, d.items.length, c.p))]); add.push(id); } }
      const m = [...P.mu, ...P.se.flatMap(s => SESS[s][0])], k = P.n || m.length;
      if (m.length) fill([], m, m.length + d.items.length + k, {...c, no: new Set([...c.no, ...d.items.map(i => i[0])]), nomu: []}).slice(0, k).forEach(id => { d.items.push([id, setsTo(P.set || [], cible(id, d.items.length, c.p))]); add.push(id); });
      d.own.push(...add); st.last = add.slice(0, 1); return shown(F("Ajouté : {0}.", names(add) || "—"));
    }
    if (P.ex.length || P.mu.length || P.se.length) return null;
    if (P.set) { d.items.forEach(i => { i[1] = setsTo(P.set, i[1]); }); return shown(T("C'est noté, j'ai changé les séries.")); }
    if (P.is("other") || (P.is("rep") && !P.eq.length)) { d.seed = (d.seed || 0) + 1;
      // Tout a été choisi par la personne : on propose un équivalent pour chaque exercice.
      if (d.items.every(i => d.own.includes(i[0]))) { const u = new Set(d.items.map(i => i[0])); d.items = d.items.map(i => { const l = (GRP[i[0]]?.ids || cands(i[0]).slice(0, 6)).filter(y => !u.has(y) && fits(y, c)), id = l[0]; if (!id) return i; u.add(id); return [id, i[1]]; }); d.own = d.items.map(i => i[0]); return shown(T("Voici une autre version de ta séance.")); }
      const ids = fill(d.items.filter(i => d.own.includes(i[0])), d.tgs, d.items.length, c, d.seed); d.items = d.items.map((i, k) => { if (d.own.includes(i[0])) return i; const id = ids.shift(); return id ? [id, setsTo(d.set || [], cible(id, k, c.p))] : null; }).filter(Boolean); return shown(T("Voici une autre version de ta séance.")); }
    const seuls = !P.min && P.is("only") && d.own.length; // « seulement 20 minutes » parle du temps, pas des exercices
    const size = P.min ? countOf(P.min, c.p) : P.n ? P.n : seuls ? d.own.length : P.is("short") ? Math.max(1, d.items.length - 1) : P.is("long") || P.is("add") ? Math.max(d.items.length + 1, d.items.length < 4 ? countOf(0, c.p) : 0) : 0;
    const eqc = P.eq.length || P.no.eq.length || P.no.ex.length || P.no.mu.length || P.zones?.length;
    if (!size && !eqc) return null;
    if (eqc) {
      const used = new Set(d.items.map(i => i[0]));
      d.items = d.items.map((i, k) => { if (fits(i[0], c)) return i; const id = cands(i[0]).find(y => fits(y, c) && !used.has(y)); if (!id) return null; used.add(id); return [id, cible(id, k, c.p)]; }).filter(Boolean); d.c = pack(c);
    }
    if (size) {
      if (seuls) d.items = d.items.filter(i => d.own.includes(i[0]));
      // On retire d'abord ce que le coach a ajouté, dans le muscle le plus représenté, en partant de la fin.
      while (d.items.length > size) { const nb = i => d.items.filter(j => tgOf(j[0]) === tgOf(i[0])).length, l = d.items.filter(i => !d.own.includes(i[0])), x = l.reduce((a, i) => !a || nb(i) >= nb(a) ? i : a, null) || d.items.at(-1); d.items = d.items.filter(i => i !== x); }
      if (d.items.length < size && !seuls) fill(d.items, d.tgs, size, c, d.seed || 0).forEach(id => d.items.push([id, setsTo(d.set || [], cible(id, d.items.length, c.p))]));
    }
    if (P.min && !P.set) tenir(d.items, P.min);
    d.own = d.own.filter(id => d.items.some(i => i[0] === id));
    return shown(P.zones?.length ? F("J'ai adapté la séance pour ménager cette zone : {0}.", P.zones.map(z => T(ctx.ZONES[z])).join(", ")) : F("Voici ta séance : {0} exercices, environ {1} min.", d.items.length, minutes(d.items)));
  }

  // ---------- Répondre aux questions ----------
  const topic = P => { let b = null, bs = 0; for (const t of topics) for (const p of t.ph) if (p.length > bs && p.every(w => P.set0.has(w))) { b = t; bs = p.length; } return b && {...b, score: bs}; };
  const objTxt = k => ctx.OBJ[k].conseils.map(T);
  function answerTopic(t) {
    const kg = ctx.poids(), r = t.txt[0] === "@" ? {t: objTxt(t.txt.slice(1)), list: true} : {t: [T(t.txt)]};
    if (t.id === "prot" && kg) r.t.push(F("Avec ton poids actuel, cela fait environ {0} à {1} g par jour.", Math.round(kg * 1.6), Math.round(kg * 2.2)));
    return r;
  }
  function aboutEx(ids, st) {
    st.last = ids.slice(0, 1);
    if (ids.length > 1) return {t: ids.slice(0, 3).map(id => F("{0} travaille surtout : {1}.", name(id), T(lab(id) || MUS[BY[id].p[0]]))), ex: ids.slice(0, 3), chips: ids.slice(0, 2).map(id => F("Comment faire : {0} ?", name(id)))};
    const id = ids[0], e = BY[id], k = TECH[id], t = [F("{0} travaille surtout : {1}.", name(id), e.p.map(m => T(MUS[m])).join(", ")) + (e.s.length ? " " + F("Il aide aussi : {0}.", e.s.map(m => T(MUS[m])).join(", ")) : "")];
    const r = {t, ex: [id], chips: [F("Alternative : {0}", name(id)), F(st.draft ? "Ajoute : {0}" : "Fais une séance : {0}", name(id))]};
    if (k) { r.steps = k.etapes.map(T); r.end = F("Les erreurs à éviter : {0}.", k.erreurs.map(T).join(" · ")); } else r.end = T("Touche l'exercice pour voir les photos et toutes les instructions.");
    return r;
  }
  function altOf(id, P, st) { st.last = [id]; const c = cons(P, null); return {t: [F("Pour remplacer {0}, tu peux faire :", name(id))], ex: cands(id).filter(x => x !== id && fits(x, c)).slice(0, 5), chips: [F("Comment faire : {0} ?", name(id))]}; }
  function aboutMu(m, P) {
    const g = ctx.MUSCLES.find(x => x.id === TG[m][1]), nm = T(TG[m][0]), c = cons(P, null);
    const best = [...new Set([...TG[m][4].map(s => fromSlot(s, c, new Set(), 0)), ...g.exos.map(x => x.id).filter(id => fits(id, c))])].filter(Boolean).slice(0, 5);
    const vol = F("Volume : {0}. Répétitions : {1}. Fréquence : {2}.", T(g.volume), T(g.reps), T(g.frequence)), chips = [F("Fais une séance : {0}", nm)];
    if (P.is("exs") && !P.is("tech")) return {t: [F("Les meilleurs exercices pour : {0}", nm)], ex: best, end: vol, chips: [...chips, F("Comment travailler : {0} ?", nm)]};
    return {t: [T(g.resume), vol], steps: g.comment.map(T), ex: best.slice(0, 3), chips};
  }
  function aboutSplit(id, days) {
    const sp = ctx.SPLITS.find(x => x.id === id);
    return {t: [...(days ? [F("Pour {0} séances par semaine, je te conseille : {1}.", days, T(sp.nom))] : [T(sp.nom)]), T(sp.principe), F("Pour qui : {0}", T(sp.pour))], acts: [{l: T("Suivre ce split"), follow: id}, {l: T("Voir les splits"), href: "#splits"}]};
  }
  const START = () => ["Séance pecs et triceps", "Développé incliné, écarté poulie et dips", "Programme 4 jours prise de masse", "Adapte ma séance avec haltères", "Analyse mes progrès", "Quelles charges pour ma prochaine séance ?", "Que manger ce soir ?", "Combien de repos entre les séries ?"].map(T);

  function reply(brut, st) {
    const text = lire(brut), P = parse(text); let has = P.ex.length || P.mu.length || P.se.length; const hard = P.is("hard"), noun = P.is("noun"), t = topic(P), d = st.draft, c0 = cons(P, null);
    // Noms de la base qui ne sont pas dans le lexique (ex : « kettlebell swing »)
    if (noun || has || P.is("verb") || P.is("add")) P.unk = P.unk.filter(u => { const id = search(u); if (id) { P.ex.push({ids: [id], id, v: null}); has = 1; } return !id; });
    const w = P.set0, all = s => words(s).every(x => w.has(x));
    // Urgence et douleur d'abord
    if (["douleur poitrine", "mal poitrine", "chest pain", "الم صدر", "malaise", "evanoui", "vertige", "faint", "mal coeur", "essouffle anormal"].some(all)) return {t: [T("Douleur dans la poitrine, malaise ou essoufflement anormal : arrête tout de suite l'effort et appelle les urgences (15 ou 112, ou le numéro de ton pays). Ne reprends pas l'entraînement avant d'avoir vu un médecin.")]};
    if (P.is("pain") && t?.id !== "courb") {
      P.zones = Object.entries(ZW).filter(([, v]) => v.split("|").some(all)).map(([k]) => k);
      // « Mal au haut du dos » : ce n'est pas la zone « bas du dos », et ce n'est pas une demande de séance pour ce muscle.
      const haut = P.mu.includes("hautdos");
      if (haut) { P.zones = P.zones.filter(z => z !== "dos"); P.mu = P.mu.filter(m => m !== "hautdos"); has = P.ex.length || P.mu.length || P.se.length; }
      const txt = T("Si tu as mal pendant un exercice, arrête-le : on ne force pas sur une douleur d'articulation. Garde les mouvements qui ne font pas mal, avec une charge légère. Si la douleur dure plus de quelques jours, est forte ou suit un choc, vois un médecin ou un kiné.");
      if (P.zones.length || !noun || haut) {
        // Le muscle douloureux n'est pas une demande de séance pour ce muscle.
        const zm = {epaules: ["epaules"], dos: ["dos", "lombaires"], genoux: [], coudes: []}; P.mu = P.mu.filter(m => !P.zones.some(z => zm[z].includes(m)));
        if (noun && !hard && (P.ex.length || P.mu.length || P.se.length)) { const r = build(P, st); r.t.splice(1, 0, P.zones.length ? F("J'ai adapté la séance pour ménager cette zone : {0}.", P.zones.map(z => T(ctx.ZONES[z])).join(", ")) : ""); r.t = r.t.filter(Boolean); r.end = txt; return r; }
        if (d && P.zones.length) { P.ex = []; P.mu = []; P.se = []; P.eq = []; P.no = {ex: [], mu: [], eq: []}; P.set = null; const r = edit(P, st); r.t.push(txt); return r; }
        return {t: [txt, ...(P.zones.length ? [T("Je peux préparer une séance qui évite cette zone : dis-moi quel muscle tu veux travailler.")] : [])]};
      }
    }
    // Réponses tirées des données de la personne (coach-perso.js)
    if (ctx.perso) { const r = ctx.perso(P, st, " " + base(text).replace(/[’']/g, " ") + " ", t, {TG, tgOf, lab, edit, altOf, cible, resolve: x => resolve(x, c0), full: () => build({...P, se: ["Full body"]}, st)}); if (r) return r; }
    if (P.is("rec") && !P.is("verb") && (P.ex.length || !t)) {
      if (!P.ex.length) return {t: [T("De quel exercice veux-tu voir le record ? Écris par exemple « mon record au squat ». Tous tes records sont aussi dans Progrès.")]};
      const id = (P.ex[0].eq ? [resolve(P.ex[0], c0)] : P.ex[0].ids).find(i => ctx.rec(i)) || resolve(P.ex[0], c0), r = ctx.rec(id); st.last = [id];
      return {t: r ? [F("Ton record sur {0} : {1}.", name(id), r.txt), F("Dernière fois : {0}.", ctx.lastTxt(id))] : [F("Tu n'as pas encore enregistré {0}. Ton record apparaîtra après ta première séance.", name(id))], ex: [id]};
    }
    if (!has && !hard && !P.eq.length && !P.q) {
      if (P.is("start") || P.is("save")) { if (!t) return d ? shown(T(P.is("start") ? "Touche « Démarrer » sous la séance quand tu es prêt." : "Touche « Enregistrer » sous la séance pour la garder dans Mes programmes.")) : {t: [T("Tu n'as pas encore de séance en préparation. Dis-moi quels muscles ou quels exercices tu veux faire.")], chips: START()}; }
    }
    // Suivi : « ajoute-le », « comment on le fait ? » parlent du dernier exercice cité
    if (!has && !t && !P.sp.length && st.last?.[0] && (P.is("tech") || P.is("alt") || (P.is("add") && w.size <= 2 && !P.set && !P.n && !P.unk.length && !["exs", "short", "long", "other"].some(P.is))) && w.size <= 7 && !noun && !P.unk.length) { P.ex.push({ids: [st.last[0]], id: st.last[0], v: null}); has = 1; }
    // Prochaine séance du split suivi
    if ((P.is("today") || ["sais pas quoi", "aucune idee", "dont know"].some(all)) && !has && !t && !P.days && (noun || w.has("fais") || hard || w.has("idee"))) { const nx = ctx.next(); if (nx) { st.draft = {id: ctx.uid(), nom: T(nx.nom), items: nx.items.map(x => [...x]), own: nx.items.map(x => x[0]), tgs: [...new Set(nx.items.map(x => tgOf(x[0])).filter(Boolean))], c: null, split: nx.split, key: nx.nom}; return shown(F("Ta prochaine séance est {0}. La voici :", T(nx.nom))); } }
    // Modifier la séance en préparation
    const editing = P.is("add") || P.is("del") || P.is("rep") || (!has && !P.sp.length) || (P.ex.length && P.ex.every(x => x.sets) && d && P.ex.every(x => inDraft(x, d).length));
    if (d && editing && !(hard && !P.is("del")) && !(t && !has && !P.min) && !(noun && P.is("verb") && has && !P.is("add") && !P.is("del") && !P.is("rep"))) { const r = edit(P, st); if (r) return r; }
    if (!d && (P.is("del") || P.is("rep")) && P.ex.length && !hard && !P.is("alt")) return altOf(resolve(P.ex[0], c0), P, st);
    // Splits et organisation de la semaine
    const splitW = w.has("split") || w.has("تقسيمه") || w.has(stem("programme")) || w.has("program") || w.has("برنامج");
    if (P.sp.length && !P.ex.length) return aboutSplit(P.sp[0] === "ppl" && P.days === 5 ? "pplul" : P.sp[0], 0);
    if (P.days && !P.ex.length && (splitW || hard || noun) && (!P.mu.length || splitW)) { const j = Math.min(6, Math.max(1, P.days)); return aboutSplit(ctx.suggest(j, prof().niveau), j); }
    if (w.has("split") || w.has("تقسيمه")) { if (P.se.includes("Full body")) return aboutSplit("fullbody", 0); const j = prof().jours || 3; return aboutSplit(ctx.suggest(j, prof().niveau), j); }
    const goal = t && {masse: "masse", perte: "perte", force: "force"}[t.id], sea = ["seance", "session", "workout", "حصه", "entrainement"].some(x => w.has(x));
    if (!has && !hard && splitW && !sea && (!t || goal)) { const j = prof().jours || 3; return aboutSplit(ctx.suggest(j, prof().niveau), j); }
    if (!has && !hard && sea && goal) { P.se = ["Full body"]; P.goal = goal; return build(P, st); }
    // Créer une séance
    const quest = hard && !(noun && has && !P.is("exs") && !P.is("rec") && (!t || t.score < 2) && !w.has("quoi"));
    if (has && !quest && !(t && t.score > 1 && !noun && !P.is("verb")) && !(P.is("alt") && P.ex.length) && !(P.is("exs") && !noun && !P.is("verb") && !P.ex.length)) {
      const one = P.ex.length === 1 && !P.mu.length && !P.se.length && !noun && !P.is("verb") && !P.is("add");
      if (!one && !(P.q && !noun && !P.is("verb") && P.is("soft"))) return build(P, st);
    }
    if (!has && noun && !t && !quest && (P.is("verb") || P.min || P.eq.length || P.n)) { P.se = ["Full body"]; return build(P, st); }
    // Questions
    if (P.mu.length && !P.ex.length && (!t || ["series", "reps", "freq"].includes(t.id) || t.score < 2 && (P.is("exs") || P.is("tech")))) return aboutMu(P.mu[0], P);
    if (t) return answerTopic(t);
    if (P.ex.length) { const ids = [...new Set(P.ex.map(x => resolve(x, c0)))]; return P.is("alt") || P.is("rep") ? altOf(ids[0], P, st) : aboutEx(ids, st); }
    if (P.se.length) { const s = P.se[0]; if (s === "Full body") return aboutSplit("fullbody", 0); return aboutMu(SESS[s][0][0], P); }
    if (P.is("hello")) return {t: [T("Bonjour ! Dis-moi ce que tu veux travailler, ou cite tes exercices, et je prépare ta séance. Je réponds aussi à tes questions de musculation.")], chips: START()};
    if (P.is("thx") || P.is("yes")) return {t: [T("Avec plaisir. Bon entraînement !")]};
    const found = w.size <= 5 && search([...w].join(" ")); if (found) return aboutEx([found], st);
    return {t: [T("Je n'ai pas compris, ou ce n'est pas de la musculation. Je m'occupe seulement de l'entraînement : préparer ta séance, la technique d'un exercice, les muscles, les splits, la récupération et la nutrition du sportif.")], chips: START(), off: true};
  }
  return {reply, parse, lire, start: START, cible: (id, i) => cible(id, i, prof()), minutes};
};
}
