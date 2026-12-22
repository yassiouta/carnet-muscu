// Contenu en français : guide des muscles, techniques, splits.
// Les "id" d'exercices renvoient à la base exercises.json (photos incluses).
window.MUSCLES = [
{
  id: "pectoraux", nom: "Pectoraux", packs: ["chest"],
  resume: "Le grand pectoral pousse les bras vers l'avant et les ramène vers le centre du corps.",
  anatomie: "Le grand pectoral a deux faisceaux principaux : le faisceau claviculaire (haut des pecs, sous la clavicule) et le faisceau sterno-costal (milieu et bas). Le petit pectoral, en dessous, stabilise l'omoplate.",
  fonctions: ["Pousser devant soi (développé, pompes)", "Rapprocher les bras du centre (écarté, poulie vis-à-vis)", "Faire tourner le bras vers l'intérieur"],
  comment: [
    "Commence par un mouvement de base lourd (développé couché ou incliné), puis un deuxième développé sous un autre angle, puis un mouvement d'isolation (écarté ou poulie).",
    "Le développé incliné à 30° cible davantage le haut des pecs, souvent en retard.",
    "Garde les omoplates serrées et basses pendant tous les développés : cela protège les épaules et met le travail sur les pecs.",
    "Descends la charge contrôlée (2 à 3 secondes) et cherche un bon étirement en bas."
  ],
  volume: "10 à 20 séries par semaine", reps: "6–10 reps sur les développés, 10–15 sur l'isolation", frequence: "2 fois par semaine",
  exos: [
    { id: "Barbell_Bench_Press_-_Medium_Grip", fr: "Développé couché barre", type: "Base",
      etapes: ["Allonge-toi, yeux sous la barre, pieds bien à plat au sol.", "Serre les omoplates et cambre légèrement le haut du dos.", "Prends la barre un peu plus large que les épaules.", "Descends la barre au bas des pecs, coudes à environ 45° du corps.", "Pousse la barre vers le haut et légèrement vers l'arrière jusqu'à bras tendus."],
      erreurs: ["Faire rebondir la barre sur la poitrine", "Coudes à 90° du corps (épaules en danger)", "Fesses qui décollent du banc"] },
    { id: "Barbell_Incline_Bench_Press_-_Medium_Grip", fr: "Développé incliné barre", type: "Base",
      etapes: ["Règle le banc entre 30 et 45°.", "Omoplates serrées, pieds ancrés.", "Descends la barre sous les clavicules, en haut des pecs.", "Pousse jusqu'à bras tendus sans verrouiller brutalement."],
      erreurs: ["Banc trop incliné (ça devient un exercice d'épaules)", "Amplitude trop courte"] },
    { id: "Dumbbell_Bench_Press", fr: "Développé couché haltères", type: "Base",
      etapes: ["Assieds-toi avec les haltères sur les cuisses, puis allonge-toi en les amenant à la poitrine.", "Omoplates serrées, haltères au niveau du bas des pecs.", "Pousse en rapprochant légèrement les haltères en haut.", "Redescends lentement jusqu'à sentir l'étirement."],
      erreurs: ["Descendre trop bas avec des épaules raides", "Laisser les poignets se casser vers l'arrière"] },
    { id: "Incline_Dumbbell_Press", fr: "Développé incliné haltères", type: "Base",
      etapes: ["Banc à 30°.", "Haltères à hauteur du haut des pecs, coudes légèrement rentrés.", "Pousse vers le haut en gardant les omoplates collées au banc.", "Contrôle la descente."],
      erreurs: ["Coudes trop écartés", "Charge trop lourde qui raccourcit l'amplitude"] },
    { id: "Dips_-_Chest_Version", fr: "Dips (version pecs)", type: "Base",
      etapes: ["Mains sur les barres parallèles, bras tendus.", "Penche le buste vers l'avant d'environ 30°.", "Descends jusqu'à ce que les épaules soient au niveau des coudes.", "Remonte en poussant, buste toujours penché."],
      erreurs: ["Descendre trop bas si les épaules font mal", "Buste droit (ça travaille surtout les triceps)"] },
    { id: "Dumbbell_Flyes", fr: "Écarté couché haltères", type: "Isolation",
      etapes: ["Allongé, haltères au-dessus de la poitrine, paumes face à face.", "Coudes légèrement fléchis et fixes.", "Ouvre les bras en arc de cercle jusqu'à l'étirement des pecs.", "Ramène les haltères en serrant les pecs, comme pour enlacer un arbre."],
      erreurs: ["Plier les coudes pendant le mouvement (ça devient un développé)", "Descendre trop bas"] },
    { id: "Cable_Crossover", fr: "Poulie vis-à-vis (cable crossover)", type: "Isolation",
      etapes: ["Poulies en position haute, un pas en avant, buste légèrement penché.", "Coudes légèrement fléchis.", "Ramène les mains devant le bas de la poitrine en arc de cercle.", "Serre 1 seconde puis reviens lentement."],
      erreurs: ["Tirer avec les bras au lieu des pecs", "Charge trop lourde qui déséquilibre"] },
    { id: "Pushups", fr: "Pompes", type: "Poids du corps",
      etapes: ["Mains un peu plus larges que les épaules, corps gainé de la tête aux pieds.", "Descends la poitrine jusqu'à quelques centimètres du sol.", "Coudes à 45° du corps.", "Pousse jusqu'à bras tendus."],
      erreurs: ["Bassin qui s'affaisse", "Amplitude partielle"] }
  ]
},
{
  id: "dos", nom: "Dos", packs: ["lats", "middle back"],
  resume: "Le dos tire : les grands dorsaux donnent la largeur, les muscles du milieu du dos donnent l'épaisseur.",
  anatomie: "Le grand dorsal (lats) couvre tout le côté du dos et donne la forme en V. Le milieu du dos regroupe les rhomboïdes, le trapèze moyen et le grand rond, qui rapprochent les omoplates et donnent l'épaisseur.",
  fonctions: ["Tirer les bras vers le bas et le corps vers le haut (tractions, tirage vertical)", "Tirer vers soi (rowing, tirage horizontal)", "Rapprocher les omoplates"],
  comment: [
    "Fais toujours deux types de tirage : un vertical (tractions, tirage poitrine) pour la largeur, et un horizontal (rowing) pour l'épaisseur.",
    "Pense à tirer avec les coudes, pas avec les mains : les bras ne sont que des crochets.",
    "Commence chaque répétition en abaissant et en serrant les omoplates.",
    "Les sangles de tirage aident quand la prise lâche avant le dos."
  ],
  volume: "12 à 20 séries par semaine", reps: "6–12 reps", frequence: "2 fois par semaine",
  exos: [
    { id: "Pullups", fr: "Tractions (pronation)", type: "Base",
      etapes: ["Suspends-toi à la barre, mains un peu plus larges que les épaules, paumes vers l'avant.", "Abaisse les épaules et serre les omoplates.", "Tire les coudes vers les hanches jusqu'à ce que le menton passe la barre.", "Redescends lentement jusqu'à bras presque tendus."],
      erreurs: ["Se balancer", "Demi-répétitions", "Épaules qui remontent vers les oreilles"] },
    { id: "Wide-Grip_Lat_Pulldown", fr: "Tirage poitrine prise large", type: "Base",
      etapes: ["Cuisses calées sous les boudins, prise large.", "Buste légèrement incliné vers l'arrière.", "Tire la barre vers le haut de la poitrine en menant avec les coudes.", "Remonte en contrôlant jusqu'à l'étirement complet."],
      erreurs: ["Tirer derrière la nuque", "Se pencher trop en arrière et tirer avec le poids du corps"] },
    { id: "Bent_Over_Barbell_Row", fr: "Rowing barre buste penché", type: "Base",
      etapes: ["Pieds largeur de hanches, genoux légèrement fléchis.", "Penche le buste à environ 45°, dos plat.", "Tire la barre vers le nombril en serrant les omoplates.", "Redescends contrôlé sans arrondir le dos."],
      erreurs: ["Dos rond", "Utiliser l'élan des jambes", "Buste qui se redresse à chaque rep"] },
    { id: "One-Arm_Dumbbell_Row", fr: "Rowing unilatéral haltère", type: "Base",
      etapes: ["Un genou et une main sur le banc, dos plat.", "Haltère bras tendu sous l'épaule.", "Tire l'haltère vers la hanche, coude près du corps.", "Redescends en laissant l'épaule s'étirer un peu."],
      erreurs: ["Faire pivoter le buste", "Tirer vers la poitrine au lieu de la hanche"] },
    { id: "Seated_Cable_Rows", fr: "Tirage horizontal assis (poulie basse)", type: "Base",
      etapes: ["Assis, pieds calés, genoux légèrement fléchis.", "Buste droit, poignée triangle bras tendus.", "Tire vers le bas du ventre en sortant la poitrine.", "Serre les omoplates 1 seconde puis reviens lentement."],
      erreurs: ["Se balancer d'avant en arrière", "Hausser les épaules"] },
    { id: "T-Bar_Row_with_Handle", fr: "Rowing T-bar", type: "Base",
      etapes: ["À cheval sur la barre, buste penché à 45°, dos plat.", "Tire la poignée vers la poitrine.", "Serre le milieu du dos en haut.", "Contrôle la descente."],
      erreurs: ["Arrondir le bas du dos", "Charge trop lourde avec amplitude réduite"] },
    { id: "Straight-Arm_Pulldown", fr: "Pull-over à la poulie bras tendus", type: "Isolation",
      etapes: ["Debout face à la poulie haute, barre en main, bras presque tendus.", "Buste légèrement penché.", "Ramène la barre vers les cuisses en arc de cercle avec les dorsaux.", "Remonte lentement."],
      erreurs: ["Plier les coudes", "Bouger le buste pour aider"] },
    { id: "Chin-Up", fr: "Tractions supination", type: "Base",
      etapes: ["Paumes vers toi, mains largeur d'épaules.", "Tire jusqu'au menton au-dessus de la barre.", "Redescends complètement."],
      erreurs: ["Se balancer", "Ne pas descendre en bas"] }
  ]
},
{
  id: "hautdos", nom: "Haut du dos", packs: ["upper back"],
  resume: "Le haut du dos rapproche les omoplates et tient les épaules en arrière : trapèzes, rhomboïdes et arrière d'épaule.",
  anatomie: "Les trapèzes vont du cou au milieu du dos. Les rhomboïdes, en dessous, relient la colonne aux omoplates. L'arrière d'épaule (deltoïde postérieur) et le grand rond complètent la zone.",
  fonctions: ["Rapprocher les omoplates", "Tirer le bras vers l'arrière (postérieur)", "Hausser les épaules"],
  comment: [
    "Choisis un rowing coudes ouverts (prise large ou poitrine appuyée) : c'est lui qui vise le haut du dos. Coudes près du corps, c'est surtout le grand dorsal.",
    "Ajoute un exercice pour l'arrière d'épaule : face pull, oiseau ou butterfly inversé.",
    "Finis par un shrug : debout pour le haut des trapèzes, poitrine appuyée sur un banc incliné pour le milieu.",
    "Marque une seconde d'arrêt, omoplates serrées, à chaque répétition."
  ],
  volume: "8 à 24 séries par semaine, rowings compris", reps: "8–12 reps sur les rowings, 12–20 sur le reste", frequence: "2 fois par semaine",
  exos: [
    { id: "Dumbbell_Incline_Row", fr: "Rowing haltères sur banc incliné", type: "Base",
      etapes: ["Banc à 30–45°, poitrine appuyée sur le dossier, un haltère dans chaque main.", "Laisse pendre les bras, épaules basses.", "Tire les coudes vers le haut en les ouvrant à environ 60° du corps.", "Serre les omoplates 1 seconde puis redescends lentement."],
      erreurs: ["Décoller la poitrine du banc", "Hausser les épaules"] },
    { id: "Wide-Grip_Seated_Cable_Row", fr: "Tirage horizontal prise large (poulie basse)", type: "Base",
      etapes: ["Longue barre à la poulie basse, mains plus larges que les épaules, paumes vers le bas.", "Buste droit, bras tendus.", "Tire vers le bas de la poitrine, coudes ouverts.", "Serre les omoplates 1 seconde puis reviens lentement."],
      erreurs: ["Se balancer d'avant en arrière", "Coudes collés au corps (ça devient un exercice de grand dorsal)"] },
    { id: "Chest_Supported_Machine_Row", fr: "Rowing à la machine, poitrine appuyée", type: "Base",
      etapes: ["Règle le siège : poignées à hauteur de poitrine.", "Poitrine contre le coussin, bras tendus.", "Tire les coudes vers l'arrière et serre les omoplates.", "Contrôle le retour."],
      erreurs: ["Décoller la poitrine du coussin", "Hausser les épaules"] },
    "Face_Pull", "Reverse_Machine_Flyes",
    { id: "Middle_Back_Shrug", fr: "Shrug du milieu du dos sur banc incliné", type: "Isolation",
      etapes: ["Poitrine appuyée sur un banc incliné, un haltère dans chaque main.", "Bras tendus, rapproche les omoplates sans plier les coudes.", "Pause 1 seconde, redescends."],
      erreurs: ["Plier les bras", "Charge trop lourde"] },
    { id: "Suspended_Y_Raise", fr: "Élévation en Y aux sangles", type: "Isolation",
      etapes: ["Sangles devant toi, bras tendus, corps droit penché en arrière.", "Monte les bras en Y au-dessus de la tête.", "Reviens lentement."],
      erreurs: ["Plier les bras", "Hausser les épaules", "Bassin qui s'affaisse"] },
    "Dumbbell_Shrug"
  ]
},
{
  id: "epaules", nom: "Épaules", packs: ["shoulders"],
  resume: "Le deltoïde a trois faisceaux : avant, côté et arrière. Le côté donne la largeur des épaules.",
  anatomie: "Deltoïde antérieur (avant), latéral (côté) et postérieur (arrière). La coiffe des rotateurs, en profondeur, stabilise l'articulation.",
  fonctions: ["Lever le bras devant (antérieur)", "Lever le bras sur le côté (latéral)", "Tirer le bras vers l'arrière (postérieur)"],
  comment: [
    "Le deltoïde avant travaille déjà beaucoup avec les pecs : priorise le côté et l'arrière.",
    "Un développé militaire ou haltères pour la force, puis des élévations latérales en volume (elles supportent beaucoup de séries).",
    "Les élévations latérales se font léger, contrôlées, sans élan.",
    "Ajoute du face pull ou de l'oiseau pour l'arrière d'épaule et la santé des épaules."
  ],
  volume: "Latéral et arrière : 10 à 20 séries par semaine", reps: "6–10 sur les développés, 12–20 sur les élévations", frequence: "2 à 3 fois par semaine",
  exos: [
    { id: "Standing_Military_Press", fr: "Développé militaire debout", type: "Base",
      etapes: ["Barre sur le haut des pecs, mains juste plus larges que les épaules.", "Fessiers et abdos serrés.", "Pousse la barre au-dessus de la tête en reculant légèrement la tête.", "Finis bras tendus, barre au-dessus du milieu du pied."],
      erreurs: ["Se cambrer fort", "Pousser la barre devant soi"] },
    { id: "Seated_Dumbbell_Press", fr: "Développé épaules haltères assis", type: "Base",
      etapes: ["Banc à 80–90°, haltères à hauteur d'oreilles.", "Coudes légèrement vers l'avant.", "Pousse au-dessus de la tête sans cogner les haltères.", "Redescends jusqu'aux oreilles."],
      erreurs: ["Amplitude trop courte", "Dos qui décolle du dossier"] },
    { id: "Arnold_Dumbbell_Press", fr: "Développé Arnold", type: "Base",
      etapes: ["Haltères devant le visage, paumes vers toi.", "Pousse en tournant les paumes vers l'avant.", "Inverse la rotation en redescendant."],
      erreurs: ["Aller trop vite et perdre le contrôle"] },
    { id: "Side_Lateral_Raise", fr: "Élévations latérales", type: "Isolation",
      etapes: ["Debout, haltères le long du corps, coudes légèrement fléchis.", "Monte les bras sur les côtés jusqu'à hauteur d'épaules.", "Mène avec les coudes, petit doigt légèrement plus haut.", "Redescends lentement."],
      erreurs: ["Élan avec le buste", "Monter au-dessus des épaules en haussant les trapèzes", "Charge trop lourde"] },
    { id: "Cable_Seated_Lateral_Raise", fr: "Élévation latérale à la poulie", type: "Isolation",
      etapes: ["Poulie basse, câble qui passe devant ou derrière le corps.", "Lève le bras sur le côté jusqu'à l'horizontale.", "Contrôle le retour : la poulie garde la tension en bas."],
      erreurs: ["Tourner le buste pour aider"] },
    { id: "Face_Pull", fr: "Face pull", type: "Isolation",
      etapes: ["Poulie à hauteur de visage, corde en main.", "Tire la corde vers le front en écartant les mains.", "Finis coudes hauts, mains à hauteur des oreilles.", "Reviens lentement."],
      erreurs: ["Tirer vers le cou avec les coudes bas", "Se pencher en arrière"] },
    { id: "Reverse_Flyes", fr: "Oiseau (écarté arrière)", type: "Isolation",
      etapes: ["Buste penché presque à l'horizontale, dos plat.", "Haltères sous la poitrine, coudes légèrement fléchis.", "Ouvre les bras sur les côtés.", "Pense à pousser les haltères vers les murs, pas à serrer les omoplates."],
      erreurs: ["Utiliser l'élan", "Trop lourd : le dos prend le relais"] },
    { id: "Reverse_Machine_Flyes", fr: "Butterfly inversé (machine)", type: "Isolation",
      etapes: ["Assis face au dossier, poignées à hauteur d'épaules.", "Ouvre les bras vers l'arrière, coudes légèrement fléchis.", "Contrôle le retour."],
      erreurs: ["Tirer avec les trapèzes"] }
  ]
},
{
  id: "biceps", nom: "Biceps", packs: ["biceps"],
  resume: "Le biceps plie le coude et tourne la paume vers le haut. Le brachial, en dessous, épaissit le bras.",
  anatomie: "Biceps brachial (longue portion à l'extérieur, courte portion à l'intérieur), brachial et brachio-radial.",
  fonctions: ["Fléchir le coude", "Tourner la paume vers le haut (supination)"],
  comment: [
    "Les biceps travaillent déjà en tirage : 2 à 3 exercices suffisent.",
    "Varie les angles : bras derrière le corps (curl incliné) pour l'étirement, bras devant (curl pupitre) pour la contraction.",
    "Le curl marteau développe le brachial et l'avant-bras.",
    "Coudes fixes, pas d'élan avec le dos."
  ],
  volume: "8 à 14 séries directes par semaine", reps: "8–15 reps", frequence: "2 fois par semaine",
  exos: [
    { id: "Barbell_Curl", fr: "Curl barre", type: "Base",
      etapes: ["Debout, barre en supination, mains largeur d'épaules.", "Coudes collés au corps.", "Monte la barre en pliant les coudes.", "Redescends lentement jusqu'à bras tendus."],
      erreurs: ["Balancer le buste", "Coudes qui avancent"] },
    { id: "EZ-Bar_Curl", fr: "Curl barre EZ", type: "Base",
      etapes: ["Prise sur les parties inclinées de la barre.", "Monte en gardant les coudes fixes.", "Contrôle la descente."],
      erreurs: ["Amplitude partielle"] },
    { id: "Dumbbell_Alternate_Bicep_Curl", fr: "Curl haltères alterné", type: "Isolation",
      etapes: ["Haltères le long du corps, paumes vers les cuisses.", "Monte un haltère en tournant la paume vers le haut.", "Redescends puis alterne."],
      erreurs: ["Élan", "Tourner le buste"] },
    { id: "Incline_Dumbbell_Curl", fr: "Curl incliné haltères", type: "Isolation",
      etapes: ["Banc à 45–60°, bras pendants derrière le corps.", "Monte les haltères sans avancer les coudes.", "Redescends jusqu'à l'étirement complet."],
      erreurs: ["Coudes qui avancent", "Charge trop lourde"] },
    { id: "Preacher_Curl", fr: "Curl au pupitre", type: "Isolation",
      etapes: ["Aisselles calées en haut du pupitre.", "Descends presque jusqu'à bras tendus.", "Remonte en serrant le biceps."],
      erreurs: ["Lâcher la charge en bas (risque pour le tendon)"] },
    { id: "Hammer_Curls", fr: "Curl marteau", type: "Isolation",
      etapes: ["Paumes face à face (prise neutre).", "Monte les haltères, coudes fixes.", "Redescends lentement."],
      erreurs: ["Élan"] },
    { id: "Concentration_Curls", fr: "Curl concentré", type: "Isolation",
      etapes: ["Assis, coude calé contre l'intérieur de la cuisse.", "Monte l'haltère vers l'épaule.", "Serre en haut, redescends lentement."],
      erreurs: ["Bouger l'épaule"] }
  ]
},
{
  id: "triceps", nom: "Triceps", packs: ["triceps"],
  resume: "Le triceps tend le coude et fait les deux tiers du volume du bras.",
  anatomie: "Trois chefs : long (le plus gros, passe derrière l'épaule), latéral (extérieur) et médial.",
  fonctions: ["Tendre le coude", "Ramener le bras vers l'arrière (chef long)"],
  comment: [
    "Le chef long se travaille surtout bras au-dessus de la tête (extensions nuque).",
    "Combine un mouvement lourd (développé serré, dips) avec une extension à la poulie.",
    "Coudes fixes et serrés sur les extensions."
  ],
  volume: "8 à 14 séries directes par semaine", reps: "8–15 reps", frequence: "2 fois par semaine",
  exos: [
    { id: "Close-Grip_Barbell_Bench_Press", fr: "Développé couché prise serrée", type: "Base",
      etapes: ["Mains largeur d'épaules sur la barre.", "Coudes près du corps.", "Descends au bas des pecs et pousse."],
      erreurs: ["Mains trop serrées (poignets)", "Coudes qui s'écartent"] },
    { id: "Dips_-_Triceps_Version", fr: "Dips (version triceps)", type: "Base",
      etapes: ["Buste droit sur les barres parallèles.", "Descends jusqu'à coudes à 90°.", "Pousse jusqu'à bras tendus."],
      erreurs: ["Descendre trop bas", "Épaules qui avancent"] },
    { id: "Triceps_Pushdown_-_Rope_Attachment", fr: "Extension à la poulie haute (corde)", type: "Isolation",
      etapes: ["Coudes collés aux côtes.", "Pousse la corde vers le bas en écartant les mains en fin de mouvement.", "Remonte jusqu'à avant-bras à l'horizontale."],
      erreurs: ["Coudes qui bougent", "Se pencher sur la charge"] },
    { id: "Triceps_Pushdown", fr: "Extension à la poulie haute (barre)", type: "Isolation",
      etapes: ["Barre droite, coudes serrés.", "Tends complètement les bras.", "Remonte contrôlé."],
      erreurs: ["Utiliser les épaules"] },
    { id: "EZ-Bar_Skullcrusher", fr: "Barre au front", type: "Isolation",
      etapes: ["Allongé, barre EZ bras tendus au-dessus des épaules.", "Plie les coudes pour descendre la barre vers le front ou derrière la tête.", "Tends les bras sans écarter les coudes."],
      erreurs: ["Coudes qui s'ouvrent", "Charge trop lourde pour les coudes"] },
    { id: "Cable_Rope_Overhead_Triceps_Extension", fr: "Extension nuque à la poulie (corde)", type: "Isolation",
      etapes: ["Dos à la poulie, corde derrière la tête.", "Coudes pointés vers l'avant.", "Tends les bras devant et au-dessus de la tête."],
      erreurs: ["Coudes qui s'écartent"] },
    { id: "Standing_Dumbbell_Triceps_Extension", fr: "Extension nuque haltère", type: "Isolation",
      etapes: ["Un haltère tenu à deux mains au-dessus de la tête.", "Descends derrière la tête en pliant les coudes.", "Remonte bras tendus."],
      erreurs: ["Se cambrer"] }
  ]
},
{
  id: "quadriceps", nom: "Quadriceps", packs: ["quadriceps"],
  resume: "Les quadriceps, devant la cuisse, tendent le genou : ils font la force des jambes.",
  anatomie: "Quatre chefs : droit fémoral (passe aussi sur la hanche), vaste externe, vaste interne (la « goutte » au-dessus du genou) et vaste intermédiaire.",
  fonctions: ["Tendre le genou", "Lever la cuisse (droit fémoral)"],
  comment: [
    "Le squat est le roi, mais la presse, le hack squat et les fentes sont d'excellentes alternatives.",
    "Descends au moins jusqu'à cuisses parallèles au sol si ta mobilité le permet : l'amplitude fait la croissance.",
    "Le leg extension en fin de séance isole bien les quadriceps.",
    "Échauffe-toi bien : 2 à 4 séries de montée en charge sur le premier exercice."
  ],
  volume: "10 à 20 séries par semaine", reps: "5–10 sur le squat, 10–15 sur presse et extensions", frequence: "2 fois par semaine",
  exos: [
    { id: "Barbell_Squat", fr: "Squat barre", type: "Base",
      etapes: ["Barre sur les trapèzes, pieds largeur d'épaules, pointes légèrement ouvertes.", "Inspire et gaine le ventre.", "Descends en poussant les genoux dans l'axe des pieds, dos droit.", "Descends au moins à la parallèle.", "Remonte en poussant dans tout le pied."],
      erreurs: ["Genoux qui rentrent vers l'intérieur", "Talons qui décollent", "Dos qui s'arrondit en bas"] },
    { id: "Front_Barbell_Squat", fr: "Squat avant (front squat)", type: "Base",
      etapes: ["Barre posée sur l'avant des épaules, coudes hauts.", "Buste bien droit.", "Descends profond et remonte en gardant les coudes hauts."],
      erreurs: ["Coudes qui tombent", "Buste qui part en avant"] },
    { id: "Leg_Press", fr: "Presse à cuisses", type: "Base",
      etapes: ["Dos et fessiers bien collés au siège.", "Pieds largeur d'épaules au milieu du plateau.", "Descends jusqu'à genoux à environ 90° ou plus.", "Pousse sans verrouiller les genoux."],
      erreurs: ["Bassin qui décolle en bas", "Verrouiller les genoux en haut"] },
    { id: "Hack_Squat", fr: "Hack squat", type: "Base",
      etapes: ["Épaules sous les coussins, dos contre le dossier.", "Pieds au milieu de la plateforme.", "Descends profond, remonte sans verrouiller."],
      erreurs: ["Amplitude trop courte"] },
    { id: "Split_Squat_with_Dumbbells", fr: "Fente bulgare / split squat haltères", type: "Base",
      etapes: ["Un pied devant, l'autre derrière (sur un banc pour la version bulgare).", "Descends le genou arrière vers le sol.", "Pousse sur le talon avant pour remonter."],
      erreurs: ["Pied avant trop près", "Genou avant qui rentre"] },
    { id: "Dumbbell_Lunges", fr: "Fentes avant haltères", type: "Base",
      etapes: ["Grand pas en avant.", "Descends jusqu'à ce que les deux genoux soient à 90°.", "Repousse pour revenir et alterne."],
      erreurs: ["Pas trop court", "Buste penché en avant"] },
    { id: "Leg_Extensions", fr: "Leg extension", type: "Isolation",
      etapes: ["Genou aligné avec l'axe de la machine.", "Tends les jambes complètement.", "Serre 1 seconde, redescends lentement."],
      erreurs: ["Donner des coups", "Fessiers qui décollent"] },
    { id: "Goblet_Squat", fr: "Goblet squat", type: "Base",
      etapes: ["Haltère ou kettlebell tenu contre la poitrine.", "Descends entre les genoux, buste droit.", "Remonte en poussant dans le sol."],
      erreurs: ["Talons qui décollent"] }
  ]
},
{
  id: "ischios", nom: "Ischio-jambiers", packs: ["hamstrings"],
  resume: "Derrière la cuisse, ils plient le genou et tendent la hanche. Souvent négligés, ils protègent les genoux.",
  anatomie: "Biceps fémoral, semi-tendineux et semi-membraneux.",
  fonctions: ["Fléchir le genou (leg curl)", "Tendre la hanche (soulevé de terre jambes tendues)"],
  comment: [
    "Travaille les deux fonctions : un mouvement de charnière de hanche (soulevé roumain) et un leg curl.",
    "Sur le soulevé roumain, pousse les fesses vers l'arrière et garde le dos plat : l'étirement se sent derrière les cuisses.",
    "Le leg curl assis étire plus le muscle que le leg curl allongé."
  ],
  volume: "8 à 16 séries par semaine", reps: "6–10 sur le roumain, 10–15 sur les curls", frequence: "2 fois par semaine",
  exos: [
    { id: "Romanian_Deadlift", fr: "Soulevé de terre roumain", type: "Base",
      etapes: ["Debout, barre en main, genoux légèrement fléchis.", "Pousse les fesses vers l'arrière en glissant la barre le long des cuisses.", "Descends jusqu'à sentir l'étirement (souvent mi-tibia), dos plat.", "Remonte en poussant les hanches vers l'avant."],
      erreurs: ["Dos rond", "Plier les genoux comme un squat", "Barre qui s'éloigne des jambes"] },
    { id: "Stiff-Legged_Dumbbell_Deadlift", fr: "Soulevé de terre jambes tendues haltères", type: "Base",
      etapes: ["Haltères devant les cuisses.", "Charnière de hanche, dos plat.", "Remonte en serrant les fessiers."],
      erreurs: ["Dos rond"] },
    { id: "Lying_Leg_Curls", fr: "Leg curl allongé", type: "Isolation",
      etapes: ["Allongé, boudin juste au-dessus des talons.", "Plie les genoux en ramenant les talons vers les fesses.", "Redescends lentement."],
      erreurs: ["Bassin qui décolle"] },
    { id: "Seated_Leg_Curl", fr: "Leg curl assis", type: "Isolation",
      etapes: ["Bloque bien les cuisses.", "Ramène les talons sous le siège.", "Remonte en contrôlant."],
      erreurs: ["Amplitude partielle"] },
    { id: "Glute_Ham_Raise", fr: "Glute ham raise", type: "Base",
      etapes: ["Genoux sur le coussin, pieds bloqués.", "Descends le buste vers l'avant en gardant le corps droit.", "Remonte en tirant avec les ischios."],
      erreurs: ["Casser au niveau des hanches"] },
    { id: "Good_Morning", fr: "Good morning", type: "Base",
      etapes: ["Barre sur les trapèzes, genoux légèrement fléchis.", "Penche le buste en poussant les fesses en arrière, dos plat.", "Remonte en contractant fessiers et ischios."],
      erreurs: ["Charge trop lourde", "Dos rond"] }
  ]
},
{
  id: "fessiers", nom: "Fessiers & hanches", packs: ["glutes", "abductors", "adductors"],
  resume: "Le grand fessier est le muscle le plus puissant du corps. Moyen fessier, abducteurs et adducteurs stabilisent la hanche.",
  anatomie: "Grand fessier, moyen et petit fessier (sur le côté), adducteurs (intérieur de cuisse), abducteurs.",
  fonctions: ["Tendre la hanche (hip thrust, soulevé de terre)", "Écarter la jambe (abduction)", "Rapprocher la jambe (adduction)"],
  comment: [
    "Le hip thrust est le meilleur exercice pour contracter les fessiers ; squat et fentes profondes les travaillent en étirement.",
    "Pousse dans les talons et serre fort les fessiers en haut.",
    "Ajoute de l'abduction pour le moyen fessier, utile pour la stabilité des genoux."
  ],
  volume: "8 à 16 séries par semaine", reps: "8–15 reps", frequence: "2 fois par semaine",
  exos: [
    { id: "Barbell_Hip_Thrust", fr: "Hip thrust barre", type: "Base",
      etapes: ["Haut du dos appuyé sur un banc, barre (avec mousse) sur les hanches.", "Pieds à plat, tibias verticaux en haut.", "Pousse les hanches vers le haut en serrant les fessiers.", "Menton rentré, redescends contrôlé."],
      erreurs: ["Se cambrer au lieu de serrer les fessiers", "Pieds trop loin"] },
    { id: "Barbell_Deadlift", fr: "Soulevé de terre", type: "Base",
      etapes: ["Pieds largeur de hanches, barre au-dessus du milieu du pied.", "Prends la barre, tibias contre la barre, dos plat.", "Gaine fort, pousse le sol avec les jambes.", "Finis debout en serrant les fessiers, sans te pencher en arrière."],
      erreurs: ["Dos rond", "Barre loin des jambes", "Hanches qui montent avant les épaules"] },
    { id: "Barbell_Glute_Bridge", fr: "Pont fessier barre", type: "Base",
      etapes: ["Allongé au sol, barre sur les hanches.", "Pousse les hanches vers le haut.", "Serre les fessiers 1 seconde."],
      erreurs: ["Pousser avec le bas du dos"] },
    { id: "Glute_Kickback", fr: "Kickback fessier", type: "Isolation",
      etapes: ["À quatre pattes ou à la poulie.", "Pousse une jambe vers l'arrière et le haut.", "Ne cambre pas le bas du dos."],
      erreurs: ["Cambrer le dos"] },
    { id: "Thigh_Abductor", fr: "Machine abducteurs", type: "Isolation",
      etapes: ["Assis, coussins contre l'extérieur des genoux.", "Écarte les jambes.", "Reviens lentement."],
      erreurs: ["Aller trop vite"] },
    { id: "Thigh_Adductor", fr: "Machine adducteurs", type: "Isolation",
      etapes: ["Coussins contre l'intérieur des genoux.", "Rapproche les jambes.", "Contrôle le retour."],
      erreurs: ["Amplitude forcée au début"] }
  ]
},
{
  id: "mollets", nom: "Mollets", packs: ["calves"],
  resume: "Les mollets se travaillent jambe tendue (gastrocnémien) et genou plié (soléaire).",
  anatomie: "Gastrocnémien (les deux « boules » visibles) et soléaire en dessous.",
  fonctions: ["Monter sur la pointe des pieds"],
  comment: [
    "Fais des mollets debout (jambes tendues) et assis (genoux pliés).",
    "Grande amplitude : descends le talon bas, pause 1 à 2 secondes en bas, monte le plus haut possible.",
    "Évite de rebondir : le tendon d'Achille fait alors le travail."
  ],
  volume: "8 à 16 séries par semaine", reps: "10–20 reps", frequence: "2 à 4 fois par semaine",
  exos: [
    { id: "Standing_Calf_Raises", fr: "Mollets debout (machine)", type: "Isolation",
      etapes: ["Épaules sous les coussins, avant du pied sur la marche.", "Descends le talon au maximum.", "Monte le plus haut possible, pause en haut."],
      erreurs: ["Rebondir", "Plier les genoux"] },
    { id: "Seated_Calf_Raise", fr: "Mollets assis", type: "Isolation",
      etapes: ["Genoux sous le coussin, avant du pied sur la marche.", "Descends puis monte lentement."],
      erreurs: ["Amplitude courte"] },
    { id: "Calf_Press_On_The_Leg_Press_Machine", fr: "Mollets à la presse", type: "Isolation",
      etapes: ["Avant des pieds sur le bas du plateau, jambes tendues.", "Pousse avec la pointe des pieds."],
      erreurs: ["Pieds qui glissent : garde le contrôle"] },
    { id: "Donkey_Calf_Raises", fr: "Mollets à l'âne (donkey)", type: "Isolation",
      etapes: ["Buste penché, avant des pieds sur une marche.", "Monte et descends sur grande amplitude."],
      erreurs: ["Rebondir"] }
  ]
},
{
  id: "abdos", nom: "Abdominaux", packs: ["abdominals"],
  resume: "La sangle abdominale fléchit le tronc, le fait tourner et surtout le stabilise.",
  anatomie: "Grand droit (les « tablettes »), obliques externes et internes, transverse (en profondeur).",
  fonctions: ["Enrouler le buste (crunch)", "Lever le bassin (relevés de jambes)", "Tourner et résister à la rotation", "Gainer le tronc"],
  comment: [
    "Travaille-les comme un autre muscle : avec de la charge et une progression.",
    "Combine un enroulement du buste (crunch à la poulie), un relevé de jambes et un exercice de gainage.",
    "Les tablettes se voient avec un taux de graisse bas : l'alimentation compte autant que l'entraînement."
  ],
  volume: "6 à 12 séries par semaine", reps: "10–20 reps ou 30–60 s de gainage", frequence: "2 à 3 fois par semaine",
  exos: [
    { id: "Cable_Crunch", fr: "Crunch à la poulie", type: "Base",
      etapes: ["À genoux face à la poulie haute, corde derrière la tête.", "Enroule le buste en rapprochant les côtes du bassin.", "Les hanches ne bougent pas.", "Remonte lentement."],
      erreurs: ["Tirer avec les bras", "S'asseoir sur les talons"] },
    { id: "Hanging_Leg_Raise", fr: "Relevés de jambes suspendu", type: "Base",
      etapes: ["Suspendu à la barre.", "Lève les jambes en enroulant le bassin vers le haut.", "Redescends sans te balancer."],
      erreurs: ["Se balancer", "Lever seulement les cuisses sans enrouler le bassin"] },
    { id: "Plank", fr: "Planche (gainage)", type: "Gainage",
      etapes: ["Sur les avant-bras, corps droit de la tête aux talons.", "Serre fessiers et abdos.", "Respire normalement."],
      erreurs: ["Bassin trop haut ou trop bas"] },
    { id: "Ab_Roller", fr: "Roue abdominale", type: "Base",
      etapes: ["À genoux, mains sur la roue.", "Roule vers l'avant en gardant le dos plat.", "Reviens en contractant les abdos."],
      erreurs: ["Cambrer le bas du dos"] },
    { id: "Crunches", fr: "Crunch au sol", type: "Isolation",
      etapes: ["Allongé, genoux pliés.", "Décolle les épaules en enroulant le haut du dos.", "Redescends lentement."],
      erreurs: ["Tirer sur la nuque"] },
    { id: "Russian_Twist", fr: "Russian twist", type: "Obliques",
      etapes: ["Assis, buste incliné en arrière, pieds décollés.", "Tourne le buste de gauche à droite."],
      erreurs: ["Bouger seulement les bras"] },
    { id: "Pallof_Press", fr: "Pallof press", type: "Gainage",
      etapes: ["De profil à la poulie, poignée contre la poitrine.", "Tends les bras devant toi sans laisser le buste tourner.", "Reviens lentement."],
      erreurs: ["Laisser la poulie faire tourner le corps"] }
  ]
},
{
  id: "trapezes", nom: "Trapèzes", packs: ["traps"],
  resume: "Les trapèzes montent les épaules et stabilisent les omoplates.",
  anatomie: "Trapèze supérieur (cou), moyen et inférieur (milieu du dos).",
  fonctions: ["Hausser les épaules", "Rapprocher et abaisser les omoplates"],
  comment: [
    "Ils travaillent déjà avec le soulevé de terre et les rowings.",
    "Pour les trapèzes supérieurs : shrugs lourds avec une pause en haut.",
    "Ne fais pas rouler les épaules : monte et descends en ligne droite."
  ],
  volume: "6 à 12 séries par semaine", reps: "10–15 reps", frequence: "1 à 2 fois par semaine",
  exos: [
    { id: "Barbell_Shrug", fr: "Shrug barre", type: "Isolation",
      etapes: ["Barre devant les cuisses, bras tendus.", "Monte les épaules vers les oreilles.", "Pause 1 seconde, redescends."],
      erreurs: ["Rouler les épaules", "Plier les bras"] },
    { id: "Dumbbell_Shrug", fr: "Shrug haltères", type: "Isolation",
      etapes: ["Haltères le long du corps.", "Monte les épaules droit vers le haut.", "Redescends lentement."],
      erreurs: ["Amplitude courte"] },
    { id: "Upright_Cable_Row", fr: "Tirage menton à la poulie", type: "Base",
      etapes: ["Barre à la poulie basse, prise largeur d'épaules.", "Tire vers le bas de la poitrine en menant avec les coudes.", "Ne monte pas les coudes plus haut que les épaules."],
      erreurs: ["Prise trop serrée (épaules)"] }
  ]
},
{
  id: "lombaires", nom: "Lombaires", packs: ["lower back"],
  resume: "Les érecteurs du rachis tiennent le dos droit pendant tous les gros mouvements.",
  anatomie: "Muscles érecteurs du rachis, le long de la colonne.",
  fonctions: ["Redresser le buste", "Garder le dos plat sous charge"],
  comment: [
    "Squat, soulevé de terre et rowing les sollicitent déjà fortement.",
    "Ajoute des extensions lombaires contrôlées pour les renforcer.",
    "Ne force jamais en douleur dans le bas du dos."
  ],
  volume: "Surtout indirect, plus 3 à 6 séries directes", reps: "10–15 reps", frequence: "1 à 2 fois par semaine",
  exos: [
    { id: "Hyperextensions_Back_Extensions", fr: "Extensions lombaires (banc à lombaires)", type: "Isolation",
      etapes: ["Hanches sur le coussin, pieds bloqués.", "Descends le buste, dos plat.", "Remonte jusqu'à l'alignement du corps, pas plus."],
      erreurs: ["Se cambrer fort en haut", "Aller trop vite"] },
    { id: "Rack_Pulls", fr: "Rack pull (soulevé partiel)", type: "Base",
      etapes: ["Barre posée sur les sécurités à hauteur des genoux.", "Dos plat, tire jusqu'à être debout.", "Repose contrôlé."],
      erreurs: ["Se pencher en arrière en haut"] }
  ]
},
{
  id: "avantbras", nom: "Avant-bras", packs: ["forearms"],
  resume: "Les avant-bras font la force de prise, utile sur tous les tirages.",
  anatomie: "Fléchisseurs (face interne), extenseurs (face externe), brachio-radial.",
  fonctions: ["Serrer (prise)", "Plier et tendre le poignet"],
  comment: [
    "Les tirages sans sangles et les marches du fermier travaillent déjà la prise.",
    "Ajoute des curls poignets en fin de séance, 2 à 3 séries.",
    "Le curl inversé développe le brachio-radial."
  ],
  volume: "4 à 10 séries par semaine", reps: "12–20 reps", frequence: "2 fois par semaine",
  exos: [
    { id: "Palms-Up_Barbell_Wrist_Curl_Over_A_Bench", fr: "Curl poignets (paumes vers le haut)", type: "Isolation",
      etapes: ["Avant-bras sur un banc, poignets dans le vide.", "Laisse descendre la barre vers les doigts.", "Remonte en pliant les poignets."],
      erreurs: ["Soulever les avant-bras"] },
    { id: "Palms-Down_Wrist_Curl_Over_A_Bench", fr: "Curl poignets inversé", type: "Isolation",
      etapes: ["Paumes vers le bas, avant-bras sur le banc.", "Monte le dos de la main vers le plafond."],
      erreurs: ["Charge trop lourde"] },
    { id: "Reverse_Barbell_Curl", fr: "Curl inversé barre", type: "Isolation",
      etapes: ["Prise en pronation (paumes vers le bas).", "Monte la barre en gardant les poignets droits."],
      erreurs: ["Poignets qui cassent"] },
    { id: "Wrist_Roller", fr: "Rouleau à poignets", type: "Isolation",
      etapes: ["Bras tendus devant toi.", "Enroule la corde en tournant les poignets, puis déroule lentement."],
      erreurs: ["Baisser les bras"] }
  ]
}
];
// Un identifiant seul dans `exos` reprend la technique écrite dans la fiche d'un autre muscle.
window.MUSCLES.forEach(m => { m.exos = m.exos.map(x => typeof x === "string" ? window.MUSCLES.flatMap(y => y.exos).find(y => y.id === x) : x); });

// « Haut du dos » est un groupe de l'app : la base range ces exercices dans trapèzes, épaules et milieu du dos.
// Il réunit tous les exercices de trapèzes et ceux de cette liste (rowings coudes ouverts, arrière d'épaule, rhomboïdes).
const HAUT_DOS = new Set(["Bent_Over_Two-Dumbbell_Row", "Bodyweight_Mid_Row", "Chest_Supported_Machine_Row", "Dumbbell_Incline_Row", "Incline_Bench_Pull", "Inverted_Row", "Inverted_Row_with_Straps", "Lying_Cambered_Barbell_Row", "Lying_T-Bar_Row", "Middle_Back_Shrug", "Rhomboids-SMR", "Suspended_Row", "Upper_Back_Stretch", "Wide-Grip_Seated_Cable_Row",
  "Back_Flyes_-_With_Bands", "Band_Pull_Apart", "Barbell_Rear_Delt_Row", "Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench", "Bent_Over_Low-Pulley_Side_Lateral", "Cable_Rear_Delt_Fly", "Cable_Rope_Rear-Delt_Rows", "Dumbbell_Lying_One-Arm_Rear_Lateral_Raise", "Dumbbell_Lying_Rear_Lateral_Raise", "Face_Pull", "Low_Pulley_Row_To_Neck", "Lying_Rear_Delt_Raise", "Reverse_Flyes", "Reverse_Flyes_With_External_Rotation", "Reverse_Machine_Flyes", "Seated_Bent-Over_Rear_Delt_Raise", "Sled_Reverse_Flye", "Suspended_Face_Pull"]);
// L'exercice e travaille-t-il surtout le muscle m ? À utiliser partout où l'on filtre par muscle.
window.viseMuscle = (e, m) => !!e && (e.p.includes(m) || (m === "upper back" && (e.p.includes("traps") || HAUT_DOS.has(e.id))));

// Splits : organisation de la semaine
window.SPLITS = [
{
  id: "fullbody", nom: "Full body", jours: 3, niveau: "Débutant",
  principe: "Tout le corps à chaque séance, 3 fois par semaine avec un jour de repos entre chaque.",
  pour: "Débutants, emplois du temps chargés, prise de force.",
  plus: ["Chaque muscle est travaillé 3 fois par semaine", "Idéal pour apprendre les mouvements de base", "Une séance ratée ne déséquilibre pas la semaine"],
  moins: ["Séances longues si on ajoute du volume", "Peu de place pour l'isolation"],
  semaine: ["Séance A", "Repos", "Séance B", "Repos", "Séance A", "Repos", "Repos"],
  seances: {
    "Séance A": [["Barbell_Squat","3×6–8"],["Barbell_Bench_Press_-_Medium_Grip","3×6–8"],["Bent_Over_Barbell_Row","3×8–10"],["Side_Lateral_Raise","3×12–15"],["Barbell_Curl","2×10–12"],["Plank","3×45 s"]],
    "Séance B": [["Romanian_Deadlift","3×8"],["Standing_Military_Press","3×6–8"],["Wide-Grip_Lat_Pulldown","3×8–10"],["Leg_Press","3×10–12"],["Triceps_Pushdown_-_Rope_Attachment","2×12"],["Hanging_Leg_Raise","3×10–15"]]
  }
},
{
  id: "halfbody", nom: "Haut / Bas (Upper / Lower)", jours: 4, niveau: "Débutant à intermédiaire",
  principe: "On alterne séance du haut du corps et séance du bas, 4 fois par semaine. Chaque muscle est travaillé 2 fois.",
  pour: "Le meilleur compromis pour progresser après 6 à 12 mois.",
  plus: ["Fréquence 2 par semaine, idéale pour l'hypertrophie", "Séances de durée raisonnable", "Facile à organiser"],
  moins: ["Séance du haut un peu chargée", "4 jours nécessaires"],
  semaine: ["Haut 1", "Bas 1", "Repos", "Haut 2", "Bas 2", "Repos", "Repos"],
  seances: {
    "Haut 1": [["Barbell_Bench_Press_-_Medium_Grip","4×6–8"],["Bent_Over_Barbell_Row","4×6–8"],["Seated_Dumbbell_Press","3×8–10"],["Wide-Grip_Lat_Pulldown","3×10"],["Barbell_Curl","3×10"],["Triceps_Pushdown_-_Rope_Attachment","3×12"]],
    "Bas 1": [["Barbell_Squat","4×6–8"],["Romanian_Deadlift","3×8–10"],["Leg_Press","3×10–12"],["Lying_Leg_Curls","3×12"],["Standing_Calf_Raises","4×12–15"],["Cable_Crunch","3×12–15"]],
    "Haut 2": [["Incline_Dumbbell_Press","4×8–10"],["Pullups","4×max"],["Seated_Cable_Rows","3×10–12"],["Cable_Seated_Lateral_Raise","4×12–15"],["Incline_Dumbbell_Curl","3×12"],["EZ-Bar_Skullcrusher","3×10–12"]],
    "Bas 2": [["Barbell_Deadlift","3×5"],["Hack_Squat","3×8–10"],["Split_Squat_with_Dumbbells","3×10/jambe"],["Seated_Leg_Curl","3×12"],["Seated_Calf_Raise","4×15"],["Hanging_Leg_Raise","3×12"]]
  }
},
{
  id: "ppl", nom: "Push / Pull / Legs ×2 (6 jours)", jours: 6, niveau: "Intermédiaire à avancé",
  principe: "Push = muscles qui poussent (pecs, épaules, triceps). Pull = muscles qui tirent (dos, biceps, arrière d'épaule). Legs = jambes. On enchaîne le cycle 2 fois dans la semaine : chaque muscle est travaillé 2 fois. (Version 3 jours possible : une seule fois Push, Pull, Legs.)",
  pour: "Pratiquants motivés qui peuvent venir souvent. Le format 6 jours est très efficace pour la masse.",
  plus: ["Logique : les muscles qui travaillent ensemble sont regroupés", "Beaucoup de volume par muscle", "Format 6 jours = fréquence 2"],
  moins: ["6 séances par semaine demandent une bonne récupération", "En 3 jours, chaque muscle n'est travaillé qu'une fois"],
  semaine: ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Repos"],
  seances: {
    "Push": [["Barbell_Bench_Press_-_Medium_Grip","4×6–8"],["Seated_Dumbbell_Press","3×8–10"],["Incline_Dumbbell_Press","3×10"],["Side_Lateral_Raise","4×12–15"],["Cable_Crossover","3×12–15"],["Triceps_Pushdown_-_Rope_Attachment","3×12"],["Cable_Rope_Overhead_Triceps_Extension","3×12"]],
    "Pull": [["Pullups","4×max"],["Bent_Over_Barbell_Row","4×6–8"],["Seated_Cable_Rows","3×10–12"],["Face_Pull","3×15"],["Barbell_Curl","3×10"],["Hammer_Curls","3×12"]],
    "Legs": [["Barbell_Squat","4×6–8"],["Romanian_Deadlift","3×8–10"],["Leg_Press","3×10–12"],["Leg_Extensions","3×12–15"],["Lying_Leg_Curls","3×12"],["Standing_Calf_Raises","4×12–15"]]
  }
},
{
  id: "pplul", nom: "PPL + Haut / Bas (5 jours)", jours: 5, niveau: "Intermédiaire",
  principe: "Trois jours Push, Pull, Legs, puis un jour de repos, puis un jour Haut du corps et un jour Bas du corps. Chaque muscle est travaillé 2 fois par semaine en seulement 5 séances.",
  pour: "Ceux qui ont 5 jours par semaine et veulent travailler chaque muscle 2 fois. Très populaire pour la prise de masse.",
  plus: ["Fréquence 2 par semaine avec 5 séances seulement", "Mélange volume (PPL) et séances plus lourdes (Haut/Bas)", "Un jour de repos au milieu pour récupérer"],
  moins: ["Les jambes et le haut ne reçoivent pas exactement le même volume", "Demande de la régularité sur 5 jours"],
  semaine: ["Push", "Pull", "Legs", "Repos", "Haut", "Bas", "Repos"],
  seances: {
    "Push": [["Barbell_Bench_Press_-_Medium_Grip","4×6–8"],["Seated_Dumbbell_Press","3×8–10"],["Incline_Dumbbell_Press","3×10"],["Side_Lateral_Raise","4×12–15"],["Triceps_Pushdown_-_Rope_Attachment","3×12"],["Cable_Rope_Overhead_Triceps_Extension","3×12"]],
    "Pull": [["Pullups","4×max"],["Bent_Over_Barbell_Row","4×6–8"],["Seated_Cable_Rows","3×10–12"],["Face_Pull","3×15"],["Barbell_Curl","3×10"],["Hammer_Curls","3×12"]],
    "Legs": [["Barbell_Squat","4×6–8"],["Romanian_Deadlift","3×8–10"],["Leg_Press","3×10–12"],["Lying_Leg_Curls","3×12"],["Standing_Calf_Raises","4×12–15"]],
    "Haut": [["Incline_Dumbbell_Press","4×8–10"],["Wide-Grip_Lat_Pulldown","4×8–10"],["Dumbbell_Bench_Press","3×10"],["One-Arm_Dumbbell_Row","3×10"],["Side_Lateral_Raise","3×15"],["Incline_Dumbbell_Curl","3×12"],["EZ-Bar_Skullcrusher","3×12"]],
    "Bas": [["Barbell_Deadlift","3×5"],["Hack_Squat","3×8–10"],["Split_Squat_with_Dumbbells","3×10/jambe"],["Seated_Leg_Curl","3×12"],["Seated_Calf_Raise","4×15"],["Hanging_Leg_Raise","3×12"]]
  }
},
{
  id: "arnold", nom: "Arnold split", jours: 6, niveau: "Avancé",
  principe: "Pecs + dos ensemble, épaules + bras ensemble, puis jambes. Répété 2 fois par semaine, rendu célèbre par Arnold Schwarzenegger.",
  pour: "Pratiquants avancés qui récupèrent bien et aiment les séances longues.",
  plus: ["Super-séries pecs/dos très efficaces", "Fréquence 2 par semaine", "Beaucoup de travail des bras"],
  moins: ["Très exigeant", "Séances longues", "Récupération difficile pour les épaules"],
  semaine: ["Pecs & dos", "Épaules & bras", "Jambes", "Pecs & dos", "Épaules & bras", "Jambes", "Repos"],
  seances: {
    "Pecs & dos": [["Barbell_Bench_Press_-_Medium_Grip","4×6–8"],["Pullups","4×max"],["Incline_Dumbbell_Press","3×8–10"],["Bent_Over_Barbell_Row","3×8–10"],["Butterfly","3×12"],["Straight-Arm_Pulldown","3×12"]],
    "Épaules & bras": [["Standing_Military_Press","4×6–8"],["Side_Lateral_Raise","4×12–15"],["Reverse_Machine_Flyes","3×15"],["Barbell_Curl","3×10"],["Close-Grip_Barbell_Bench_Press","3×8"],["Incline_Dumbbell_Curl","3×12"],["Triceps_Pushdown_-_Rope_Attachment","3×12"]],
    "Jambes": [["Barbell_Squat","4×6–8"],["Romanian_Deadlift","3×8"],["Leg_Press","3×12"],["Lying_Leg_Curls","3×12"],["Standing_Calf_Raises","5×15"],["Hanging_Leg_Raise","3×15"]]
  }
},
{
  id: "bro", nom: "Split classique (1 muscle par jour)", jours: 5, niveau: "Intermédiaire",
  principe: "Un ou deux muscles par séance, chacun travaillé une fois par semaine avec beaucoup de volume. Le « bro split » des salles de musculation.",
  pour: "Ceux qui aiment se concentrer sur un muscle et avoir de grosses séances. Moins optimal pour la fréquence.",
  plus: ["Séances courtes et ciblées", "Grosse congestion", "Récupération longue par muscle"],
  moins: ["Chaque muscle n'est travaillé qu'une fois par semaine", "Une séance ratée = muscle oublié pour la semaine"],
  semaine: ["Pecs", "Dos", "Épaules", "Jambes", "Bras", "Repos", "Repos"],
  seances: {
    "Pecs": [["Barbell_Bench_Press_-_Medium_Grip","4×6–8"],["Incline_Dumbbell_Press","4×8–10"],["Dips_-_Chest_Version","3×10"],["Cable_Crossover","3×12–15"],["Butterfly","3×12"]],
    "Dos": [["Pullups","4×max"],["Bent_Over_Barbell_Row","4×6–8"],["Wide-Grip_Lat_Pulldown","3×10"],["One-Arm_Dumbbell_Row","3×10"],["Straight-Arm_Pulldown","3×12"]],
    "Épaules": [["Standing_Military_Press","4×6–8"],["Arnold_Dumbbell_Press","3×10"],["Side_Lateral_Raise","5×12–15"],["Face_Pull","3×15"],["Barbell_Shrug","3×12"]],
    "Jambes": [["Barbell_Squat","4×6–8"],["Leg_Press","4×10–12"],["Romanian_Deadlift","3×8–10"],["Leg_Extensions","3×15"],["Lying_Leg_Curls","3×12"],["Standing_Calf_Raises","4×15"]],
    "Bras": [["Close-Grip_Barbell_Bench_Press","3×8"],["Barbell_Curl","4×10"],["EZ-Bar_Skullcrusher","3×10"],["Incline_Dumbbell_Curl","3×12"],["Triceps_Pushdown_-_Rope_Attachment","3×12"],["Hammer_Curls","3×12"]]
  }
}
];

window.CONSEILS = [
  ["Surcharge progressive", "Pour progresser, il faut faire un peu plus que la dernière fois : une répétition de plus, ou un peu plus de charge. L'app te montre ta dernière performance sur chaque exercice pour t'aider."],
  ["Proche de l'échec", "Arrête la plupart des séries à 1 à 3 répétitions de l'échec (tu aurais pu en faire 1 à 3 de plus). C'est là que se fait le travail utile."],
  ["Repos entre les séries", "2 à 3 minutes sur les gros exercices de base, 1 à 2 minutes sur l'isolation."],
  ["Échauffement", "5 minutes de cardio léger, puis 2 à 4 séries de montée en charge sur le premier exercice."],
  ["Récupération", "Dors 7 à 9 heures. Mange environ 1,6 à 2,2 g de protéines par kg de poids de corps par jour."],
  ["Technique d'abord", "Une charge plus légère bien exécutée fait plus de muscle et moins de blessures qu'une charge lourde mal faite."]
];

// Objectifs : conseils selon le but choisi
window.OBJECTIFS = {
  masse: { nom: "Prendre du muscle", court: "Prise de masse",
    conseils: [
      "Mange un peu plus que tes besoins : environ 200 à 300 kcal de plus par jour.",
      "Vise une prise de 0,25 à 0,5 % de ton poids par semaine (environ 1 à 2 kg par mois au début). Plus vite, c'est surtout du gras.",
      "Protéines : 1,6 à 2,2 g par kg de poids de corps par jour, réparties sur 3 à 5 repas.",
      "Entraîne chaque muscle 2 fois par semaine, 10 à 20 séries par muscle et par semaine.",
      "Cherche à battre tes performances : une rep ou un peu de charge en plus que la dernière fois."
    ]},
  perte: { nom: "Perdre du poids", court: "Perte de poids",
    conseils: [
      "Mange un peu moins que tes besoins : un déficit de 300 à 500 kcal par jour.",
      "Vise une perte de 0,5 à 1 % de ton poids par semaine pour garder ton muscle.",
      "Garde la musculation lourde : c'est elle qui protège tes muscles pendant la perte de poids.",
      "Protéines élevées : environ 2 g par kg de poids de corps par jour, elles calment aussi la faim.",
      "Marche 8 000 à 10 000 pas par jour et ajoute 2 à 3 séances de cardio de 20 à 30 minutes (vélo, rameur, marche inclinée).",
      "Pèse-toi plusieurs fois par semaine le matin à jeun et regarde la moyenne, pas un seul chiffre."
    ]},
  force: { nom: "Devenir plus fort", court: "Force",
    conseils: [
      "Base ton programme sur les gros mouvements : squat, développé couché, soulevé de terre, développé militaire, tractions.",
      "Travaille surtout entre 3 et 6 répétitions sur ces mouvements, avec 3 à 5 minutes de repos.",
      "Ajoute un peu de charge chaque semaine tant que la technique reste propre.",
      "Mange à ta faim, avec assez de protéines (1,6 à 2,2 g par kg)."
    ]},
  recomp: { nom: "Recomposition corporelle", court: "Recomposition",
    conseils: [
      "La recomposition, c'est prendre du muscle et perdre du gras en même temps. Elle marche surtout si tu débutes, si tu reprends après une pause ou si tu as du gras à perdre.",
      "Mange autour de tes besoins, ou un peu en dessous : 0 à 200 kcal de moins par jour.",
      "Protéines élevées : 1,8 à 2,2 g par kg de poids de corps par jour.",
      "Garde des séances de musculation lourdes et cherche à progresser : c'est le signe que tu prends du muscle.",
      "La balance bouge peu : regarde plutôt ton tour de taille, tes photos et tes charges, une fois par mois."
    ]},
  endurance: { nom: "Gagner en endurance", court: "Endurance",
    conseils: [
      "Travaille avec des séries longues : 12 à 20 répétitions, avec 45 à 60 secondes de repos.",
      "Les supersets et les circuits font gagner du temps et gardent le cœur actif.",
      "Garde un exercice lourd par séance pour conserver ta force.",
      "Ajoute 2 à 3 séances de cardio par semaine, surtout à une allure où tu peux encore parler.",
      "Mange assez de glucides autour de tes séances et bois régulièrement."
    ]},
  forme: { nom: "Être en forme", court: "Forme et santé",
    conseils: [
      "2 à 3 séances full body par semaine suffisent pour de très bons résultats.",
      "Ajoute 150 minutes d'activité modérée par semaine (marche rapide, vélo).",
      "Mange équilibré, avec des protéines à chaque repas.",
      "Dors 7 à 9 heures : c'est là que le corps récupère."
    ]}
};

// Groupes d'alternatives : chaque groupe = une cible, plusieurs façons de la travailler
// (poids libres, machines, poulies, poids du corps). Le premier sert d'exemple.
window.ALTS = [
  ["Haut des pecs", ["Incline_Dumbbell_Press","Barbell_Incline_Bench_Press_-_Medium_Grip","Leverage_Incline_Chest_Press","Smith_Machine_Incline_Bench_Press","Incline_Cable_Chest_Press"]],
  ["Milieu des pecs", ["Barbell_Bench_Press_-_Medium_Grip","Dumbbell_Bench_Press","Leverage_Chest_Press","Machine_Bench_Press","Smith_Machine_Bench_Press","Cable_Chest_Press","Pushups"]],
  ["Bas des pecs", ["Dips_-_Chest_Version","Decline_Barbell_Bench_Press","Decline_Dumbbell_Bench_Press","Leverage_Decline_Chest_Press"]],
  ["Pecs en isolation (écarté)", ["Butterfly","Cable_Crossover","Dumbbell_Flyes","Flat_Bench_Cable_Flyes","Incline_Cable_Flye","Low_Cable_Crossover","Incline_Dumbbell_Flyes"]],
  ["Épaules : développé", ["Seated_Dumbbell_Press","Standing_Military_Press","Machine_Shoulder_Military_Press","Leverage_Shoulder_Press","Smith_Machine_Overhead_Shoulder_Press","Seated_Cable_Shoulder_Press","Arnold_Dumbbell_Press"]],
  ["Épaules : côté (largeur)", ["Side_Lateral_Raise","Cable_Seated_Lateral_Raise","Seated_Side_Lateral_Raise","Standing_Low-Pulley_Deltoid_Raise","Lying_One-Arm_Lateral_Raise"]],
  ["Arrière d'épaule", ["Reverse_Machine_Flyes","Face_Pull","Reverse_Flyes","Cable_Rear_Delt_Fly","Seated_Bent-Over_Rear_Delt_Raise","Suspended_Face_Pull"]],
  ["Dos : largeur (tirage vertical)", ["Wide-Grip_Lat_Pulldown","Pullups","Chin-Up","Close-Grip_Front_Lat_Pulldown","V-Bar_Pulldown","Underhand_Cable_Pulldowns","One_Arm_Lat_Pulldown","Band_Assisted_Pull-Up"]],
  ["Dos : épaisseur (rowing)", ["Seated_Cable_Rows","Bent_Over_Barbell_Row","One-Arm_Dumbbell_Row","T-Bar_Row_with_Handle","Leverage_High_Row","Leverage_Iso_Row","Lying_T-Bar_Row","Seated_One-arm_Cable_Pulley_Rows","Smith_Machine_Bent_Over_Row","Wide-Grip_Seated_Cable_Row","Chest_Supported_Machine_Row"]],
  ["Dos : grand dorsal en isolation", ["Straight-Arm_Pulldown","Rope_Straight-Arm_Pulldown","Bent-Arm_Dumbbell_Pullover"]],
  ["Biceps", ["Barbell_Curl","EZ-Bar_Curl","Dumbbell_Alternate_Bicep_Curl","Machine_Bicep_Curl","Standing_Biceps_Cable_Curl","Preacher_Curl","Machine_Preacher_Curls","Cable_Preacher_Curl","Concentration_Curls"]],
  ["Biceps en étirement", ["Incline_Dumbbell_Curl","Overhead_Cable_Curl"]],
  ["Biceps et avant-bras (marteau)", ["Hammer_Curls","Cable_Hammer_Curls_-_Rope_Attachment","Alternate_Hammer_Curl","Cross_Body_Hammer_Curl"]],
  ["Triceps à la poulie", ["Triceps_Pushdown_-_Rope_Attachment","Triceps_Pushdown","Triceps_Pushdown_-_V-Bar_Attachment","Reverse_Grip_Triceps_Pushdown","Machine_Triceps_Extension"]],
  ["Triceps chef long (bras en haut)", ["Cable_Rope_Overhead_Triceps_Extension","EZ-Bar_Skullcrusher","Standing_Dumbbell_Triceps_Extension","Triceps_Overhead_Extension_with_Rope"]],
  ["Triceps lourd", ["Close-Grip_Barbell_Bench_Press","Dips_-_Triceps_Version","Dip_Machine","Smith_Machine_Close-Grip_Bench_Press","Bench_Dips"]],
  ["Quadriceps : squat", ["Barbell_Squat","Smith_Machine_Squat","Front_Barbell_Squat","Goblet_Squat"]],
  ["Quadriceps : machine", ["Leg_Press","Hack_Squat","Lying_Machine_Squat","Smith_Machine_Leg_Press","Narrow_Stance_Leg_Press"]],
  ["Jambes : unilatéral (fentes)", ["Split_Squat_with_Dumbbells","Dumbbell_Lunges","Barbell_Walking_Lunge","Smith_Single-Leg_Split_Squat","Dumbbell_Step_Ups"]],
  ["Quadriceps en isolation", ["Leg_Extensions","Single-Leg_Leg_Extension"]],
  ["Ischios : charnière de hanche", ["Romanian_Deadlift","Stiff-Legged_Dumbbell_Deadlift","Smith_Machine_Stiff-Legged_Deadlift","Good_Morning","Hyperextensions_Back_Extensions"]],
  ["Ischios : leg curl", ["Lying_Leg_Curls","Seated_Leg_Curl","Standing_Leg_Curl","Ball_Leg_Curl","Glute_Ham_Raise"]],
  ["Soulevé de terre", ["Barbell_Deadlift","Trap_Bar_Deadlift","Sumo_Deadlift","Rack_Pulls"]],
  ["Mollets", ["Standing_Calf_Raises","Seated_Calf_Raise","Calf_Press_On_The_Leg_Press_Machine","Smith_Machine_Calf_Raise","Standing_Dumbbell_Calf_Raise","Donkey_Calf_Raises"]],
  ["Abdominaux", ["Cable_Crunch","Ab_Crunch_Machine","Hanging_Leg_Raise","Knee_Hip_Raise_On_Parallel_Bars","Ab_Roller","Crunches"]],
  ["Gainage", ["Plank","Pallof_Press"]],
  ["Fessiers", ["Barbell_Hip_Thrust","Barbell_Glute_Bridge","Glute_Kickback","One-Legged_Cable_Kickback"]],
  ["Trapèzes", ["Barbell_Shrug","Dumbbell_Shrug","Leverage_Shrug","Cable_Shrugs","Smith_Machine_Shrug","Smith_Machine_Behind_the_Back_Shrug"]]
];

// Noms français des alternatives qui n'ont pas de fiche détaillée
window.FRX = {
  "Leverage_Incline_Chest_Press":"Presse pectorale inclinée (machine)","Smith_Machine_Incline_Bench_Press":"Développé incliné à la Smith machine","Incline_Cable_Chest_Press":"Développé incliné à la poulie",
  "Leverage_Chest_Press":"Presse pectorale (machine)","Machine_Bench_Press":"Développé couché à la machine","Smith_Machine_Bench_Press":"Développé couché à la Smith machine","Cable_Chest_Press":"Développé à la poulie (debout)",
  "Decline_Barbell_Bench_Press":"Développé décliné barre","Decline_Dumbbell_Bench_Press":"Développé décliné haltères","Leverage_Decline_Chest_Press":"Presse pectorale déclinée (machine)",
  "Butterfly":"Butterfly / pec deck (machine)","Flat_Bench_Cable_Flyes":"Écarté couché à la poulie","Incline_Cable_Flye":"Écarté incliné à la poulie","Low_Cable_Crossover":"Vis-à-vis poulie basse (haut des pecs)","Incline_Dumbbell_Flyes":"Écarté incliné haltères",
  "Machine_Shoulder_Military_Press":"Développé épaules à la machine","Leverage_Shoulder_Press":"Presse épaules (machine guidée)","Smith_Machine_Overhead_Shoulder_Press":"Développé épaules à la Smith machine","Seated_Cable_Shoulder_Press":"Développé épaules à la poulie",
  "Seated_Side_Lateral_Raise":"Élévations latérales assis","Standing_Low-Pulley_Deltoid_Raise":"Élévation latérale poulie basse (un bras)","Lying_One-Arm_Lateral_Raise":"Élévation latérale allongé sur le côté",
  "Cable_Rear_Delt_Fly":"Oiseau à la poulie (vis-à-vis inversé)","Seated_Bent-Over_Rear_Delt_Raise":"Oiseau assis haltères",
  "Close-Grip_Front_Lat_Pulldown":"Tirage poitrine prise serrée","V-Bar_Pulldown":"Tirage vertical poignée triangle","Underhand_Cable_Pulldowns":"Tirage vertical supination","One_Arm_Lat_Pulldown":"Tirage vertical un bras","Band_Assisted_Pull-Up":"Tractions assistées (élastique)",
  "Leverage_High_Row":"Rowing haut à la machine","Leverage_Iso_Row":"Rowing à la machine (unilatéral)","Lying_T-Bar_Row":"Rowing T-bar poitrine appuyée (machine)","Seated_One-arm_Cable_Pulley_Rows":"Tirage horizontal un bras (poulie)","Smith_Machine_Bent_Over_Row":"Rowing à la Smith machine",
  "Rope_Straight-Arm_Pulldown":"Pull-over poulie à la corde","Bent-Arm_Dumbbell_Pullover":"Pull-over haltère",
  "Machine_Bicep_Curl":"Curl biceps à la machine","Standing_Biceps_Cable_Curl":"Curl biceps à la poulie","Machine_Preacher_Curls":"Curl pupitre à la machine","Cable_Preacher_Curl":"Curl pupitre à la poulie","Overhead_Cable_Curl":"Curl poulie haute (bras en croix)",
  "Cable_Hammer_Curls_-_Rope_Attachment":"Curl marteau à la poulie (corde)","Alternate_Hammer_Curl":"Curl marteau alterné","Cross_Body_Hammer_Curl":"Curl marteau croisé",
  "Triceps_Pushdown_-_V-Bar_Attachment":"Extension poulie haute (barre en V)","Reverse_Grip_Triceps_Pushdown":"Extension poulie haute prise inversée","Machine_Triceps_Extension":"Extension triceps à la machine","Triceps_Overhead_Extension_with_Rope":"Extension nuque corde (poulie basse)",
  "Dip_Machine":"Dips à la machine","Smith_Machine_Close-Grip_Bench_Press":"Développé serré à la Smith machine","Bench_Dips":"Dips entre deux bancs",
  "Smith_Machine_Squat":"Squat à la Smith machine","Lying_Machine_Squat":"Squat machine (pendulum)","Smith_Machine_Leg_Press":"Presse à la Smith machine","Narrow_Stance_Leg_Press":"Presse à cuisses pieds serrés",
  "Barbell_Walking_Lunge":"Fentes marchées barre","Smith_Single-Leg_Split_Squat":"Split squat à la Smith machine","Dumbbell_Step_Ups":"Montées sur banc haltères","Single-Leg_Leg_Extension":"Leg extension unilatéral",
  "Smith_Machine_Stiff-Legged_Deadlift":"Soulevé jambes tendues à la Smith machine","Standing_Leg_Curl":"Leg curl debout (unilatéral)","Ball_Leg_Curl":"Leg curl sur swiss ball",
  "Trap_Bar_Deadlift":"Soulevé de terre trap bar","Sumo_Deadlift":"Soulevé de terre sumo","Smith_Machine_Calf_Raise":"Mollets à la Smith machine","Standing_Dumbbell_Calf_Raise":"Mollets debout haltère",
  "Ab_Crunch_Machine":"Crunch à la machine","Knee_Hip_Raise_On_Parallel_Bars":"Relevés de genoux à la chaise romaine","One-Legged_Cable_Kickback":"Kickback fessier à la poulie",
  "Leverage_Shrug":"Shrug à la machine","Cable_Shrugs":"Shrug à la poulie","Smith_Machine_Behind_the_Back_Shrug":"Shrug à la Smith machine","Smith_Machine_Shrug":"Shrug à la Smith machine, barre devant","Suspended_Face_Pull":"Face pull aux sangles"
};

// Guide d'utilisation de l'application (étape par étape)
window.GUIDE = [
  ["Définis ton objectif", "Sur l'Accueil, appuie sur « Définir mon objectif ». Choisis ton but (prendre du muscle, perdre du poids, force ou forme), ton poids actuel, ton poids visé, ton nombre de séances par semaine et ton niveau. L'app te propose alors le programme qui te correspond et des conseils adaptés.", "accueil"],
  ["Choisis ton programme", "Dans Splits, l'encadré « Trouve ton programme » te conseille un split selon tes jours et ton niveau. Appuie sur « Suivre ce programme » : l'Accueil t'affichera chaque jour la prochaine séance à faire, et le calendrier tes jours prévus.", "splits"],
  ["Choisis tes exercices", "Chaque exercice d'un programme a une cible (Haut des pecs, Dos largeur…). Touche-le pour voir les alternatives : barre, haltères, machine, poulie ou poids du corps. L'app retient ton choix pour les prochaines fois.", "splits"],
  ["Ou crée ta propre séance", "Dans Séance, appuie sur « + Créer mon programme ». Donne-lui un nom, ajoute tes exercices, écris la charge et les reps de chaque série et range-les avec la flèche ↑. Ton programme apparaît ensuite dans « Mes programmes ».", "seance"],
  ["Modifie tes séances sans les lancer", "Dans Séance ou sur l'Accueil, appuie sur « Modifier » à côté d'une séance. Change les exercices, les séries, les charges et les reps, puis « Enregistrer » : c'est ta séance par défaut. Elle se met ensuite à jour avec ce que tu fais à la salle. Tu peux aussi supprimer une séance de ton split, ou en ajouter une avec « + Ajouter une séance » et la nommer comme tu veux.", "seance"],
  ["Demande au coach", "Touche la bulle en haut de l'écran et écris ta demande avec tes mots, ou dicte-la avec le micro du clavier : « pecs et triceps en 45 min », « développé incliné, écarté poulie et dips », « jambes sans squat ». Le coach prépare la séance, tu la modifies puis tu la démarres ou tu l'enregistres. Il répond aussi à tes questions de musculation.", "coach"],
  ["Lance ta séance à la salle", "Appuie sur « Démarrer » (depuis l'Accueil, Splits ou Mes programmes). Pour chaque série, écris la charge et les reps, puis appuie sur ✓. Les chiffres en gris sont ceux de ta dernière fois : essaie de faire un peu mieux. Le chrono démarre à ta première série validée.", "seance"],
  ["Pendant la séance", "Après chaque série validée, un minuteur de repos se lance (tu peux le passer ou changer sa durée en bas de la page). « + Série » ajoute une série, « Changer d'exercice » remplace un exercice si la machine est prise, « + Ajouter un exercice » en ajoute un. Pour les exos au poids du corps (tractions, dips), note seulement les reps, et un lest si tu en mets un.", "seance"],
  ["Termine et enregistre", "Appuie sur « Terminer et enregistrer ». L'app t'affiche la durée, le volume soulevé et tes nouveaux records. Seules les séries validées avec ✓ sont enregistrées.", "seance"],
  ["Équilibre tes muscles et récupère", "Dans Progrès, « Volume par muscle » compare tes séries de la semaine au volume conseillé et te signale les muscles oubliés. Après plusieurs semaines d'affilée, l'app te conseille une semaine de décharge, plus légère, pour récupérer. Tu règles sa fréquence dans Paramètres.", "progres"],
  ["Récupère bien", "Sur l'Accueil, ouvre Récupération et bien-être. Jour : note ton sommeil, ta fatigue, ton eau et tes repos. Douleurs : suis ce qui te gêne. Routines : échauffements, mobilité, étirements et retour au calme, guidés avec un minuteur.", "recup"],
  ["Ajoute tes propres exercices", "Dans Exercices, appuie sur « + Créer mon exercice » : nom, muscle, matériel, notes et photo si tu veux. Il se suit ensuite comme les autres.", "exercices"],
  ["Suis tes progrès", "Dans Progrès : tes records par exercice, un graphique de progression pour chaque exo, le nombre de séances par semaine, ton poids de corps et l'historique complet. Depuis l'historique, tu peux refaire une séance ou l'enregistrer comme programme.", "progres"],
  ["Garde le rythme", "Sur l'Accueil, touche la carte de ta série : objectifs de la semaine, défis du mois, badges, objectifs perso et rappels. Les jours de repos comptent dans la série.", "motivation"],
  ["Apprends la technique", "Exercices : près de 900 exercices avec photos, filtrables par muscle et par matériel. Muscles : pour chaque muscle, comment il fonctionne, comment le travailler et la technique pas à pas des meilleurs exercices, avec les erreurs à éviter.", "muscles"],
  ["Bon à savoir", "Tes données sont enregistrées sur ton compte et sur ton téléphone. Pour l'avoir comme une app sur iPhone : ouvre le lien dans Safari, appuie sur Partager puis « Sur l'écran d'accueil ».", "accueil"]
];

// Échauffement : routine conseillée (≈ 10 min) + exercices
window.ECHAUF = {
  intro: "Un bon échauffement prend 8 à 12 minutes. Il fait monter la température du corps, prépare les articulations et réduit le risque de blessure. Fais les 4 étapes dans l'ordre, avant chaque séance.",
  blocs: [
    ["1. Cardio léger", "5 min", "Rythme facile : tu dois pouvoir parler. Le but est de transpirer légèrement, pas de te fatiguer.", ["Rowing_Stationary", "Bicycling_Stationary", "Elliptical_Trainer", "Jogging_Treadmill", "Stairmaster", "Rope_Jumping"]],
    ["2. Mobilité articulaire", "2–3 min", "10 rotations dans chaque sens, en insistant sur les articulations que tu vas travailler aujourd'hui.", ["Arm_Circles", "Shoulder_Circles", "Elbow_Circles", "Hip_Circles_prone", "Knee_Circles", "Ankle_Circles", "Cat_Stretch", "Inchworm", "Front_Leg_Raises"]],
    ["3. Activation", "2–3 min", "1 à 2 séries de 10 à 15 reps, sans charge ou avec un élastique. Haut du corps : coiffe des rotateurs et arrière d'épaule. Bas du corps : fessiers et gainage.", ["Band_Pull_Apart", "External_Rotation_with_Band", "Face_Pull", "Monster_Walk", "Butt_Lift_Bridge", "Bodyweight_Squat", "Bodyweight_Walking_Lunge", "Plank", "Dead_Bug"]],
    ["4. Séries d'approche", "3 séries", "Sur ton premier exercice : 10 reps à 50 % de ta charge de travail, puis 5 reps à 70 %, puis 2 reps à 85 %. Ces séries ne comptent pas dans ta séance.", []]
  ],
  noms: {
    Rowing_Stationary: "Rameur", Bicycling_Stationary: "Vélo d'appartement", Elliptical_Trainer: "Vélo elliptique", Jogging_Treadmill: "Tapis de course", Stairmaster: "Simulateur d'escalier", Rope_Jumping: "Corde à sauter",
    Arm_Circles: "Moulinets de bras", Shoulder_Circles: "Rotations d'épaules", Elbow_Circles: "Rotations des coudes", Hip_Circles_prone: "Rotations de hanches (à quatre pattes)", Knee_Circles: "Rotations des genoux", Ankle_Circles: "Rotations des chevilles", Cat_Stretch: "Dos rond / dos creux (chat)", Inchworm: "Chenille (inchworm)", Front_Leg_Raises: "Balancés de jambe avant",
    Band_Pull_Apart: "Écartés à l'élastique", External_Rotation_with_Band: "Rotation externe à l'élastique", Monster_Walk: "Marche latérale à l'élastique", Butt_Lift_Bridge: "Pont fessier", Bodyweight_Squat: "Squat au poids du corps", Bodyweight_Walking_Lunge: "Fentes marchées au poids du corps", Dead_Bug: "Dead bug"
  }
};
Object.assign(window.FRX, window.ECHAUF.noms);
