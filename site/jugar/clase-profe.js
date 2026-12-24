/* =========================================================
   LA CLASE DEL PROFE (28-nov): tutorial jugable conducido por el Profesor Rossa.
   Se entra por la carta "LA CLASE DEL PROFE" del menú 3.0. Cada lección tiene una consigna grande con el botón
   según el control que estés usando (teclado, mando o táctil); al lograrla sale "¡COMPLETE LA LECCIÓN!" y la nota
   (del 1 al 7, como en el colegio). Las notas quedan guardadas (localStorage "cf3_clase_profe").
   Usa el motor del juego por window.__CLASE_KIT (game.js) y engancha en: la escena "clase3", el muñeco de práctica,
   practiceTick, el dibujo de la pelea, la pausa (VOLVER A LA CLASE) y voice/say (sin garabatos). Notas: docs/t28-clase-profe.md
   Sin destellos: nada parpadea; los avisos aparecen y quedan quietos.
   t35/clase (1-dic): vuelve el DISEÑO DEL 2.0 ("CLASES DEL PROFE ROSSA"): la pantalla de VHS con marco de madera, combos
   lección por lección con sus cuadritos ✔, "◀◀ REBOBINANDO..." si se corta el combo, "¡BIEN, ALUMNO!" y el set del Profe
   Rossa como mapa (SOLO para la clase). El diseño de la t28 queda detrás de CLASE35_VAR = "3.0" (o ?clase=3.0). Ver docs/t35-clase.md
   ========================================================= */
(() => {
  "use strict";
  const K = window.__CLASE_KIT;
  if (!K) return;
  const { W, H, game, CHARS, MAX_HP, MAX_POWER } = K;
  const PK = K.PROFE.k; // el que da la clase (Rossa, o Salomón si Rossa no tuviera permiso)
  // t35/clase: el interruptor. "2.0" (por defecto) = el diseño de las CLASES DEL PROFE ROSSA del 2.0; "3.0" = el de la t28.
  // Para comparar: window.CLASE35_VAR = "3.0" antes de cargar este archivo, o abrir el juego con ?clase=3.0
  let CLASE35_VAR = window.CLASE35_VAR === "3.0" ? "3.0" : "2.0";
  try {
    const q = new URLSearchParams(location.search).get("clase");
    if (q === "3.0" || q === "2.0") CLASE35_VAR = q;
  } catch (e) {}
  const V20 = CLASE35_VAR === "2.0";
  // el mapa: con el diseño 2.0, EL SET DEL PROFE ROSSA (solo existe para la clase: no se elige ni sale al azar)
  const MAPA = V20 && K.stIdx("rossa") >= 0 ? "rossa" : K.MAP50_LAB || "henkka"; // t50/mapas: Henkka salió del juego (FESTIGAME) // 30-nov: Henkka, bajo techo y sin lluvia (antes el set de Morandé, que salió del 3.0)
  const GUARDA = "cf3_clase_profe";

  /* ---------- guardado (localStorage con try/catch) ---------- */
  function leer() {
    try {
      const o = JSON.parse(localStorage.getItem(GUARDA) || "{}");
      return o && typeof o === "object" ? Object.assign({ notas: {} }, o, { notas: Object.assign({}, o.notas) }) : { notas: {} };
    } catch (e) {
      return { notas: {} };
    }
  }
  function guardar(o) {
    try {
      localStorage.setItem(GUARDA, JSON.stringify(o));
    } catch (e) {}
  }
  let datos = leer();

  /* ---------- ¿con qué está jugando? (el último que se usó) ---------- */
  let dev = K.touch.active ? "tactil" : "teclado";
  window.addEventListener("keydown", () => (dev = "teclado"), true);
  window.addEventListener("touchstart", () => (dev = "tactil"), { capture: true, passive: true });
  function padMira() {
    for (const gp of K.padList()) if (gp.buttons.some((b) => b && b.pressed) || gp.axes.some((a) => Math.abs(a) > 0.5)) dev = "mando";
  }
  // cada botón: en el mando (ícono), en el teclado (tecla) y en la pantalla táctil (el botón redondo)
  const BOT = {
    punch: { pad: "X", tec: "F", tac: "GOLPE", col: "#1d4fae" },
    hpunch: { pad: "Y", tec: "V", tac: "FUERTE", col: "#a8800f" },
    kick: { pad: "A", tec: "G", tac: "PATADA", col: "#257a31" },
    hkick: { pad: "B", tec: "B", tac: "P.FUERTE", col: "#a3221f" },
    special: { pad: "RT", tec: "R", tac: "ESPECIAL", col: "#7b3fd6" },
    taunt: { pad: "LB", tec: "T", tac: "BURLA", col: "#6a2a9e" },
    dash: { pad: "LT", tec: "Q", tac: "CORRER", col: "#6a2a9e" },
    cargar: { pad: "↓ + LB", tec: "↓ + T", tac: "CARGAR", col: "#b8551c" }, // 28-nov: CARGA MANUAL (mantener). 29-nov: ↓ + BURLA en PC
  };
  // t34/ajustes: si se cambiaron las teclas o los botones en AJUSTES > CONTROLES, la clase muestra los nuevos
  const nomAj = (b) => {
    const A = window.__AJ34;
    if (!A || !BOT[b] || dev === "tactil") return null;
    if (b === "cargar") return "↓ + " + nomAj("taunt");
    return dev === "mando" ? A.nomBoton(A.PAD_BTN[b][0]) : A.nomTecla(A.BIND.p1[b][0]);
  };
  const nomBot = (b) => (BOT[b] ? nomAj(b) || BOT[b][dev === "mando" ? "pad" : dev === "tactil" ? "tac" : "tec"] : b);

  /* ---------- la consigna: texto con teclas, botones y flechas dibujados ---------- */
  function anchoTok(t, s) {
    if (typeof t === "string") return K.pixelW(t, s);
    if (t.d) return s * 1.9;
    const n = nomBot(t.b);
    if (dev === "mando") return ((n.length > 1 ? 38 : 30) * s) / 13 + s * 0.3;
    if (dev === "tactil") return K.pixelW(n, Math.round(s * 0.62)) + s * 1.3;
    return Math.max(s * 1.9, K.pixelW(n, s) + s * 1.0);
  }
  function dibTok(t, x, y, s, col) {
    const ctx = K.ctx,
      w = anchoTok(t, s);
    if (typeof t === "string") return K.pixelText(t, x, y, s, col, "left", "#0d1f16"), w;
    ctx.save();
    if (t.d) {
      // flecha: tecla cuadrada en el teclado, palanca redonda en el mando y en la pantalla
      ctx.fillStyle = "#f4f1e6";
      if (dev === "teclado") K.rrect(x + s * 0.1, y - s * 0.85, s * 1.7, s * 1.7, s * 0.3);
      else ctx.beginPath(), ctx.arc(x + w / 2, y, s * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(2, s * 0.14);
      ctx.strokeStyle = "#1d1430";
      ctx.stroke();
      ctx.restore();
      K.pixelText(t.d, x + w / 2, y + 1, Math.round(s * 0.95), "#1d1430", "center", null);
      return w;
    }
    const n = nomBot(t.b);
    if (dev === "mando") {
      ctx.restore();
      K.drawBtnGlyph(n, x + w / 2, y, s / 13);
      return w;
    }
    if (dev === "tactil") {
      ctx.fillStyle = BOT[t.b].col;
      K.rrect(x + s * 0.1, y - s * 0.8, w - s * 0.2, s * 1.6, s * 0.8);
      ctx.fill();
      ctx.lineWidth = Math.max(2, s * 0.12);
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.restore();
      K.pixelText(n, x + w / 2, y + 1, Math.round(s * 0.62), "#fff", "center", null);
      return w;
    }
    ctx.fillStyle = "#f4f1e6";
    K.rrect(x + s * 0.1, y - s * 0.85, w - s * 0.2, s * 1.7, s * 0.3);
    ctx.fill();
    ctx.lineWidth = Math.max(2, s * 0.14);
    ctx.strokeStyle = "#1d1430";
    ctx.stroke();
    ctx.restore();
    K.pixelText(n, x + w / 2, y + 1, s, "#1d1430", "center", null);
    return w;
  }
  // una línea centrada; si no cabe, achica la letra
  function linea(toks, cx, y, s, maxW, col = "#fff") {
    let tot = toks.reduce((a, t) => a + anchoTok(t, s), 0);
    while (tot > maxW && s > 9) s--, (tot = toks.reduce((a, t) => a + anchoTok(t, s), 0));
    let x = cx - tot / 2;
    for (const t of toks) x += dibTok(t, x, y, s, col);
    return s;
  }

  /* ---------- sin garabatos: los clips cuyo texto viene tapado con {#@%} no suenan en la clase ---------- */
  let feos = null;
  function juntarFeos() {
    feos = new Set();
    const visto = new Set();
    const mira = (o, d) => {
      if (!o || typeof o !== "object" || visto.has(o) || d > 6) return;
      visto.add(o);
      if (Array.isArray(o) && typeof o[0] === "string" && typeof o[1] === "string" && /\{#@%\}/.test(o[1])) feos.add(o[0]);
      for (const k in o) if (typeof o[k] === "object") mira(o[k], d + 1);
    };
    for (const k in CHARS) mira(CHARS[k], 0);
  }
  function calla(nombre) {
    if (!feos) juntarFeos();
    return !!nombre && feos.has(nombre);
  }

  /* ---------- el alumno (con quién juegas) y el muñeco ---------- */
  const alumnos = () =>
    K.ROSTER.filter((k) => CHARS[k] && K.conPermiso(k) && !CHARS[k].duo && !CHARS[k].hermano && !CHARS[k].dosFases && !CHARS[k].boss);
  function alumnoActual() {
    const L = alumnos();
    if (L.includes(datos.alumno)) return datos.alumno;
    if (L.includes(game.p1char) && game.p1char !== PK) return game.p1char; // el profe da la clase: el alumno es otro
    return L.includes("salomon") ? "salomon" : L[0]; // 29-nov: era Guru (en pausa)
  }
  const munecoDe = (a) => (a !== PK ? PK : alumnos().find((k) => k !== PK) || "salomon");
  const habla = (nombre) => (PK === "prof" && K.conPermiso("prof") ? K.voice("prof", nombre, true, 3) : 0);

  /* ---------- GANCHO: CARGAR ENERGÍA (mantener botón). Otro equipo lo programa (28-nov) ----------
     Si existe window.__GG.cargaManual (o window.CF_CARGA_MANUAL), la lección aparece sola; si no, se salta.
     Contrato (opcional todo): { boton: "taunt" (clave de BOT), activa: (f) => bool (¿está cargando?) }.
     Sin "activa", se aprueba cuando el luchador junta 50 de poder desde 0 en la lección. Ver docs/t28-clase-profe.md */
  const cargaApi = () => (window.__GG && window.__GG.cargaManual) || window.CF_CARGA_MANUAL || null;

  /* ---------- las lecciones ---------- */
  const CMD = ["shot", "shot2", "rush", "tatsu", "rekka1", "dp", "fdp", "over", "slide", "tech", "firma"];
  const CTRL42C = !/[?&](ctrl42|ctrl41|esp38)=0/.test(location.search); // t42/control: ↓↘→ + [X] quedó vacío
  // t43/ajustes (3-dic): el creador NO quiere la lección en ↓↘→ + PATADA. Se saca: la lección vuelve a pedir el cuarto de vuelta
  // + GOLPE de antes, pero en la dirección donde HOY vive el tiro (←↓→ + [X]), porque ↓↘→ + [X] quedó vacío. ?clase43=0 = como t42
  const CLASE43 = CTRL42C && !/[?&]clase43=0/.test(location.search);
  const adel = (f) => (f.facing > 0 ? "→" : "←");
  const atras = (f) => (f.facing > 0 ? "←" : "→");
  const LECC = [
    {
      k: "mover", c: "MOVERSE", t: "MOVERSE, SALTAR Y AGACHARSE", dist: 560, ideal: 15,
      profe: "¡YA, A SENTARSE! PRIMERO LO BÁSICO, COMO EN EDUCACIÓN FÍSICA.",
      pasos: () => [["camina", "CAMINA"], ["salta", "SALTA"], ["agacha", "AGÁCHATE"]],
      consigna: (f) => [[{ d: "←" }, { d: "→" }, " CAMINA   ", { d: "↑" }, " SALTA   ", { d: "↓" }, " AGÁCHATE"]],
      ayuda: () => (dev === "tactil" ? "MUEVE EL STICK DE LA IZQUIERDA" : dev === "mando" ? "CON EL STICK O LA CRUCETA" : "CON LAS FLECHAS (O W A S D)"),
      revisa(C, f) {
        if (f.state === "walk") C.n.walk = (C.n.walk || 0) + C.dt;
        if (f.state === "crouch") C.n.agacha = (C.n.agacha || 0) + C.dt;
        if (C.n.walk > 0.35) C.ok.camina = 1;
        if (f.state === "jump" || f.airborne) C.ok.salta = 1;
        if (C.n.agacha > 0.25) C.ok.agacha = 1;
      },
    },
    {
      k: "golpes", c: "LOS 4 GOLPES", t: "LOS CUATRO GOLPES", dist: 300, ideal: 15,
      profe: "CADA BOTÓN ES UN GOLPE. ¡PRUEBE LOS CUATRO, SIN MIEDO!",
      pasos: () => ["punch", "hpunch", "kick", "hkick"].map((b) => [b, nomBot(b)]),
      consigna: () => [[{ b: "punch" }, " ", { b: "hpunch" }, " ", { b: "kick" }, " ", { b: "hkick" }, "  PRUEBA LOS 4"]],
      ayuda: () => "GOLPE, GOLPE FUERTE, PATADA Y PATADA FUERTE",
      anillos: () => ["punch", "hpunch", "kick", "hkick"],
      revisa(C, f, d, c1) {
        for (const b of ["punch", "hpunch", "kick", "hkick"]) if (c1[b]) C.ok[b] = 1;
      },
    },
    {
      k: "combo", c: "UN COMBO DE 3", t: "UN COMBO DE 3", dist: 230, ideal: 20,
      profe: "TRES GOLPES SEGUIDITOS: ¡SIN PARAR, COMO DICTADO!",
      pasos: (C) => [["combo", "GOLPES SEGUIDOS: " + Math.min(3, C.n.mejor || 0) + "/3"]],
      consigna: () => [[{ b: "punch" }, " ", { b: "punch" }, " ", { b: "punch" }, "  ¡RÁPIDO Y PEGADITO!"]],
      ayuda: () => "ACÉRCATE Y APRIETA TRES VECES SIN ESPERAR",
      anillos: () => ["punch"],
      revisa(C, f, d) {
        const pegado = ["hurt", "launch", "slip", "dizzy"].includes(d.state);
        if (pegado) C.n.mejor = Math.max(C.n.mejor || 0, d.combo || 0);
        else if ((C.n.mejor || 0) < 3) C.n.mejor = 0;
        if ((C.n.mejor || 0) >= 3) C.ok.combo = 1;
      },
    },
    {
      k: "especial", c: "UN ESPECIAL", t: "UN ESPECIAL", dist: 330, ideal: 25,
      profe: CLASE43 ? "MEDIA VUELTA Y UN GOLPE: ¡ESO ES UN ESPECIAL, MIJO!" : "UN CUARTO DE VUELTA Y UN BOTÓN: ¡ESO ES UN ESPECIAL, MIJO!", // t43/ajustes
      pasos: () => [["esp", "ESPECIAL"]],
      // t42/control (2-dic): ↓↘→ + [X] quedó vacío (el tiro es ←↓→ + [X]): la consigna pide la patada. ?ctrl42=0 = como antes
      consigna: (f) => (CLASE43 ? [[{ d: atras(f) }, { d: "↓" }, { d: adel(f) }, " + ", { b: "punch" }, "  (¡TU TIRO!)"]] : CTRL42C ? [[{ d: "↓" }, { d: f.facing > 0 ? "↘" : "↙" }, { d: adel(f) }, " + ", { b: "kick" }, "  (O ", { d: atras(f) }, { d: "↓" }, { d: adel(f) }, " + ", { b: "punch" }, ": TU TIRO)"]] : [[{ d: "↓" }, { d: f.facing > 0 ? "↘" : "↙" }, { d: adel(f) }, " + ", { b: "punch" }, "  (O UNA PATADA)"]]),
      ayuda: () => (CLASE43 ? (dev === "tactil" ? "GIRA EL STICK DE ATRÁS, POR ABAJO, HACIA ADELANTE Y TOCA GOLPE" : "SEGUIDITO: ATRÁS, ABAJO, ADELANTE Y EL GOLPE") : dev === "tactil" ? (CTRL42C ? "GIRA EL STICK DE ABAJO HACIA ADELANTE Y TOCA PATADA" : "GIRA EL STICK DE ABAJO HACIA ADELANTE Y TOCA GOLPE") : "SEGUIDITO: ABAJO, DIAGONAL, ADELANTE Y EL BOTÓN"),
      anillos: () => (CLASE43 ? ["punch"] : ["punch", "kick"]), // t43/ajustes: solo el golpe
      revisa(C, f) {
        if (f.state === "attack" && CMD.includes(f.mvName)) C.ok.esp = 1;
      },
    },
    {
      k: "bloqueo", c: "BLOQUEAR", t: "BLOQUEAR", dist: 330, ideal: 25, ataca: true,
      profe: "SI LE PEGAN, MANTENGA ATRÁS. ¡NO SE ME DISTRAIGA!",
      tipo: (C) => ((C.n.alto || 0) < 2 ? "alto" : "bajo"),
      pasos: (C) => [["alto", "BLOQUEA ALTO " + Math.min(2, C.n.alto || 0) + "/2"], ["bajo", "BLOQUEA BAJO"]],
      consigna: (f, C) =>
        C.at && C.at.tipo === "bajo"
          ? [["¡VIENE BAJO! MANTÉN ", { d: f.facing > 0 ? "↙" : "↘" }, " ATRÁS + ABAJO"]]
          : [["CUANDO TE PEGUE, MANTÉN ", { d: atras(f) }, " (ATRÁS)"]],
      ayuda: () => "ATRÁS = HACIA EL LADO CONTRARIO DEL RIVAL",
      revisa(C, f, d) {
        const t = C.at && C.at.tipo;
        if (C.ev.bloqueo && t === "alto") (C.n.alto = (C.n.alto || 0) + 1), C.n.alto >= 2 && (C.ok.alto = 1);
        if (C.ev.bloqueo && t === "bajo" && f.blockLow) C.ok.bajo = 1;
      },
    },
    {
      k: "parada", c: "¡LA PARADA!", t: "¡LA PARADA!", dist: 330, ideal: 35, ataca: true, lento: true,
      profe: "SE PONE CELESTE Y GANA PODER. ¡ESTO ES DE ALUMNO AVANZADO!",
      tipo: (C) => (!C.ok.palto ? "alto" : "bajo"),
      pasos: () => [["palto", "PARADA ALTA"], ["pbajo", "PARADA BAJA"]],
      consigna: (f, C) =>
        C.at && C.at.tipo === "bajo"
          ? [["¡ES BAJO! JUSTO ANTES TOCA ", { d: "↓" }, " (ABAJO)"]]
          : [["JUSTO ANTES DEL GOLPE TOCA ", { d: adel(f) }, " (ADELANTE)"]],
      ayuda: () => "UN TOQUE, NO LO MANTENGAS. ¡TE PONES CELESTE Y GANAS PODER!",
      revisa(C) {
        if (C.ev.parada && C.at) C.ok[C.at.tipo === "bajo" ? "pbajo" : "palto"] = 1;
      },
    },
    {
      k: "carga", c: "CARGAR ENERGÍA", t: "CARGAR ENERGÍA", dist: 420, ideal: 20, opcional: true, poder: 0,
      disponible: () => !!cargaApi(),
      profe: "MANTENGA EL BOTÓN, COMO QUIEN ESTUDIA PA' LA PRUEBA.",
      pasos: () => [["carga", "JUNTA ENERGÍA"]],
      consigna: () => [["MANTÉN ", { b: (cargaApi() && cargaApi().boton) || "taunt" }, " APRETADO"]],
      ayuda: () => "MIRA CÓMO SE LLENA LA BARRA DE PODER (ABAJO)",
      anillos: () => [(cargaApi() && cargaApi().boton) || "taunt"],
      revisa(C, f) {
        const api = cargaApi();
        if (api && typeof api.activa === "function") {
          try {
            if (api.activa(f)) C.n.carga = (C.n.carga || 0) + C.dt;
          } catch (e) {}
          if (C.n.carga > 0.6) C.ok.carga = 1;
        }
        if (f.power - (C.p0 || 0) >= 50) C.ok.carga = 1;
      },
    },
    {
      k: "super", c: "EL SÚPER", t: "EL SÚPER", dist: 330, ideal: 15, poder: MAX_POWER, espera: true,
      profe: "BARRA LLENA, SÚPER LISTO. ¡ESTO VA PA' LA NOTA!",
      pasos: () => [["super", "¡SÚPER!"]],
      consigna: () => [["BARRA LLENA: APRIETA ", { b: "special" }, "  ¡Y A LUCIRSE!"]],
      ayuda: () => "CON 1 BARRA SALE EL ESPECIAL; CON LAS 3 LLENAS, EL ULTRA",
      anillos: () => ["special"],
      revisa(C, f) {
        if (["super", "ultra"].includes(f.state)) C.ok.super = 1;
      },
    },
    {
      k: "examen", c: "EXAMEN FINAL", t: "EXAMEN FINAL", dist: 420, ideal: 60, examen: true, poder: 100,
      profe: "GÁNELE CON TODO LO QUE APRENDIÓ. ¡Y NADA DE COPIAR!",
      pasos: () => [["ko", "¡DÉJALO K.O.!"]],
      consigna: (f, C, d) => [[d && d.def.key === PK ? "¡GÁNALE AL PROFE! COMBOS, ESPECIALES Y SÚPER" : "¡GÁNALE AL MUÑECO! COMBOS, ESPECIALES Y SÚPER"]],
      ayuda: () => "MIENTRAS MÁS VIDA TE QUEDE, MEJOR NOTA",
      revisa(C, f, d) {
        if (d.hp <= 0) C.ok.ko = 1;
      },
    },
  ];
  /* ---------- t35/clase: LAS LECCIONES CON EL DISEÑO DEL 2.0 ----------
     Las del 2.0 eran COMBOS lección por lección (X X X, X X Y, por abajo y al cielo...) con cuadritos que se marcan
     golpe a golpe y la cinta que se REBOBINA si el combo se corta. Se juntan con lo que el 3.0 necesita enseñar hoy:
     moverse, los 4 golpes, el comando, bloquear, la parada, cargar energía, el súper, el ultra, el remate al mareado y el examen.
     Cada golpe que conecta deja una "etiqueta" (con qué botón salió y si iba agachado: ver golpe() y tick()); un combo
     se revisa en orden, como en el 2.0. Así no depende del nombre del golpe de cada luchador. */
  const BTN4 = ["punch", "hpunch", "kick", "hkick"];
  const calza = (p, t) => (p.b === "ultra" ? t.b === "ultra" : t.b !== "ultra" && (p.b === "any" || p.b === t.b) && (!p.down || t.down));
  function avance(pasos, seq) {
    let k = 0;
    for (const t of seq || []) if (k < pasos.length && calza(pasos[k], t)) k++;
    return k;
  }
  const comboLec = (o) =>
    Object.assign(
      {
        dist: 230, ideal: 20, rebobina: true,
        pasos: () => o.combo.map((q, i) => ["s" + i, q.txt || ""]),
        revisa(C) {
          const n = avance(o.combo, C.seq);
          C.prog = n;
          o.combo.forEach((q, i) => (C.ok["s" + i] = i < n ? 1 : 0));
        },
      },
      o,
    );
  const porK = (k) => LECC.find((q) => q.k === k);
  const X = { b: "punch" }, Y = { b: "hpunch" }, A = { b: "kick" }, B = { b: "hkick" }, RT = { b: "special" };
  const rmBtn = (f) => {
    const R = f && K.remateMareo && K.remateMareo(f);
    return R && R.b === "hk" ? "hkick" : "hpunch";
  };
  const LECC20 = [
    Object.assign({}, porK("mover"), { t: "MOVERSE" }),
    Object.assign({}, porK("golpes"), {
      t: "LOS CUATRO GOLPES",
      consigna: () => [[X, " ", Y, " ", A, " ", B]],
      ayuda: () => "GOLPE, GOLPE FUERTE, PATADA Y PATADA FUERTE: PRUEBA LOS CUATRO.",
    }),
    comboLec({
      k: "combo", c: "EL COMBO BÁSICO", t: "EL COMBO BÁSICO",
      combo: [X, X, X],
      profe: "TRES GOLPES SEGUIDITOS: ¡SIN PARAR, COMO DICTADO!",
      consigna: () => [[X, " ", X, " ", X]],
      ayuda: () => "APRIETA " + nomBot("punch") + " TRES VECES SEGUIDAS, SIN PARAR.",
      anillos: () => ["punch"],
    }),
    comboLec({
      k: "fuerte", c: "DE LIGERO A FUERTE", t: "DE LIGERO A FUERTE",
      combo: [X, X, X, Y], // en el 2.0 era X X Y; en el 3.0 el gancho de X X Y no alcanza a casi nadie: X X X Y sí conecta
      profe: "TRES SUAVECITOS Y UNO CON GANAS. ¡ASÍ SE ESCRIBE UN COMBO!",
      consigna: () => [[X, " ", X, " ", X, " ", Y]],
      ayuda: () => "TRES GOLPES RÁPIDOS Y REMATA CON EL FUERTE.",
      anillos: () => ["punch", "hpunch"],
    }),
    comboLec({
      k: "bajo", c: "POR ABAJO Y AL CIELO", t: "POR ABAJO Y AL CIELO",
      combo: [{ b: "punch", down: true }, { b: "hpunch", down: true }],
      profe: "AGÁCHESE, PÉGUELE EN LOS PIES Y MÁNDELO A VOLAR.",
      consigna: () => [[{ d: "↓" }, "+", X, "   ", { d: "↓" }, "+", Y]],
      ayuda: () => "AGACHADO: UN GOLPE BAJO Y SIGUE CON EL GANCHO AL CIELO.",
      anillos: () => ["punch", "hpunch"],
    }),
    Object.assign({}, porK("especial"), {
      c: "EL COMANDO", t: "EL COMANDO",
      consigna: (f) => (CLASE43 ? [[{ d: atras(f) }, { d: "↓" }, { d: adel(f) }, " + ", X, "  (¡TU TIRO!)"]] : [[{ d: "↓" }, { d: f.facing > 0 ? "↘" : "↙" }, { d: adel(f) }, " + ", X, "  (O UNA PATADA)"]]), // t43/ajustes: ↓↘→ + [X] quedó vacío: el comando de la clase es el tiro
    }),
    Object.assign({}, porK("bloqueo"), {
      pasos: () => [["alto1", "ALTO"], ["alto", "ALTO"], ["bajo", "BAJO"]],
      revisa(C, f, d) {
        porK("bloqueo").revisa(C, f, d);
        if ((C.n.alto || 0) >= 1) C.ok.alto1 = 1;
      },
    }),
    porK("parada"),
    porK("carga"),
    Object.assign({}, porK("super"), {
      poder: 200, lleno: true,
      profe: "DOS BARRAS: ¡EL SÚPER! ESTO VA PA' LA NOTA.",
      consigna: () => [["2 BARRAS LLENAS: APRIETA ", RT]],
      ayuda: () => "CON 1 BARRA SALE EL ESPECIAL, CON 2 EL SÚPER Y CON LAS 3, EL ULTRA.",
    }),
    comboLec({
      k: "ultra", c: "EL ULTRA COMBO", t: "EL ULTRA COMBO", poder: MAX_POWER, lleno: true, espera: true, dist: 250, ideal: 25,
      combo: [{ b: "any" }, { b: "any" }, { b: "any" }, { b: "ultra" }],
      profe: "TRES GOLPES Y EL ULTRA. ¡ESTE ERA EL EXAMEN DEL AÑO PASADO!",
      consigna: () => [[X, " ", X, " ", X, "  Y AL TIRO ", RT]],
      ayuda: () => "PEGA TRES GOLPES Y REMATA CON EL ULTRA (TIENES LAS 3 BARRAS).",
      anillos: () => ["punch", "special"],
    }),
    {
      k: "remate", c: "REMATE AL MAREADO", t: "EL REMATE AL MAREADO", dist: 250, ideal: 15, mareado: true, opcional: true,
      disponible: () => !!K.remateMareo && !!K.startDizzy,
      profe: "¡QUEDÓ MAREADO! AHORA, EL GOLPE MÁS FUERTE QUE TENGA.",
      pasos: () => [["remate", "REMATE"]],
      consigna: (f) => [["¡ESTÁ MAREADO! ACÉRCATE Y APRIETA ", { b: rmBtn(f) }]],
      ayuda: () => "CON EL RIVAL MAREADO, ESE BOTÓN SACA TU REMATE MÁS FUERTE.",
      anillos: () => [rmBtn(game.fighters && game.fighters[0])],
      revisa(C) {
        if (C.n.remate) C.ok.remate = 1;
      },
    },
    porK("examen"),
  ];
  const LISTA = V20 ? LECC20 : LECC;
  const activas = () => LISTA.filter((L) => !L.opcional || L.disponible());

  /* ---------- notas ---------- */
  const fmt = (n) => (n == null ? "—" : n.toFixed(1).replace(".", ","));
  function notaDe(C, L, f) {
    if (L.examen) return Math.round((4 + (3 * Math.max(0, f.hp)) / MAX_HP) * 10) / 10;
    const n = 7 - Math.max(0, C.t - L.ideal) / 20 - (C.malos || 0) * 0.3;
    return Math.round(Math.max(4, Math.min(7, n)) * 10) / 10;
  }
  const comentario = (n) => (n >= 6.8 ? "¡EXCELENTE, ALUMNO! ¡UN SIETE!" : n >= 6 ? "¡MUY BIEN! PA' LA LIBRETA." : n >= 5 ? "BIEN, PERO HAY QUE ESTUDIAR MÁS." : "APROBADO RASPANDO... ¡PERO APROBADO!");
  const promedio = () => {
    const ns = activas().map((L) => datos.notas[L.k]).filter((n) => typeof n === "number");
    return ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null;
  };

  /* ---------- entrar, salir y cambiar de lección ---------- */
  const lob = { sel: 0, diploma: null, frase: 0 };
  function abrir() {
    K.unlockAudio();
    datos = leer();
    lob.sel = primeraSinNota();
    lob.diploma = null;
    lob.frase = Math.floor(Math.random() * SALUDOS.length);
    K.startScene("clase3");
    habla("prof_sabi");
  }
  function empezar(i) {
    const lista = activas();
    const al = alumnoActual();
    datos.alumno = al;
    guardar(datos);
    game.clase = { lista, i: Math.max(0, Math.min(lista.length - 1, i)), prep: false, fase: "juego", t: 0, dt: 0, ft: 0, ok: {}, n: {}, ev: {}, diff0: game.diff };
    game.story = null;
    game.trial = null;
    game.demo = false;
    game.modo3 = null;
    game.mode = 5;
    game.p1char = al;
    game.p2char = munecoDe(al);
    game.skins = [0, 0];
    K.newMatch(); // en game.js, newMatch3 no hace nada cuando hay clase
    const st = K.stIdx(MAPA);
    game.stage = st >= 0 ? st : Math.max(0, K.stIdx(K.MAP50_LAB || "henkka")); // t50/mapas
    game.practice.power = false;
    game.practice.dummy = 0;
    game.practice.koFacil = false;
    K.entrar(K.newRound);
  }
  function apagar() {
    const C = game.clase;
    if (!C) return;
    if (C.diff0 != null) game.diff = C.diff0;
    if (game.practice) game.practice.koFacil = false;
    game.clase = null;
  }
  // la primera lección que todavía no tiene nota (si están todas, la primera)
  function primeraSinNota() {
    const i = activas().findIndex((q) => typeof datos.notas[q.k] !== "number");
    return i < 0 ? 0 : i;
  }
  function volver(diploma) {
    apagar();
    datos = leer();
    lob.sel = primeraSinNota();
    lob.diploma = diploma || null;
    K.startScene("clase3");
  }
  // deja la lección lista: los dos en su lugar, quietos, con la vida llena
  function prep() {
    const C = game.clase,
      L = C.lista[C.i],
      [f, d] = game.fighters;
    Object.assign(C, { prep: true, fase: "juego", t: 0, ft: 0, ok: {}, n: {}, ev: {}, malos: 0, at: null, nota: null, seq: [], prog: 0, rew: 0, libreT: 0, mvPrev: null, mvTag: null, ultBtn: null }); // t35/clase: + el combo (seq) y la cinta
    const [l, r] = K.bordes,
      mid = (l + r) / 2,
      dist = L.dist || 320;
    for (const q of [f, d]) {
      q.mv = null;
      q.special = null;
      q.ultra = null;
      q.combo = 0;
      q.vx = q.vy = 0;
      q.y = 0;
      q.hp = q.lagHp = MAX_HP;
      q.setState("idle");
    }
    f.x = mid - dist / 2;
    d.x = mid + dist / 2;
    f.facing = 1;
    d.facing = -1;
    f.power = L.poder || 0;
    d.power = 0;
    C.p0 = f.power;
    C.parAt = f.parryAt;
    C.sinRelleno = !!L.examen;
    game.practice.koFacil = !!L.examen;
    if (L.examen) (d.hp = d.lagHp = 50), (game.diff = 0); // pelea corta contra el profe, en FÁCIL
    else if (C.diff0 != null) game.diff = C.diff0;
    K.cam.x = mid;
    if (L.mareado) C.n.mt = 0.4; // t35/clase: el muñeco queda mareado altiro
    if (L.examen) habla("prof_vengai");
  }

  /* ---------- cada cuadro de la pelea (antes de mover a los luchadores) ---------- */
  function tick(dt, c1) {
    const C = game.clase;
    if (!C || !game.fighters) return;
    padMira();
    game.parryFlash = 0; // la parada no pinta la pantalla de celeste en la clase (queda el luchador celeste y el aro)
    const [f, d] = game.fighters;
    if (game.phase === "intro") return void (C.prep = false);
    if (!C.prep) prep();
    const L = C.lista[C.i];
    C.dt = dt;
    C.t += dt;
    C.rew = Math.max(0, (C.rew || 0) - dt); // t35/clase: la cinta rebobinando
    // eventos de este cuadro (los revisa cada lección)
    C.ev = {};
    if (f.state === "block" && C.estPrev !== "block") C.ev.bloqueo = 1;
    if (["hurt", "launch"].includes(f.state) && !["hurt", "launch"].includes(C.estPrev)) C.ev.golpeado = 1;
    if (f.parryAt != null && f.parryAt !== C.parAt) (C.ev.parada = 1), (C.parAt = f.parryAt);
    // t35/clase: con qué botón salió cada golpe (para los combos del 2.0) y el ULTRA que cierra un combo
    for (const b of BTN4) if (c1 && c1[b]) C.ultBtn = { b, down: !!c1.down, t: game.time };
    if (f.state === "attack" && f.mv) {
      if (f.mv !== C.mvPrev) {
        const u = C.ultBtn && game.time - C.ultBtn.t < 0.5 ? C.ultBtn : null;
        C.mvTag = { b: u ? u.b : "?", down: !!(u && u.down) || !!f.mv.crouch || !!f.mv.lowBody };
        C.mvPrev = f.mv;
      }
    } else C.mvPrev = null;
    if (f.state === "ultra" && C.estPrev !== "ultra" && C.seq && C.seq.length) C.seq.push({ b: "ultra" });
    C.estPrev = f.state;
    // la parada de la clase: golpes lentos (la preparación del muñeco va al 40 %) y un toque que vale medio segundo
    if (L.lento && d.state === "attack" && d.mv && d.t < d.mv.st && K.hitStop <= 0 && !game.superFx) d.t -= dt * 0.6;
    if (L.k === "parada" && C.at && ["pega", "golpe"].includes(C.at.fase)) {
      const tap = C.at.tipo === "bajo" ? "downTapT" : "fwdTapT";
      if (f[tap] != null && f[tap] > C.at.t0 && !C.at.toque) C.at.toque = f[tap]; // el primer toque después del aviso
      if (C.at.toque && game.time - C.at.toque < 0.45) f[tap] = game.time - 0.01; // vale 0,45 s (en la pelea normal, 0,16 s)
    }
    if (C.fase === "juego") {
      // t35/clase: el remate al mareado: el muñeco vuelve a quedar mareado; el súper y el ultra: la barra vuelve a llenarse
      if (L.mareado && game.phase === "fight") {
        C.n.mt = ["idle", "walk", "crouch"].includes(d.state) ? (C.n.mt || 0) + dt : 0;
        if (C.n.mt > 0.5) (C.n.mt = 0), K.startDizzy(d), (d.dizzyT = 6);
      }
      if (L.lleno && ["idle", "walk", "crouch", "jump"].includes(f.state) && !game.superFx && !game.entrada) f.power = Math.max(f.power, L.poder || 0);
      L.revisa(C, f, d, c1);
      if (C.ev.golpeado && L.ataca) {
        C.malos++;
        if (C.malos % 2 === 1) K.say(d, pick(["¡ATENTO, ALUMNO!", "¡ASÍ NO SE HACE!", "¡OTRA VEZ, SIN MIEDO!"]), 1.2);
      }
      if (C.ev.parada) K.popText(f.x, 470, "¡SE PUSO CELESTE! +PODER", { size: 30, color: "#9fe3ff", life: 1.4, vy: -20, rot: 0 });
      if (L.pasos(C).every(([k]) => C.ok[k])) {
        C.fase = "listo";
        C.ft = 0;
        C.nota = notaDe(C, L, f);
        const antes = datos.notas[L.k];
        datos = leer();
        datos.notas[L.k] = Math.max(C.nota, typeof antes === "number" ? antes : 0);
        if (L.examen) datos.aprobado = true;
        guardar(datos);
        K.SFX.max && K.SFX.max();
        if (L.examen) habla("prof_dejaste");
        else if (V20) {
          // t35/clase: como en el 2.0: "¿SABÍ LO QUE ES ESO?" (con su voz) y "¡BIEN, ALUMNO!"
          const quien = f.def.key === PK ? f : d,
            dd = habla(PK === "prof" ? "prof_sabi" : K.PROFE.v);
          K.say(quien, K.PROFE.dice, dd || 1.4);
        } else habla(pick(["prof_sabi", "prof_latuya", "prof_lava"]));
      } else if (V20 && L.rebobina) {
        // t35/clase: si el combo se corta a medias, el profe REBOBINA LA CINTA (como en el 2.0, pero sin estática que parpadee)
        const libre = ["idle", "walk", "crouch", "block", "jump"].includes(d.state);
        const ocupado = game.superFx || game.entrada || ["super", "ultra", "special"].includes(f.state);
        C.libreT = libre && !ocupado ? (C.libreT || 0) + dt : 0;
        if (C.libreT > 0.7 && C.seq.length && C.prog < L.combo.length) {
          C.seq = [];
          C.prog = 0;
          C.rew = 1.1;
          C.malos++;
          C.libreT = 0;
          for (const k in C.ok) C.ok[k] = 0;
          K.tone(300, 0.25, "sawtooth", 0.2, -150);
          C.rewTxt = pick(["¡OTRA VEZ, PÁJARO!", "¡NO, NO, NO! ¡DE NUEVO!", "¡ASÍ NO SE HACE!", "¡SIN PARAR, ALUMNO!"]);
        }
      }
    } else if (C.fase === "listo") {
      C.ft += dt;
      const ocupado = game.superFx || ["super", "ultra", "special"].includes(f.state) || game.entrada;
      if (C.ft > 2.8 && !(L.espera && ocupado)) {
        if (C.i + 1 < C.lista.length) (C.i++, prep());
        else return void volver({ t: 0, prom: promedio() });
      }
    }
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // t35/clase: cada golpe del alumno que conecta (gancho en takeHit de game.js): arma el combo de la lección
  function golpe(from, l) {
    const C = game.clase;
    if (!C || !C.prep || C.fase !== "juego" || !game.fighters || from !== game.fighters[0] || !l) return;
    if (from.mv && from.mv.remateMareo) C.n.remate = 1;
    if ((l.combo || 0) <= 1) C.seq = [];
    C.seq.push(C.mvTag || { b: "?" });
    C.libreT = 0;
  }

  /* ---------- el muñeco: quieto, o tira golpes anunciados, o pelea (examen) ---------- */
  function muneco(me, opp, dt, ai) {
    const c = { left: false, right: false, down: false, up: false, punch: false, hpunch: false, kick: false, hkick: false, special: false, taunt: false, dash: false };
    const C = game.clase,
      L = C && C.lista[C.i];
    if (!L || !C.prep || game.phase !== "fight") return c;
    if (L.examen) return C.fase === "juego" ? ai(me, opp, dt) : c;
    if (!L.ataca || C.fase !== "juego") return c;
    const A = C.at || (C.at = { fase: "espera", t: 0, tipo: L.tipo(C) });
    A.t += dt;
    const hacia = opp.x > me.x ? "right" : "left",
      lejos = opp.x > me.x ? "left" : "right",
      dx = Math.abs(opp.x - me.x);
    if (A.fase === "espera") {
      if (dx > 380) c[hacia] = true; // que no se aleje mucho
      if (A.t > (L.lento ? 1.5 : 1.2)) Object.assign(A, { fase: "acerca", t: 0, tipo: L.tipo(C) });
    } else if (A.fase === "acerca") {
      if (dx > 180 && A.t < 3) c[hacia] = true;
      else Object.assign(A, { fase: "pega", t: 0, t0: game.time, toque: 0 });
    } else if (A.fase === "pega") {
      if (A.tipo === "bajo") c.down = true;
      if (A.t > 0.14 && me.state !== "attack") (c.kick = true), (A.fase = "golpe"), (A.t = 0);
    } else if (A.fase === "golpe") {
      if (A.tipo === "bajo" && me.state === "attack") c.down = true;
      if (A.t > 0.25 && me.state !== "attack") Object.assign(A, { fase: "vuelve", t: 0 });
    } else if (A.fase === "vuelve") {
      if (A.t < 0.45 && dx < 360) c[lejos] = true;
      if (A.t > 0.6) Object.assign(A, { fase: "espera", t: 0, tipo: L.tipo(C) });
    }
    return c;
  }

  /* ---------- dibujo encima de la pelea ---------- */
  // t40/menu40 (30-nov): el cuadro de la clase ya no tapa la cabeza de los luchadores. Es más chico, va pegado bajo las
  // barras de vida y, si alguien salta y su cabeza queda debajo del cuadro, el cuadro se vuelve transparente DE A POCO
  // (y vuelve igual de suave): nunca destella. cajaVela = opacidad actual (1 = normal).
  let cajaVela = 1;
  function cabezaDebajo(x, y, w, h) {
    if (!K.worldToScreen) return false;
    for (const f of game.fighters || []) {
      if (!f || !f.def) continue;
      const alto = (f.def.frames && f.def.frames.idle && f.def.frames.idle[1]) || 300,
        z = (K.cam && K.cam.z) || 1,
        sp = K.worldToScreen(f.x, K.GROUND - f.y - alto - 10),
        hx = 85 * z,
        hy = 120 * z;
      if (sp.x + hx > x && sp.x - hx < x + w && sp.y + hy > y && sp.y < y + h) return true;
    }
    return false;
  }
  function velaCaja(x, y, w, h) {
    const dt = game.dtReal || 1 / 60,
      meta = cabezaDebajo(x, y, w, h) ? 0.28 : 1;
    cajaVela += (meta - cajaVela) * Math.min(1, dt * 7); // ~0,3 s en ir y volver
    return cajaVela;
  }
  function pizarra(x, y, w, h) {
    const ctx = K.ctx;
    ctx.save();
    ctx.fillStyle = "#6b4423";
    K.rrect(x - 8, y - 8, w + 16, h + 16, 14);
    ctx.fill();
    ctx.fillStyle = "#173d2b";
    K.rrect(x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < 5; i++) ctx.fillRect(x + 30 + i * (w / 5), y + 10 + ((i * 37) % (h - 30)), w / 7, 3);
    ctx.restore();
  }
  function dibujar() {
    const C = game.clase;
    if (!C || !game.fighters) return;
    game.parryFlash = 0;
    const L = C.lista[C.i];
    if (!L) return;
    if (V20) return dibujar20(C, L); // t35/clase
    dibujar30(C, L);
  }
  // anillos fijos (sin parpadeo) alrededor de los botones de la pantalla que pide la lección
  function anillos(C, L) {
    const ctx = K.ctx;
    if (dev === "tactil" && K.touch.active && L.anillos && C.fase === "juego") {
      ctx.save();
      ctx.strokeStyle = "#ffd23b";
      ctx.lineWidth = 6;
      for (const id of L.anillos(C)) {
        const b = K.TBTN.find((q) => q.id === id);
        if (b) ctx.beginPath(), ctx.arc(b.x, b.y, b.r * 1.22, 0, Math.PI * 2), ctx.stroke();
      }
      ctx.restore();
    }
  }
  function dibujar30(C, L) {
    const ctx = K.ctx,
      [f, d] = game.fighters;
    anillos(C, L);
    const x = 150,
      y = 166,
      w = W - 300,
      h = 146;
    // t40/menu40: la pizarra entera al 80 % desde arriba al centro (queda de y = 168 a 285) y transparente si hay una cabeza debajo
    const ES = 0.8,
      Y0 = 168;
    ctx.save();
    ctx.globalAlpha = velaCaja(W / 2 - ((w + 16) * ES) / 2, Y0 - 8 * ES, (w + 16) * ES, (h + 16) * ES);
    ctx.translate(W / 2, Y0);
    ctx.scale(ES, ES);
    ctx.translate(-W / 2, -y);
    pizarra(x, y, w, h);
    K.portrait({ def: CHARS[PK], skin: 0 }, x + 14, y + 22, 100, false);
    const n = C.lista.length;
    K.pixelText(`LECCIÓN ${C.i + 1}/${n} · ${L.t}`, x + 132, y + 20, 17, "#ffd23b", "left", "#0d1f16");
    const hablando = C.t < 4.5 && C.fase === "juego";
    const maxW = w - 150;
    if (C.fase === "listo") K.pixelText(L.examen ? "¡APROBASTE EL EXAMEN!" : "¡ASÍ SE HACE!", x + 132 + maxW / 2, y + 62, 26, "#3bd66a", "center", "#0d1f16");
    else for (const [j, toks] of L.consigna(f, C, d).entries()) linea(toks, x + 132 + maxW / 2, y + 62 + j * 36, 26, maxW - 10);
    const sub = hablando ? "«" + L.profe + "»" : L.ayuda();
    K.pixelText(sub, x + 132 + maxW / 2, y + 98, K.pixelCabe(sub, 15, maxW - 10), hablando ? "#fff3c4" : "#c8e6d2", "center", null);
    // pasos (se van marcando)
    const P = L.pasos(C);
    let px = x + 132;
    for (const [k, txt] of P) {
      const ok = !!C.ok[k],
        tw = K.pixelW(txt, 11) + 46;
      ctx.fillStyle = ok ? "#3bd66a" : "rgba(255,255,255,0.12)";
      K.rrect(px, y + 118, tw, 24, 12);
      ctx.fill();
      // la cajita: vacía, o con el visto bueno
      ctx.lineWidth = 2;
      ctx.strokeStyle = ok ? "#0d1f16" : "#e8f3ec";
      ctx.strokeRect(px + 10, y + 124, 12, 12);
      if (ok) ctx.beginPath(), ctx.moveTo(px + 12, y + 130), ctx.lineTo(px + 16, y + 134), ctx.lineTo(px + 21, y + 126), ctx.stroke();
      K.pixelText(txt, px + 30 + (tw - 36) / 2, y + 130, 11, ok ? "#0d1f16" : "#e8f3ec", "center", null);
      px += tw + 10;
    }
    K.pixelText(dev === "teclado" ? "ESC: PAUSA" : dev === "mando" ? "START: PAUSA" : "PAUSA: BOTÓN DE ARRIBA", x + w - 12, y + 130, 10, "#9fc7b0", "right", null);
    ctx.restore(); // t40/menu40
    aviso(C, L, f, d, 298); // t40/menu40: antes 324
    notaGrande(C, "¡COMPLETE LA LECCIÓN!");
  }
  // aviso del golpe que viene (bloqueo y parada): quieto, sin parpadear
  function aviso(C, L, f, d, y0) {
    const ctx = K.ctx;
    if (L.ataca && C.fase === "juego" && C.at) {
      const A = C.at,
        bajo = A.tipo === "bajo";
      let txt = null,
        col = "#ffd23b";
      if (A.fase === "espera" || A.fase === "acerca") txt = bajo ? "¡AHÍ VA UNO BAJO!" : "¡AHÍ VA UNO ALTO!";
      if (A.fase === "pega" || (A.fase === "golpe" && d.state === "attack" && d.mv && d.t < d.mv.st + d.mv.ac)) {
        if (L.k === "parada") (txt = bajo ? "¡AHORA! ↓" : "¡AHORA! " + adel(f)), (col = "#9fe3ff");
        else (txt = bajo ? "¡ATRÁS + ABAJO!" : "¡ATRÁS!"), (col = "#9fe3ff");
      }
      if (txt) {
        ctx.save();
        ctx.fillStyle = "rgba(13,31,22,0.82)";
        const tw = K.pixelW(txt, 24) + 48; // t40/menu40: más chico (antes letra 30 y 56 de alto) para no tapar las cabezas
        K.rrect(W / 2 - tw / 2, y0, tw, 44, 22);
        ctx.fill();
        ctx.restore();
        K.pixelText(txt, W / 2, y0 + 23, 24, col, "center", "#0d1f16");
      }
    }
  }
  // ¡COMPLETE LA LECCIÓN! (o ¡BIEN, ALUMNO!) y la nota (entra suave, sin destello)
  function notaGrande(C, titulo, col = "#3bd66a", fondo = "rgba(13,31,22,0.92)") {
    const ctx = K.ctx;
    if (C.fase === "listo") {
      const k = Math.min(1, C.ft / 0.35),
        s = 0.85 + 0.15 * k;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.translate(W / 2, 430);
      ctx.scale(s, s);
      ctx.fillStyle = fondo;
      K.rrect(-360, -88, 720, 176, 20);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = col;
      ctx.stroke();
      K.richText(titulo, 0, -42, 46, { color: col, italic: true, lw: 9 });
      K.pixelText("NOTA: " + fmt(C.nota), 0, 14, 34, C.nota >= 6 ? "#ffd23b" : "#ffffff", "center", "#0d1f16");
      K.pixelText(comentario(C.nota), 0, 58, 14, "#e8f3ec", "center", null);
      ctx.restore();
    }
  }

  /* ---------- la sala de clases (escena "clase3"): lecciones, notas y el alumno ---------- */
  const SALUDOS = ["¡YA, JÓVENES! A SENTARSE QUE EMPIEZA LA CLASE.", "BUENOS DÍAS, ALUMNO. HOY APRENDEMOS A PELEAR COMO LA GENTE.", "SAQUEN UNA HOJITA... ¡NO, MENTIRA! HOY ES CLASE PRÁCTICA."];
  function escena() {
    const ctx = K.ctx,
      dt = game.dtReal || 1 / 60;
    if (game.fresh) (game.fresh = false), K.pedirMapa(MAPA);
    padMira();
    K.fondoVivo(dt, MAPA);
    ctx.fillStyle = "rgba(7,11,30,0.55)";
    ctx.fillRect(0, 0, W, H);
    const L = activas(),
      n = L.length,
      AL = alumnos();
    // opciones: las lecciones (2 columnas), el alumno y VOLVER
    const iAl = n,
      iVol = n + 1,
      tot = n + 2;
    lob.sel = K.clamp(lob.sel, 0, tot - 1);
    const tp = K.tapPoint;
    K.tapPoint = null;
    if (lob.diploma) return diploma(tp);
    const enRej = lob.sel < n;
    if (K.anyPressed("w", "arrowup")) (lob.sel = enRej ? (lob.sel >= 2 ? lob.sel - 2 : lob.sel) : lob.sel === iAl ? Math.max(0, n - 1) : iAl), K.SFX.move();
    else if (K.anyPressed("s", "arrowdown")) (lob.sel = enRej ? (lob.sel + 2 < n ? lob.sel + 2 : iAl) : Math.min(iVol, lob.sel + 1)), K.SFX.move();
    let cambiaAl = 0;
    if (K.anyPressed("a", "arrowleft")) lob.sel === iAl ? (cambiaAl = -1) : enRej && lob.sel % 2 === 1 && ((lob.sel -= 1), K.SFX.move());
    if (K.anyPressed("d", "arrowright")) lob.sel === iAl ? (cambiaAl = 1) : enRej && lob.sel % 2 === 0 && lob.sel + 1 < n && ((lob.sel += 1), K.SFX.move());
    let go = K.anyPressed("enter", " ", "f", "k") ? lob.sel : -1;
    // celda de cada lección (t35/clase: la medida depende del diseño; lugar() la entrega a las pruebas)
    const G = lugar(n),
      { cw, chh, gx, x0, y0, yAl, yVol, bh, celda } = G;
    const dentro = (p, x, y, w, h) => p && p.x > x && p.x < x + w && p.y > y && p.y < y + h;
    if (tp) {
      for (let i = 0; i < n; i++) {
        const [cx, cy] = celda(i);
        if (dentro(tp, cx, cy, cw, chh)) (lob.sel === i || K.MOBILE || K.touch.active ? (go = i) : 0), (lob.sel = i);
      }
      if (dentro(tp, x0, yAl, 70, bh)) (lob.sel = iAl), (cambiaAl = -1);
      if (dentro(tp, x0 + 2 * cw + gx - 70, yAl, 70, bh)) (lob.sel = iAl), (cambiaAl = 1);
      if (dentro(tp, x0 + 2 * cw + gx - 300, yVol, 300, bh)) go = iVol;
    }
    if (cambiaAl) {
      const cur = alumnoActual(),
        j = (AL.indexOf(cur) + cambiaAl + AL.length) % AL.length;
      datos.alumno = AL[j];
      guardar(datos);
      K.SFX.move();
    }
    if (V20) sala20(G, L, n, iAl, iVol); // t35/clase: la sala con el diseño del 2.0
    else sala30(G, L, n, iAl, iVol);
    // barra de abajo
    ctx.fillStyle = "rgba(7,11,63,0.95)";
    ctx.fillRect(0, H - 50, W, 50);
    const ayuda =
      dev === "tactil" || K.MOBILE ? "TOCA UNA LECCIÓN PARA EMPEZAR · LAS QUE SIGUEN VIENEN SOLAS" : dev === "mando" ? "CRUCETA ELIGE · [A] EMPIEZA · [B] VUELVE" : "FLECHAS ELIGEN · ENTER EMPIEZA · ← → CAMBIA EL ALUMNO · ESC VUELVE";
    if (dev === "mando") K.glyphText(ayuda, W / 2, H - 25, 12, "#B6F910", "center");
    else K.pixelText(ayuda, W / 2, H - 25, 11, "#B6F910", "center", null);
    if (K.anyPressed("escape")) return K.SFX.select(), void K.startScene("menu3");
    if (go >= 0) {
      K.SFX.select();
      if (go === iVol) return void K.startScene("menu3");
      const al = alumnoActual();
      if (go === iAl) return void ((datos.alumno = AL[(AL.indexOf(al) + 1) % AL.length]), guardar(datos));
      K.pressed.clear();
      empezar(go);
    }
  }
  // t35/clase: dónde va cada cosa de la sala (las pruebas tocan con esto)
  function lugar(n = activas().length) {
    const G = V20 ? { cw: 372, chh: 52, gx: 14, gy: 8, x0: 480, y0: 106, bh: 50, sep: 10 } : { cw: 372, chh: 62, gx: 14, gy: 12, x0: 470, y0: 150, bh: 56, sep: 14 };
    G.celda = (i) => [G.x0 + (i % 2) * (G.cw + G.gx), G.y0 + Math.floor(i / 2) * (G.chh + G.gy)];
    G.filas = Math.ceil(n / 2);
    G.yAl = G.y0 + G.filas * (G.chh + G.gy) + 6;
    G.yVol = G.yAl + G.bh + G.sep;
    G.ancho = 2 * G.cw + G.gx;
    return G;
  }
  function sala30(G, L, n, iAl, iVol) {
    const ctx = K.ctx,
      { cw, chh, gx, x0, y0, yAl, yVol, celda } = G;
    // título y el profe
    K.richText("LA CLASE DEL PROFE", W / 2, 62, 58, { color: "#ffd23b", italic: true, lw: 12, stroke: "#4a1206" });
    const im = K.ret3(PK);
    if (im) {
      const hh = 470,
        ww = (hh * im.width) / im.height;
      ctx.drawImage(im, 230 - ww / 2, H - 40 - hh, ww, hh);
    } else K.portrait({ def: CHARS[PK], skin: 0 }, 110, 300, 240, false);
    // globo del profe
    const saludo = SALUDOS[lob.frase % SALUDOS.length];
    ctx.fillStyle = "#fff8e6";
    K.rrect(40, 118, 400, 96, 18);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(200, 212), ctx.lineTo(240, 212), ctx.lineTo(230, 246), ctx.closePath(), ctx.fill();
    partir(saludo, 30).forEach((l, i) => K.pixelText(l, 240, 146 + i * 24, 12, "#1d1430", "center", null));
    // la pizarra con las lecciones
    pizarra(x0 - 22, y0 - 22, 2 * cw + gx + 44, yVol - y0 + 86);
    L.forEach((Q, i) => {
      const [cx, cy] = celda(i),
        sel = lob.sel === i,
        nota = datos.notas[Q.k];
      ctx.fillStyle = sel ? "#ffd23b" : "rgba(255,255,255,0.08)";
      K.rrect(cx, cy, cw, chh, 12);
      ctx.fill();
      ctx.lineWidth = sel ? 4 : 2;
      ctx.strokeStyle = sel ? "#ffffff" : "rgba(232,243,236,0.45)";
      ctx.stroke();
      const tc = sel ? "#1d1430" : "#f4f1e6";
      K.pixelText(i + 1 + ".", cx + 16, cy + chh / 2, 14, tc, "left", null);
      K.pixelText(Q.c, cx + 52, cy + chh / 2, K.pixelCabe(Q.c, 14, cw - 140), tc, "left", null);
      const tn = typeof nota === "number";
      ctx.fillStyle = tn ? (nota >= 4 ? "#3bd66a" : "#ff5a5a") : "rgba(255,255,255,0.14)";
      K.rrect(cx + cw - 78, cy + 12, 66, chh - 24, 8);
      ctx.fill();
      K.pixelText(tn ? fmt(nota) : "—", cx + cw - 45, cy + chh / 2 + 1, 14, tn ? "#0d1f16" : "#cfe3d6", "center", null);
    });
    // el alumno
    const sAl = lob.sel === iAl,
      al = alumnoActual(),
      anchoF = 2 * cw + gx;
    ctx.fillStyle = sAl ? "#ffd23b" : "rgba(255,255,255,0.08)";
    K.rrect(x0, yAl, anchoF, 56, 12);
    ctx.fill();
    const tcA = sAl ? "#1d1430" : "#f4f1e6";
    K.pixelText("◀", x0 + 34, yAl + 29, 20, tcA, "center", null);
    K.pixelText("▶", x0 + anchoF - 34, yAl + 29, 20, tcA, "center", null);
    K.pixelText("ALUMNO: " + ((CHARS[al] && CHARS[al].name) || al), x0 + anchoF / 2, yAl + 29, K.pixelCabe("ALUMNO: " + ((CHARS[al] && CHARS[al].name) || al), 15, anchoF - 150), tcA, "center", null);
    // promedio y VOLVER
    const pr = promedio();
    K.pixelText("PROMEDIO: " + fmt(pr) + (datos.aprobado ? "  · ¡APROBADO!" : ""), x0 + 8, yVol + 28, 14, pr != null && pr >= 4 ? "#3bd66a" : "#cfe3d6", "left", "#0d1f16");
    const sV = lob.sel === iVol;
    ctx.fillStyle = sV ? "#ffd23b" : "rgba(255,255,255,0.08)";
    K.rrect(x0 + anchoF - 300, yVol, 300, 56, 12);
    ctx.fill();
    K.pixelText("VOLVER AL MENÚ", x0 + anchoF - 150, yVol + 29, 14, sV ? "#1d1430" : "#f4f1e6", "center", null);
  }

  /* =========================================================
     t35/clase: EL DISEÑO DEL 2.0 ("CLASES DEL PROFE ROSSA")
     · En la pelea: la pantalla de VHS con marco de madera arriba (como el 2.0): el Profe, "📼 CLASES DEL PROFE ROSSA",
       LECCIÓN n/N: NOMBRE, la consigna con los botones (los que el jugador configuró), los cuadritos ✔ a la derecha y
       el consejo abajo. Si el combo se corta: "◀◀ REBOBINANDO..." (franjas que suben suaves, sin la estática del 2.0,
       que parpadeaba). Al lograrlo: "¿SABÍ LO QUE ES ESO?" y "¡BIEN, ALUMNO!" con la nota.
     · La sala: el dibujo de la carta CLASES del 2.0 (el Profe en la pizarra con la tele) y las lecciones como
       CINTAS VHS en un estante, con su nota pegada.
     ========================================================= */
  const SALUDOS20 = ["TE ENSEÑO LOS COMBOS LECCIÓN POR LECCIÓN. SI FALLAS, ¡REBOBINO LA CINTA!", "¡YA, JÓVENES! A SENTARSE, QUE HOY HAY CLASE DE VIDEO.", "SAQUEN UNA HOJITA... ¡NO, MENTIRA! HOY ES CLASE PRÁCTICA."];
  let arte = null; // el dibujo de la carta CLASES del 2.0 (assets/img/mode-clases.jpg)
  function arteClases() {
    const G = window.__GG && window.__GG.IMG && window.__GG.IMG["mode-clases"];
    if (G && G.width) return G;
    if (!arte) (arte = new Image()), (arte.src = "assets/img/mode-clases.jpg");
    return arte.complete && arte.naturalWidth ? arte : null;
  }
  const nomProfe = () => (PK === "prof" ? "PROFE ROSSA" : K.PROFE.nom);
  // una línea de consigna alineada a la izquierda (achica la letra si no cabe)
  function lineaIzq(toks, x, y, s, maxW, col) {
    let tot = toks.reduce((a, t) => a + anchoTok(t, s), 0);
    while (tot > maxW && s > 9) s--, (tot = toks.reduce((a, t) => a + anchoTok(t, s), 0));
    for (const t of toks) x += dibTok(t, x, y, s, col);
    return s;
  }
  // la tele del 2.0: marco oscuro, madera, pantalla verde oscuro con líneas quietas
  function tele(x, y, w, h, rew) {
    const ctx = K.ctx;
    ctx.save();
    ctx.fillStyle = "#12081f";
    K.rrect(x - 8, y - 8, w + 16, h + 16, 16);
    ctx.fill();
    ctx.fillStyle = "#6b5a4a";
    K.rrect(x - 4, y - 4, w + 8, h + 8, 14);
    ctx.fill();
    ctx.fillStyle = "#0b1a14";
    K.rrect(x, y, w, h, 10);
    ctx.fill();
    ctx.beginPath();
    K.rrect(x, y, w, h, 10);
    ctx.clip();
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let yy = y; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 2);
    if (rew > 0) {
      // rebobinando: tres franjas claras que suben despacio (nada que parpadee)
      ctx.fillStyle = "rgba(220,240,230,0.10)";
      for (let i = 0; i < 3; i++) {
        const yy = y + h - ((((1.1 - rew) * 180 + (i * h) / 3) % h) + h) % h;
        ctx.fillRect(x, yy, w, 9);
      }
    }
    ctx.restore();
  }
  function dibujar20(C, L) {
    const ctx = K.ctx,
      [f, d] = game.fighters;
    anillos(C, L);
    // t40/menu40: antes 880 x 150 en y = 170 (llegaba a y = 328 y tapaba las cabezas); ahora 760 x 104 en y = 172
    // (termina en y ≈ 284; las cabezas paradas quedan cerca de y = 325) y con una consigna de 2 líneas crece 30 px
    const lineas = C.fase === "listo" ? 1 : Math.max(1, L.consigna(f, C, d).length),
      w = 760,
      h = 104 + (lineas - 1) * 30,
      x = W / 2 - w / 2,
      y = 172;
    ctx.save();
    ctx.globalAlpha = velaCaja(x - 8, y - 8, w + 16, h + 16);
    tele(x, y, w, h, C.rew);
    K.portrait({ def: CHARS[PK], skin: 0 }, x + 12, y + 14, 76, false);
    const tx = x + 102,
      n = C.lista.length;
    // arriba: la lección (grande) y, a la derecha, la marca de la cinta
    const marca = "📼 CLASES DEL " + nomProfe() + "  " + (C.rew > 0 ? "◀◀ REW" : "▶ PLAY");
    K.pixelText(marca, x + w - 16, y + 17, 9, C.rew > 0 ? "#ffffff" : "#9fc7b0", "right", null);
    const tit = `LECCIÓN ${C.i + 1}/${n}: ${L.t}`;
    K.pixelText(tit, tx, y + 18, K.pixelCabe(tit, 15, w - 102 - K.pixelW(marca, 9) - 36), "#ffffff", "left", null);
    // los cuadritos: se marcan golpe a golpe (y se vacían si la cinta se rebobina)
    const P = L.pasos(C),
      q = P.length > 4 ? 22 : 26,
      gap = 6,
      qx0 = x + w - 16 - P.length * (q + gap) + gap;
    P.forEach(([k], i) => {
      const ok = !!C.ok[k] || C.fase === "listo",
        qx = qx0 + i * (q + gap),
        qy = y + 38;
      ctx.fillStyle = ok ? "#3bd66a" : "#2a3a32";
      K.rrect(qx, qy, q, q, 6);
      ctx.fill();
      if (ok) {
        ctx.save();
        ctx.strokeStyle = "#12081f";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(qx + q * 0.24, qy + q * 0.52), ctx.lineTo(qx + q * 0.43, qy + q * 0.72), ctx.lineTo(qx + q * 0.78, qy + q * 0.3);
        ctx.stroke();
        ctx.restore();
      }
    });
    // la consigna, con los botones dibujados
    const maxW = qx0 - tx - 14;
    if (C.fase === "listo") K.pixelText(L.examen ? "¡APROBASTE EL EXAMEN!" : K.PROFE.ok, tx, y + 53, 22, "#3bd66a", "left", "#12081f");
    else for (const [j, toks] of L.consigna(f, C, d).entries()) lineaIzq(toks, tx, y + 53 + j * 30, 24, maxW, "#9fe3ff");
    // abajo: el profe hablando, el consejo, o la cinta rebobinando
    const hablando = C.t < 4.5 && C.fase === "juego" && L.profe;
    const sub = C.rew > 0 ? "◀◀ REBOBINANDO..." : C.fase === "listo" ? "NOTA: " + fmt(C.nota) + " · " + comentario(C.nota) : hablando ? "«" + L.profe + "»" : L.ayuda();
    const col = C.rew > 0 ? "#ffffff" : C.fase === "listo" ? "#ffd23b" : hablando ? "#fff3c4" : "#c9c0da";
    const pausa = dev === "teclado" ? "ESC: PAUSA" : dev === "mando" ? "START: PAUSA" : "PAUSA: ARRIBA";
    K.pixelText(sub, tx, y + h - 15, K.pixelCabe(sub, 13, w - 102 - K.pixelW(pausa, 9) - 30), col, "left", null);
    K.pixelText(pausa, x + w - 16, y + h - 15, 9, "#6f8f80", "right", null);
    ctx.restore();
    // "¡OTRA VEZ, PÁJARO!" mientras rebobina (aparece suave y se queda quieto)
    if (C.rew > 0 && C.rewTxt) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.1 - C.rew) / 0.15, C.rew / 0.2));
      K.richText(C.rewTxt, W / 2, y + h + 40, 32, { color: "#ff9a5a", italic: true, lw: 8 });
      ctx.restore();
    }
    aviso(C, L, f, d, y + h + 14);
    notaGrande(C, L.examen ? "¡APROBADO, ALUMNO!" : "¡BIEN, ALUMNO!", "#3bd66a", "rgba(11,26,20,0.92)");
  }
  // la sala: el dibujo de la carta CLASES del 2.0 a la izquierda y las lecciones como cintas VHS en un estante
  function sala20(G, L, n, iAl, iVol) {
    const ctx = K.ctx,
      { cw, chh, x0, y0, yAl, yVol, bh, celda, ancho } = G;
    K.richText("CLASES DEL " + nomProfe(), W / 2, 52, 50, { color: "#ffd23b", italic: true, lw: 12, stroke: "#4a1206" });
    // el dibujo (si el profe es Rossa), con marco de madera; si no, el retrato grande del profe.
    // Solo la parte de arriba (el Profe, la pizarra y la tele): abajo del dibujo hay alumnos y uno es Guru Guru, que está en pausa
    const im = PK === "prof" ? arteClases() : null,
      CORTE = 0.625, // 450 de 720 px de alto
      ax = 44,
      ay = 104,
      aw = 396,
      ah = im ? (aw * im.height * CORTE) / im.width : 330;
    ctx.fillStyle = "#12081f";
    K.rrect(ax - 12, ay - 12, aw + 24, ah + 24, 14);
    ctx.fill();
    ctx.fillStyle = "#6b4423";
    K.rrect(ax - 7, ay - 7, aw + 14, ah + 14, 10);
    ctx.fill();
    if (im) ctx.drawImage(im, 0, 0, im.width, im.height * CORTE, ax, ay, aw, ah);
    else {
      ctx.fillStyle = "#173d2b";
      ctx.fillRect(ax, ay, aw, ah);
      const r = K.ret3(PK);
      if (r) {
        const hh = ah - 20,
          ww = (hh * r.width) / r.height;
        ctx.drawImage(r, ax + aw / 2 - ww / 2, ay + ah - hh, ww, hh);
      } else K.portrait({ def: CHARS[PK], skin: 0 }, ax + 40, ay + 120, 240, false);
    }
    // lo que dice el profe (cartel abajo del dibujo)
    const saludo = SALUDOS20[lob.frase % SALUDOS20.length],
      lin = partir("«" + saludo + "»", 28),
      cy0 = ay + ah + 26;
    ctx.fillStyle = "#fff8e6";
    K.rrect(ax - 12, cy0, aw + 24, 26 + lin.length * 26, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ax + 90, cy0 + 1), ctx.lineTo(ax + 130, cy0 + 1), ctx.lineTo(ax + 104, cy0 - 18), ctx.closePath(), ctx.fill(); // la colita del globo (habla el Profe)
    lin.forEach((l, i) => K.pixelText(l, ax + aw / 2, cy0 + 26 + i * 26, 13, "#1d1430", "center", null));
    // el estante de cintas
    ctx.fillStyle = "#3b2412";
    K.rrect(x0 - 18, y0 - 14, ancho + 36, G.filas * (chh + G.gy) + 20, 12);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#6b4423";
    ctx.stroke();
    ctx.fillStyle = "#6b4423";
    for (let r = 1; r < G.filas; r++) ctx.fillRect(x0 - 16, y0 + r * (chh + G.gy) - G.gy / 2 - 2, ancho + 32, 4);
    L.forEach((Q, i) => {
      const [cx0, cy] = celda(i),
        sel = lob.sel === i,
        cx = cx0 + (sel ? -8 : 0), // la elegida queda un poco afuera del estante
        nota = datos.notas[Q.k],
        tn = typeof nota === "number";
      // la cinta
      ctx.fillStyle = sel ? "#2e2c3a" : "#1c1b22";
      K.rrect(cx, cy, cw, chh, 6);
      ctx.fill();
      ctx.lineWidth = sel ? 4 : 2;
      ctx.strokeStyle = sel ? "#ffd23b" : "#0b0a10";
      ctx.stroke();
      // la etiqueta (papel con una franja naranja, como la carta del 2.0)
      const lx = cx + 10,
        lw = cw - 96;
      ctx.fillStyle = sel ? "#fff3c4" : "#efe6cf";
      ctx.fillRect(lx, cy + 7, lw, chh - 14);
      ctx.fillStyle = "#ff6a2a";
      ctx.fillRect(lx, cy + 7, 8, chh - 14);
      const num = i + 1 + ".",
        nx = lx + 18 + K.pixelW(num, 13) + 12;
      K.pixelText(num, lx + 18, cy + chh / 2 + 1, 13, "#1d1430", "left", null);
      K.pixelText(Q.c, nx, cy + chh / 2 + 1, K.pixelCabe(Q.c, 13, lx + lw - nx - 8), "#1d1430", "left", null);
      // la rueda de la cinta y la nota pegada
      ctx.fillStyle = "#0b0a10";
      ctx.beginPath();
      ctx.arc(cx + cw - 72, cy + chh / 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tn ? (nota >= 4 ? "#3bd66a" : "#ff5a5a") : "#3a3846";
      K.rrect(cx + cw - 60, cy + 10, 50, chh - 20, 8);
      ctx.fill();
      K.pixelText(tn ? fmt(nota) : "—", cx + cw - 35, cy + chh / 2 + 1, 13, tn ? "#0d1f16" : "#cfc8e0", "center", null);
    });
    // el alumno
    const sAl = lob.sel === iAl,
      al = alumnoActual(),
      nom = "ALUMNO: " + ((CHARS[al] && CHARS[al].name) || al);
    ctx.fillStyle = sAl ? "#ffd23b" : "rgba(18,8,31,0.88)";
    K.rrect(x0, yAl, ancho, bh, 12);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#6b4423";
    ctx.stroke();
    const tcA = sAl ? "#1d1430" : "#f4f1e6";
    K.pixelText("◀", x0 + 34, yAl + bh / 2 + 1, 20, tcA, "center", null);
    K.pixelText("▶", x0 + ancho - 34, yAl + bh / 2 + 1, 20, tcA, "center", null);
    K.pixelText(nom, x0 + ancho / 2, yAl + bh / 2 + 1, K.pixelCabe(nom, 15, ancho - 150), tcA, "center", null);
    // promedio y VOLVER
    const pr = promedio();
    ctx.fillStyle = "rgba(18,8,31,0.88)";
    K.rrect(x0, yVol, ancho - 314, bh, 12);
    ctx.fill();
    K.pixelText("PROMEDIO: " + fmt(pr) + (datos.aprobado ? " · ¡APROBADO!" : ""), x0 + 16, yVol + bh / 2 + 1, 13, pr != null && pr >= 4 ? "#3bd66a" : "#cfe3d6", "left", null);
    const sV = lob.sel === iVol;
    ctx.fillStyle = sV ? "#ffd23b" : "rgba(18,8,31,0.88)";
    K.rrect(x0 + ancho - 300, yVol, 300, bh, 12);
    ctx.fill();
    ctx.strokeStyle = "#6b4423";
    ctx.stroke();
    K.pixelText("VOLVER AL MENÚ", x0 + ancho - 150, yVol + bh / 2 + 1, 14, sV ? "#1d1430" : "#f4f1e6", "center", null);
  }
  function partir(txt, max) {
    const out = [];
    let cur = "";
    for (const p of txt.split(" ")) {
      if (cur && (cur + " " + p).length > max) out.push(cur), (cur = p);
      else cur = cur ? cur + " " + p : p;
    }
    if (cur) out.push(cur);
    return out;
  }
  // diploma al aprobar el examen (se cierra con cualquier botón o tocando)
  function diploma(tp) {
    const ctx = K.ctx,
      D = lob.diploma;
    D.t += game.dtReal || 1 / 60;
    if (!D.dicho) (D.dicho = true), habla("prof_sabi");
    const k = Math.min(1, D.t / 0.4);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = "#fff8e6";
    K.rrect(W / 2 - 430, 110, 860, 480, 24);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#c9a227";
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#7a5a10";
    K.rrect(W / 2 - 406, 134, 812, 432, 16);
    ctx.stroke();
    K.richText("DIPLOMA", W / 2, 190, 64, { color: "#c9a227", italic: true, lw: 10, stroke: "#4a2a06" });
    K.pixelText(V20 ? "LAS CLASES DEL " + nomProfe() + " CERTIFICAN QUE" : "LA CLASE DEL PROFE CERTIFICA QUE", W / 2, 260, 16, "#1d1430", "center", null);
    const al = alumnoActual();
    K.richText((CHARS[al] && CHARS[al].name) || "EL ALUMNO", W / 2, 310, 46, { color: "#1f7a4d", lw: 8, stroke: "#0d1f16" });
    K.pixelText("APROBÓ TODAS LAS LECCIONES Y EL EXAMEN FINAL", W / 2, 364, 14, "#1d1430", "center", null);
    K.pixelText(V20 && D.prom >= 6.5 ? "¡APROBADO CON UN 7!" : "PROMEDIO: " + fmt(D.prom), W / 2, 420, 30, "#a3221f", "center", null); // t35/clase: como el final del 2.0
    K.pixelText("«¿SABÍ LO QUE ES ESO? ¡UN ALUMNO DE SIETE!»", W / 2, 478, 13, "#3a2a10", "center", null);
    K.pixelText("— " + K.PROFE.nom, W / 2 + 200, 520, 12, "#3a2a10", "center", null);
    ctx.restore();
    K.pixelText(K.MOBILE || dev === "tactil" ? "TOCA PARA SEGUIR" : "ENTER PARA SEGUIR", W / 2, H - 60, 14, "#B6F910", "center", "#1d1430");
    if (D.t > 0.8 && (tp || K.anyPressed("enter", " ", "f", "k", "escape"))) (lob.diploma = null), K.SFX.select();
  }

  window.CLASE_PROFE = { abrir, empezar, apagar, volver, escena, tick, muneco, dibujar, calla, golpe, lugar, var: CLASE35_VAR, mapa: MAPA, lecciones: activas, LECC, LECC20, datos: () => leer(), dev: () => dev, verComo: (d) => (dev = d), vela: () => cajaVela }; // t40/menu40: vela = qué tan opaco está el cuadro (pruebas) // verComo: para las fotos de las pruebas (teclado, mando o tactil)
})();
