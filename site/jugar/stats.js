/* t45/stats (4-dic): ESTADÍSTICAS ANÓNIMAS DEL JUEGO (envío). Detalle y lista de datos: docs/t45-stats.md
   Qué hace:
    - game.js arma cada dato con ganchos de una línea ("t45/stats") y lo entrega aquí con CF_STATS45.evento({...}).
    - Los datos se juntan en una COLA en este aparato (localStorage cf3_stats_cola, con tope) y se mandan a /api/stats
      cada 3 peleas, al terminar LA PARRILLA o al salir / esconder la página (sendBeacon). Si no hay internet, quedan para la próxima.
    - NUNCA frena ni rompe el juego: todo va en try/catch, no se espera ninguna respuesta y nada se muestra en pantalla.
    - No se manda nada que identifique a nadie: ni nombre, ni correo, ni id del aparato, ni cookies. Solo claves del juego
      (modo, luchadores, mapa, quién ganó...), el día en hora de Chile y si es celular o PC.
    - FRENO: en un día con muchísima gente el servidor pide mandar solo una parte de los datos (cf3_stats_muestra, vale ese día).
   Interruptores:
    - STATS45 = false (abajo): apagado para todos. Los armadores (herramientas/armar-subida.mjs, _privado/armar.mjs) lo dejan
      en false solos si no se sube la parte del servidor (sin "stats45=1"): así el juego nunca pide una dirección que no existe.
    - ?stats=0 lo apaga EN ESE APARATO (queda anotado en cf3_stats_no); ?stats=1 lo vuelve a prender.
    - En tu computador (localhost, 127.0.0.1, red de la casa) y en el laboratorio (?lab) está apagado, salvo con ?stats=1. */
(function () {
  "use strict";
  var STATS45 = true; // false = nadie manda nada
  var API = "/api/stats",
    COLA = "cf3_stats_cola",
    NO = "cf3_stats_no",
    MUESTRA = "cf3_stats_muestra", // el FRENO que pide el servidor en un día con muchísima gente ({ d: día, p: parte que se manda })
    TOPE = 80, // datos guardados como máximo (si pasan días sin internet): se botan los más viejos
    POR_ENVIO = 40, // datos por envío (el servidor no acepta más)
    JUNTAR = 3; // se manda al juntar 3 peleas (menos envíos = menos escrituras en la base)
  var api = { on: false, evento: function () {}, mandar: function () {}, cola: function () { return []; } };
  window.CF_STATS45 = api;
  var q = location.search || "",
    no = /[?&]stats=0(&|$)/.test(q),
    si = /[?&]stats=1(&|$)/.test(q);
  try {
    if (no) localStorage.setItem(NO, "1");
    else if (si) localStorage.removeItem(NO);
    else no = localStorage.getItem(NO) === "1";
  } catch (e) {}
  var h = location.hostname,
    local = location.protocol === "file:" || /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(h) || /\.local$/.test(h),
    lab = /[?&]lab(&|=|$)/.test(q);
  if (!STATS45 || no || ((local || lab) && !si)) return; // apagado: evento() no hace nada
  api.on = true;

  // el día (y la hora) en Chile, sin importar dónde esté el aparato
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  } catch (e) {}
  function ahora() {
    var d = new Date();
    try {
      if (fmt) {
        var p = {};
        fmt.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
        return { d: p.year + "-" + p.month + "-" + p.day, h: p.hour === "24" ? "00" : p.hour };
      }
    } catch (e) {}
    var z = function (n) { return (n < 10 ? "0" : "") + n; };
    return { d: d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()), h: z(d.getHours()) };
  }
  var memoria = []; // si el navegador no deja guardar (modo incógnito estricto), la cola vive solo mientras está abierta la página
  function leer() {
    try {
      var c = JSON.parse(localStorage.getItem(COLA) || "[]");
      return Array.isArray(c) ? c : [];
    } catch (e) {
      return memoria;
    }
  }
  function guardar(c) {
    if (c.length > TOPE) c = c.slice(c.length - TOPE);
    memoria = c;
    try {
      if (c.length) localStorage.setItem(COLA, JSON.stringify(c));
      else localStorage.removeItem(COLA);
    } catch (e) {}
  }
  var enviando = false,
    ultimo = 0;
  function quitar(n) {
    guardar(leer().slice(n));
  }
  // salida = true: la página se está cerrando o escondiendo (sendBeacon: el navegador lo manda aunque la página se vaya)
  function mandar(salida) {
    try {
      if (enviando) return; // ya va uno en camino (con keepalive llega aunque se cierre la página)
      var c = leer();
      if (!c.length) return;
      var lote = c.slice(0, POR_ENVIO),
        body = JSON.stringify({ v: 1, e: lote });
      ultimo = Date.now();
      if (salida && navigator.sendBeacon) {
        var ok = false;
        try {
          ok = navigator.sendBeacon(API, new Blob([body], { type: "text/plain;charset=UTF-8" }));
        } catch (e) {}
        if (ok) quitar(lote.length);
        return;
      }
      if (!window.fetch) return;
      enviando = true;
      fetch(API, { method: "POST", body: body, keepalive: true, credentials: "same-origin", headers: { "content-type": "text/plain;charset=UTF-8" } })
        .then(function (r) {
          try {
            var m = parseFloat(r.headers.get("X-Stats45-Muestra"));
            if (m > 0 && m <= 1) localStorage.setItem(MUESTRA, JSON.stringify({ d: ahora().d, p: m }));
          } catch (e) {}
          // 2xx: llegó · 400/413: el servidor no los quiere (se botan para no insistir) · 429/5xx: quedan para después
          if (r.ok || r.status === 400 || r.status === 413) quitar(lote.length);
        })
        .catch(function () {}) // sin internet: quedan en la cola
        .then(function () {
          enviando = false;
        });
    } catch (e) {
      enviando = false;
    }
  }
  // FRENO: con mucha gente el servidor pide mandar solo una parte (p = 0.5, 0.2 o 0.1) y cada dato vale por 1/p. Vale solo ese día
  function parte(dia) {
    try {
      var m = JSON.parse(localStorage.getItem(MUESTRA) || "null");
      if (m && m.d === dia && m.p > 0 && m.p < 1) return m.p;
    } catch (e) {}
    return 1;
  }
  function evento(ev) {
    try {
      if (!ev || typeof ev !== "object") return;
      var t = ahora(),
        p = parte(t.d);
      if (p < 1) {
        if (Math.random() >= p) return; // este dato no se manda (los que se mandan valen por más)
        ev.w = Math.round(1 / p);
      }
      ev.d = t.d;
      if (ev.t === "v") ev.h = t.h; // la hora (redondeada a la hora) solo en la visita
      var c = leer();
      c.push(ev);
      guardar(c);
      var peleas = 0;
      for (var i = 0; i < c.length; i++) if (c[i].t === "p") peleas++;
      if (ev.t === "a" || peleas >= JUNTAR) setTimeout(mandar, 0); // nunca dentro del cuadro del juego
    } catch (e) {}
  }
  api.evento = evento;
  api.mandar = mandar;
  api.cola = leer;
  // al salir o esconder la página (cambiar de app, cerrar la pestaña): lo que haya en la cola
  try {
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") mandar(true);
    });
    window.addEventListener("pagehide", function () {
      mandar(true);
    });
  } catch (e) {}
  // lo que quedó de la vez anterior (sin internet o cerró de golpe): se manda un rato después de abrir, cuando ya cargó lo pesado.
  // (se mira la cola ANTES de que game.js anote la visita de ahora: una visita sola espera a las peleas o a la salida)
  var previa = leer().length;
  if (previa)
    setTimeout(function () {
      if (Date.now() - ultimo > 10000) mandar();
    }, 15000);
})();
