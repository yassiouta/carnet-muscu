# Carnet de muscu

App de musculation (FR / EN / AR) : suivi des séances et des progrès (poids, mensurations, photos, charges, régularité), ~900 exercices avec photos, guide par muscle, splits, échauffement, volume par muscle, décharge, supersets et exercices perso (`entrainement.js`). Fiches complètes, variantes, alternatives et filtres dans `biblio.js` (textes : `biblio-data.js`). Nutrition (besoins, journal alimentaire, code-barres, plats selon l'objectif, plan de la semaine et liste de courses). Récupération (`bienetre.js`) : sommeil, eau, repos, fatigue, douleurs, routines guidées d'échauffement, de mobilité, d'étirements et de retour au calme. Coach intégré (`coach.js`, et `coach-perso.js` pour les réponses tirées des données de la personne : progrès, charges, programme, planning, repas ; sans service externe). Motivation (`motivation.js`) : série qui respecte les jours de repos, objectifs, défis du mois, badges et rappels par le calendrier du téléphone. Marche hors ligne et s'installe sur l'écran d'accueil.

Photos et exercices : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public). Détail des licences : [LICENCES.md](LICENCES.md).

Produits de marque et codes-barres : [Open Food Facts](https://world.openfoodfacts.org/) (licence ODbL). C'est la seule partie de la nutrition qui demande internet : chaque produit est lu à la demande et gardé sur le téléphone. Ne pas recopier ces données dans nutrition-aliments.js, sinon la licence s'étend à toute la base. Lecture des codes-barres : voir lib/LICENCES.txt.

Compléments alimentaires : doses, limites et effets viennent des sources citées dans `complements-data.js` (Anses, EFSA, EMA, NIH, études). Vérifier la source avant de changer un chiffre. Aucune marque.

Valeurs nutritionnelles : [USDA FoodData Central](https://fdc.nal.usda.gov/) (domaine public).

Profil sportif, partage et confidentialité dans `partage.js` : aucun serveur, une image ou un lien est préparé sur le téléphone puis envoyé par la personne. Un lien de programme (`#p=…`) ne contient ni charges ni données personnelles, sauf le pseudo si la personne le laisse coché. Le poids, les mensurations et les photos du corps sont désactivés par défaut.
