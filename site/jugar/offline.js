// t34/celular: INTERRUPTOR del guardado en el teléfono (service worker sw.js). Ver docs/t34-celular.md y docs/t44-celular.md.
//   OFFLINE = true  -> el juego se guarda en el teléfono (y en el PC) a medida que se juega; la segunda vez abre sin internet.
//   OFFLINE = false -> apagado: si alguien lo tenía prendido, se le BORRA (el service worker y lo guardado) al abrir.
// t44/celular: PRENDIDO (lo aprobó el creador el 4-dic). El código siempre se pide primero a internet y la lista de huellas se lee
// de nuevo cada vez que se abre: nadie queda pegado en una versión vieja.
// En tu computador (localhost) queda apagado aunque esté en true. Para probarlo en cualquier parte: abrir con ?offline=1.
// ?offline=0 lo apaga EN ESE APARATO (borra lo guardado y queda apagado ahí: se anota en cf3_offline); ?offline=1 lo vuelve a prender.
// El laboratorio (?lab) no lo prende ni lo apaga (y sw.js no guarda nada del lab).
// Este archivo nunca se guarda en el teléfono (siempre viene de internet), así que cambiarlo a false apaga a todos.
(function () {
  var OFFLINE = true; // t44/celular: antes false
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  var q = location.search;
  if (/[?&]lab(&|=|$)/.test(q)) return;
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  // t44/celular: ?offline=0 queda anotado en el aparato (cf3_offline = "0") hasta que se abra con ?offline=1
  var no = false;
  try {
    if (/[?&]offline=0(&|$)/.test(q)) localStorage.setItem("cf3_offline", "0");
    else if (/[?&]offline=1(&|$)/.test(q)) localStorage.removeItem("cf3_offline");
    no = localStorage.getItem("cf3_offline") === "0";
  } catch (e) {
    no = /[?&]offline=0(&|$)/.test(q);
  }
  var prender = /[?&]offline=1(&|$)/.test(q) || (OFFLINE && !local && !no);
  if (prender && window.performance && performance.setResourceTimingBufferSize) performance.setResourceTimingBufferSize(4000); // t44/celular: (para mandar() de abajo)
  if (prender)
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (r) { if (r && r.update) r.update().catch(function () {}); }).catch(function () {}); // t44/celular: + revisa si hay sw.js nuevo cada vez
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); // que el teléfono no lo borre solo
      // t44/celular: lo que la página bajó antes de que el service worker estuviera listo (1.ª visita) también se guarda
      var mandado = {};
      function mandar() {
        var sw = navigator.serviceWorker.controller;
        if (!sw || !window.performance || !performance.getEntriesByType) return;
        var us = performance.getEntriesByType("resource").map(function (x) { return x.name; }).filter(function (u) { return /\/(assets|icons)\//.test(u) && !mandado[u]; });
        us.forEach(function (u) { mandado[u] = 1; });
        if (us.length) sw.postMessage({ cf3: "guardar", urls: us });
      }
      navigator.serviceWorker.ready.then(function () { setTimeout(mandar, 3000); setInterval(mandar, 20000); });
      navigator.serviceWorker.addEventListener("controllerchange", function () { setTimeout(mandar, 1000); });
    });
  else {
    if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage("cf3-apagar"); // que deje de guardar ya
    navigator.serviceWorker.getRegistrations().then(function (rs) {
      rs.forEach(function (r) {
        if (/\/sw\.js/.test((r.active || r.installing || r.waiting || {}).scriptURL || "")) r.unregister();
      });
      if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (/^cf3-/.test(k)) caches.delete(k); }); });
    });
  }
})();
