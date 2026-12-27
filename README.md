# Musclario

App de musculation (EN / FR / ES / AR) : suivi des séances et des progrès (poids, mensurations, photos, charges, régularité), ~900 exercices avec photos, guide par muscle, splits, échauffement, volume par muscle, décharge, supersets et exercices perso (`entrainement.js`). Fiches complètes, variantes, alternatives et filtres dans `biblio.js` (textes : `biblio-data.js`). Nutrition (besoins, journal alimentaire, code-barres, plats selon l'objectif, plan de la semaine et liste de courses). Récupération (`bienetre.js`) : sommeil, eau, repos, fatigue, douleurs, routines guidées d'échauffement, de mobilité, d'étirements et de retour au calme. Coach intégré (`coach.js`, et `coach-perso.js` pour les réponses tirées des données de la personne : progrès, charges, programme, planning, repas ; sans service externe). Motivation (`motivation.js`) : série qui respecte les jours de repos, objectifs, défis du mois, badges et rappels par le calendrier du téléphone. « Your Progress Journey » (`parcours.js`) : le chemin depuis la première séance (premières charges et meilleures, étapes mois par mois), recalculé depuis l'historique, sans copie des données. Marche hors ligne et s'installe sur l'écran d'accueil.

Photos et exercices : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public). Exercise data by [RepDB](https://repdb.co) pour cinq illustrations (`img/ajouts.json`). Détail des licences : [LICENCES.md](LICENCES.md).

Filtrer par muscle : toujours passer par `viseMuscle(exercice, muscle)` (`content.js`). « Haut du dos » (`upper back`) est un groupe de l'app, pas un muscle de la base : trapèzes, rhomboïdes, rowings coudes ouverts et arrière d'épaule. Les photos d'un exercice ajouté vont dans `img/ajouts.json` (`"img": "ajouts"`), car les autres packs restent en cache sur les téléphones.

Ordre des deux photos : toujours départ puis arrivée. Les paires rangées à l'envers dans la base sont listées dans `photos-data.js`, et l'app les retourne au chargement ; ne pas modifier les packs `img/*.json`, gardés en cache sur les téléphones.

Photo agrandie (`openZoom` dans `app.js`) : toute photo affichée avec `ph()` s'agrandit au toucher, sauf dans une carte `.mcard` ou `[data-be]`. L'action de la carte (choisir, ouvrir la fiche) reste proposée sous la photo.

Produits de marque et codes-barres : [Open Food Facts](https://world.openfoodfacts.org/) (licence ODbL). C'est la seule partie de la nutrition qui demande internet : chaque produit est lu à la demande et gardé sur le téléphone. Ne pas recopier ces données dans nutrition-aliments.js, sinon la licence s'étend à toute la base. Lecture des codes-barres : voir lib/LICENCES.txt.

Compléments alimentaires : doses, limites et effets viennent des sources citées dans `complements-data.js` (Anses, EFSA, EMA, NIH, études). Vérifier la source avant de changer un chiffre. Aucune marque.

Valeurs nutritionnelles : [USDA FoodData Central](https://fdc.nal.usda.gov/) (domaine public).

Profil sportif, partage et confidentialité dans `partage.js` : aucun serveur, une image ou un lien est préparé sur le téléphone puis envoyé par la personne. Un lien de programme (`#p=…`) ne contient ni charges ni données personnelles, sauf le pseudo si la personne le laisse coché. Le poids, les mensurations et les photos du corps sont désactivés par défaut.

Prochaines séances : l'accueil, le calendrier, les paramètres et le coach passent par `aVenir` / `semaineAVenir` (`app.js`). Les jours viennent de la semaine choisie, l'ordre vient de la rotation du split. Au singulier, `F` remplace le texte pluriel par celui de `SING`.

## Nom, logo et écran d'ouverture

Nom : Musclario. Il est écrit dans `index.html` (titre, `apple-mobile-web-app-title`, `#ouverture`), `manifest.webmanifest`, `app.js` et `partage.js`. L'adresse et les clés `cm:` du stockage ne changent pas, sinon les données des téléphones seraient perdues.

Logo : `marque/logo.svg` (M des vidéos et du débardeur du personnage, redessiné en vectoriel, remplace l'ancien M le 27/12/2026) et `marque/nom.svg` (nom). Les mêmes tracés sont dans la barre du haut d'`index.html`, et dans `partage.js`. Le vert est la couleur de la marque : logo, icône et écran d'ouverture restent verts quelle que soit la couleur choisie dans Paramètres. Les icônes `icon-*.png` et `apple-touch-icon.png` en sont des rendus.

Écran d'ouverture (`#ouverture`) : complet une fois, avec « Get started » (questionnaire) et « Passer ». Aux lancements suivants, la même photo s'affiche environ une seconde. Pas affiché pendant une séance ni avec un lien de programme. Un questionnaire passé garde ses réponses et se reprend depuis l'accueil.

## Thème

Noir profond (`#101112`) et vert électrique (`#b5f33d`), police Lexend. Autres couleurs au choix dans Paramètres : bleu, rose, orange, violet. Pour en ajouter une : une ligne `:root[data-couleur=…]` dans `index.html`, une ligne dans `COULEURS` (`app.js`) et son nom traduit. Les couleurs sont des variables en haut de `index.html`. `--acc` sert aux aplats, toujours avec un texte `--onacc` ; `--acc2` sert aux textes, traits et graphiques, car elle est foncée en thème clair. Le thème noir est celui de départ, le clair reste au choix dans Paramètres. L'image de partage (`partage.js`) est dessinée à part et reprend la couleur choisie.

## Langues

Version 1 : anglais, français, espagnol, arabe. Version 2 prévue : allemand, portugais (Brésil), italien, japonais, chinois simplifié. Les exercices sont traduits dans chaque langue, sauf en arabe où leurs noms restent en anglais.

Le français est la langue de départ : chaque texte français est la clé de sa traduction. L'anglais et l'arabe sont dans les fichiers `*-i18n.js` et les fichiers de données. Les autres langues sont dans `langues/`, et seuls les fichiers de la langue choisie sont chargés.

Ajouter une langue, par exemple l'allemand (`de`) :

1. `node outils/langues.js de --liste` écrit dans `outils/a-traduire-de.json` tous les textes, noms d'exercices et étapes à traduire.
2. Créer `langues/de.js` (`window.I18N.de`), `langues/exercices-de.js` (`window.EX_NOMS`, `window.EX_ETAPES`) et `langues/coach-de.js` (`window.COACH_MOTS`), sur le modèle des fichiers espagnols. Le vocabulaire du coach ne lit que l'alphabet latin : le japonais et le chinois, écrits sans espaces, demanderont une adaptation de `versFrancais` dans `coach.js`.
3. Ajouter une ligne dans `langues/langues.js`, et les trois fichiers dans `CORE` de `sw.js` (changer aussi `V`).
4. Instructions détaillées : traduire `outils/instructions/en.txt` ligne à ligne dans `outils/instructions/de.txt`, puis `node outils/instructions.js de` écrit `langues/instructions-de.json`. Mettre `instructions: true` sur la ligne de `langues/langues.js`. Ce fichier (environ 400 Ko) est lu après le démarrage et gardé hors ligne pour la langue choisie seulement, il ne va donc pas dans `CORE`.
5. `node outils/langues.js de` doit finir sans rien signaler. Lancer cette commande aussi pour `es` après chaque nouveau texte dans l'app.
