// Exercices dont les deux photos sont rangées à l'envers dans les packs (img/*.json) : l'app les remet dans l'ordre départ, arrivée.
// La correction est faite ici et pas dans les packs, car ceux-ci restent en cache sur les téléphones.
// Règle : le départ est la position avant l'effort (charge en bas, muscle étiré), l'arrivée est la fin de l'effort.
// Exception : squats, presses à cuisses, soulevés jambes tendues, pompes et dips partent debout ou membres tendus.
window.PHOTOS_INVERSEES = new Set([
  // Pectoraux : développés, écartés et pull-overs, de l'étirement (barre à la poitrine, bras ouverts) à la fin de la poussée
  "Alternating_Floor_Press", "Barbell_Bench_Press_-_Medium_Grip", "Barbell_Guillotine_Bench_Press", "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "Bent-Arm_Dumbbell_Pullover", "Butterfly", "Decline_Dumbbell_Flyes", "Decline_Smith_Press",
  "Dumbbell_Bench_Press_with_Neutral_Grip", "Dumbbell_Flyes", "Incline_Dumbbell_Bench_With_Palms_Facing_In", "Incline_Dumbbell_Flyes",
  "Straight-Arm_Dumbbell_Pullover", "Wide-Grip_Barbell_Bench_Press", "Wide-Grip_Decline_Barbell_Bench_Press", "Wide-Grip_Decline_Barbell_Pullover",
  // Triceps et développés serrés ou au sol
  "Bench_Press_-_Powerlifting", "Bench_Press_with_Chains", "Board_Press", "Cable_One_Arm_Tricep_Extension",
  "Close-Grip_Dumbbell_Press", "Close-Grip_EZ-Bar_Press", "Decline_Close-Grip_Bench_To_Skull_Crusher", "Decline_Dumbbell_Triceps_Extension",
  "Decline_EZ_Bar_Triceps_Extension", "Dumbbell_Floor_Press", "EZ-Bar_Skullcrusher", "Floor_Press",
  "Floor_Press_with_Chains", "JM_Press", "Lying_Close-Grip_Barbell_Triceps_Press_To_Chin", "Lying_Triceps_Press",
  "One_Arm_Pronated_Dumbbell_Triceps_Extension", "Reverse_Band_Bench_Press", "Standing_Dumbbell_Triceps_Extension", "Standing_One-Arm_Dumbbell_Triceps_Extension",
  "Tricep_Dumbbell_Kickback",
  // Épaules et trapèzes
  "Barbell_Shoulder_Press", "Dumbbell_One-Arm_Upright_Row", "Iron_Cross", "Kettlebell_Pirate_Ships",
  "Lying_Rear_Delt_Raise", "Seated_Dumbbell_Press", "Standing_Dumbbell_Upright_Row", "Standing_Low-Pulley_Deltoid_Raise",
  "Standing_Palms-In_Dumbbell_Press", "Upright_Barbell_Row", "Upright_Cable_Row",
  // Dos et biceps, du bras tendu à la contraction
  "Chair_Lower_Back_Stretch", "Dumbbell_Prone_Incline_Curl", "Lying_Supine_Dumbbell_Curl", "Reverse_Cable_Curl",
  "V-Bar_Pulldown", "V-Bar_Pullup", "Wide-Grip_Pulldown_Behind_The_Neck",
  // Abdominaux
  "Cable_Reverse_Crunch", "Elbow_to_Knee", "Flat_Bench_Leg_Pull-In", "Seated_Leg_Tucks",
  // Pompes et dips, bras tendus au départ
  "Dips_-_Triceps_Version", "Incline_Push-Up", "Incline_Push-Up_Depth_Jump", "Incline_Push-Up_Wide",
  "Parallel_Bar_Dip", "Plyo_Push-up", "Push-Ups_With_Feet_On_An_Exercise_Ball", "Pushups_Close_and_Wide_Hand_Positions",
  "Ring_Dips", "Single-Arm_Push-Up", "Suspended_Push-Up",
  // Jambes : squats, presses et soulevés jambes tendues, debout ou jambes tendues au départ
  "Narrow_Stance_Hack_Squats", "Narrow_Stance_Leg_Press", "Romanian_Deadlift", "Smith_Machine_Squat",
  "Smith_Machine_Stiff-Legged_Deadlift", "Speed_Squats", "Stiff-Legged_Barbell_Deadlift",
  // Jambes : montées, soulevés du sol, mollets et kettlebells, du bas vers le haut
  "Car_Deadlift", "Double_Kettlebell_Snatch", "Dumbbell_Step_Ups", "Hang_Clean",
  "Hang_Clean_-_Below_the_Knees", "Kettlebell_Hang_Clean", "One-Arm_Kettlebell_Clean", "One-Arm_Kettlebell_Snatch",
  "One-Arm_Kettlebell_Swings", "Smith_Machine_Hang_Power_Clean", "Standing_Barbell_Calf_Raise",
]);
