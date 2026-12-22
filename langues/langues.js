// Langues proposées par l'app, et chargement des fichiers de la langue choisie.
// Pour ajouter une langue : voir « Ajouter une langue » dans README.md (une ligne ici et trois fichiers dans ce dossier).
//   nom : dans les paramètres. court : dans la barre du haut. loc : format des dates et des nombres.
//   en : nom anglais de la langue. dir : "rtl" pour une écriture de droite à gauche.
//   fichiers : à charger dans l'ordre. Sans « exercices-… », les noms d'exercices restent en anglais (choix fait pour l'arabe).
//   instructions : true si « instructions-….json » existe (instructions détaillées, lues après le démarrage).
window.LANGUES = {
  en: {nom: "English", court: "EN", loc: "en-GB", en: "English", fichiers: []},
  fr: {nom: "Français", court: "FR", loc: "fr-FR", en: "French", fichiers: ["exercices-fr"], instructions: true},
  es: {nom: "Español", court: "ES", loc: "es-ES", en: "Spanish", fichiers: ["es", "exercices-es", "coach-es"], instructions: true},
  ar: {nom: "العربية", court: "عربي", loc: "ar-u-nu-latn", en: "Modern Standard Arabic", dir: "rtl", fichiers: []}
};
window.LANGUE = (() => { try { const l = JSON.parse(localStorage.getItem("cm:prefs") || "{}").lang; return Object.hasOwn(window.LANGUES, l) ? l : "fr"; } catch { return "fr"; } })();
// Textes rangés en [français, anglais, arabe] dans les fichiers de données : les autres langues passent par leur dictionnaire (clé = français).
window.TRI = (() => { const i = {fr: 0, en: 1, ar: 2}[window.LANGUE]; return i >= 0 ? a => a[i] || a[0] : a => window.I18N[window.LANGUE]?.[a[0]] || a[0]; })();
// Les fichiers doivent être lus avant app.js, donc pendant la lecture de la page.
document.write(window.LANGUES[window.LANGUE].fichiers.map(f => `<script src="langues/${f}.js"><\/script>`).join(""));
