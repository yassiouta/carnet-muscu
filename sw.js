// Hors ligne : fichiers de l'app en cache, photos ajoutées au cache en arrière-plan.
// Fichiers de l'app : réseau d'abord (toujours la dernière version, sans mélange d'anciennes et de nouvelles),
// cache seulement si pas de réseau ou si le réseau met plus de 4 s à répondre.
const V = "cm-202612232300", CORE = ["./", "index.html", "app.js", "content.js", "i18n.js", "progres-i18n.js", "progres.js", "entrainement-i18n.js", "entrainement.js", "biblio-data.js", "photos-data.js", "biblio-i18n.js", "biblio.js", "exercises.json", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "marque/ouverture.webp", "marque/logo.svg", "marque/nom.svg", "fonts/fonts.css", "fonts/lexend-latin.woff2", "fonts/lexend-latin-ext.woff2", "fonts/861f39305c.woff2", "fonts/c4b7a0b228.woff2", "fonts/f8c8bb314f.woff2", "coach-perso.js", "coach.js", "nutrition-data.js", "nutrition-aliments.js", "nutrition-i18n.js", "nutrition-journal.js", "nutrition.js", "bienetre-data.js", "bienetre-i18n.js", "bienetre.js", "partage-i18n.js", "partage.js", "motivation-i18n.js", "motivation.js", "parcours-i18n.js", "parcours.js", "complements-data.js", "complements.js", "langues/langues.js", "langues/es.js", "langues/exercices-fr.js", "langues/exercices-es.js", "langues/coach-es.js"], IMGS = ["img/ajouts.json", "img/abdominals.json", "img/abductors.json", "img/adductors.json", "img/biceps.json", "img/calves.json", "img/chest.json", "img/forearms.json", "img/glutes.json", "img/hamstrings.json", "img/lats.json", "img/lower-back.json", "img/middle-back.json", "img/neck.json", "img/quadriceps.json", "img/shoulders.json", "img/traps.json", "img/triceps.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== "cm-img").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", e => { if (e.data === "warm") e.waitUntil(caches.open("cm-img").then(async c => { for (const u of IMGS) if (!(await c.match(u))) await c.add(u).catch(() => {}); })); });
// Fichier de la langue choisie, trop gros pour être gardé dans toutes les langues.
self.addEventListener("message", e => { const u = e.data?.garder; if (u) e.waitUntil(caches.open(V).then(async c => { if (!(await c.match(u))) await c.add(u).catch(() => {}); })); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/img/")) { e.respondWith(caches.open("cm-img").then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(caches.open(V).then(async c => {
    const net = fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const hit = () => c.match(e.request, {ignoreSearch: true});
    const slow = new Promise(res => setTimeout(res, 4000)).then(hit);
    try { return await Promise.race([net, slow.then(h => h || net)]); }
    catch { return (await hit()) || Response.error(); }
  }));
});
