// Aliments courants pour le journal, en plus de ceux de nutrition-data.js. Valeurs pour 100 g (ou 100 ml) :
// USDA FoodData Central, SR Legacy (domaine public), nom d'origine en commentaire.
// [clé, français, anglais, arabe, kcal, protéines, glucides, lipides, fibres, poids d'une pièce ou portion en g (facultatif)]
window.ALIMENTS_PLUS = [
  ["f-riz-blanc-cuit", "riz blanc cuit", "cooked white rice", "أرز أبيض مطبوخ", 130, 2.7, 28.2, 0.3, 0.4], // Rice, white, long-grain, cooked
  ["f-riz-complet-cuit", "riz complet cuit", "cooked brown rice", "أرز بني مطبوخ", 123, 2.7, 25.6, 1, 1.6], // Rice, brown, long-grain, cooked
  ["f-riz-complet-cru", "riz complet (cru)", "brown rice (uncooked)", "أرز بني (غير مطبوخ)", 367, 7.5, 76.3, 3.2, 3.6], // Rice, brown, long-grain, raw
  ["f-pates-cuites", "pâtes cuites", "cooked pasta", "معكرونة مطبوخة", 157, 5.8, 30.6, 0.9, 1.8], // Pasta, cooked, with added salt
  ["f-pates-completes-cuites", "pâtes complètes cuites", "cooked wholewheat pasta", "معكرونة قمح كامل مطبوخة", 149, 6, 30.1, 1.7, 3.9], // Pasta, whole-wheat, cooked
  ["f-semoule-a-couscous-cuite", "semoule à couscous cuite", "cooked couscous", "كسكس مطبوخ", 112, 3.8, 23.2, 0.2, 1.4], // Couscous, cooked
  ["f-quinoa-cuit", "quinoa cuit", "cooked quinoa", "كينوا مطبوخة", 120, 4.4, 21.3, 1.9, 2.8], // Quinoa, cooked
  ["f-boulgour-cuit", "boulgour cuit", "cooked bulgur", "برغل مطبوخ", 83, 3.1, 18.6, 0.2, 4.5], // Bulgur, cooked
  ["f-farine-de-ble", "farine de blé", "wheat flour", "دقيق أبيض", 364, 10.3, 76.3, 1, 2.7], // Wheat flour, white, all-purpose
  ["f-farine-complete", "farine complète", "wholewheat flour", "دقيق قمح كامل", 340, 13.2, 72, 2.5, 10.7], // Wheat flour, whole-grain
  ["f-semoule-de-ble-seche", "semoule de blé (sèche)", "semolina (dry)", "سميد (جاف)", 360, 12.7, 72.8, 1.1, 3.9], // Semolina
  ["f-maizena-fecule-de-mais", "maïzena (fécule de maïs)", "cornflour", "نشا الذرة", 381, 0.3, 91.3, 0.1, 0.9], // Cornstarch
  ["f-orge-perle-cuit", "orge perlé cuit", "cooked pearl barley", "شعير مطبوخ", 123, 2.3, 28.2, 0.4, 3.8], // Barley, pearled, cooked
  ["f-porridge-a-l-eau", "porridge à l'eau", "porridge made with water", "شوفان مطبوخ بالماء", 71, 2.5, 12, 1.5, 1.7], // Cereals, oats, regular and quick, cooked with water, without salt
  ["f-corn-flakes", "corn flakes", "corn flakes", "كورن فليكس", 384, 5.9, 88, 0.9, 2.7], // Cereals ready-to-eat, RALSTON Corn Flakes
  ["f-granola", "granola", "granola", "غرانولا", 489, 13.7, 53.9, 24.3, 8.9], // Cereals ready-to-eat, granola, homemade
  ["f-baguette-pain-blanc", "baguette, pain blanc", "baguette, white bread", "خبز باغيت أبيض", 272, 10.8, 51.9, 2.4, 2.2, 250], // Bread, french or vienna
  ["f-pain-de-mie-blanc", "pain de mie blanc", "white sliced bread", "خبز توست أبيض", 266, 8.9, 49.4, 3.3, 2.7, 28], // Bread, white
  ["f-pain-de-mie-complet", "pain de mie complet", "wholemeal sliced bread", "خبز توست أسمر", 252, 12.5, 42.7, 3.5, 6, 32], // Bread, whole-wheat
  ["f-pain-de-seigle", "pain de seigle", "rye bread", "خبز الجاودار", 259, 8.5, 48.3, 3.3, 5.8, 32], // Bread, rye
  ["f-pain-pita-blanc", "pain pita blanc", "white pita bread", "خبز عربي أبيض", 275, 9.1, 55.7, 1.2, 2.2, 60], // Bread, pita, white
  ["f-pain-naan", "pain naan", "naan bread", "خبز نان", 291, 9.6, 50.4, 5.7, 2.2, 90], // Bread, naan, plain, refrigerated
  ["f-bagel", "bagel", "bagel", "بيغل", 264, 10.6, 52.4, 1.3, 1.6, 105], // Bagels, plain, with calcium propionate
  ["f-croissant", "croissant", "croissant", "كرواسون", 406, 8.2, 45.8, 21, 2.6, 57], // Croissants, butter
  ["f-pain-au-lait-brioche", "pain au lait, brioche", "brioche, milk roll", "خبز بريوش", 287, 9.5, 47.8, 6, 2.3, 40], // Bread, egg
  ["f-biscotte", "biscotte", "rusk, melba toast", "بقسماط", 407, 13.5, 72.3, 7.2, 0, 10], // Crackers, rusk toast
  ["f-crackers", "crackers", "crackers", "بسكويت مالح", 418, 9.5, 74.1, 8.6, 2.8], // Crackers, saltines
  ["f-galette-de-riz-souffle", "galette de riz soufflé", "rice cake", "كعك الأرز المنفوش", 387, 8.2, 81.5, 2.8, 4.2, 9], // Snacks, rice cakes, brown rice, plain, unsalted
  ["f-popcorn-nature", "popcorn nature", "air-popped popcorn", "فشار بدون زيت", 387, 12.9, 77.8, 4.5, 14.5], // Snacks, popcorn, air-popped
  ["f-chips", "chips", "potato crisps", "رقائق البطاطس", 532, 6.4, 53.8, 34, 3.1], // Snacks, potato chips, plain, salted
  ["f-frites", "frites", "chips (fries)", "بطاطس مقلية", 312, 3.4, 41.4, 14.7, 3.8], // Fast foods, potato, french fried in vegetable oil
  ["f-pommes-de-terre-cuites-a-l-eau", "pommes de terre cuites à l'eau", "boiled potatoes", "بطاطس مسلوقة", 86, 1.7, 20, 0.1, 1.8], // Potatoes, boiled, cooked without skin, flesh, without salt
  ["f-pomme-de-terre-au-four", "pomme de terre au four", "baked potato", "بطاطس مشوية", 93, 2.5, 21.2, 0.1, 2.2, 170], // Potatoes, baked, flesh and skin, without salt
  ["f-puree-de-pommes-de-terre", "purée de pommes de terre", "mashed potato", "بطاطس مهروسة", 83, 1.9, 17.6, 0.6, 1.5], // Potatoes, mashed, home-prepared, whole milk added
  ["f-patate-douce-cuite", "patate douce cuite", "cooked sweet potato", "بطاطا حلوة مطبوخة", 90, 2, 20.7, 0.2, 3.3], // Sweet potato, cooked, baked in skin, flesh, without salt
  ["f-blanc-de-poulet-cuit", "blanc de poulet cuit", "cooked chicken breast", "صدر دجاج مطبوخ", 165, 31, 0, 3.6, 0], // Chicken, breast, meat only, cooked, roasted
  ["f-cuisse-de-poulet-cuite-sans-peau", "cuisse de poulet cuite sans peau", "cooked chicken leg, no skin", "فخذ دجاج مطبوخ بدون جلد", 174, 24.2, 0, 7.8, 0], // Chicken, leg, meat only, cooked, roasted
  ["f-poulet-roti-avec-peau", "poulet rôti avec peau", "roast chicken with skin", "دجاج مشوي مع الجلد", 239, 27.3, 0, 13.6, 0], // Chicken, meat and skin, cooked, roasted
  ["f-aile-de-poulet-cuite", "aile de poulet cuite", "cooked chicken wing", "جناح دجاج مطبوخ", 254, 23.8, 0, 16.9, 0, 34], // Chicken, wing, meat and skin, cooked, roasted
  ["f-nuggets-de-poulet", "nuggets de poulet", "chicken nuggets", "ناغتس الدجاج", 270, 15.7, 22.9, 12.9, 2.2, 16], // School Lunch, chicken nuggets, whole grain breaded
  ["f-blanc-de-dinde-cuit", "blanc de dinde cuit", "cooked turkey breast", "صدر ديك رومي مطبوخ", 147, 30.1, 0, 2.1, 0], // Turkey, whole, breast, meat only, cooked
  ["f-jambon-de-dinde-blanc-de-dinde-e", "jambon de dinde, blanc de dinde en tranches", "sliced turkey breast", "شرائح ديك رومي", 106, 14.8, 2.2, 3.8, 0, 25], // Turkey breast, sliced, prepackaged
  ["f-boeuf-hache-5-cuit", "bœuf haché 5 % cuit", "cooked lean beef mince (5%)", "لحم مفروم 5٪ مطبوخ", 164, 25.8, 0, 5.9, 0], // Beef, ground, 95% lean meat / 5% fat, patty, cooked
  ["f-boeuf-hache-15-cuit", "bœuf haché 15 % cuit", "cooked beef mince (15%)", "لحم مفروم 15٪ مطبوخ", 250, 25.9, 0, 15.4, 0], // Beef, ground, 85% lean meat / 15% fat, patty, cooked
  ["f-boeuf-hache-15-cru", "bœuf haché 15 % (cru)", "beef mince 15% (raw)", "لحم مفروم 15٪ (نيء)", 215, 18.6, 0, 15, 0], // Beef, ground, 85% lean meat / 15% fat, raw
  ["f-boeuf-hache-20-cru", "bœuf haché 20 % (cru)", "beef mince 20% (raw)", "لحم مفروم 20٪ (نيء)", 254, 17.2, 0, 20, 0], // Beef, ground, 80% lean meat / 20% fat, raw
  ["f-steak-de-boeuf-grille-rumsteck", "steak de bœuf grillé (rumsteck)", "grilled sirloin steak", "ستيك لحم مشوي", 178, 29.4, 0, 5.8, 0], // Beef, top sirloin, steak, cooked, broiled
  ["f-entrecote-cuite", "entrecôte cuite", "cooked ribeye steak", "ستيك ريب آي مطبوخ", 307, 23.5, 0, 23.6, 0], // Beef, rib eye roast, bone-in, lip-on, cooked
  ["f-boeuf-braise-paleron", "bœuf braisé (paleron)", "braised beef (chuck)", "لحم بقري مطهو", 194, 32.5, 0, 7.1, 0], // Beef, chuck for stew, cooked, braised
  ["f-foie-de-boeuf-cuit", "foie de bœuf cuit", "cooked beef liver", "كبدة بقري مطبوخة", 191, 29.1, 5.1, 5.3, 0], // Beef, variety meats and by-products, liver, cooked, braised
  ["f-foie-de-volaille-cuit", "foie de volaille cuit", "cooked chicken liver", "كبدة دجاج مطبوخة", 167, 24.5, 0.9, 6.5, 0], // Chicken, liver, all classes, cooked, simmered
  ["f-agneau-gigot-cuit", "agneau, gigot cuit", "cooked leg of lamb", "فخذ خروف مطبوخ", 225, 26.4, 0, 12.5, 0], // Lamb, leg, shank half, cooked, roasted
  ["f-cotelette-d-agneau-cuite", "côtelette d'agneau cuite", "cooked lamb chop", "ريش خروف مطبوخة", 297, 26.1, 0, 20.6, 0], // Lamb, loin, cooked, broiled
  ["f-agneau-epaule-cuite", "agneau, épaule cuite", "cooked lamb shoulder", "كتف خروف مطبوخ", 346, 30.4, 0, 24, 0], // Lamb, shoulder, arm, cooked, braised
  ["f-veau-cuit", "veau cuit", "cooked veal", "لحم عجل مطبوخ", 196, 31.9, 0, 6.6, 0], // Veal, cooked
  ["f-canard-roti", "canard rôti", "roast duck", "بط مشوي", 201, 23.5, 0, 11.2, 0], // Duck, domesticated, meat only, cooked, roasted
  ["f-lapin-cuit", "lapin cuit", "cooked rabbit", "أرنب مطبوخ", 173, 33, 0, 3.5, 0], // Game meat, rabbit, wild, cooked, stewed
  ["f-saucisse-de-boeuf-cuite", "saucisse de bœuf cuite", "cooked beef sausage", "نقانق لحم بقري", 332, 18.2, 0.4, 28, 0, 60], // Sausage, beef, fresh, cooked
  ["f-saucisse-de-volaille", "saucisse de volaille", "chicken or turkey sausage", "نقانق دجاج", 155, 18.8, 0.5, 8.1, 0, 60], // Sausage, turkey, fresh, raw
  ["f-saumon-cuit", "saumon cuit", "cooked salmon", "سلمون مطبوخ", 206, 22.1, 0, 12.4, 0], // Fish, salmon, Atlantic, farmed, cooked
  ["f-saumon-fume", "saumon fumé", "smoked salmon", "سلمون مدخن", 117, 18.3, 0, 4.3, 0], // Fish, salmon, chinook, smoked
  ["f-thon-frais-cuit", "thon frais cuit", "cooked fresh tuna", "تونة طازجة مطبوخة", 130, 29.2, 0, 0.6, 0], // Fish, tuna, yellowfin, fresh, cooked
  ["f-thon-a-l-huile-egoutte", "thon à l'huile (égoutté)", "tuna in oil (drained)", "تونة بالزيت (مصفاة)", 198, 29.1, 0, 8.2, 0], // Fish, tuna, light, canned in oil, drained solids
  ["f-cabillaud-cuit", "cabillaud cuit", "cooked cod", "سمك القد مطبوخ", 105, 22.8, 0, 0.9, 0], // Fish, cod, Atlantic, cooked, dry heat
  ["f-maquereau-cuit", "maquereau cuit", "cooked mackerel", "ماكريل مطبوخ", 262, 23.9, 0, 17.8, 0], // Fish, mackerel, Atlantic, cooked, dry heat
  ["f-truite-cuite", "truite cuite", "cooked trout", "تراوت مطبوخ", 190, 26.6, 0, 8.5, 0], // Fish, trout, mixed species, cooked, dry heat
  ["f-daurade-bar-cuit", "daurade, bar cuit", "cooked sea bass", "قاروص مطبوخ", 124, 23.6, 0, 2.6, 0], // Fish, sea bass, mixed species, cooked, dry heat
  ["f-merlan-colin-cuit", "merlan, colin cuit", "cooked whiting, pollock", "سمك أبيض مطبوخ", 118, 24.9, 0, 1.3, 0], // Fish, pollock, Atlantic, cooked, dry heat
  ["f-tilapia-cuit", "tilapia cuit", "cooked tilapia", "بلطي مطبوخ", 128, 26.2, 0, 2.7, 0], // Fish, tilapia, cooked, dry heat
  ["f-crevettes-cuites", "crevettes cuites", "cooked prawns", "روبيان مطبوخ", 119, 22.8, 1.5, 1.7, 0], // Crustaceans, shrimp, mixed species, cooked, moist heat (may contain additives to retain moisture)
  ["f-calamar", "calamar", "squid", "حبار", 92, 15.6, 3.1, 1.4, 0], // Mollusks, squid, mixed species, raw
  ["f-moules-cuites", "moules cuites", "cooked mussels", "بلح البحر مطبوخ", 172, 23.8, 7.4, 4.5, 0], // Mollusks, mussel, blue, cooked, moist heat
  ["f-batonnets-de-surimi", "bâtonnets de surimi", "crab sticks (surimi)", "أصابع السوريمي", 95, 7.6, 15, 0.5, 0.5, 16], // Crustaceans, crab, alaska king, imitation, made from surimi
  ["f-oeuf-dur", "œuf dur", "hard-boiled egg", "بيضة مسلوقة", 155, 12.6, 1.1, 10.6, 0, 50], // Egg, whole, cooked, hard-boiled
  ["f-oeuf-au-plat", "œuf au plat", "fried egg", "بيضة مقلية", 196, 13.6, 0.8, 14.8, 0, 50], // Egg, whole, cooked, fried
  ["f-omelette-nature", "omelette nature", "plain omelette", "أومليت", 154, 10.6, 0.6, 11.7, 0], // Egg, whole, cooked, omelet
  ["f-blanc-d-oeuf", "blanc d'œuf", "egg white", "بياض البيض", 52, 10.9, 0.7, 0.2, 0, 33], // Egg, white, raw, fresh
  ["f-jaune-d-oeuf", "jaune d'œuf", "egg yolk", "صفار البيض", 322, 15.9, 3.6, 26.5, 0, 17], // Egg, yolk, raw, fresh
  ["f-lait-entier", "lait entier", "whole milk", "حليب كامل الدسم", 61, 3.2, 4.8, 3.3, 0], // Milk, whole, 3.25% milkfat, without added vitamin A and vitamin D
  ["f-lait-ecreme", "lait écrémé", "skimmed milk", "حليب خالي الدسم", 35, 3.4, 4.9, 0.2, 0], // Milk, nonfat, fluid, without added vitamin A and vitamin D (fat free or skim)
  ["f-lait-en-poudre-entier", "lait en poudre entier", "whole milk powder", "حليب بودرة كامل الدسم", 496, 26.3, 38.4, 26.7, 0], // Milk, dry, whole, with added vitamin D
  ["f-lait-fermente-leben", "lait fermenté (leben)", "buttermilk (laban)", "لبن", 40, 3.3, 4.8, 1.1, 0], // Milk, buttermilk, fluid, cultured, lowfat
  ["f-lait-chocolate", "lait chocolaté", "chocolate milk", "حليب بالشوكولاتة", 78, 3, 12.1, 1.9, 0.7], // Milk, chocolate, fluid, commercial, reduced fat
  ["f-yaourt-nature-entier", "yaourt nature entier", "plain whole yogurt", "زبادي كامل الدسم", 61, 3.5, 4.7, 3.3, 0, 125], // Yogurt, plain, whole milk
  ["f-yaourt-nature-maigre", "yaourt nature maigre", "plain low-fat yogurt", "زبادي قليل الدسم", 63, 5.3, 7, 1.6, 0, 125], // Yogurt, plain, low fat
  ["f-yaourt-grec-entier", "yaourt grec entier", "full-fat Greek yogurt", "زبادي يوناني كامل الدسم", 97, 9, 4, 5, 0], // Yogurt, Greek, plain, whole milk
  ["f-yaourt-aux-fruits", "yaourt aux fruits", "fruit yogurt", "زبادي بالفواكه", 105, 4.9, 18.6, 1.4, 0, 125], // Yogurt, fruit, low fat, 11g protein/8 oz
  ["f-fromage-frais-a-tartiner", "fromage frais à tartiner", "cream cheese", "جبن كريمي", 350, 6.2, 5.5, 34.4, 0], // Cheese, cream
  ["f-mozzarella", "mozzarella", "mozzarella", "موزاريلا", 299, 22.2, 2.4, 22.1, 0], // Cheese, mozzarella, whole milk
  ["f-emmental-gruyere", "emmental, gruyère", "Swiss cheese", "جبن سويسري", 393, 27, 1.4, 31, 0], // Cheese, swiss
  ["f-cheddar", "cheddar", "cheddar", "جبن شيدر", 403, 22.9, 3.4, 33.3, 0], // Cheese, cheddar
  ["f-camembert", "camembert", "camembert", "كاممبير", 300, 19.8, 0.5, 24.3, 0], // Cheese, camembert
  ["f-fromage-de-chevre-frais", "fromage de chèvre frais", "soft goat's cheese", "جبن ماعز طري", 264, 18.5, 0, 21.1, 0], // Cheese, goat, soft type
  ["f-gouda-edam", "gouda, edam", "gouda, edam", "جبن غودا", 356, 24.9, 2.2, 27.4, 0], // Cheese, gouda
  ["f-ricotta", "ricotta", "ricotta", "ريكوتا", 150, 7.5, 7.3, 10.2, 0], // Cheese, ricotta, whole milk
  ["f-fromage-fondu-en-portion", "fromage fondu en portion", "processed cheese", "جبن مطبوخ", 290, 16.4, 8.7, 21.2, 0, 17], // Cheese spread, pasteurized process, American
  ["f-creme-fraiche", "crème fraîche", "sour cream", "كريمة طازجة", 198, 2.4, 4.6, 19.4, 0], // Cream, sour, cultured
  ["f-creme-liquide-entiere", "crème liquide entière", "double cream", "كريمة سائلة", 340, 2.8, 2.8, 36.1, 0], // Cream, fluid, heavy whipping
  ["f-beurre", "beurre", "butter", "زبدة", 717, 0.9, 0.1, 81.1, 0], // Butter, without salt
  ["f-margarine", "margarine", "margarine", "مارغرين", 717, 0.2, 0.7, 80.7, 0], // Margarine, 80% fat, stick
  ["f-huile-de-tournesol", "huile de tournesol", "sunflower oil", "زيت دوار الشمس", 884, 0, 0, 100, 0], // Oil, sunflower, linoleic, (approx. 65%)
  ["f-huile-de-colza", "huile de colza", "rapeseed oil", "زيت الكانولا", 884, 0, 0, 100, 0], // Oil, canola
  ["f-huile-de-coco", "huile de coco", "coconut oil", "زيت جوز الهند", 892, 0, 0, 99.1, 0], // Oil, coconut
  ["f-mayonnaise", "mayonnaise", "mayonnaise", "مايونيز", 680, 1, 0.6, 74.9, 0], // Salad dressing, mayonnaise
  ["f-ketchup", "ketchup", "ketchup", "كاتشب", 101, 1, 27.4, 0.1, 0.3], // Catsup
  ["f-moutarde", "moutarde", "mustard", "خردل", 60, 3.7, 5.8, 3.3, 4], // Mustard, prepared, yellow
  ["f-vinaigrette", "vinaigrette", "vinaigrette", "صلصة خل وزيت", 449, 0, 2.5, 50.1, 0], // Salad dressing, home recipe, vinegar and oil
  ["f-sauce-tomate", "sauce tomate", "tomato sauce", "صلصة طماطم", 24, 1.2, 5.3, 0.3, 1.5], // Tomato products, canned, sauce
  ["f-concentre-de-tomate", "concentré de tomate", "tomato pur\u00e9e (concentrate)", "معجون الطماطم", 82, 4.3, 18.9, 0.5, 4.1], // Tomato products, canned, paste, without salt added
  ["f-harissa-sauce-piquante", "harissa, sauce piquante", "hot chilli sauce", "هريسة، صلصة حارة", 93, 1.9, 19.2, 0.9, 2.2], // Sauce, hot chile, sriracha
  ["f-olives-vertes", "olives vertes", "green olives", "زيتون أخضر", 145, 1, 3.8, 15.3, 3.3], // Olives, pickled, canned or bottled, green
  ["f-olives-noires", "olives noires", "black olives", "زيتون أسود", 116, 0.8, 6, 10.9, 1.6], // Olives, ripe, canned (small-extra large)
  ["f-cornichons", "cornichons", "gherkins", "مخلل الخيار", 11, 0.3, 2.3, 0.2, 1.2], // Pickles, cucumber, sour
  ["f-lentilles-cuites", "lentilles cuites", "cooked lentils", "عدس مطبوخ", 116, 9, 20.1, 0.4, 7.9], // Lentils, mature seeds, cooked, boiled, without salt
  ["f-pois-chiches-cuits", "pois chiches cuits", "cooked chickpeas", "حمص مسلوق", 164, 8.9, 27.4, 2.6, 7.6], // Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled
  ["f-pois-chiches-secs", "pois chiches (secs)", "chickpeas (dry)", "حمص (جاف)", 378, 20.5, 63, 6, 12.2], // Chickpeas (garbanzo beans, bengal gram), mature seeds, raw
  ["f-haricots-blancs-cuits", "haricots blancs cuits", "cooked white beans", "فاصوليا بيضاء مطبوخة", 139, 9.7, 25.1, 0.4, 6.3], // Beans, white, mature seeds, cooked, boiled
  ["f-haricots-rouges-cuits", "haricots rouges cuits", "cooked kidney beans", "فاصوليا حمراء مطبوخة", 127, 8.7, 22.8, 0.5, 7.4], // Beans, kidney, red, mature seeds, cooked
  ["f-haricots-noirs-cuits", "haricots noirs cuits", "cooked black beans", "فاصوليا سوداء مطبوخة", 132, 8.9, 23.7, 0.5, 8.7], // Beans, black, mature seeds, cooked, boiled
  ["f-pois-casses-cuits", "pois cassés cuits", "cooked split peas", "بازلاء مجروشة مطبوخة", 118, 8.3, 21.1, 0.4, 8.3], // Peas, split, mature seeds, cooked, boiled
  ["f-edamame", "edamame", "edamame", "إدامامي", 121, 11.9, 8.9, 5.2, 5.2], // Edamame, frozen, prepared
  ["f-falafel", "falafel", "falafel", "فلافل", 333, 13.3, 31.8, 17.8, 0, 17], // Falafel, home-prepared
  ["f-lait-d-amande-sans-sucre", "lait d'amande sans sucre", "unsweetened almond milk", "حليب اللوز بدون سكر", 15, 0.4, 1.3, 1, 0.2], // Beverages, almond milk, unsweetened, shelf stable
  ["f-orange", "orange", "orange", "برتقال", 47, 0.9, 11.8, 0.1, 2.4, 150], // Oranges, raw
  ["f-clementine-mandarine", "clémentine, mandarine", "clementine, tangerine", "يوسفي", 47, 0.9, 12, 0.2, 1.7, 70], // Clementines, raw
  ["f-pamplemousse", "pamplemousse", "grapefruit", "غريب فروت", 30, 0.6, 7.5, 0.1, 1.1, 230], // Grapefruit, raw, pink and red, Florida
  ["f-citron", "citron", "lemon", "ليمون", 29, 1.1, 9.3, 0.3, 2.8, 80], // Lemons, raw, without peel
  ["f-poire", "poire", "pear", "كمثرى", 57, 0.4, 15.2, 0.1, 3.1, 170], // Pears, raw
  ["f-peche", "pêche", "peach", "خوخ", 39, 0.9, 9.5, 0.3, 1.5, 150], // Peaches, yellow, raw
  ["f-nectarine", "nectarine", "nectarine", "نكتارين", 44, 1.1, 10.6, 0.3, 1.7, 140], // Nectarines, raw
  ["f-abricot", "abricot", "apricot", "مشمش", 48, 1.4, 11.1, 0.4, 2, 40], // Apricots, raw
  ["f-prune", "prune", "plum", "برقوق", 46, 0.7, 11.4, 0.3, 1.4, 60], // Plums, raw
  ["f-cerises", "cerises", "cherries", "كرز", 63, 1.1, 16, 0.2, 2.1], // Cherries, sweet, raw
  ["f-raisin", "raisin", "grapes", "عنب", 69, 0.7, 18.1, 0.2, 0.9], // Grapes, red or green (European type, such as Thompson seedless), raw
  ["f-kiwi", "kiwi", "kiwi", "كيوي", 61, 1.1, 14.7, 0.5, 3, 75], // Kiwifruit, green, raw
  ["f-ananas", "ananas", "pineapple", "أناناس", 50, 0.5, 13.1, 0.1, 1.4], // Pineapple, raw
  ["f-mangue", "mangue", "mango", "مانجو", 60, 0.8, 15, 0.4, 1.6, 200], // Mangos, raw
  ["f-melon", "melon", "melon (cantaloupe)", "شمام", 34, 0.8, 8.2, 0.2, 0.9], // Melons, cantaloupe, raw
  ["f-pasteque", "pastèque", "watermelon", "بطيخ", 30, 0.6, 7.6, 0.2, 0.4], // Watermelon, raw
  ["f-framboises", "framboises", "raspberries", "توت أحمر", 52, 1.2, 11.9, 0.7, 6.5], // Raspberries, raw
  ["f-myrtilles", "myrtilles", "blueberries", "توت أزرق", 57, 0.7, 14.5, 0.3, 2.4], // Blueberries, raw
  ["f-grenade", "grenade", "pomegranate", "رمان", 83, 1.7, 18.7, 1.2, 4], // Pomegranates, raw
  ["f-figue-fraiche", "figue fraîche", "fresh fig", "تين طازج", 74, 0.8, 19.2, 0.3, 2.9, 50], // Figs, raw
  ["f-figues-seches", "figues sèches", "dried figs", "تين مجفف", 249, 3.3, 63.9, 0.9, 9.8, 8], // Figs, dried, uncooked
  ["f-abricots-secs", "abricots secs", "dried apricots", "مشمش مجفف", 241, 3.4, 62.6, 0.5, 7.3, 8], // Apricots, dried, sulfured, uncooked
  ["f-raisins-secs", "raisins secs", "raisins", "زبيب", 299, 3.3, 79.3, 0.3, 4.5], // Raisins, dark, seedless
  ["f-pruneaux", "pruneaux", "prunes", "برقوق مجفف", 240, 2.2, 63.9, 0.4, 7.1, 9], // Plums, dried (prunes), uncooked
  ["f-datte-medjool", "datte medjool", "medjool date", "تمر مجهول", 277, 1.8, 75, 0.2, 6.7, 24], // Dates, medjool
  ["f-papaye", "papaye", "papaya", "بابايا", 43, 0.5, 10.8, 0.3, 1.7], // Papayas, raw
  ["f-noix-de-coco-rapee", "noix de coco râpée", "desiccated coconut", "جوز هند مبشور", 660, 6.9, 23.7, 64.5, 16.3], // Nuts, coconut meat, dried (desiccated), not sweetened
  ["f-compote-de-pommes-sans-sucre", "compote de pommes sans sucre", "unsweetened apple pur\u00e9e", "مهروس التفاح بدون سكر", 42, 0.2, 11.3, 0.1, 1.1, 100], // Applesauce, canned, unsweetened, without added ascorbic acid
  ["f-jus-d-orange", "jus d'orange", "orange juice", "عصير برتقال", 45, 0.7, 10.4, 0.2, 0.2], // Orange juice, raw
  ["f-jus-de-pomme", "jus de pomme", "apple juice", "عصير تفاح", 46, 0.1, 11.3, 0.1, 0.2], // Apple juice, canned or bottled, unsweetened, with added ascorbic acid
  ["f-chou-fleur", "chou-fleur", "cauliflower", "قرنبيط", 25, 1.9, 5, 0.3, 2], // Cauliflower, raw
  ["f-chou-vert", "chou vert", "cabbage", "ملفوف", 25, 1.3, 5.8, 0.1, 2.5], // Cabbage, raw
  ["f-aubergine", "aubergine", "aubergine", "باذنجان", 25, 1, 5.9, 0.2, 3], // Eggplant, raw
  ["f-potiron-courge", "potiron, courge", "squash, pumpkin", "يقطين", 45, 1, 11.7, 0.1, 2], // Squash, winter, butternut, raw
  ["f-betterave-cuite", "betterave cuite", "cooked beetroot", "شمندر مطبوخ", 44, 1.7, 10, 0.2, 2], // Beets, cooked, boiled, drained
  ["f-radis", "radis", "radish", "فجل", 16, 0.7, 3.4, 0.1, 1.6], // Radishes, raw
  ["f-poireau", "poireau", "leek", "كراث", 61, 1.5, 14.2, 0.3, 1.8], // Leeks, (bulb and lower leaf-portion), raw
  ["f-asperges", "asperges", "asparagus", "هليون", 20, 2.2, 3.9, 0.1, 2.1], // Asparagus, raw
  ["f-artichaut-cuit", "artichaut cuit", "cooked artichoke", "خرشوف مطبوخ", 45, 3.1, 9.2, 0.5, 4.6], // Artichokes, (globe or french), frozen, cooked, boiled
  ["f-celeri-branche", "céleri branche", "celery", "كرفس", 14, 0.7, 3, 0.2, 1.6], // Celery, raw
  ["f-fenouil", "fenouil", "fennel", "شمر", 31, 1.2, 7.3, 0.2, 3.1], // Fennel, bulb, raw
  ["f-navet", "navet", "turnip", "لفت", 28, 0.9, 6.4, 0.1, 1.8], // Turnips, raw
  ["f-gombo", "gombo", "okra", "بامية", 33, 1.9, 7.5, 0.2, 3.2], // Okra, raw
  ["f-roquette", "roquette", "rocket", "جرجير", 25, 2.6, 3.7, 0.7, 1.6], // Arugula, raw
  ["f-petits-pois-cuits", "petits pois cuits", "cooked peas", "بازلاء مطبوخة", 78, 5.2, 14.3, 0.3, 4.5], // Peas, green, frozen, cooked, boiled
  ["f-epi-de-mais-cuit", "épi de maïs cuit", "cooked corn on the cob", "كوز ذرة مطبوخ", 96, 3.4, 21, 1.5, 2.4, 100], // Corn, sweet, yellow, cooked, boiled
  ["f-ail", "ail", "garlic", "ثوم", 149, 6.4, 33.1, 0.5, 2.1, 3], // Garlic, raw
  ["f-noisettes", "noisettes", "hazelnuts", "بندق", 628, 15, 16.7, 60.8, 9.7], // Nuts, hazelnuts or filberts
  ["f-noix-de-cajou", "noix de cajou", "cashews", "كاجو", 553, 18.2, 30.2, 43.9, 3.3], // Nuts, cashew nuts, raw
  ["f-pistaches", "pistaches", "pistachios", "فستق", 560, 20.2, 27.2, 45.3, 10.6], // Nuts, pistachio nuts, raw
  ["f-noix-de-pecan", "noix de pécan", "pecans", "جوز البيكان", 691, 9.2, 13.9, 72, 9.6], // Nuts, pecans
  ["f-cacahuetes-grillees", "cacahuètes grillées", "roasted peanuts", "فول سوداني محمص", 587, 24.4, 21.3, 49.7, 8.4], // Peanuts, all types, dry-roasted, without salt
  ["f-beurre-d-amande", "beurre d'amande", "almond butter", "زبدة اللوز", 614, 21, 18.8, 55.5, 10.3], // Nuts, almond butter, plain, without salt added
  ["f-tahini", "tahini", "tahini", "طحينة", 595, 17, 21.2, 53.8, 9.3], // Seeds, sesame butter, tahini, from roasted and toasted kernels (most common type)
  ["f-graines-de-lin", "graines de lin", "flaxseed", "بذور الكتان", 534, 18.3, 28.9, 42.2, 27.3], // Seeds, flaxseed
  ["f-graines-de-tournesol", "graines de tournesol", "sunflower seeds", "بذور دوار الشمس", 584, 20.8, 20, 51.5, 8.6], // Seeds, sunflower seed kernels, dried
  ["f-graines-de-courge", "graines de courge", "pumpkin seeds", "بذور اليقطين", 559, 30.2, 10.7, 49.1, 6], // Seeds, pumpkin and squash seed kernels, dried
  ["f-graines-de-sesame", "graines de sésame", "sesame seeds", "سمسم", 573, 17.7, 23.5, 49.7, 11.8], // Seeds, sesame seeds, whole, dried
  ["f-sucre", "sucre", "sugar", "سكر", 387, 0, 100, 0, 0, 4], // Sugars, granulated
  ["f-confiture", "confiture", "jam", "مربى", 278, 0.4, 68.9, 0.1, 1.1], // Jams and preserves
  ["f-sirop-d-erable", "sirop d'érable", "maple syrup", "شراب القيقب", 260, 0, 67, 0.1, 0], // Syrups, maple
  ["f-pate-a-tartiner-chocolat-noisett", "pâte à tartiner chocolat-noisette", "chocolate hazelnut spread", "كريمة الشوكولاتة والبندق", 539, 5.4, 62.4, 29.7, 5.4], // Chocolate-flavored hazelnut spread
  ["f-chocolat-au-lait", "chocolat au lait", "milk chocolate", "شوكولاتة بالحليب", 535, 7.7, 59.4, 29.7, 3.4], // Candies, milk chocolate
  ["f-cacao-en-poudre-sans-sucre", "cacao en poudre sans sucre", "unsweetened cocoa powder", "كاكاو بودرة بدون سكر", 228, 19.6, 57.9, 13.7, 37], // Cocoa, dry powder, unsweetened
  ["f-cookie-aux-pepites-de-chocolat", "cookie aux pépites de chocolat", "chocolate chip cookie", "كوكيز بالشوكولاتة", 481, 5.4, 66.8, 22.6, 2.5, 15], // Cookies, chocolate chip, higher fat
  ["f-biscuit-sec", "biscuit sec", "plain biscuit", "بسكويت سادة", 467, 6.1, 68.9, 18.8, 0.8, 8], // Cookies, butter
  ["f-glace-vanille", "glace vanille", "vanilla ice cream", "آيس كريم فانيليا", 207, 3.5, 23.6, 11, 0.7], // Ice creams, vanilla
  ["f-gateau-au-chocolat", "gâteau au chocolat", "chocolate cake", "كعكة الشوكولاتة", 371, 5.3, 53.4, 15.1, 1.6], // Cake, chocolate, prepared from recipe without frosting
  ["f-donut", "donut", "doughnut", "دونات", 421, 6.1, 47.9, 22.7, 2.1, 60], // Doughnuts, yeast-leavened, glazed
  ["f-pizza-au-fromage", "pizza au fromage", "cheese pizza", "بيتزا بالجبن", 268, 10.4, 29, 12.3, 2.2], // Pizza, cheese topping, regular crust, frozen, cooked
  ["f-hamburger", "hamburger", "hamburger", "همبرغر", 297, 16.5, 31.5, 12, 1.7, 110], // Fast foods, hamburger, single, regular patty, plain
  ["f-cheeseburger", "cheeseburger", "cheeseburger", "تشيز برغر", 308, 16.5, 28, 14.7, 2, 120], // Fast foods, cheeseburger, single, regular patty, plain
  ["f-lasagnes-a-la-viande", "lasagnes à la viande", "meat lasagne", "لازانيا باللحم", 185, 10.8, 11.4, 10.7, 1.5], // Restaurant, Italian, lasagna with meat
  ["f-barre-de-cereales", "barre de céréales", "cereal bar", "لوح الحبوب", 471, 10.1, 64.4, 19.8, 5.3, 25], // Snacks, granola bars, hard, plain
  ["f-whey-proteine-en-poudre", "whey (protéine en poudre)", "whey protein powder", "بروتين مصل اللبن", 352, 78.1, 6.3, 1.6, 3.1, 30], // Beverages, Protein powder whey based
  ["f-proteine-de-soja-en-poudre", "protéine de soja en poudre", "soy protein powder", "بروتين الصويا", 335, 88.3, 0, 3.4, 0, 30], // Soy protein isolate
  ["f-cafe-noir", "café noir", "black coffee", "قهوة سوداء", 1, 0.1, 0, 0, 0], // Beverages, coffee, brewed, prepared with tap water
  ["f-the-sans-sucre", "thé sans sucre", "unsweetened tea", "شاي بدون سكر", 1, 0, 0.3, 0, 0], // Beverages, tea, black, brewed, prepared with tap water
  ["f-soda-au-cola", "soda au cola", "cola", "مشروب الكولا", 42, 0, 10.4, 0.3, 0, 330], // Beverages, carbonated, cola
  ["f-soda-sans-sucre", "soda sans sucre", "diet soda", "مشروب غازي بدون سكر", 1, 0.1, 0.1, 0, 0, 330], // Beverages, carbonated, low calorie, cola or pepper-type, with aspartame
  ["f-boisson-energisante", "boisson énergisante", "energy drink", "مشروب طاقة", 43, 0.5, 10.2, 0, 0, 250], // Beverages, Energy drink, RED BULL
  ["f-boisson-de-l-effort", "boisson de l'effort", "sports drink", "مشروب رياضي", 32, 0, 7.8, 0.1, 0, 500], // Beverages, COCA-COLA, POWERADE, lemon-lime flavored, ready-to-drink
  ["f-jambon-blanc", "jambon blanc", "cooked ham", "لحم خنزير مطبوخ (جامبون)", 107, 16.9, 0.7, 4, 0, 30], // Ham, sliced, pre-packaged, deli meat (96%fat free, water added)
  ["f-filet-de-porc-cuit", "filet de porc cuit", "cooked pork tenderloin", "لحم خنزير مطبوخ", 143, 26.2, 0, 3.5, 0], // Pork, fresh, loin, tenderloin, cooked
  ["f-melange-de-noix", "mélange de noix", "mixed nuts", "مكسرات مشكلة", 607, 19.5, 22.4, 53.5, 6.4], // Nuts, mixed nuts, dry roasted, with peanuts, without salt added
  ["f-bouillon-de-legumes", "bouillon de légumes", "vegetable broth", "مرق خضار", 5, 0.2, 0.9, 0.1, 0], // Soup, vegetable broth, ready to serve
];
