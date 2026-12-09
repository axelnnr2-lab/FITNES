/* Nakładka na worker.min.js: dane języka polskiego idą z pliku pol-data.js (artefakt nie serwuje plików .gz). */
importScripts("pol-data.js");
(function () {
  var orig = self.fetch, bytes = null;
  self.fetch = function (u, o) {
    if (/pol\.traineddata\.gz(\?.*)?$/.test(String(u && u.url ? u.url : u))) {
      if (!bytes) { var bin = atob(self.POL_B64), n = bin.length; bytes = new Uint8Array(n); for (var i = 0; i < n; i++) bytes[i] = bin.charCodeAt(i); self.POL_B64 = null; }
      return Promise.resolve(new Response(bytes, { status: 200, headers: { "Content-Type": "application/octet-stream" } }));
    }
    return orig.call(self, u, o);
  };
})();
importScripts("worker.min.js");
