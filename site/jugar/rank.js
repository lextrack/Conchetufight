/* t47/ranking (5-dic): EL RANKING (envío, cola sin internet y lectura). Las pantallas están en game.js (bloque "t47/ranking")
   y las reglas (puntos, apodos, topes) en rank-reglas.js (window.CF_RANKR, se carga aquí abajo solo si está prendido). Detalle: docs/t47-ranking.md
   Qué hace:
    - enviar(): cada partida terminada se guarda primero en la COLA (localStorage cf3_rank_cola, tope 20: se bota la más
      vieja) y se manda a /api/ranking. Si no hay internet o el servidor no responde, queda en la cola y se manda sola después
      (al volver internet, al abrir el juego o al enviar otra). Cada partida lleva un id al azar: si llega dos veces, cuenta una.
    - leer(): el top del ranking (se guarda en la memoria mientras el juego está abierto, 10 minutos).
    - el APODO se guarda en cf3_rank_apodo ("-" = lo saltó); las partidas enviadas en cf3_rank_mios (las últimas 20).
    - NUNCA rompe el juego: todo va en try/catch y sin servidor devuelve null (el juego dice "EL RANKING SE ESTÁ ARMANDO").
   Interruptores:
    - RANK47 = false (abajo): sin ranking para nadie (el juego queda como antes). Los armadores lo dejan en false solos si no
      se sube la parte del servidor (sin "stats45=1").
    - ?rank47=0 lo apaga en esa visita. En tu computador (localhost, red de la casa) y en el laboratorio (?lab) está apagado,
      salvo con ?rank47=1 (igual que las estadísticas t45).
   t51/copa (6-dic): + las PELEAS contra la CPU (ganadas / perdidas / luchador) se juntan en cf3_cop51_pel y se mandan en un
   solo envío (modo "p") cada 20 peleas, al volver al menú o junto con el puntaje; + el TORNEO ganado (modo "t", COPA FESTIGAME)
   y la lectura de la COPA FESTIGAME (leerFG) y de la ficha de un apodo (ficha). ?copa51=0 = como antes (nada de esto).
   Detalle: docs/t51-copa.md */
(function () {
  "use strict";
  var RANK47 = true; // false = sin ranking para nadie
  var API = "/api/ranking",
    COLA = "cf3_rank_cola",
    APODO = "cf3_rank_apodo",
    MIOS = "cf3_rank_mios",
    TOPE = 20, // partidas guardadas como máximo en la cola
    VIGENCIA = 600000; // lo leído vale 10 minutos
  var nada = function () { return Promise.resolve(null); };
  var api = { on: false, copa51: false, copa52: false, pelea: function () {}, soltar: function () {}, peleasJuntas: function () { return null; }, leerFG: nada, ficha: nada, enviar: nada, leer: nada, luchadores: nada, apodo: function () { return ""; }, ponerApodo: function () { return false; }, saltar: function () {}, salto: function () { return false; }, reglas: function () { return false; }, cola: function () { return []; }, mios: function () { return []; }, mandar: function () {} };
  window.CF_RANK47 = api;
  var q = location.search || "",
    no = /[?&]rank47=0(&|$)/.test(q),
    si = /[?&]rank47=1(&|$)/.test(q),
    h = location.hostname,
    local = location.protocol === "file:" || /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(h) || /\.local$/.test(h),
    lab = /[?&]lab(&|=|$)/.test(q);
  if (!RANK47 || no || ((local || lab) && !si)) return; // apagado (no se baja nada más)
  api.on = true;
  api.copa51 = !/[?&]copa51=0(&|$)/.test(q); // t51/copa
  api.copa52 = api.copa51 && !/[?&]copa52=0(&|$)/.test(q); // t52/copa: COPA FESTIGAME solo en el ARCADE + la ceremonia del Pascuerito (?copa52=0 = como t51)
  // las reglas compartidas con el servidor (puntos y filtro de apodos). Si no bajan, el juego sigue sin pantallas de ranking
  // reglas(): si no bajaron, las vuelve a pedir (el navegador recuerda un import() que falló: por eso la 2.a vez lleva &r=N)
  var intentos = 0, pidiendo = false;
  api.reglas = function () {
    if (window.CF_RANKR) return true;
    if (pidiendo) return false;
    pidiendo = true;
    try {
      import("./rank-reglas.js?v=t52" + (intentos++ ? "&r=" + intentos : "")).then(function (R) { window.CF_RANKR = R; pidiendo = false; }, function () { pidiendo = false; });
    } catch (e) {
      pidiendo = false;
    }
    return false;
  };
  api.reglas();

  var memoria = { cola: [], apodo: "", mios: [] }; // si el navegador no deja guardar (incógnito estricto)
  function leerLS(k, def) {
    try {
      var v = localStorage.getItem(k);
      return v == null ? def : JSON.parse(v);
    } catch (e) {
      return memoria[k] != null ? memoria[k] : def;
    }
  }
  function guardarLS(k, v) {
    memoria[k] = v;
    try {
      if (v == null || (Array.isArray(v) && !v.length)) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
  var cola = function () {
    var c = leerLS(COLA, []);
    return Array.isArray(c) ? c : [];
  };
  function guardarCola(c) {
    if (c.length > TOPE) c = c.slice(c.length - TOPE); // se bota la más vieja
    guardarLS(COLA, c);
  }
  function quitar(id) {
    guardarCola(cola().filter(function (x) { return x.id !== id; }));
  }
  function nuevoId() {
    var a = new Uint8Array(10), s = "";
    try {
      crypto.getRandomValues(a);
    } catch (e) {
      for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    }
    for (var j = 0; j < a.length; j++) s += (a[j] < 16 ? "0" : "") + a[j].toString(16);
    return s;
  }
  function conTiempo(url, opt, ms) {
    var ctl = null;
    try {
      ctl = new AbortController();
      opt.signal = ctl.signal;
    } catch (e) {}
    var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) {} }, ms);
    return fetch(url, opt).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  function json(r) {
    var ct = (r.headers.get("Content-Type") || "").toLowerCase();
    if (ct.indexOf("json") < 0) throw new Error("no es json");
    return r.json();
  }
  var LEIDO = {}; // "modo|periodo|n" -> { t, data }
  // manda UNA partida: { puesto, puntos } si entró · { rechazado } si el servidor no la acepta (se bota) · null si hay que esperar
  function mandarUna(x) {
    return conTiempo(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: x.id, modo: x.modo, apodo: x.apodo, luchador: x.luchador, d: x.d }) }, 8000)
      .then(function (r) {
        if (r.status === 200) {
          return json(r).then(function (j) {
            quitar(x.id);
            if (x.modo === "h" || x.modo === "s") { // t51/copa: los lotes de peleas y los torneos no van a "mis partidas"
              var m = leerLS(MIOS, []);
              m = (Array.isArray(m) ? m : []).concat([{ id: x.id, m: x.modo, pts: j.puntos, pe: x.modo === "h" ? x.d.ganadas : x.d.peleas, ti: x.d.tiempoSeg, pu: j.puesto, t: Date.now() }]).slice(-20);
              guardarLS(MIOS, m);
            }
            for (var k in LEIDO) if (k.indexOf(x.modo + "|") === 0 || (api.copa51 && k !== "resumen")) delete LEIDO[k]; // t51/copa: copas, ganadas y perdidas salen en todas las listas
            var out = { puesto: j.puesto, puntos: j.puntos };
            if (api.copa51) for (var kk in j) if (!(kk in out)) out[kk] = j[kk]; // t51/copa: + copa, copas, puesto de la COPA FESTIGAME...
            return out;
          });
        }
        if (r.status === 400 || r.status === 413) {
          quitar(x.id); // no tiene arreglo: no se vuelve a mandar
          return json(r).then(function (j) { return { rechazado: (j && j.error) || "datos", motivo: j && j.motivo }; }, function () { return { rechazado: "datos" }; });
        }
        return null; // 429, 5xx, sin servidor: queda en la cola
      })
      .catch(function () { return null; });
  }
  var enviando = false;
  function mandar() {
    if (enviando) return Promise.resolve();
    var c = cola();
    if (!c.length) return Promise.resolve();
    enviando = true;
    var i = 0;
    function sig() {
      var c2 = cola();
      if (i >= c.length || !c2.length) return Promise.resolve();
      var x = c[i++];
      if (!c2.some(function (y) { return y.id === x.id; })) return sig();
      return mandarUna(x).then(function (r) { return r === null ? null : sig(); });
    }
    return sig().then(function () { enviando = false; }, function () { enviando = false; });
  }
  api.mandar = mandar;
  api.cola = cola;
  api.mios = function () { var m = leerLS(MIOS, []); return Array.isArray(m) ? m : []; };
  // enviar(modo "h"|"s", apodo, luchador, d) -> Promise<{ puesto, puntos } | { rechazado } | null>
  api.enviar = function (modo, apodo, luchador, d) {
    try {
      var x = { id: nuevoId(), modo: modo, apodo: apodo, luchador: luchador, d: d, t: Date.now() };
      var c = cola();
      c.push(x);
      guardarCola(c);
      if (enviando) return Promise.resolve(null);
      enviando = true;
      return mandarUna(x).then(function (r) {
        enviando = false;
        if (r !== null) setTimeout(mandar, 500); // si había otras esperando
        return r;
      }, function () { enviando = false; return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  };
  // leer(modo, periodo, n) -> Promise<{ lista, total, yo } | null>
  api.leer = function (modo, periodo, n) {
    var k = modo + "|" + periodo + "|" + (n || 10), L = LEIDO[k];
    if (L && Date.now() - L.t < VIGENCIA) return Promise.resolve(L.data);
    var ap = api.apodo();
    return conTiempo(API + "?modo=" + modo + "&periodo=" + periodo + "&n=" + (n || 10) + (ap ? "&yo=" + encodeURIComponent(ap) : "") + (/[?&]suma55=0(&|$)/.test(q) ? "&suma=0" : "") /* t55/suma: ?suma55=0 = la mejor partida */, { cache: "no-store" }, 7000)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return json(r); })
      .then(function (data) {
        if (!data || !Array.isArray(data.lista)) return null;
        LEIDO[k] = { t: Date.now(), data: data };
        return data;
      })
      .catch(function () { return null; });
  };
  // los luchadores más jugados y las horas (de las estadísticas t45: /api/resumen)
  api.luchadores = function () {
    var L = LEIDO.resumen;
    if (L && Date.now() - L.t < VIGENCIA) return Promise.resolve(L.data);
    return conTiempo("/api/resumen", {}, 7000)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return json(r); })
      .then(function (data) {
        if (!data || !Array.isArray(data.luchadores)) return null;
        LEIDO.resumen = { t: Date.now(), data: data };
        return data;
      })
      .catch(function () { return null; });
  };
  // ---------- t51/copa ----------
  // la COPA FESTIGAME: { modo: "fg", copa: { nombre, hasta, activa... }, lista: [{ apodo, copas, torneos, arcade, luchador, fav }], yo }
  api.leerFG = function (n) {
    if (!api.copa51) return nada();
    var k = "fg|" + (n || 10), L = LEIDO[k];
    if (L && Date.now() - L.t < VIGENCIA) return Promise.resolve(L.data);
    var ap = api.apodo();
    return conTiempo(API + "?modo=fg&n=" + (n || 10) + (ap ? "&yo=" + encodeURIComponent(ap) : ""), { cache: "no-store" }, 7000)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return json(r); })
      .then(function (data) {
        if (!data || !Array.isArray(data.lista)) return null;
        LEIDO[k] = { t: Date.now(), data: data };
        return data;
      })
      .catch(function () { return null; });
  };
  // la ficha de un apodo: { apodo, copas, torneos, ganadas, perdidas, pct, racha, fav, copaFG }
  api.ficha = function (ap) {
    ap = ap || api.apodo();
    if (!api.copa51 || !ap) return nada();
    var k = "ficha|" + ap, L = LEIDO[k];
    if (L && Date.now() - L.t < VIGENCIA) return Promise.resolve(L.data);
    return conTiempo(API + "?jugador=" + encodeURIComponent(ap), { cache: "no-store" }, 7000)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return json(r); })
      .then(function (data) { LEIDO[k] = { t: Date.now(), data: data }; return data; })
      .catch(function () { return null; });
  };
  // las PELEAS contra la CPU se juntan aquí (sin internet: se guardan) y salen en UN envío "p" cada PEL_LOTE peleas o al soltar()
  var PEL = "cf3_cop51_pel", PEL_LOTE = 20;
  api.peleasJuntas = function () { var x = leerLS(PEL, null); return x && typeof x === "object" && x.ap ? x : null; };
  api.soltar = function (ya) {
    try {
      var x = api.peleasJuntas();
      if (!x || !(x.g + x.p > 0)) return false;
      guardarLS(PEL, null);
      var c = cola();
      c.push({ id: nuevoId(), modo: "p", apodo: x.ap, luchador: "otro", d: { g: x.g, p: x.p, s: Math.max(x.s | 0, 6 * (x.g + x.p)), l: x.l }, t: Date.now() });
      guardarCola(c);
      if (ya !== false) setTimeout(mandarQuieto, 300);
      return true;
    } catch (e) {
      return false;
    }
  };
  // pelea(luchador, gano, segundos): la llama game.js al terminar cada pelea que cuenta (persona con apodo contra la CPU)
  api.pelea = function (k, gano, seg) {
    try {
      var ap = api.apodo();
      if (!api.copa51 || !ap || typeof k !== "string") return;
      var x = api.peleasJuntas();
      if (x && x.ap !== ap) api.soltar(), (x = null); // cambió el apodo: lo de antes sale con el apodo de antes
      x = x || { ap: ap, g: 0, p: 0, s: 0, l: {} };
      if (gano) x.g++;
      else x.p++;
      x.s += Math.max(6, Math.min(1800, Math.round(seg || 0)));
      var l = x.l[k] || [0, 0];
      x.l[k] = [l[0] + 1, l[1] + (gano ? 1 : 0)];
      guardarLS(PEL, x);
      if (x.g + x.p >= PEL_LOTE) api.soltar();
    } catch (e) {}
  };
  // <<< t51/copa
  api.apodo = function () {
    var a = leerLS(APODO, "");
    return typeof a === "string" && a !== "-" ? a : "";
  };
  api.salto = function () { return leerLS(APODO, "") === "-"; };
  api.saltar = function () { guardarLS(APODO, "-"); };
  // ponerApodo(s): true si sirve (pasa el filtro de rank-reglas.js); "" lo borra (se vuelve a pedir)
  api.ponerApodo = function (s) {
    if (!s) return guardarLS(APODO, null), true;
    var R = window.CF_RANKR;
    if (!R || !R.apodoOk(s).ok) return false;
    guardarLS(APODO, R.normalizarApodo(s));
    for (var k in LEIDO) if (k !== "resumen") delete LEIDO[k];
    return true;
  };
  // lo que quedó esperando: al volver internet y al abrir el juego
  // t48/ranking: game.js pone api.quieto (false en una pelea); si hay pelea, espera y vuelve a mirar en 20 s
  api.quieto = function () { return true; };
  function mandarQuieto() {
    var q = true;
    try { q = api.quieto(); } catch (e) {}
    if (!q) return void setTimeout(mandarQuieto, 20000);
    mandar();
  }
  window.addEventListener("online", function () { setTimeout(mandarQuieto, 800); }); // t48/ranking: mandarQuieto (antes mandar)
  setTimeout(mandarQuieto, 4000); // t48/ranking: mandarQuieto (antes mandar)
})();
