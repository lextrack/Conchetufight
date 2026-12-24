// t34/celular: GUARDADO EN EL TELÉFONO (service worker). Lo registra offline.js, solo si su interruptor está prendido.
// Qué hace:
//  - El CÓDIGO (index.html y los .js): primero internet (así una versión nueva llega al tiro); si no hay señal, lo guardado.
//  - Los DIBUJOS, SONIDOS y FUENTES (assets/, icons/): lo guardado primero; si no está, se baja y se guarda.
//    Cada archivo se guarda con su "huella" (sw-lista.js, hecha por herramientas/lista-offline.mjs): si un dibujo cambia
//    de contenido aunque tenga el mismo nombre, la huella cambia y se baja el nuevo. Así nadie queda pegado con dibujos viejos.
//  - Lo que no está en la lista, los videos (piden por pedazos) y los reintentos (?r=): siempre internet, como sin esto.
//  - Desde el laboratorio (?lab) no se guarda ni se usa nada guardado.
// t44/celular: LISTA SIEMPRE AL DÍA. Cada vez que se abre el juego (con internet) se vuelve a leer sw-lista.js de internet ANTES de
//  entregar los dibujos: si la versión cambió, se usan las huellas nuevas al tiro (no hay que esperar a que el teléfono cambie de
//  service worker) y lo viejo se borra. La última lista queda guardada (cajón cf3-meta) por si el teléfono reinicia el service worker.
//  El código se guarda en un solo cajón (cf3-codigo) y se borra lo de versiones viejas.
// Para apagarlo en todos los teléfonos: OFFLINE = false en offline.js (borra esto y lo guardado la próxima vez que abran).
importScripts("sw-lista.js"); // self.CF_LISTA = { version, codigo, archivos: { "assets/img/x.webp": "huella", ... } }
let L = self.CF_LISTA || { version: "0", codigo: [], archivos: {} };
const CACHE = "cf3-archivos"; // un solo cajón: cada archivo se reemplaza cuando cambia su huella (no se baja todo de nuevo)
const COD = "cf3-codigo"; // t44/celular: el código (un cajón; lo de versiones viejas se borra al cambiar la lista)
const META = "cf3-meta"; // t44/celular: la última lista leída
const ruta = (u) => decodeURIComponent(u.pathname.replace(/^\/+/, "").slice(self.registration.scope.replace(/^https?:\/\/[^/]+\//, "").length));
async function guardarLista(l) {
  try {
    await (await caches.open(META)).put("lista", new Response(JSON.stringify(l)));
  } catch (e) {}
}
// t44/celular: al despertar (el teléfono apaga el service worker cuando no se usa): la última lista guardada (puede ser más nueva que la importada)
const despierto = (async () => {
  try {
    const r = await (await caches.open(META)).match("lista");
    if (r) {
      const n = JSON.parse(await r.text());
      if (n && n.archivos) L = n;
    }
  } catch (e) {}
})();
// t44/celular: borra lo que ya no corresponde a la lista: dibujos con otra huella y código de otras versiones
async function limpiar() {
  const c = await caches.open(CACHE);
  for (const q of await c.keys()) {
    const u = new URL(q.url);
    if (L.archivos[ruta(u)] !== u.searchParams.get("h")) await c.delete(q);
  }
  const vale = new Set([self.registration.scope, ...(L.codigo || []).map((s) => new URL(s, self.registration.scope).href)]);
  const k = await caches.open(COD);
  for (const q of await k.keys()) if (!vale.has(q.url)) await k.delete(q);
}
// t44/celular: lee sw-lista.js de internet (sin pasar por nada guardado); si hay versión nueva, la usa desde ya
let leyendo = null;
function refrescarLista() {
  if (leyendo) return leyendo;
  leyendo = (async () => {
    try {
      const r = await fetch(new URL("sw-lista.js", self.registration.scope).href, { cache: "no-store" });
      if (!r.ok) return;
      const m = /self\.CF_LISTA = (\{[\s\S]*\});/.exec(await r.text());
      if (!m) return;
      const n = JSON.parse(m[1]);
      if (!n || !n.archivos) return;
      const cambio = n.version !== L.version;
      L = n;
      await guardarLista(n);
      if (cambio) await limpiar();
    } catch (e) {} // sin internet: sigue la lista que había
  })().finally(() => setTimeout(() => (leyendo = null), 1000));
  return leyendo;
}
self.addEventListener("install", (e) => {
  self.skipWaiting();
  // lo mínimo para abrir sin internet: la página y el código (los dibujos se guardan a medida que se juega)
  e.waitUntil(
    (async () => {
      await guardarLista(L); // t44/celular: la lista que trae este service worker es la más nueva
      const c = await caches.open(COD);
      await c.addAll(["./", ...(L.codigo || [])]).catch(() => {});
    })(),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith("cf3-codigo-")) await caches.delete(k); // t44/celular: cajones de código de t34 (uno por versión)
      await despierto;
      await limpiar(); // dibujos que ya no están en la lista o cambiaron de huella: fuera (libera espacio en el teléfono)
      await self.clients.claim();
    })(),
  );
});
// apagado desde offline.js (interruptor en false o ?offline=0): desde ya todo va a internet y se borra lo guardado
let apagado = false;
self.addEventListener("message", (e) => {
  if (e.data && e.data.cf3 === "guardar") return e.waitUntil(guardarYa(e.data.urls || [])); // t44/celular
  if (e.data !== "cf3-apagar") return;
  apagado = true;
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("cf3-")).map((k) => caches.delete(k)))));
});
// t44/celular: la 1.ª visita baja muchos dibujos ANTES de que el service worker esté listo (esos no pasaron por aquí). offline.js manda
// la lista de lo que la página ya bajó y se guarda ahora (el navegador casi siempre los tiene a mano: no se vuelven a bajar enteros).
async function guardarYa(urls) {
  if (apagado) return;
  await despierto;
  const c = await caches.open(CACHE);
  for (const s of urls.slice(0, 2000)) {
    try {
      const u = new URL(s);
      if (u.origin !== self.location.origin || u.searchParams.has("r")) continue;
      const r = ruta(u), h = L.archivos[r];
      if (!h) continue;
      const clave = new URL(r + "?h=" + h, self.registration.scope).href;
      if (await c.match(clave)) continue;
      const res = await fetch(u.href);
      if (res.ok && res.status === 200 && res.type === "basic") await c.put(clave, res);
    } catch (err) {} // sin espacio o sin internet: se sigue
  }
}
async function desdeLab(e) {
  if (!e.clientId) return /[?&]lab(&|=|$)/.test(e.request.url);
  const c = await self.clients.get(e.clientId);
  return !!c && /[?&]lab(&|=|$)/.test(c.url);
}
async function codigo(e) {
  const c = await caches.open(COD);
  const nav = e.request.mode === "navigate";
  try {
    const r = await fetch(e.request); // (el servidor ya pide revisar el código cada vez: _headers no-cache)
    if (r.ok && r.type === "basic") c.put(nav ? self.registration.scope : e.request, r.clone()); // t44/celular: la página, siempre con el mismo nombre
    return r;
  } catch (err) {
    const g = (nav && (await c.match(self.registration.scope))) || (await c.match(e.request)) || (await c.match(e.request, { ignoreSearch: true }));
    if (g) return g;
    throw err;
  }
}
async function archivo(e, r, h) {
  const c = await caches.open(CACHE);
  const clave = new URL(r + "?h=" + h, self.registration.scope).href;
  const g = await c.match(clave);
  if (g) return g;
  const res = await fetch(e.request);
  if (res.ok && res.status === 200 && res.type === "basic") c.put(clave, res.clone()).catch(() => {}); // sin espacio: se juega igual, sin guardar
  return res;
}
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (apagado || q.method !== "GET" || q.headers.has("range")) return; // videos y audio por pedazos: el navegador solo
  const u = new URL(q.url);
  if (u.origin !== self.location.origin) return;
  const r = ruta(u);
  if (r === "sw.js" || r === "sw-lista.js" || r === "offline.js") return; // estos siempre de internet (así se puede apagar)
  e.respondWith(
    (async () => {
      if (await desdeLab(e)) return fetch(q);
      await despierto; // t44/celular
      if (q.mode === "navigate") refrescarLista(); // t44/celular: al abrir el juego, la lista nueva (se lee mientras baja la página)
      else if (leyendo && /^(assets|icons)\//.test(r)) await Promise.race([leyendo, new Promise((ok) => setTimeout(ok, 4000))]); // t44/celular: los dibujos esperan la lista nueva (máx. 4 s)
      const h = L.archivos[r];
      if (h && !u.searchParams.has("r")) return archivo(e, r, h);
      if (q.mode === "navigate" && r !== "" && r !== "index.html") return fetch(q); // t45/stats: otras páginas (estadisticas/) van directo a internet: codigo() guardaría esa página en el lugar del juego
      if (q.mode === "navigate" || /\.(js|html|webmanifest|json)$/.test(r) || r === "") return codigo(e);
      return fetch(q);
    })(),
  );
});
