/* Offline i samoczynne aktualizacje.
   - Aplikacja ładuje się najpierw z sieci (zawsze świeża wersja, z pominięciem pamięci podręcznej przeglądarki), a bez sieci z zapisanej kopii.
     Gdy sieć odpowiada wolniej niż 3 s (słaby zasięg na siłowni), od razu startuje zapisana kopia, a świeża wersja dociąga się w tle
     i wchodzi przy najbliższym sprawdzeniu wersji (version.json).
   - 5061458c6f, 71418efa, 3499ac5e i 93a49286 wpisuje build_pwa.py (skróty zawartości). Każde wydanie ma więc inny sw.js, przeglądarka sama go instaluje,
     nowy SW od razu przejmuje stronę (skipWaiting + clients.claim), a stare kopie aplikacji są usuwane.
   - Foldery ocr/ (rozpoznawanie planu ze zdjęcia, ok. 15 MB), frames/ (klatki postaci minigry, kilka MB) i fonts/ (czcionki, ok. 140 KB)
     mają osobne pamięci podręczne: pobierają się raz i zostają między aktualizacjami aplikacji, dopóki te pliki się nie zmienią
     (zmiana skrótu 71418efa, 3499ac5e lub 93a49286).
   - Dane użytkownika leżą w localStorage i tego pliku nie dotyczą. version.json idzie zawsze prosto do sieci. */
var BUILD = "5061458c6f";
var CACHE = "fitness-app-" + BUILD, OCRC = "fitness-ocr-71418efa", FRC = "fitness-frames-3499ac5e", FNC = "fitness-fonts-93a49286";
var SHELL = ["./", "index.html", "manifest.webmanifest", "icon.png", "icon-192.png"];
var FONTS = ["fonts/figtree-latin.woff2", "fonts/figtree-latin-ext.woff2", "fonts/bricolage-latin.woff2", "fonts/bricolage-latin-ext.woff2"];
var SLOW = 3000;

self.addEventListener("install", function (e) {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return fetch(new Request(u, { cache: "reload" })).then(function (r) { if (!r.ok) throw new Error(u); return c.put(u, r); });
      }));
    }),
    /* czcionki do własnej pamięci (raz), żeby napisy wyglądały tak samo także bez sieci */
    caches.open(FNC).then(function (c) {
      return Promise.all(FONTS.map(function (u) {
        return c.match(u).then(function (m) { return m || fetch(u).then(function (r) { if (r.ok) return c.put(u, r); }); });
      }));
    }).catch(function () {})
  ]).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== OCRC && k !== FRC && k !== FNC; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Aplikacja: sieć, a przy braku lub bardzo wolnej sieci zapisana kopia. */
function net(r, e) {
  var fetched = fetch(r, { cache: "no-cache" }).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  });
  e.waitUntil(fetched.catch(function () {}));
  function saved() { return caches.match(r).then(function (m) { return m || caches.match("index.html"); }); }
  return new Promise(function (ok) {
    var done = false;
    function give(x) { if (!done && x) { done = true; ok(x); } }
    var t = setTimeout(function () { saved().then(give); }, SLOW);
    fetched.then(function (res) { clearTimeout(t); give(res); }, function () { clearTimeout(t); saved().then(function (m) { if (m) give(m); else { done = true; ok(Response.error()); } }); });
  });
}
/* Pliki, które się nie zmieniają między wydaniami (ocr/, frames/, fonts/): najpierw pamięć, sieć tylko przy pierwszym razie. */
function once(r, name) {
  return caches.open(name).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      return fetch(r).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (/\/version\.json$/.test(u.pathname)) return;
  if (/\/ocr\//.test(u.pathname)) { e.respondWith(once(r, OCRC)); return; }
  if (/\/frames\//.test(u.pathname)) { e.respondWith(once(r, FRC)); return; }
  if (/\/fonts\//.test(u.pathname)) { e.respondWith(once(r, FNC)); return; }
  e.respondWith(net(r, e));
});
