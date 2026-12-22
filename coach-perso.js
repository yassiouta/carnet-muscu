// Coach personnel : réponses tirées des données de la personne (séances, charges, poids, repas, jours).
// Gratuit et hors ligne : des calculs et des règles, aucun service extérieur. coach.js l'appelle avant ses réponses générales.
{
// ---------- Phrases : [français (clé), anglais, arabe] ----------
const TP = [
  // Progrès
  ["Je n'ai pas encore assez de séances pour analyser tes progrès. Enregistre au moins 2 séances avec tes charges, puis redemande-moi.", "I don't have enough workouts to analyse your progress yet. Log at least 2 workouts with your weights, then ask me again.", "ليست لدي حصص كافية بعد لتحليل تقدمك. سجّل حصتين على الأقل مع أوزانك ثم اسألني مجددًا."],
  ["Il me faut au moins 2 séances avec {0} pour te dire si tu progresses.", "I need at least 2 workouts with {0} to tell you whether you're progressing.", "أحتاج إلى حصتين على الأقل مع {0} لأخبرك إن كنت تتقدم."],
  ["Ces 30 derniers jours : {0} séances, soit {1} % de ce que tu avais prévu.", "Last 30 days: {0} workouts, {1}% of what you had planned.", "آخر 30 يومًا: {0} حصص، أي {1}٪ مما خططت له."],
  ["Ces 30 derniers jours : {0} séances.", "Last 30 days: {0} workouts.", "آخر 30 يومًا: {0} حصص."],
  ["Aucune séance ces 30 derniers jours. Reprends avec environ 10 à 20 % de charge en moins, puis remonte sur 2 semaines.", "No workouts in the last 30 days. Restart with about 10 to 20% less weight, then build back up over 2 weeks.", "لا حصص في آخر 30 يومًا. ابدأ من جديد بوزن أقل بنحو 10 إلى 20٪ ثم ارفعه خلال أسبوعين."],
  ["En hausse : {0}.", "Going up: {0}.", "في ارتفاع: {0}."], ["Stable : {0}.", "Steady: {0}.", "ثابت: {0}."], ["En baisse : {0}.", "Going down: {0}.", "في انخفاض: {0}."],
  ["Pas assez travaillé ces 2 dernières semaines : {0}.", "Not trained enough over the last 2 weeks: {0}.", "لم يُدرَّب بما يكفي في آخر أسبوعين: {0}."],
  ["Poids de corps sur 30 jours : {0}.", "Body weight over 30 days: {0}.", "وزن الجسم خلال 30 يومًا: {0}."],
  ["Ta priorité : la régularité. Fais d'abord toutes les séances prévues, même plus courtes.", "Your priority: consistency. First do every planned workout, even a shorter one.", "أولويتك: الانتظام. أدِّ أولًا كل الحصص المخططة حتى لو كانت أقصر."],
  ["Ta priorité : récupérer. {0} Une semaine de décharge peut t'aider à repartir.", "Your priority: recovery. {0} A deload week can help you move forward again.", "أولويتك: التعافي. {0} قد يساعدك أسبوع تخفيف على الانطلاق من جديد."],
  ["Ta priorité : ajouter des séries pour {0}.", "Your priority: add sets for {0}.", "أولويتك: إضافة مجموعات لـ {0}."],
  ["Ta priorité : débloquer {0}. Demande-moi pourquoi il stagne.", "Your priority: get {0} moving again. Ask me why it's stuck.", "أولويتك: تحريك {0} من جديد. اسألني لماذا توقف."],
  ["Continue comme ça : garde les mêmes exercices et ajoute une rep ou un peu de charge quand tu y arrives.", "Keep going: stick with the same exercises and add a rep or a little weight when you can.", "استمر هكذا: حافظ على التمارين نفسها وأضف تكرارًا أو وزنًا بسيطًا عندما تستطيع."],
  ["{0} : tu progresses ({1}).", "{0}: you're progressing ({1}).", "{0}: أنت تتقدم ({1})."], ["{0} : tu es stable ({1}).", "{0}: you're steady ({1}).", "{0}: مستواك ثابت ({1})."],
  ["{0} : tu stagnes, tes 3 dernières séances ne battent pas ton meilleur niveau d'avant.", "{0}: you've plateaued, your last 3 workouts don't beat your previous best.", "{0}: مستواك متوقف، آخر 3 حصص لم تتجاوز أفضل مستوى سابق."],
  ["{0} : tes performances baissent ({1}).", "{0}: your performance is dropping ({1}).", "{0}: أداؤك ينخفض ({1})."],
  ["Le {0} : {1}. Le {2} : {3}.", "{0}: {1}. {2}: {3}.", "{0}: {1}. {2}: {3}."],
  ["Voici ce que je vois dans tes données et qui peut l'expliquer :", "Here's what I see in your data that could explain it:", "هذا ما أراه في بياناتك وقد يفسر ذلك:"],
  ["Tu fais cet exercice tous les {0} jours en moyenne. Une à deux fois par semaine marche mieux.", "You do this exercise every {0} days on average. Once or twice a week works better.", "تؤدي هذا التمرين كل {0} أيام في المتوسط. مرة أو مرتان أسبوعيًا أفضل."],
  ["{0} : {1} séries par semaine, le minimum conseillé est {2}.", "{0}: {1} sets per week, the recommended minimum is {2}.", "{0}: {1} مجموعات أسبوعيًا، والحد الأدنى الموصى به {2}."],
  ["{0} : {1} séries par semaine, c'est beaucoup (conseillé : {2} au plus). Enlève-en quelques-unes.", "{0}: {1} sets per week, that's a lot (recommended: {2} at most). Drop a few.", "{0}: {1} مجموعات أسبوعيًا، وهذا كثير (الموصى به: {2} كحد أقصى). احذف بعضها."],
  ["Tu t'entraînes depuis {0} semaines sans semaine légère : la fatigue peut masquer tes progrès.", "You've trained {0} weeks without a light week: fatigue can hide your progress.", "تتدرب منذ {0} أسابيع دون أسبوع خفيف: قد يخفي التعب تقدمك."],
  ["Ton poids baisse : garder tes charges pendant une perte de poids est déjà un bon résultat.", "Your body weight is dropping: keeping your lifts while losing weight is already a good result.", "وزنك ينخفض: الحفاظ على أوزانك أثناء فقدان الوزن نتيجة جيدة بحد ذاتها."],
  ["Ton repos est réglé sur {0} s. Sur un exercice de base, essaie 2 à 3 minutes.", "Your rest is set to {0} s. On a compound lift, try 2 to 3 minutes.", "راحتك مضبوطة على {0} ث. في التمارين الأساسية جرّب من دقيقتين إلى 3."],
  ["Je ne vois pas de cause évidente dans tes séances. Regarde ton sommeil et tes repas, puis essaie une autre fourchette de reps pendant 4 à 6 semaines ou une variante proche.", "I don't see an obvious cause in your workouts. Check your sleep and meals, then try another rep range for 4 to 6 weeks or a close variation.", "لا أرى سببًا واضحًا في حصصك. راجع نومك ووجباتك، ثم جرّب نطاق تكرارات آخر لمدة 4 إلى 6 أسابيع أو تمرينًا مشابهًا."],
  ["Pourquoi je stagne : {0} ?", "Why am I stuck on: {0}?", "لماذا توقف تقدمي في: {0}؟"], ["Quelle charge : {0} ?", "What weight: {0}?", "أي وزن: {0}؟"],
  ["Voir mes progrès", "See my progress", "عرض تقدمي"],
  // Charges
  ["{0} : tu as réussi toutes tes séries la dernière fois. Monte à {1} et vise {2} reps par série.", "{0}: you hit all your sets last time. Go up to {1} and aim for {2} reps per set.", "{0}: أكملت كل مجموعاتك في المرة الماضية. ارفع إلى {1} واستهدف {2} تكرارات في كل مجموعة."],
  ["{0} : tu as manqué tes reps deux séances de suite. Baisse à {1}, vise {2} reps propres, puis remonte.", "{0}: you missed your reps two workouts in a row. Drop to {1}, aim for {2} clean reps, then build back up.", "{0}: لم تبلغ تكراراتك في حصتين متتاليتين. اخفض إلى {1} واستهدف {2} تكرارات نظيفة ثم ارفع من جديد."],
  ["{0} : garde {1} et cherche une rep de plus sur au moins une série. Quand toutes tes séries atteignent {2} reps, tu augmentes.", "{0}: stay at {1} and look for one more rep on at least one set. When all your sets reach {2} reps, go up.", "{0}: ابقَ على {1} وحاول إضافة تكرار في مجموعة واحدة على الأقل. عندما تصل كل مجموعاتك إلى {2} تكرارًا، ارفع الوزن."],
  ["{0} : c'est ta semaine de décharge, reste léger avec {1}.", "{0}: it's your deload week, stay light with {1}.", "{0}: هذا أسبوع التخفيف، ابقَ خفيفًا مع {1}."],
  ["{0} : au poids du corps, essaie de faire une rep de plus que la dernière fois.", "{0}: with body weight, try to do one more rep than last time.", "{0}: بوزن الجسم، حاول أداء تكرار إضافي عن المرة الماضية."],
  ["{0} : je n'ai pas encore de charge enregistrée. Commence léger et monte jusqu'à une charge où tu finis {1} avec 2 ou 3 reps en réserve.", "{0}: I have no logged weight yet. Start light and work up to a weight where you finish {1} with 2 or 3 reps in reserve.", "{0}: لا يوجد وزن مسجل بعد. ابدأ خفيفًا وارفع حتى تصل إلى وزن تنهي به {1} مع بقاء تكرارين أو 3 في الاحتياط."],
  ["Si la technique casse ou si tu as mal, baisse la charge.", "If your form breaks down or it hurts, lower the weight.", "إذا اختل الأداء أو شعرت بألم، اخفض الوزن."],
  ["Charges conseillées pour ta prochaine séance ({0}) :", "Suggested weights for your next workout ({0}):", "الأوزان المقترحة لحصتك القادمة ({0}):"],
  ["Ces charges sont déjà remplies quand tu démarres la séance.", "These weights are already filled in when you start the workout.", "تكون هذه الأوزان معبأة مسبقًا عند بدء الحصة."],
  ["charge à trouver", "weight to find", "وزن يجب تحديده"], ["↑ on augmente", "↑ going up", "↑ نرفع"], ["↓ on allège", "↓ going lighter", "↓ نخفف"],
  ["De quel exercice veux-tu connaître la charge ? Écris par exemple « quelle charge au développé couché ».", "Which exercise do you want a weight for? For example, write “what weight for bench press”.", "لأي تمرين تريد معرفة الوزن؟ اكتب مثلًا «أي وزن في بنش برس»."],
  // Volume
  ["Tes séries par semaine, en moyenne sur les 2 dernières semaines :", "Your weekly sets, averaged over the last 2 weeks:", "مجموعاتك الأسبوعية في المتوسط خلال آخر أسبوعين:"],
  ["{0} : {1} séries (conseillé : {2})", "{0}: {1} sets (recommended: {2})", "{0}: {1} مجموعات (الموصى به: {2})"],
  ["Tous tes muscles ont assez de séries. Garde ce rythme.", "All your muscles get enough sets. Keep this pace.", "كل عضلاتك تحصل على مجموعات كافية. حافظ على هذا الإيقاع."],
  ["Il me faut au moins 3 séances sur les 2 dernières semaines pour repérer les muscles oubliés.", "I need at least 3 workouts in the last 2 weeks to spot neglected muscles.", "أحتاج إلى 3 حصص على الأقل في آخر أسبوعين لاكتشاف العضلات المهملة."],
  // Programme
  ["Voici ton programme : {0}, {1} jours par semaine.", "Here's your program: {0}, {1} days per week.", "هذا برنامجك: {0}، {1} أيام في الأسبوع."],
  ["Je l'ai réglé pour : {0}.", "I set it up for: {0}.", "ضبطته من أجل: {0}."],
  ["Tu peux préciser l'objectif, le niveau, les jours, le matériel ou la durée, et je le refais.", "Tell me your goal, level, days, equipment or duration and I'll redo it.", "يمكنك تحديد الهدف أو المستوى أو الأيام أو المعدات أو المدة وسأعيد إعداده."],
  ["Suivre ce programme", "Follow this program", "اتباع هذا البرنامج"], ["Programme suivi : il apparaît sur l'accueil", "Program followed: it's on the home screen", "تم اتباع البرنامج: يظهر في الرئيسية"],
  ["Suivre ce programme remplace ton programme actuel, tes séances de split modifiées et tes réglages (objectif, niveau, jours, matériel). Ton historique est conservé.", "Following this program replaces your current program, your edited split workouts and your settings (goal, level, days, equipment). Your history is kept.", "اتباع هذا البرنامج يستبدل برنامجك الحالي وحصص التقسيمة المعدلة وإعداداتك (الهدف، المستوى، الأيام، المعدات). يبقى سجلك محفوظًا."],
  ["Programme {0} jours", "{0} day program", "برنامج {0} أيام"],
  // Planning
  ["Voici ta semaine avec ces jours :", "Here's your week with these days:", "هذا أسبوعك بهذه الأيام:"], ["Voici ta semaine actuelle :", "Here's your current week:", "هذا أسبوعك الحالي:"],
  ["{0} : {1}", "{0}: {1}", "{0}: {1}"], ["Utiliser ces jours", "Use these days", "استخدام هذه الأيام"], ["Jours enregistrés", "Days saved", "تم حفظ الأيام"],
  ["Ces jours changent toutes tes semaines. Si c'est seulement pour cette semaine, garde tes jours habituels et démarre la séance quand tu peux.", "These days change every week. If it's only for this week, keep your usual days and start the workout when you can.", "هذه الأيام تغيّر كل أسابيعك. إن كان الأمر لهذا الأسبوع فقط، أبقِ أيامك المعتادة وابدأ الحصة عندما تستطيع."],
  ["Garde au moins un jour de repos : j'ai laissé le dimanche libre.", "Keep at least one rest day: I left Sunday free.", "احتفظ بيوم راحة واحد على الأقل: تركت الأحد حرًا."],
  ["Dis-moi les jours où tu peux t'entraîner, par exemple « je peux lundi, mercredi et samedi ».", "Tell me which days you can train, for example “I can do Monday, Wednesday and Saturday”.", "أخبرني بالأيام التي يمكنك التدرب فيها، مثل «أستطيع الاثنين والأربعاء والسبت»."],
  ["Rien n'est perdu : ton programme reprend là où tu t'es arrêté. Ta prochaine séance est {0}.", "Nothing is lost: your program picks up where you left off. Your next workout is {0}.", "لم تخسر شيئًا: يستأنف برنامجك من حيث توقفت. حصتك القادمة هي {0}."],
  ["Rien n'est perdu : fais la séance manquée à ta prochaine disponibilité, puis reprends ton rythme.", "Nothing is lost: do the missed workout when you're next free, then get back on track.", "لم تخسر شيئًا: أدِّ الحصة الفائتة في أقرب وقت متاح ثم عد إلى إيقاعك."],
  ["Il te reste {0} séances prévues cette semaine. Tu peux les faire : {1}.", "You have {0} planned workouts left this week. You can do them on: {1}.", "تبقت لك {0} حصص مخططة هذا الأسبوع. يمكنك أداؤها: {1}."],
  ["Tu as déjà fait tes séances prévues cette semaine. Repose-toi.", "You've already done your planned workouts this week. Rest up.", "لقد أنهيت حصصك المخططة هذا الأسبوع. استرح."],
  ["N'essaie pas de rattraper en faisant deux séances le même jour.", "Don't try to catch up with two workouts on the same day.", "لا تحاول التعويض بحصتين في اليوم نفسه."],
  ["Ta dernière séance date d'il y a {0} jours : reprends avec 10 à 20 % de charge en moins.", "Your last workout was {0} days ago: restart with 10 to 20% less weight.", "آخر حصة كانت قبل {0} يومًا: عد بوزن أقل بنسبة 10 إلى 20٪."],
  ["Montre ma prochaine séance", "Show my next workout", "أرني حصتي القادمة"],
  // Matériel
  ["Je pars de ta prochaine séance : {0}.", "Starting from your next workout: {0}.", "أنطلق من حصتك القادمة: {0}."], ["Je pars des exercices qui te restent dans ta séance en cours.", "Starting from the exercises left in your current workout.", "أنطلق من التمارين المتبقية في حصتك الحالية."],
  ["À la place, j'ai mis : {0}.", "Instead, I put: {0}.", "وضعت بدلًا منها: {0}."], ["Retiré, car je n'ai pas trouvé d'équivalent : {0}.", "Removed, as I found no equivalent: {0}.", "حُذف لعدم وجود بديل: {0}."],
  ["Tous les exercices conviennent déjà.", "Every exercise already fits.", "كل التمارين مناسبة بالفعل."],
  // Nutrition
  ["Pour ton objectif : environ {0} kcal par jour, dont {1} g de protéines, {2} g de glucides et {3} g de lipides.", "For your goal: about {0} kcal per day, with {1} g of protein, {2} g of carbs and {3} g of fat.", "لهدفك: حوالي {0} سعرة يوميًا، منها {1} غ بروتين و{2} غ كربوهيدرات و{3} غ دهون."],
  ["Aujourd'hui tu as noté {0} kcal et {1} g de protéines. Il te reste environ {2} kcal et {3} g de protéines.", "Today you've logged {0} kcal and {1} g of protein. You have about {2} kcal and {3} g of protein left.", "سجّلت اليوم {0} سعرة و{1} غ بروتين. يتبقى لك حوالي {2} سعرة و{3} غ بروتين."],
  ["Tu as atteint tes calories du jour. Si tu as faim, mange : un écart d'un jour ne change rien.", "You've reached today's calories. If you're hungry, eat: one day over changes nothing.", "بلغت سعراتك اليومية. إن كنت جائعًا فكُل: تجاوز يوم واحد لا يغيّر شيئًا."],
  ["Tu n'as rien noté aujourd'hui dans ton journal.", "You haven't logged anything in your diary today.", "لم تسجّل شيئًا في يومياتك اليوم."],
  ["Voici des idées qui respectent tes choix alimentaires :", "Here are some ideas that respect your food choices:", "إليك أفكارًا تراعي اختياراتك الغذائية:"],
  ["{0} : {1} kcal, {2} g de protéines, {3} min", "{0}: {1} kcal, {2} g protein, {3} min", "{0}: {1} سعرة، {2} غ بروتين، {3} دقيقة"],
  ["Pour des chiffres à toi, ajoute ton poids, ta taille et ton âge dans Nutrition.", "For numbers of your own, add your weight, height and age in Nutrition.", "للحصول على أرقام خاصة بك، أضف وزنك وطولك وعمرك في التغذية."],
  ["Tu as moins de 18 ans : je ne te propose ni régime ni surplus. Mange à ta faim et parle à un médecin avant de changer ton poids.", "You're under 18: I don't suggest a diet or a surplus. Eat to your hunger and talk to a doctor before changing your weight.", "عمرك أقل من 18 سنة: لا أقترح حمية ولا فائضًا. كل حسب جوعك واستشر طبيبًا قبل تغيير وزنك."],
  ["Ton poids est déjà bas pour ta taille : je ne te conseille pas de manger moins. Parles-en à un médecin si tu veux encore en perdre.", "Your weight is already low for your height: I don't recommend eating less. Talk to a doctor if you still want to lose weight.", "وزنك منخفض أصلًا بالنسبة لطولك: لا أنصحك بتقليل الأكل. استشر طبيبًا إن كنت لا تزال تريد إنقاصه."],
  ["Ouvrir Nutrition", "Open Nutrition", "فتح التغذية"],
  // Fatigue
  ["Tu t'entraînes depuis {0} semaines d'affilée sans semaine légère.", "You've trained {0} weeks in a row without a light week.", "تتدرب منذ {0} أسابيع متتالية دون أسبوع خفيف."],
  ["Je te conseille une semaine de décharge : moitié moins de séries et des charges plus légères.", "I recommend a deload week: half the sets and lighter weights.", "أنصحك بأسبوع تخفيف: نصف المجموعات وأوزان أخف."],
  ["D'après tes séances, tu n'as pas besoin d'une décharge maintenant. Si tu es fatigué aujourd'hui, fais une séance plus courte ou repose-toi, et dors 7 à 9 heures.", "Based on your workouts, you don't need a deload now. If you're tired today, do a shorter workout or rest, and sleep 7 to 9 hours.", "بناءً على حصصك، لا تحتاج إلى تخفيف الآن. إن كنت متعبًا اليوم، أدِّ حصة أقصر أو استرح، ونم من 7 إلى 9 ساعات."],
  ["Si la fatigue dure plus de 2 semaines malgré le repos, vois un médecin.", "If the tiredness lasts more than 2 weeks despite rest, see a doctor.", "إذا استمر التعب أكثر من أسبوعين رغم الراحة، راجع طبيبًا."],
  ["Tu as dormi {0} h par nuit en moyenne ces 7 derniers jours. Vise au moins {1} h.", "You slept {0} h a night on average over the last 7 days. Aim for at least {1} h.", "نمت {0} ساعات في الليلة في المتوسط خلال آخر 7 أيام. استهدف {1} ساعات على الأقل."],
  ["Tu as noté une forte fatigue {0} jours sur les 7 derniers.", "You logged high fatigue on {0} of the last 7 days.", "سجّلت تعبًا شديدًا في {0} من آخر 7 أيام."], ["Voir ma récupération", "See my recovery", "عرض تعافيّ"],
  // Suggestions de départ
  ["Analyse mes progrès", "Analyse my progress", "حلّل تقدمي"], ["Quelles charges pour ma prochaine séance ?", "What weights for my next workout?", "أي أوزان لحصتي القادمة؟"], ["Programme 4 jours prise de masse", "4 day program to build muscle", "برنامج 4 أيام لبناء عضلات"],
  ["Adapte ma séance avec haltères", "Adapt my workout with dumbbells", "عدّل حصتي بالدمبل"], ["Que manger ce soir ?", "What should I eat tonight?", "ماذا آكل الليلة؟"], ["Quels muscles je néglige ?", "Which muscles am I neglecting?", "أي عضلات أهملها؟"], ["J'ai raté ma séance", "I missed my workout", "فاتتني حصتي"]
];
// Jours de la semaine, 0 = lundi.
const WD = [/lundi|monday|الاثنين|الاتنين/, /mardi|tuesday|الثلاثاء|التلات/, /mercredi|wednesday|الاربعاء|الاربع/, /jeudi|thursday|الخميس/, /vendredi|friday|الجمعه/, /samedi|saturday|السبت/, /dimanche|sunday|الاحد/];
const NEGJ = /^(pas|sauf|sans|except|not|no|cant|cannot|don.?t|can.?t|ماعدا|عدا|الا|لا|بدون|ليس)$/, POSJ = /^(mais|but|plutot|instead|sinon|لكن)$/;
// Durée du questionnaire la plus proche, jamais au-dessus du temps disponible sauf sous 45 min.
const dureeQ = m => [90, 75, 60, 45].find(x => x <= m) || 45;
const LRI = s => "\u2066" + s + "\u2069"; // garde « 3×8–10 » dans le bon sens en arabe

window.COACH_PHRASES = TP.map(x => x[0]);
for (const [fr, en, ar] of TP) { window.I18N.en[fr] ??= en; window.I18N.ar[fr] ??= ar; }

window.COACH_PERSO = ctx => {
  const {S, T, F, W, LOC, fmtNum, name, today, parseDay, prof, histOf, EN, MUSCLES, OBJ, SPLITS} = ctx;
  const ago = d => Math.round((parseDay(today()) - parseDay(d)) / 864e5);
  const dCourt = d => parseDay(d).toLocaleDateString(LOC(), {day: "numeric", month: "short"});
  const jourNom = i => new Date(2024, 0, 1 + i).toLocaleDateString(LOC(), {weekday: "long"});
  const pc = v => LRI((v > 0 ? "+" : v < 0 ? "−" : "") + fmtNum(Math.abs(Math.round(v * 10) / 10)) + " %");
  const liste = l => l.join(LOC().startsWith("ar") ? "، " : ", ");

  // ---------- Analyse des progrès ----------
  // Niveau d'un exercice : 1RM estimé, ou reps au poids du corps. Séances de décharge exclues, de la plus récente à la plus ancienne.
  function serie(id, jours) {
    const h = histOf(id).filter(x => !x.dl && ago(x.date) <= jours), pdc = h.every(x => !x.best);
    return {h, pdc, v: h.map(x => pdc ? x.reps : x.rm)};
  }
  const topTxt = x => { const s = x.sets.reduce((a, y) => (+y.kg || 0) * (1 + y.reps / 30) > (+a.kg || 0) * (1 + a.reps / 30) || (!+y.kg && !+a.kg && y.reps > a.reps) ? y : a); return LRI(+s.kg ? W(+s.kg) + " × " + s.reps : F("{0} reps", s.reps)); };
  function etat(id) {
    const {h, v, pdc} = serie(id, 120); if (h.length < 2) return null;
    const evo = (v[0] - v.at(-1)) / v.at(-1) * 100, rec = Math.max(...v.slice(0, 3)), av = v.length >= 5 ? Math.max(...v.slice(3)) : 0;
    const k = av ? (rec < av * .95 ? "baisse" : rec <= av * 1.01 ? "stagne" : "monte") : evo < -5 ? "baisse" : evo > 1 ? "monte" : "stable";
    // Pour une baisse ou une stagnation, l'écart utile est celui avec le meilleur niveau d'avant.
    return {id, h, pdc, k, evo: k === "baisse" && av ? (rec - av) / av * 100 : evo};
  }
  function causes(id, e) {
    const l = [], p = prof(), b = ctx.BY[id], h = e.h.slice(0, 8), gap = Math.round((ago(h.at(-1).date) - ago(h[0].date)) / (h.length - 1));
    if (gap > 9) l.push(F("Tu fais cet exercice tous les {0} jours en moyenne. Une à deux fois par semaine marche mieux.", gap));
    const m = MUSCLES.find(x => x.packs.includes(b?.p[0]))?.id;
    if (m) { const v = EN.volume(28).v[m], [lo, hi] = EN.cibleM(m); if (v < lo) l.push(F("{0} : {1} séries par semaine, le minimum conseillé est {2}.", EN.mNom(m), fmtNum(v), lo)); else if (v > hi) l.push(F("{0} : {1} séries par semaine, c'est beaucoup (conseillé : {2} au plus). Enlève-en quelques-unes.", EN.mNom(m), fmtNum(v), hi)); }
    const k = EN.weeksOn(); if (k >= (EN.dlEvery() || 8)) l.push(F("Tu t'entraînes depuis {0} semaines sans semaine légère : la fatigue peut masquer tes progrès.", k));
    const w = poidsSur(60); if (w && w.b < w.a - 1) l.push(T("Ton poids baisse : garder tes charges pendant une perte de poids est déjà un bon résultat."));
    const r = EN.reposDe(id); if (r < 90 && b?.m === "compound" && p.objectif !== "endurance") l.push(F("Ton repos est réglé sur {0} s. Sur un exercice de base, essaie 2 à 3 minutes.", r));
    return [...l, ...recup().l];
  }
  // Notes de l'écran Récupération, 7 derniers jours : sommeil trop court et jours de forte fatigue.
  function recup() {
    const j = (S.bien || []).filter(x => x.t === "r" && ago(x.d) >= 0 && ago(x.d) < 7), n = j.filter(x => x.som && x.som <= 900).map(x => x.som / 60), but = prof().age && prof().age < 18 ? 8 : 7, m = n.reduce((a, x) => a + x, 0) / n.length, f = j.filter(x => x.fat >= 4).length;
    return {l: [...(n.length >= 3 && m < but ? [F("Tu as dormi {0} h par nuit en moyenne ces 7 derniers jours. Vise au moins {1} h.", fmtNum(Math.round(m * 10) / 10), but)] : []), ...(f >= 2 ? [F("Tu as noté une forte fatigue {0} jours sur les 7 derniers.", f)] : [])], f};
  }
  const poidsSur = j => { const l = S.poids.filter(x => ago(x.date) <= j); return l.length > 1 ? {a: +l[0].kg, b: +l.at(-1).kg} : null; };
  function progresEx(id, st) {
    st.last = [id]; const e = etat(id), nm = name(id);
    if (!e) return {t: [F("Il me faut au moins 2 séances avec {0} pour te dire si tu progresses.", nm)], ex: [id], chips: [F("Quelle charge : {0} ?", nm)]};
    const a = e.h.at(-1), b = e.h[0], t = [F({monte: "{0} : tu progresses ({1}).", stable: "{0} : tu es stable ({1}).", stagne: "{0} : tu stagnes, tes 3 dernières séances ne battent pas ton meilleur niveau d'avant.", baisse: "{0} : tes performances baissent ({1})."}[e.k], nm, pc(e.evo)), F("Le {0} : {1}. Le {2} : {3}.", dCourt(a.date), topTxt(a), dCourt(b.date), topTxt(b))];
    const r = {t, chips: [F("Quelle charge : {0} ?", nm), F("Alternative : {0}", nm)], acts: [{l: T("Voir mes progrès"), href: "#progres"}]};
    if (e.k === "stagne" || e.k === "baisse") { const c = causes(id, e); if (c.length) { t.push(T("Voici ce que je vois dans tes données et qui peut l'expliquer :")); r.steps = c; } else t.push(T("Je ne vois pas de cause évidente dans tes séances. Regarde ton sommeil et tes repas, puis essaie une autre fourchette de reps pendant 4 à 6 semaines ou une variante proche.")); }
    return r;
  }
  function bilan() {
    if (S.seances.length < 2) return {t: [T("Je n'ai pas encore assez de séances pour analyser tes progrès. Enregistre au moins 2 séances avec tes charges, puis redemande-moi.")], acts: [{l: T("Voir mes progrès"), href: "#progres"}]};
    const n = S.seances.filter(s => ago(s.date) < 30).length, reg = ctx.regul(30), t = [];
    if (!n) return {t: [T("Aucune séance ces 30 derniers jours. Reprends avec environ 10 à 20 % de charge en moins, puis remonte sur 2 semaines.")], chips: [T("Montre ma prochaine séance")]};
    t.push(reg == null ? F("Ces 30 derniers jours : {0} séances.", n) : F("Ces 30 derniers jours : {0} séances, soit {1} % de ce que tu avais prévu.", n, reg));
    const ids = [...new Set(S.seances.filter(s => ago(s.date) < 45).flatMap(s => s.exos.map(e => e.id)))], l = ids.map(etat).filter(Boolean).filter(e => e.h.length >= 3);
    const dire = (ks, ph, tri) => { const x = l.filter(e => ks.includes(e.k)).sort(tri).slice(0, 3); if (x.length) t.push(F(ph, liste(x.map(e => name(e.id) + (ks.includes("stagne") ? "" : " " + pc(e.evo)))))); return x; };
    dire(["monte"], "En hausse : {0}.", (a, b) => b.evo - a.evo); const st = dire(["stable", "stagne"], "Stable : {0}.", (a, b) => b.h.length - a.h.length), ba = dire(["baisse"], "En baisse : {0}.", (a, b) => a.evo - b.evo);
    const ob = EN.oublies(); if (ob.length) t.push(F("Pas assez travaillé ces 2 dernières semaines : {0}.", liste(ob.slice(0, 4).map(x => EN.mNom(x.k)))));
    const w = poidsSur(30); if (w) t.push(F("Poids de corps sur 30 jours : {0}.", LRI(W(w.a) + " → " + W(w.b))));
    const blo = ba[0] || st.find(e => e.k === "stagne"), why = EN.dlWhy(), chips = [];
    const fin = reg != null && reg < 70 ? T("Ta priorité : la régularité. Fais d'abord toutes les séances prévues, même plus courtes.") : why ? F("Ta priorité : récupérer. {0} Une semaine de décharge peut t'aider à repartir.", why) : ob.length ? F("Ta priorité : ajouter des séries pour {0}.", EN.mNom(ob[0].k)) : blo ? F("Ta priorité : débloquer {0}. Demande-moi pourquoi il stagne.", name(blo.id)) : T("Continue comme ça : garde les mêmes exercices et ajoute une rep ou un peu de charge quand tu y arrives.");
    if (blo) chips.push(F("Pourquoi je stagne : {0} ?", name(blo.id))); if (ob.length) chips.push(T("Quels muscles je néglige ?")); chips.push(T("Quelles charges pour ma prochaine séance ?"));
    return {t, end: fin, chips, acts: [{l: T("Voir mes progrès"), href: "#progres"}]};
  }

  // ---------- Charges conseillées (mêmes règles que le remplissage d'une séance) ----------
  const charge = (id, cible, o) => { const e = ctx.mkEx(id, cible, o), l = e.sets.filter(x => !x.t), kg = Math.max(0, ...l.map(x => +x.kg || 0)); return {...e, l, kg, txt: LRI(W(ctx.fromU(kg)))}; };
  const cibleDe = (id, H) => { const l = [...(ctx.next()?.items || []), ...S.programmes.flatMap(p => p.exos), ...SPLITS.filter(s => s.id === S.prefs.split).flatMap(s => Object.keys(s.seances).flatMap(n => ctx.splitItems(s, n)))]; const c = l.find(x => x[0] === id)?.[1]; if (c) return c;
    // Exercice hors programme : on garde les séries et la fourchette de reps de la dernière fois.
    const h = histOf(id).find(x => !x.dl); if (!h) return H.cible(id, 0, prof()); const n = h.sets.filter(x => !x.t).length || h.sets.length, b = [[6, 8], [8, 10], [10, 12], [12, 15], [15, 20]].find(y => y[1] >= h.reps); return n + "×" + (b && h.reps >= 5 ? b.join("–") : h.reps); };
  function conseilCharge(id, H, st) {
    st.last = [id]; const c = cibleDe(id, H), h = histOf(id), e = charge(id, c), nm = name(id), rg = ctx.repsRange(c), chips = [F("Alternative : {0}", nm)];
    let t;
    if (!h.length) t = F("{0} : je n'ai pas encore de charge enregistrée. Commence léger et monte jusqu'à une charge où tu finis {1} avec 2 ou 3 reps en réserve.", nm, LRI(c));
    else if (!e.kg) t = F("{0} : au poids du corps, essaie de faire une rep de plus que la dernière fois.", nm);
    else if (EN.dlOn()) t = F("{0} : c'est ta semaine de décharge, reste léger avec {1}.", nm, e.txt);
    else if (e.prog) t = F("{0} : tu as réussi toutes tes séries la dernière fois. Monte à {1} et vise {2} reps par série.", nm, e.txt, rg[0]);
    else if (e.down) t = F("{0} : tu as manqué tes reps deux séances de suite. Baisse à {1}, vise {2} reps propres, puis remonte.", nm, e.txt, rg[0]);
    else t = F("{0} : garde {1} et cherche une rep de plus sur au moins une série. Quand toutes tes séries atteignent {2} reps, tu augmentes.", nm, e.txt, rg?.[1] || h[0].reps);
    if (h.length) chips.unshift(F("Pourquoi je stagne : {0} ?", nm));
    return {t: [t, ...(h.length ? [F("Dernière fois : {0}.", LRI(ctx.setsTxt(h[0].sets)))] : [])], end: T("Si la technique casse ou si tu as mal, baisse la charge."), chips};
  }
  function chargesSeance() {
    const nx = ctx.next(); if (!nx) return {t: [T("De quel exercice veux-tu connaître la charge ? Écris par exemple « quelle charge au développé couché ».")]};
    return {t: [F("Charges conseillées pour ta prochaine séance ({0}) :", T(nx.nom))], steps: nx.items.map(([id, c], i) => { const e = charge(id, c, nx.opts?.[i]), h = histOf(id).length, r = e.l[0]?.reps || String(c).split("×")[1]; return F("{0} : {1}", name(id), !h ? LRI(c) + ", " + T("charge à trouver") : LRI(e.l.length + "×" + r + (e.kg ? " × " + W(ctx.fromU(e.kg)) : ""))) + (e.prog ? " " + T("↑ on augmente") : e.down ? " " + T("↓ on allège") : ""); }), end: T("Ces charges sont déjà remplies quand tu démarres la séance."), chips: [T("Montre ma prochaine séance"), T("Analyse mes progrès")]};
  }

  // ---------- Volume par muscle ----------
  function volumes(ids) {
    const {v, n} = EN.volume(14), dit = k => F("{0} : {1} séries (conseillé : {2})", EN.mNom(k), fmtNum(v[k]), LRI(EN.cibleM(k).join("–")));
    if (ids.length) return {t: [T("Tes séries par semaine, en moyenne sur les 2 dernières semaines :")], steps: ids.map(dit), chips: ids.slice(0, 2).map(k => F("Fais une séance : {0}", EN.mNom(k)))};
    if (n < 3) return {t: [T("Il me faut au moins 3 séances sur les 2 dernières semaines pour repérer les muscles oubliés.")]};
    const ob = EN.oublies(); if (!ob.length) return {t: [T("Tous tes muscles ont assez de séries. Garde ce rythme.")]};
    return {t: [F("Pas assez travaillé ces 2 dernières semaines : {0}.", liste(ob.map(x => EN.mNom(x.k))))], steps: ob.slice(0, 6).map(x => dit(x.k)), chips: ob.slice(0, 3).map(x => F("Fais une séance : {0}", EN.mNom(x.k)))};
  }

  // ---------- Programme selon l'objectif, le niveau, les jours, le matériel et la durée ----------
  function programme(P, x, js) {
    const o = {}, has = re => re.test(x);
    const g = has(/recomp/) ? "recomp" : has(/endurance|تحمل/) ? "endurance" : has(/perte|perdre|maigr|mincir|seche|\bcut|lose|fat loss|تنشيف|انقاص|خساره|حرق/) ? "perte" : has(/\bforce\b|plus fort|strength|stronger|قوه/) ? "force" : has(/masse|muscle|volume|bulk|تضخيم|عضلات|عضلي/) ? "masse" : has(/forme|sante|healthy?|\bfit\b|لياقه|صحه/) ? "forme" : "";
    if (g) o.objectif = g;
    const nv = has(/intermediaire|intermediate|متوسط/) ? "Intermédiaire" : has(/debutant|beginner|debute|novice|مبتد/) ? "Débutant" : has(/avance|advanced|confirme|متقدم/) ? "Avancé" : ""; if (nv) o.niveau = nv;
    const mt = has(/haltere|dumbbell|دمبل|دامبل/) ? "halteres" : has(/maison|chez moi|home|poids du corps|bodyweight|elastique|بيت|منزل|وزن الجسم/) ? "maison" : has(/en salle|salle complete|salle de sport|\bgym\b|نادي|جيم/) ? "salle" : ""; if (mt) o.materiel = mt;
    if (P.min) o.duree = dureeQ(P.min);
    const p = {...prof(), ...o}; p.niveau ||= "Débutant"; p.objectif ||= "masse"; p.materiel ||= "salle"; p.duree ||= 60;
    const nb = Math.min(6, Math.max(1, js?.length || P.days || +p.jours || S.prefs.joursSem?.length || 3)), jours = js || (S.prefs.joursSem?.length === nb ? S.prefs.joursSem : ctx.DEFJ[nb]); p.jours = nb;
    const sp = SPLITS.find(s => s.id === (P.se.includes("Full body") ? "fullbody" : P.sp[0] === "ppl" && nb === 5 ? "pplul" : P.sp[0] || ctx.suggest(nb, p.niveau))), wk = ctx.planOf(sp, jours);
    const steps = Object.keys(sp.seances).filter(n => wk.includes(n)).map(n => F("{0} : {1}", T(n) + " (" + liste(wk.map((y, i) => y === n ? jourNom(i) : "").filter(Boolean)) + ")", liste(ctx.adapt(sp.seances[n], p).items.map(([id, c]) => name(id) + " " + LRI(c)))));
    const q = {}; for (const k of ["objectif", "niveau", "jours", "materiel", "duree"]) q[k] = p[k];
    return {t: [F("Voici ton programme : {0}, {1} jours par semaine.", T(sp.nom), nb), F("Je l'ai réglé pour : {0}.", liste([T(OBJ[p.objectif].nom), T(p.niveau), T(ctx.MATL[p.materiel][0]), F("{0} min", p.duree), ...(p.eviter || []).map(z => T("Zones à ménager") + " : " + T(ctx.ZONES[z]))])), ...(p.objectif === "perte" ? [T("Pour ton objectif de perte de poids : garde ce programme de musculation et ajoute 2 à 3 séances de cardio de 20 à 30 minutes, plus 8 000 à 10 000 pas par jour.")] : [])],
      steps, end: T("Tu peux préciser l'objectif, le niveau, les jours, le matériel ou la durée, et je le refais."), acts: [{l: T("Suivre ce programme"), prog: {split: sp.id, p: q, js: jours}}, {l: T("Voir les splits"), href: "#splits"}], chips: [3, 4, 5].filter(k => k !== nb).map(k => F("Programme {0} jours", k))};
  }

  // ---------- Planning ----------
  // Jours cités : [oui, non]. « pas », « sauf »… valent jusqu'au prochain « mais » ou la fin de la phrase.
  function joursDits(x) {
    const oui = new Set(), non = new Set(); let neg = false;
    for (const w of x.replace(/ما عدا/g, "ماعدا").replace(/ (can|don|won|couldn|shouldn|isn|doesn) t /g, " not ").replace(/([.;!?،,])/g, " $1 ").split(/\s+/)) { if (/^[.;!?]$/.test(w) || POSJ.test(w)) neg = false; else if (NEGJ.test(w)) neg = true; WD.forEach((re, i) => { if (re.test(w)) (neg ? non : oui).add(i); }); }
    return [[...oui].sort(), [...non]];
  }
  // n jours bien espacés parmi ceux permis, en gardant si possible les jours habituels.
  function espacer(n, ok, garde) {
    let best = null; const essai = (l, i) => {
      if (l.length === n) { const e = l.length > 1 ? Math.min(...l.map((d, k) => k ? d - l[k - 1] : d + 7 - l.at(-1))) : 7, s = e * 10 + l.filter(d => garde.includes(d)).length * 4; if (!best || s > best.s) best = {l: [...l], s}; return; }
      for (; i < ok.length; i++) essai([...l, ok[i]], i + 1);
    }; essai([], 0); return best?.l || ok;
  }
  const semaine = (sp, js) => ctx.planOf(sp, js).map((n, i) => n === "Repos" ? "" : F("{0} : {1}", jourNom(i), T(n))).filter(Boolean);
  function planning(P, x, oui, non) {
    const sp = SPLITS.find(s => s.id === S.prefs.split), cur = S.prefs.joursSem?.length ? S.prefs.joursSem : ctx.DEFJ[Math.min(6, +prof().jours || 0)] || []; let js = oui, note = "";
    if (!oui.length && !non.length) {
      if (P.days && P.days !== cur.length) return programme(P, x);
      return sp && cur.length ? {t: [T("Voici ta semaine actuelle :")], steps: semaine(sp, cur), end: T("Dis-moi les jours où tu peux t'entraîner, par exemple « je peux lundi, mercredi et samedi »."), chips: [T("Montre ma prochaine séance")]} : {t: [T("Dis-moi les jours où tu peux t'entraîner, par exemple « je peux lundi, mercredi et samedi ».")], chips: [3, 4, 5].map(k => F("Programme {0} jours", k))};
    }
    const ok = [0, 1, 2, 3, 4, 5, 6].filter(d => !non.includes(d));
    if (!oui.length) js = espacer(Math.min(ok.length, 6, P.days || cur.length || 3), ok, cur);
    else if (P.days && P.days < oui.length) js = espacer(P.days, oui, cur);
    if (js.length > 6) { js = [0, 1, 2, 3, 4, 5]; note = T("Garde au moins un jour de repos : j'ai laissé le dimanche libre."); }
    if (!sp) return programme(P, x, js);
    const conseil = SPLITS.find(s => s.id === ctx.suggest(js.length, prof().niveau));
    return {t: [T("Voici ta semaine avec ces jours :"), ...(note ? [note] : [])], steps: semaine(sp, js), end: T("Ces jours changent toutes tes semaines. Si c'est seulement pour cette semaine, garde tes jours habituels et démarre la séance quand tu peux."), acts: [{l: T("Utiliser ces jours"), jours: js}], chips: conseil.id !== sp.id && conseil.jours !== sp.jours ? [F("Programme {0} jours", js.length)] : []};
  }
  function ratee() {
    const nx = ctx.next(), t = [nx ? F("Rien n'est perdu : ton programme reprend là où tu t'es arrêté. Ta prochaine séance est {0}.", T(nx.nom)) : T("Rien n'est perdu : fais la séance manquée à ta prochaine disponibilité, puis reprends ton rythme.")];
    const cur = S.prefs.joursSem || [], wd = (new Date().getDay() + 6) % 7, faites = S.seances.filter(s => ago(s.date) <= wd && ago(s.date) >= 0), auj = faites.some(s => s.date === today());
    const reste = (cur.length || +prof().jours || 0) - faites.length, libres = [0, 1, 2, 3, 4, 5, 6].filter(d => auj ? d > wd : d >= wd);
    if (S.seances[0] && ago(S.seances[0].date) >= 14) t.push(F("Ta dernière séance date d'il y a {0} jours : reprends avec 10 à 20 % de charge en moins.", ago(S.seances[0].date)));
    else if (reste > 0 && libres.length) { const k = Math.min(reste, Math.ceil(libres.length / (libres.length > 2 ? 1.5 : 1))); t.push(F("Il te reste {0} séances prévues cette semaine. Tu peux les faire : {1}.", reste, liste(espacer(k, libres, cur).map(jourNom)))); }
    else if (cur.length && reste <= 0) t.push(T("Tu as déjà fait tes séances prévues cette semaine. Repose-toi."));
    return {t, end: T("N'essaie pas de rattraper en faisant deux séances le même jour."), chips: nx ? [T("Montre ma prochaine séance")] : []};
  }

  // ---------- Séance adaptée au matériel ou au temps du jour ----------
  function adapterSeance(P, st, H) {
    const a = S.active, nx = !a && ctx.next(); let intro, items;
    if (st.draft) { intro = ""; items = st.draft.items; }
    else if (a) { items = a.exos.filter(e => !e.sets.some(s => s.ok)).map(e => [e.id, e.cible || H.cible(e.id, 1, prof())]); intro = T("Je pars des exercices qui te restent dans ta séance en cours."); if (!items.length) return null; }
    else if (nx) { items = nx.items.map(i => [...i]); intro = F("Je pars de ta prochaine séance : {0}.", T(nx.nom)); }
    else return null;
    if (!st.draft) st.draft = {id: ctx.uid(), nom: T(a ? a.nom : nx.nom), items, own: items.map(i => i[0]), tgs: [...new Set(items.map(i => H.lab(i[0]) === "Arrière d'épaule" ? "arriere" : H.tgOf(i[0])).filter(Boolean))], c: null, ...(nx ? {split: nx.split, key: nx.nom} : {})};
    // Sans équivalent pour un exercice, on complète avec d'autres exercices des mêmes muscles.
    const av = st.draft.items.map(i => i[0]), r = H.edit(P.min || P.n ? P : {...P, n: av.length}, st); if (!r) return null;
    const ap = st.draft.items.map(i => i[0]), nou = ap.filter(id => !av.includes(id)), out = av.filter(id => !ap.includes(id)), t = intro ? [intro, ...r.t] : [...r.t];
    if (P.eq.length || P.no.eq.length) { if (nou.length) t.push(F("À la place, j'ai mis : {0}.", liste(nou.map(name)))); else if (!out.length) t.push(T("Tous les exercices conviennent déjà.")); const perdu = P.min ? [] : out.slice(nou.length); if (out.length > nou.length && perdu.length) t.push(F("Retiré, car je n'ai pas trouvé d'équivalent : {0}.", liste(out.filter(id => !nou.some(n => H.tgOf(n) === H.tgOf(id))).concat(perdu).filter((y, i, l) => l.indexOf(y) === i).slice(0, perdu.length).map(name)))); }
    return {...r, t};
  }

  // ---------- Nutrition (calculs et plats de nutrition.js) ----------
  function nutrition(x, sujet, gen) {
    const N = ctx.NUT(), b = N.besoins(), m = N.mange(), n0 = v => Math.round(v), t = [], acts = [];
    if (!b) t.push(...(gen ? [gen] : []), T("Pour des chiffres à toi, ajoute ton poids, ta taille et ton âge dans Nutrition."));
    else {
      if (b.note === "mineur") t.push(T("Tu as moins de 18 ans : je ne te propose ni régime ni surplus. Mange à ta faim et parle à un médecin avant de changer ton poids."));
      else if (b.note === "maigre" || b.viseBas) t.push(T("Ton poids est déjà bas pour ta taille : je ne te conseille pas de manger moins. Parles-en à un médecin si tu veux encore en perdre."));
      t.push(F("Pour ton objectif : environ {0} kcal par jour, dont {1} g de protéines, {2} g de glucides et {3} g de lipides.", b.kcal, b.prot, b.glu, b.lip));
      t.push(!m[0] ? T("Tu n'as rien noté aujourd'hui dans ton journal.") : b.kcal - m[0] < 50 ? T("Tu as atteint tes calories du jour. Si tu as faim, mange : un écart d'un jour ne change rien.") : F("Aujourd'hui tu as noté {0} kcal et {1} g de protéines. Il te reste environ {2} kcal et {3} g de protéines.", n0(m[0]), n0(m[1]), n0(b.kcal - m[0]), Math.max(0, n0(b.prot - m[1]))));
    }
    const r = {t, acts};
    if (sujet === "repas") {
      const h = new Date().getHours(), type = /matin|petit.?dej|breakfast|morning|فطور|صباح/.test(x) ? "m" : /collation|gouter|encas|en-cas|snack|خفيف/.test(x) ? "c" : /midi|soir|dejeuner|diner|lunch|dinner|tonight|evening|غداء|عشاء|الليله|مساء/.test(x) ? "p" : h < 11 ? "m" : h >= 15 && h < 18 ? "c" : "p";
      const l = N.idees(type, {prot: /protein|بروتين/.test(x), vite: /rapide|vite|quick|fast|سريع/.test(x), eco: /pas cher|economique|budget|cheap|رخيص|اقتصادي/.test(x), kcal: b && m[0] ? b.kcal - m[0] : 0});
      if (l.length) { t.push(T("Voici des idées qui respectent tes choix alimentaires :")); r.steps = l.map(p => F("{0} : {1} kcal, {2} g de protéines, {3} min", p.nom, n0(p.kcal), n0(p.prot), p.min)); acts.push(...l.map(p => ({l: p.nom, plat: p.id}))); }
    } else if (gen && b && sujet !== "calories") t.push(gen);
    acts.push({l: T("Ouvrir Nutrition"), href: "#nutrition"});
    return r;
  }
  function fatigue() {
    const k = EN.weeksOn(), why = EN.dlWhy(), rc = recup(), t = [...rc.l]; if (k > 1) t.push(F("Tu t'entraînes depuis {0} semaines d'affilée sans semaine légère.", k));
    const w = why || rc.f >= 4 || (EN.dlEvery() && k >= EN.dlEvery()); t.push(T(w ? "Je te conseille une semaine de décharge : moitié moins de séries et des charges plus légères." : "D'après tes séances, tu n'as pas besoin d'une décharge maintenant. Si tu es fatigué aujourd'hui, fais une séance plus courte ou repose-toi, et dors 7 à 9 heures."));
    return {t, end: T("Si la fatigue dure plus de 2 semaines malgré le repos, vois un médecin."), acts: [...(w && !EN.dlOn() ? [{l: T("Commencer la décharge"), en: "dlgo"}] : []), {l: T("Voir ma récupération"), href: "#recup"}]};
  }

  // ---------- Reconnaître la demande ----------
  // x : phrase sans accents ; H : outils de coach.js. Renvoie null si la demande n'est pas personnelle.
  return function perso(P, st, x, t, H) {
    const is = re => re.test(x), has = P.ex.length || P.mu.length || P.se.length;
    const exo = () => { const c = P.ex[0], ids = c.eq ? [H.resolve(c)] : c.ids; return ids.find(i => histOf(i).length) || H.resolve(c); };
    const seance = is(/seance|session|workout|حصه|حصتي/), prog = is(/programme|\bprogram\b|\bplan d.entrainement|\bsplit\b|training plan|برنامج|تقسيم/);
    // Une seule machine prise (« le banc est occupé ») : on remplace l'exercice concerné de la séance en cours.
    const un = !P.ex.length && x.match(/\b(?:la|le|l|ma|mon|une?|the|my) (machine|banc|bench|poulie|cable|rack|cage|barre|barbell)\b.{0,14}(?:pris|occup|taken|busy|in use)|(?:الجهاز|المقعد|البنش|الاله).{0,10}(مشغول|محجوز)/);
    if (un) {
      const mot = un[1] || (/مقعد|بنش/.test(un[0]) ? "banc" : "machine"), l = (S.active?.exos || []).filter(e => ctx.BY[e.id] && e.sets.some(s => !s.ok));
      const va = {machine: b => b.q === "machine", banc: b => /Bench|Incline|Decline/.test(b.id), poulie: b => b.q === "cable", rack: b => b.q === "barbell"}[{bench: "banc", cable: "poulie", cage: "rack", barre: "rack", barbell: "rack"}[mot] || mot];
      const e = l.find(y => va(ctx.BY[y.id]));
      if (e) return {...H.altOf(e.id, {...P, eq: [], no: {ex: [], mu: [], eq: []}}, st), end: T("Dans ta séance, touche « Changer d'exercice » : il est remplacé pour aujourd'hui seulement."), acts: [{l: T("Reprendre la séance"), href: "#seance"}]};
      return {t: [T("Quel exercice voulais-tu faire ? Dis-le-moi et je te donne des exercices équivalents.")], chips: ["La presse à cuisses est prise", "Remplacer le développé couché"].map(T)};
    }
    // Matériel ou exercice occupé
    if (is(/(est|sont|deja|toujours|encore|tout|tous|toutes) (pris|occup)|(is|are|already) (taken|busy|in use|occupied)|مشغول|محجوز/) && (P.ex.length || P.eq.length)) {
      if (P.ex.length) return H.altOf(exo(), {...P, eq: [], no: {ex: [], mu: [], eq: []}}, st);
      const Q = {...P, eq: [], no: {...P.no, eq: P.eq}}, r = adapterSeance(Q, st, H); if (r) return r;
    }
    // Planning
    const [oui, non] = joursDits(x), jd = oui.length + non.length;
    if (is(/(rate|manque|saute|loupe|pas pu|missed|skipped|couldn.?t|فاتتني|فاتني|فوت|لم اتمرن)/) && (seance || is(/entrain|hier|jour|training|yesterday|\bday|\bgym|امس|تمرين|تمرن/)) && !P.ex.length && !is(/repas|proteine|meal|rep(etition)?s?\b/)) return ratee();
    if (jd && !P.ex.length && (jd > 1 || non.length || !has) && !P.mu.length) return prog && oui.length ? programme(P, x, oui.slice(0, 6)) : planning(P, x, oui, non);
    if (!has && is(/planning|emploi du temps|organise.{0,12}semaine|ma semaine|planifie.{0,12}semaine|my week|weekly schedule|plan.{0,8}week|جدول|اسبوعي|نظم اسبوع/) && !P.eq.length) return planning(P, x, oui, non);
    // Charges
    const kg = is(/(quel|quelle|quels|quelles).{0,14}(charge|poids)|combien (de )?(kg|kilo|poids|charge)|combien (je |dois.je |faut.il )?(mets|mettre|charger|soulever)|charges? (conseill|pour|de ma)|(what|which|how much|how many).{0,14}(weight|kg|load)|suggestions? de (charge|progression)|(اي|كم|ما) .{0,8}(وزن|اوزان|كيلو)|الاوزان/);
    if (kg && P.ex.length) return conseilCharge(exo(), H, st);
    if (kg && !has && (seance || is(/prochain|aujourd|next|today|القادم|اليوم|suggestion/))) return chargesSeance();
    // Progrès
    const moi = is(/\b(je|j|mes|mon|ma|moi|my|i|me|am)\b|تقدمي|مستواي|انا|لماذا|ليش|هل/);
    if (is(/\bbilan\b|analyse[rz]?\b.{0,25}(progres|seance|perf|entrainement|evolution)|analy[sz]e my|my progress|mes (progres|perf|resultats)|mon evolution|حلل|تقدمي/) || moi && is(/stagn|plateau|\bbloque|progresse|evolue|regresse|baisse\b.{0,15}(au|sur|a la)|perf.{0,15}baiss|stuck|stall|progressing|getting stronger|not improving|توقف|ثابت|اتقدم|لا يزيد/)) {
      if (is(/comment (progresser|je (peux|dois))|how (to|can|do)|كيف/) && !P.ex.length) return null;
      if (P.ex.length) return progresEx(exo(), st);
      if (P.mu.length) return volumes([...new Set(P.mu.map(m => H.TG[m][1]))]);
      return bilan();
    }
    // Volume
    if (is(/neglig|neglect|oublie|en retard|delaiss|pas assez travaill|lagging|under.?trained|اهمل|مهمل|متاخر/) && is(/muscle|zone|عضل|quoi|what/)) return volumes([]);
    if (P.mu.length && !P.ex.length && is(/(serie|sets|volume|مجموع)/) && is(/j.?ai (fait|fais)|je fais|mon volume|did i|have i|do i do|my volume|اديت|عملت|مجموعاتي/)) return volumes([...new Set(P.mu.map(m => H.TG[m][1]))]);
    // Programme
    if (!P.ex.length && !P.mu.length && !(P.se.length && !P.se.every(s => s === "Full body")) && (prog && !seance && !(P.sp.length && !P.is("verb") && !P.days) && (!P.se.length || P.days || P.is("verb") || is(/programme/)) || P.days && !seance && (P.is("hard") || P.is("noun") || P.is("verb") || is(/entrain|dispo|train|اتمرن/)))) {
      if (is(/c.?est quoi|difference|what is|explique|explain|الفرق|ما هو/)) return null;
      return programme(P, x);
    }
    // Nutrition
    if (is(/(que|quoi|quel|qu.est.ce que).{0,14}mang|mang.{0,8}(quoi|ce soir|ce midi|aujourd)|idees?.{0,12}(repas|plat|diner|dejeuner|collation|recette)|(propose|donne|conseille|suggere).{0,14}(repas|plat|diner|dejeuner|collation|recette|petit)|what.{0,18}\beat\b|(meal|dinner|lunch|breakfast|snack) ideas?|(suggest|give me).{0,10}(meal|dinner|lunch|breakfast|snack)|(ماذا|ايش|شو|ماكل).{0,8}(اكل|ناكل)|(اقترح|اعطني).{0,8}(وجبه|عشاء|غداء|فطور)/) && !["avant", "apres", "ramadan"].includes(t?.id)) return nutrition(x, "repas");
    if (t?.id === "calories" || is(/(combien|how many|كم).{0,12}(calorie|kcal|سعر)/) || t?.id === "prot" && !is(/whey|بودره|واي/) || is(/mes (macros|besoins|calories|proteines)|reste.{0,14}(kcal|calorie|proteine|manger)|my (macros|calories|protein)|left to eat|سعراتي/)) return nutrition(x, t?.id !== "prot" ? "calories" : "prot", t ? T(t.txt) : "");
    // Fatigue
    if (!has && is(/fatigue|creve|epuise|\bk\.?o\b|tired|exhausted|تعبان|متعب|مرهق/) && moi || t?.id === "deload" && is(/besoin|dois|faut|quand|do i need|should i|when|احتاج|هل|متي/)) return fatigue();
    // Séance du jour avec un autre matériel ou moins de temps
    if (!has && !P.days) {
      if (is(/hotel|voyage|travel|فندق|سفر/) && !P.eq.length) P.eq = ["d", "w", "e"]; else if (is(/maison|chez moi|\bhome\b|بيت|منزل/) && P.eq.includes("w")) P.eq = [...new Set([...P.eq, "e"])];
      if ((P.eq.length || P.no.eq.length || P.min) && !P.is("add") && !P.is("del") && (is(/adapte|adapt\b|ma seance|my workout|aujourd|today|ce (soir|matin|midi)|tonight|je suis|j.?ai (que|seulement|juste|pas|\d)|je n.?ai|i.?m |i am|i (only )?have|only|عدل|حصتي|اليوم|عندي|لدي|انا/) || st.draft)) return adapterSeance(P, st, H) || (P.min ? H.full() : null);
    }
    return null;
  };
};
}
