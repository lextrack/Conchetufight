/* TAZOS 3.0 · CATÁLOGO DE 100 (27-nov, turno de noche) + 3 DE REGALO (101-103)
   Archivo de DATOS: no tiene lógica. El álbum (game.js, "TAZOS 3.0") lo lee desde window.TAZOS_CATALOGO.
   Explicación para el creador: docs/tazos-100.md y docs/t34-tazos.md (las rarezas fijas)

   t34/tazos (1-dic): RAREZA FIJA. Cada tazo tiene UNA rareza y UNA forma de ganarlo, y las dos se ven en el álbum.
   Ya no hay tazos que "salgan holográficos" al azar ni que suban de rareza: ganarle a alguien 2-0 solo le pone al
   tazo un SELLO "2-0" quieto (no cambia su rareza).

   Campos de cada tazo:
     numero     001-103 (el orden del álbum)
     clave      única. En LUCHADORES es la misma clave del luchador en CHARS (así ganarTazo("prof") lo encuentra).
     serie      página del álbum
     nombre     lo que dice el tazo
     luchador   de quién es el retrato (clave de CHARS) · null si no lleva cara
     de         (opcional) de qué luchador es un tazo SIN cara (obj_huevo es de Guru): si ese luchador está EN PAUSA,
                el tazo pasa a ser de colección (sale de sorpresa), igual que los que llevan su cara
     mapa       clave del escenario en STAGES (los de MAPAS y los de regalo)
     rareza     UNA de estas seis (t34):
                  "normal"     se gana jugando (ganarle a alguien, 3 peleas en un mapa, terminar con el especial...)
                  "dorado"     ganarle a un JEFE o terminar algo grande (la historia, un torneo)
                  "platino"    hazañas difíciles (poquita vida, remontar, rachas, combo de 10, un ¡PERFECTO!...)
                  "secreto"    escondidos o de pura suerte: el álbum muestra la PISTA, no la forma exacta
                  "comunidad"  homenaje a gente que hizo gameplay: se regala cuando la persona da permiso
                  "regalo"     los secretos de los mapas (101-103): no cuentan para los 100
     como       CÓMO SE GANA (corto y claro; es lo que dice el álbum, también si no lo tienes)
     pista      (solo los "secreto") lo que dice el álbum mientras no lo tienes
     pronto     true = la forma de ganarlo todavía NO está programada (el álbum dice "PRONTO"). Ver docs/t34-tazos.md
     frase      la frase corta del tazo
     modo       null, o { nombre, tipo, regla, efecto, valores } si al EQUIPARLO activa un modo (ver docs/tazos-100.md)
                tipo "visual" = solo se ve o se oye · "pareja" = cambia la pelea, IGUAL para los dos luchadores
     pendiente  true = casilla de LA COMUNIDAD esperando permiso (no se puede ganar todavía)
     extra      true = de regalo, fuera de los 100 (antes se llamaba "secreto: true"; el álbum acepta los dos)
     color      color del anillo (los luchadores usan su color de retrato si no traen uno)
     icono      "estrella" | "corazon" | "copa" (para los que no tienen cara; si trae "dibujo", se usa el dibujo)
     logo       (t40/comunidad) la imagen del centro de un tazo de LA COMUNIDAD: assets/img/<logo>.webp (cuadrada)

   t35/tazos (29-nov): EL CATÁLOGO ES 100 % DATOS. Para agregar un tazo NO hace falta tocar game.js si se gana con una
   de las condiciones comunes. Campos nuevos (todos opcionales):
     condicion  CÓMO SE GANA, para el juego (el "como" es para la gente). Un objeto con una o más de las condiciones de
                TAZOS_CONDICIONES (abajo): TODAS tienen que cumplirse al GANAR una pelea contra la CPU. Ejemplos:
                  { rival: "leo", dificultad: 1 }          gánale a Leo Rey desde NORMAL
                  { con: "carter", hora: [22, 5] }         gana con Don Carter entre las 22:00 y las 05:00
                  { mapa: "vina3", veces: 3 }              gana 3 peleas en la Quinta Vergara
                  { clima: "lluvia" }                      gana una pelea con lluvia
                Si un tazo NO trae condicion, lo tiene que dar game.js con ganarTazo("clave") (o es PRONTO, de LA
                COMUNIDAD o de un luchador EN PAUSA). herramientas/validar-tazos.mjs revisa que no quede ninguno suelto.
     dibujo     qué dibujo va al centro si no lleva cara ni mapa: un nombre de TAZOS_ARTE.dibujos (tazos-arte.js),
                ej. "copa", "rayo", "huevo". Sin dibujo sale el ícono viejo (estrella, corazón o copa).
     fondo      "comic" = puntitos de imprenta y rayas de acción detrás del retrato (las FRASES CÉLEBRES)
     del2       las claves del tazo del 2.0 que equivalen a este (el TRASPASO del 2.0: docs/t35-tazos.md). Ej. ["m_combo"]
     numero     lo pone solo la función t() (001, 002...). Una TEMPORADA nueva usa texto: "T2-01" (ver el ejemplo al final).
   Antes de subir: node herramientas/validar-tazos.mjs   (y docs/agregar-tazos.md, paso a paso)
   REGLA: nada de destellos ni parpadeos en ningún modo (el creador cuida la vista). */
(function () {
  var L = [];
  var n = 0;
  var T42 = !(typeof location !== "undefined" && location && /[?&]tazos42=0(&|$)/.test(location.search || "")); // t42/tazos: ?tazos42=0 = como antes
  // t43/ajustes (3-dic): ?taxi43=0 = el bonus navideño con el regalo gigante (como antes); ?tazos43=0 = PROFE 8 BITS "pronto" y
  // los de los sobrinos y Benjamín para todos (como antes)
  var Q43 = (typeof location !== "undefined" && location && location.search) || "";
  var TAXI43 = !/[?&]taxi43=0(&|$)/.test(Q43);
  var TZ43 = !/[?&]tazos43=0(&|$)/.test(Q43);
  // t52/tazos (6-dic): BATOUSAITTV (Renato Constanzo, la página de ATAQUES de la web) y JORGE MANCILLA (la voz del
  // Pascuerito) en LA COMUNIDAD (106 y 107), y el TAXI con su dibujo de verdad. ?tazos52=0 = como antes. Ver docs/t52-tazos.md
  var T52 = !/[?&]tazos52=0(&|$)/.test(Q43);
  // t53/tazos (7-dic): JORGE sin barba y con nombre completo (se gana GANÁNDOLE AL PASCUERITO), FRIKIGONIA (108) y JAMES (109)
  // en LA COMUNIDAD, y el tazo DORADO de PUERTO AYSÉN, LA CASA DEL CREADOR (110). ?tazos53=0 = como antes. Ver docs/t53-tazos.md
  var T53 = !/[?&]tazos53=0(&|$)/.test(Q43);
  // t53/tazosb (7-dic): ALONSO SAN MARTÍN (la voz de MR. RATING, 111, se gana ganándole a DON RATING), ELTIOIA.CL (112, SECRETO
  // holográfico, el MÁS RARO: 1 en 200), TAITA VALENCIA (113, PLATINO, al azar) y LAS AVENTURAS DE WILSON (114, LA COMUNIDAD);
  // y el logo de FRIKIGONIA más grande (el pingüino). ?tazos53b=0 = como t53/tazos. Ver docs/t53-tazosb.md
  var T53B = T53 && !/[?&]tazos53b=0(&|$)/.test(Q43);
  // t57/navidad (22-dic): los tres tazos de LAS FIESTAS (115 a 117): NOCHEBUENA, NAVIDAD y AÑO NUEVO. ?tazos57=0 = sin ellos.
  var T57 = T53B && !/[?&]tazos57=0(&|$)/.test(Q43);
  // t43/ajustes (3-dic): SIN REPETIDOS. Regla del creador: se quedan los tazos del 2.0 y NO hay tazos nuevos del 3.0 que repitan
  // a uno del 2.0 (mismo luchador con el mismo dibujo: su retrato). Estos 20 eran el retrato de un luchador que YA tiene su tazo
  // del 2.0 (c_<luchador> en LUCHADORES 3.0 y o_<luchador> en PROFE 8 BITS o en CLÁSICOS DEL 2.0). Salen del álbum y el resto
  // se numera de corrido; el que ya los tenía guardados no ve nada raro (quedan guardados, pero no se muestran).
  // ?rep43=0 = como antes (los 100). Lista y dudosos: docs/t43-ajustes.md
  var REP43 = !/[?&]rep43=0(&|$)/.test(Q43);
  var RETIRADOS43 = [
    "prof_furia", "paty_furia", "miguelito_pataleta", "otakin_sincolacion", "candy_terrible", "popin_rojo", // ENOJADOS
    "guru_gala", "carter_noche", "paty_fonda", "leo_quinta", "huaso_rodeo", "tutu_playa", "salfate_platillo", // VARIANTES
    "frase_brigido", "frase_barato", "frase_mimadre", "frase_hell", "frase_carta", "frase_casualidad", "frase_titulo", // FRASES
  ];
  // t55/tazos (8-dic): el creador decidió sacar también los 9 DUDOSOS de t43 (docs/t43-ajustes.md): HERMANOS SIN DOLOR (el del
  // luchador; KURT Y PABLO, el dorado de jefe, se queda), LA GUARIFAIFA, CAMPEÓN (el del torneo) y 6 OBJETOS (bandeja, huevo,
  // cartera, zapatilla, sartén y choclo). Mismo mecanismo que t43: salen del álbum, el resto se numera de corrido y el que ya
  // los tenía no ve nada raro (quedan guardados, pero no se muestran ni cuentan). ?dud55=0 = como antes. Ver docs/t55-tazos.md
  var DUD55 = !/[?&]dud55=0(&|$)/.test(Q43);
  var RETIRADOS55 = ["hermanos", "hermanos_guarifaifa", "e_campeon", "obj_bandeja", "obj_huevo", "obj_cartera", "obj_zapatilla", "obj_sarten", "obj_choclo"]; // t55/tazos
  function t(serie, clave, nombre, rareza, como, frase, extra) {
    if (REP43 && RETIRADOS43.indexOf(clave) >= 0) return; // t43/ajustes: repetía a un tazo del 2.0
    if (DUD55 && RETIRADOS55.indexOf(clave) >= 0) return; // t55/tazos: uno de los 9 dudosos
    n++;
    var e = {
      numero: n, clave: clave, serie: serie, nombre: nombre, luchador: null, mapa: null,
      rareza: rareza, como: como, frase: frase, modo: null, pendiente: false, color: null, icono: null,
    };
    if (extra) for (var k in extra) e[k] = extra[k];
    L.push(e);
  }
  function modo(nombre, tipo, regla, efecto, valores) {
    return { nombre: nombre, tipo: tipo, regla: regla, efecto: efecto, valores: valores || {} };
  }
  var CPU = " CONTRA LA CPU (NO VALE EN FÁCIL)";
  // t35/tazos: los luchadores que también tenían tazo en el 2.0 (allá se llamaba "c_<clave>")
  var EN_EL_2 = ["prof", "guru", "salomon", "tutu", "carter", "paty", "popin", "leo", "otakin", "paolita", "flaco", "huaso", "candy", "dostor", "salfate", "christian", "botota", "ruperto", "slimming", "rocha", "rupertina", "kike", "rating"];
  if (T42) EN_EL_2.push("pastelito"); // t42/tazos: Pastelito alcanzó a estar en la selección del 2.0 (v150-v152): su c_pastelito también llega
  var del2 = function (k) { return EN_EL_2.indexOf(k) >= 0 ? ["c_" + k] : []; };

  /* ---------- 1. LUCHADORES 3.0 (001-026) · normales (la Rupertina es SECRETO) ---------- */
  var S1 = "LUCHADORES 3.0";
  [
    ["prof", "PROFESOR ROSSA", "¡A LA CLASE, CABROS!"],
    ["guru", "GURU GURU", "¡PIC, PIC, PICOTAZO!"],
    ["salomon", "PROFESOR SALOMÓN", "¡MIREN TODOS!"],
    ["tutu", "TUTU TUTU", "¡OYE! ¡PLUMAZO!"],
    ["leo", "LEO REY", "¡BRÍÍÍGIDO!"],
    ["popin", "POPÍN", "GO TO THE HELL!"],
    ["carter", "DON CARTER", "¡CARTA CERTIFICADA!"],
    ["paty", "PATY COFRÉ", "¡VÁYANSE!"],
    ["huaso", "HUASO FILOMENO", "¡ÉCHATE PA' ADENTRO!"],
    ["christian", "CHRISTIÁN ÁNGEL", "ESTA ES TU CARTA."],
    ["candy", "LA GUATONA CANDY", "¡SOY TERRIBLE!"],
    ["dostor", "EL DOSTOR", "¡DIGA 33!"],
    ["botota", "LA BOTOTA", "¡TÍRAME AGUA!"],
    ["flaco", "EL FLACO", "¡MI MADRE ME LOS COMPRÓ!"],
    ["otakin", "OTAKIN", "BARATO NO ES."],
    ["paolita", "PAOLITA Y MIGUELITO", "¡SAQUE EL CUADERNO, PUES!"],
    ["rupertina", "RUPERTINA", "¡ESCÚCHAME UNA COSA!"],
    ["salfate", "SALFATE", "ESTO NO PUEDE SER CASUALIDAD."],
    ["slimming", "DON COMEDIA", "¡YO TENGO TÍTULO!"],
    ["rocha", "PASTOR ROCHA", "DIOSITO ME DESPERTÓ, HIJO."],
    ["pascuero", "PASCUERITO", "¡JO, JO... JO!"],
    ["ruperto", "RUPERTO", "¡OF COURSE!"],
    ["pastelito", "PASTELITO DE CHILE", "¡PAYASO DE PLATA!"],
    ["ayuwoki", "MAIKEL PÉREZ JACKSON", "¡ALÓ, ALÓ, ALÓ!"],
    ["blondon", "BLONDON BOYS", "¡LUPI LUPI!"],
    ["hermanos", "HERMANOS SIN DOLOR", "¡A LA CUENTA DE TRES!"],
  ].forEach(function (x) {
    if (x[0] === "rupertina")
      return t(S1, x[0], x[1], "secreto", "DESBLOQUEA A LA RUPERTINA Y GÁNALE" + CPU, x[2], {
        luchador: x[0], pista: "UNA LUCHADORA SE ESCONDE EN EL JUEGO. PRIMERO HAY QUE ENCONTRARLA.",
        condicion: { rival: x[0], dificultad: 1 }, del2: del2(x[0]), // t35/tazos
      });
    t(S1, x[0], x[1], "normal", "GÁNALE A " + x[1] + CPU, x[2], { luchador: x[0], condicion: { rival: x[0], dificultad: 1 }, del2: del2(x[0]) }); // t35/tazos
  });

  /* ---------- 2. LOS JEFES (027-031) · dorados ---------- */
  var S2 = "LOS JEFES";
  t(S2, "kike", "KIKE MORANDÉ", "dorado", "GÁNALE AL JEFE FINAL, KIKE MORANDÉ", "¡INAAA! ¿QUÉ ES ESO?", {
    luchador: "kike", condicion: { rival: "kike", dificultad: 1 }, del2: del2("kike"), // t35/tazos
    modo: modo("INTRO DE GALA", "visual", "ANTES DE PELEAR HAY ALFOMBRA ROJA, APLAUSOS Y UN LETRERO DE ESTRENO CON TU NOMBRE. NO CAMBIA LA PELEA.", "intro_gala", { duracion: 2.5 }),
  });
  t(S2, "rating", "DON RATING", "dorado", "GÁNALE A DON RATING, EL JEFE FINAL DE LA PARRILLA (EN LA TORRE)", "¡RÉCORD HISTÓRICO!", { // t44/jefes (arcade): antes "EL JEFE SECRETO DE LA PARRILLA (SALE DESPUÉS DE LA GRAN FINAL)"
    luchador: "rating", condicion: { rival: "rating", dificultad: 1 }, del2: del2("rating"), // t35/tazos
    modo: modo("EN VIVO PARA TODO CHILE", "pareja", "EL PÚBLICO VALE DOBLE: LA BARRA DE HYPE SE LLENA AL DOBLE PARA LOS DOS. ARRIBA SALE UN MARCADOR DE RATING QUE SUBE CON CADA COMBO.", "publico_x2", { multHype: 2, marcador: true }),
  });
  t(S2, "pascuero_verdadero", "EL VERDADERO PASCUERO", "dorado", "GÁNALE AL PASCUERITO DESPUÉS DE QUE SE TRANSFORME (SE ENOJA CON MEDIA VIDA)", "¡NOCHE DE PAZ... NO!", { luchador: "pascuero", condicion: { rival: "pascuero", transformado: true } });
  t(S2, "hsd_jefe", "KURT Y PABLO, LOS SIN DOLOR", "dorado", "GÁNALES A LOS HERMANOS SIN DOLOR CUANDO SON JEFES EN LA PARRILLA", "¡DINAMITANDO LA GUARIFAIFA!", { luchador: "hermanos", del2: ["hsd"] }); // 30-nov (t31): antes decía "la pelea secreta de la historia"; desde t30 se gana en LA PARRILLA
  // 30-nov (t31/jefes2): el tazo dorado de los BLONDON como jefes (igual que hsd_jefe). Para que el álbum siga en 100,
  // LA COMUNIDAD pasa de 18 a 17 casillas de relleno (GAMEPLAYER 01-17); ver docs/t31-jefes.md
  t(S2, "blondon_jefe", "NICOLÁS Y YURI, PAREJA ARTÍSTICA", "dorado", "GÁNALES A LOS BLONDON BOYS CUANDO SON JEFES EN LA PARRILLA", "¡MARAVILLOSO, KOLINSKY!", { luchador: "blondon" });

  /* ---------- 3. ENOJADOS (032-039): la cara de furia de cada uno ---------- */
  var S3 = "ENOJADOS";
  t(S3, "prof_furia", "EL PROFE EN MODO FURIA", "platino", "GANA CON EL PROFE ESTANDO EN MODO FURIA (CON POQUITA VIDA)", "¿LA LAVA? ¡ERUPCIÓN!", {
    luchador: "prof", condicion: { con: "prof", furia: true }, // t35/tazos
    modo: modo("CLASE DE FUEGO", "pareja", "LOS DOS LUCHADORES PARTEN CADA ROUND CON UNA BARRA DE PODER LLENA.", "poder_inicial", { barras: 1 }),
  });
  t(S3, "paty_furia", "PATY: ¡VÁYANSE!", "normal", "GANA CON PATY USANDO SU ESPECIAL 3 VECES EN LA MISMA PELEA", "¡VÁYANSE A LA CH#@%!", { luchador: "paty" });
  t(S3, "miguelito_pataleta", "MIGUELITO CON PATALETA", "platino", "GANA CON PAOLITA SIN QUE LE PEGUEN NUNCA A MIGUELITO", "¡MIGUELITO, LOS CUADERNOS!", { luchador: "paolita" });
  t(S3, "otakin_sincolacion", "OTAKIN SIN COLACIÓN", "platino", "GANA CON OTAKIN CON MENOS DE 25% DE VIDA", "¿Y CUÁNTO?", { luchador: "otakin", condicion: { con: "otakin", vidaMenos: 0.25 } });
  t(S3, "hermanos_guarifaifa", "LA GUARIFAIFA", "normal", "GANA CON LOS HERMANOS SIN DOLOR DESPUÉS DE QUE SALTE LA GUARIFAIFA", "¡SIN DOLOR!", {
    luchador: "hermanos", pronto: true,
    modo: modo("CACHETADÍSTICO", "pareja", "LOS GOLPES DÉBILES EMPUJAN UN 20% MÁS LEJOS, PARA LOS DOS. PELEAS MÁS MOVIDAS.", "empuje_debil", { mult: 1.2 }),
  });
  t(S3, "blondon_bastaya", "¡BASTA YA!", "normal", "GANA CON LOS BLONDON BOYS USANDO EL RASGO ¡BASTA YA!", "¡BASTA YA!", { luchador: "blondon", pronto: true });
  t(S3, "candy_terrible", "CANDY, LA TERRIBLE", "normal", "GANA CON CANDY AGUANTANDO 3 GOLPES CON SU ARMADURA", "¡SOY TERRIBLE!", { luchador: "candy", pronto: true });
  t(S3, "popin_rojo", "POPÍN AL ROJO", "platino", "REMONTA CON POPÍN: PIERDE EL PRIMER ROUND Y GANA LA PELEA", "GO TO THE HELL, MY BOY!", { luchador: "popin", condicion: { con: "popin", remonta: true } });

  /* ---------- 4. VARIANTES (040-047): versiones especiales de los luchadores ---------- */
  var S4 = "VARIANTES";
  t(S4, "prof_8bits", "PROFE 8 BITS", "dorado", TZ43 ? "GANA EL ARCADE CON EL PROFE" : "TERMINA EL MODO HISTORIA CON EL PROFE", "CLASE EN BAJA RESOLUCIÓN.", { luchador: "prof", pronto: !TZ43, del2: ["o_prof"] }); // t43/ajustes: lo da game.js al ganar la GRAN FINAL del ARCADE con el Profe // la HISTORIA del 3.0 todavía dice PRONTO en el menú
  t(S4, "guru_gala", "GURU GURU DE GALA", "platino", "GANA 10 PELEAS CON GURU GURU", "PLUMAS DE ETIQUETA.", {
    luchador: "guru", condicion: { con: "guru", veces: 10 }, // t35/tazos
    modo: modo("PLUMAS LIVIANAS", "pareja", "LA GRAVEDAD BAJA UN 10%: LOS DOS SALTAN MÁS ALTO. CAEN PLUMAS LENTAS DE ADORNO.", "gravedad", { mult: 0.9, plumas: true }),
  });
  t(S4, "carter_noche", "DON CARTER, TURNO NOCHE", "secreto", "GANA CON DON CARTER ENTRE LAS 22:00 Y LAS 05:00", "LA CARTA LLEGA IGUAL.", {
    luchador: "carter", condicion: { con: "carter", hora: [22, 5] }, pista: "EL CARTERO TAMBIÉN REPARTE CUANDO TODOS DUERMEN.",
    modo: modo("CORREO EXPRESS", "pareja", "CADA 20 SEGUNDOS CAE UN PAQUETE AL CENTRO. EL PRIMERO QUE LO TOCA RECUPERA 5% DE VIDA.", "paquete_vida", { cada: 20, vida: 0.05 }),
  });
  t(S4, "paty_fonda", "PATY DIECIOCHERA", "normal", "GANA CON PATY EN UN MAPA DE FIESTA (FONDA O FESTIGAME)", "¡A LA FONDA, CABROS!", { luchador: "paty", condicion: { con: "paty", mapa: ["festigame3", "fonda3"] } });
  t(S4, "leo_quinta", "LEO REY EN LA QUINTA", "normal", "GANA CON LEO REY EN LA QUINTA VERGARA", "¡VEN, CHICO JULIO!", { luchador: "leo", condicion: { con: "leo", mapa: "vina3" } });
  t(S4, "huaso_rodeo", "FILOMENO DE RODEO", "normal", "GANA CON FILOMENO EN LA CARRETERA AUSTRAL", "¡A-RRE-RRE!", { luchador: "huaso", condicion: { con: "huaso", mapa: "austral3" } });
  t(S4, "tutu_playa", "TUTU TUTU EN LA PLAYA", "platino", "GANA 3 PELEAS SEGUIDAS CON TUTU TUTU", "RIMAS CON BLOQUEADOR.", { luchador: "tutu", condicion: { con: "tutu", seguidas: 3 } });
  t(S4, "salfate_platillo", "SALFATE Y EL PLATILLO", "normal", "GANA CON SALFATE USANDO EL PLATILLO VOLADOR", "NADA ES CASUALIDAD.", { luchador: "salfate", pronto: true });

  /* ---------- 5. HAZAÑAS (048-055) · sin cara ---------- */
  var S5 = "HAZAÑAS";
  t(S5, "e_perfecto", "¡PERFECTO!", "platino", "GANA UNA PELEA CON UN ¡PERFECTO! (UN ROUND SIN QUE TE TOQUEN)", "NI UN RASGUÑO.", { color: "#3ff0ff", icono: "estrella", dibujo: "perfecto", condicion: { perfecto: true }, del2: ["perfecto"] });
  t(S5, "e_superviviente", "SUPERVIVIENTE", "platino", "AGUANTA 5 RIVALES SEGUIDOS EN SUPERVIVENCIA", "CINCO AL HILO.", { color: "#ff3b4e", icono: "corazon", dibujo: "superviviente" });
  t(S5, "e_campeon", "CAMPEÓN", "dorado", "GANA UN TORNEO (LA FINAL)", "EL ÚLTIMO EN PIE.", {
    color: "#ffd23b", icono: "copa", dibujo: "copa",
    modo: modo("ENTRADA DE CAMPEÓN", "visual", "TU LUCHADOR ENTRA CON CINTURÓN DE CAMPEÓN Y SU NOMBRE EN GRANDE. NO CAMBIA LA PELEA.", "intro_campeon", {}),
  });
  t(S5, "h_combo10", "COMBO 10", "platino", "HAZ UN COMBO DE 10 GOLPES Y GANA ESA PELEA", "DIEZ SEGUIDITOS.", { color: "#ffb21e", icono: "estrella", dibujo: "combo10", condicion: { combo: 10 }, del2: ["m_combo"] });
  t(S5, "h_alfilo", "AL FILO", "platino", "GANA UNA PELEA CON 5% DE VIDA O MENOS", "CON UN HILO DE VIDA.", {
    color: "#ff3b4e", icono: "corazon", dibujo: "alfilo", condicion: { vidaMax: 0.05 }, del2: ["m_filo"], // t35/tazos
    modo: modo("MUERTE SÚBITA", "pareja", "UN SOLO ROUND Y LOS DOS PARTEN CON LA MITAD DE LA VIDA.", "muerte_subita", { rounds: 1, vida: 0.5 }),
  });
  t(S5, "h_dadavuelta", "DADA VUELTA", "platino", "PIERDE EL PRIMER ROUND Y GANA LA PELEA", "EMPEZAR PERDIENDO NO ES TERMINAR PERDIENDO.", {
    color: "#7dffcf", icono: "estrella", dibujo: "vuelta", condicion: { remonta: true }, del2: ["m_vuelta"], // t35/tazos
    modo: modo("SEGUNDO AIRE", "pareja", "UNA VEZ POR ROUND, CUANDO UN LUCHADOR BAJA DE 20% DE VIDA, RECUPERA 10% Y DICE SU FRASE. VALE PARA LOS DOS.", "segundo_aire", { umbral: 0.2, vida: 0.1, porRound: 1 }),
  });
  t(S5, "h_relampago", "RELÁMPAGO", "platino", "GANA UN ROUND EN 10 SEGUNDOS O MENOS (Y LA PELEA)", "MÁS RÁPIDO QUE UN COMERCIAL.", {
    color: "#ffe14a", icono: "estrella", dibujo: "rayo", condicion: { relampago: true }, del2: ["m_relampago"], // t35/tazos
    modo: modo("ROUND EXPRÉS", "pareja", "LOS ROUNDS DURAN 30 SEGUNDOS EN VEZ DE LOS NORMALES.", "reloj", { segundos: 30 }),
  });
  t(S5, "h_espejo", "EL ESPEJO", "normal", "GÁNALE A TU MISMO LUCHADOR (EL MISMO CONTRA EL MISMO)", "TU PEOR ENEMIGO SE PARECE A TI.", { color: "#c79bff", icono: "estrella", dibujo: "espejo", condicion: { espejo: true }, del2: ["m_espejo"] });

  /* ---------- 6. MAPAS (056-065) · normales, sin cara: el lugar ---------- */
  var S6 = "MAPAS";
  var GANAEN = function (nom) { return "GANA 3 PELEAS EN " + nom + " CONTRA LA CPU"; };
  // t57/mapas (22-dic): los tazos de mapas que ya no se eligen siguen disponibles: se ganan en otro mapa (y siguen valiendo las victorias
  // que alguien ya llevaba en el de antes). Misma clave, número y dibujo. ?mapas57=0 = como antes.
  var M57 = T57 && !/[?&]mapas57=0(&|$)/.test(Q43);
  var EN3 = function (m) { return { mapa: m, veces: 3 }; }; // t35/tazos: la condición de los tazos de MAPAS
  t(S6, "mapa_santalucia3", "CERRO SANTA LUCÍA", "normal", GANAEN("EL CERRO SANTA LUCÍA"), "EL CAÑONAZO DE LAS DOCE.", {
    mapa: "santalucia3", condicion: EN3("santalucia3"), color: "#3bd66a", icono: "estrella",
    modo: modo("EL CAÑONAZO", "pareja", "A LA MITAD DE CADA ROUND SUENA EL CAÑONAZO (SIN DESTELLO). EL QUE ESTÉ BLOQUEANDO EN ESE MOMENTO GANA UN CUARTO DE BARRA DE PODER. CUALQUIERA DE LOS DOS PUEDE.", "canonazo", { poder: 0.25 }),
  });
  t(S6, "mapa_plaza3", "PLAZA DE ARMAS", "normal", GANAEN("LA PLAZA DE ARMAS"), "EL KILÓMETRO CERO.", { mapa: "plaza3", condicion: EN3("plaza3"), color: "#ff8a1f", icono: "estrella" });
  t(S6, "mapa_lastarria3", "BARRIO LASTARRIA", "normal", GANAEN("EL BARRIO LASTARRIA"), "CAFÉ, LIBROS Y COMBOS.", { mapa: "lastarria3", condicion: EN3("lastarria3"), color: "#b45bff", icono: "estrella" });
  t(S6, "mapa_austral3", "CARRETERA AUSTRAL", "normal", GANAEN("LA CARRETERA AUSTRAL"), "PELEAR CON VISTA AL GLACIAR.", { mapa: "austral3", condicion: EN3("austral3"), color: "#39A2EA", icono: "estrella" });
  t(S6, "mapa_navidad3", "LA VILLA DEL PASCUERO", "normal", GANAEN("LA VILLA DEL PASCUERO"), "AQUÍ NADIE SE PORTA BIEN.", {
    mapa: "navidad3", condicion: EN3("navidad3"), color: "#ff3b4e", icono: "estrella",
    modo: modo("NAVIDAD EN NOVIEMBRE", "visual", "CAE NIEVE SUAVE Y LENTA EN CUALQUIER MAPA. NO CAMBIA LA PELEA.", "nieve", { densidad: "baja" }),
  });
  t(S6, "mapa_festigame3", "FESTIGAME", "normal", GANAEN(M57 ? "EL ESTADIO NACIONAL" : "FESTIGAME"), "EL PÚBLICO MÁS GAMER.", { mapa: "festigame3", condicion: EN3(M57 ? ["estadio3", "festigame3"] : "festigame3"), color: "#B6F910", icono: "estrella" });
  t(S6, "mapa_vina3", "QUINTA VERGARA", "normal", GANAEN("LA QUINTA VERGARA"), "¡QUE SE VAYA! ¡QUE SE QUEDE!", { mapa: "vina3", condicion: EN3("vina3"), color: "#3ff0ff", icono: "estrella" });
  t(S6, "mapa_morande3", "EL ESTUDIO DE TV", "normal", GANAEN(M57 ? "LA TORRE, PISO 62," : "EL ESTUDIO DE TV"), "AL AIRE DESDE EL ESTUDIO.", { mapa: "tv3", condicion: EN3(M57 ? ["torre3", "tv3"] : "tv3"), color: "#ff00e7", icono: "estrella" }); // 30-nov: ya existe el mapa (tv3). t34: antes no salía nunca (se buscaba "mapa_tv3")
  t(S6, "mapa_terremoto", "LA PICADA DEL TERREMOTO", "normal", GANAEN(M57 ? "EL METRO" : "LA PICADA DEL TERREMOTO"), "UNO SOLO Y TE TIEMBLA TODO.", {
    mapa: M57 ? "metro3" : "terremoto", condicion: EN3(M57 ? "metro3" : "terremoto"), color: "#ffd23b", icono: "estrella", pronto: !M57, // t34: ese mapa todavía no está en el 3.0
    modo: modo("TEMBLOR SUAVE", "pareja", "CADA 30 SEGUNDOS EL MAPA SE MECE SUAVE UN SEGUNDO (MÁXIMO 4 PÍXELES, SIN DESTELLO). LOS DOS LUCHADORES QUE ESTÉN EN EL SUELO SE TAMBALEAN UN INSTANTE. NO QUITA VIDA. SE APAGA SI ESTÁ ACTIVO 'SIN TEMBLORES' EN AJUSTES.", "temblor", { cada: 30, px: 4, dur: 1 }),
  });
  t(S6, "mapa_valpo3", "VALPARAÍSO", "normal", GANAEN("VALPARAÍSO"), "CERRO ARRIBA, COMBO ABAJO.", {
    mapa: "valpo3", condicion: EN3("valpo3"), color: "#39A2EA", icono: "estrella",
    modo: modo("NIEBLA DEL PUERTO", "visual", "UNA NIEBLA SUAVE PASA LENTO POR DELANTE DEL FONDO (NUNCA TAPA A LOS LUCHADORES). NO CAMBIA LA PELEA.", "niebla", { opacidad: 0.25 }),
  });

  /* ---------- 7. FRASES CÉLEBRES (066-073) · normales ---------- */
  var S7 = "FRASES CÉLEBRES";
  var FR = function (nom) { return "GANA CON " + nom + " DANDO EL ÚLTIMO GOLPE CON SU ESPECIAL"; };
  var FRC = function (k) { return { con: k, especial: true }; }; // t35/tazos: la condición de las FRASES
  t(S7, "frase_brigido", "¡BRÍÍÍGIDOOO!", "normal", FR("LEO REY"), "LEO REY", {
    luchador: "leo", fondo: "comic", condicion: FRC("leo"),
    modo: modo("MODO KARAOKE", "visual", "LAS FRASES DE LOS LUCHADORES SALEN CON SUBTÍTULO GRANDE, PALABRA POR PALABRA, COMO KARAOKE. NO CAMBIA LA PELEA.", "karaoke", {}),
  });
  t(S7, "frase_barato", "BARATO NO ES", "normal", FR("OTAKIN"), "OTAKIN", {
    luchador: "otakin", fondo: "comic", condicion: FRC("otakin"),
    modo: modo("RESEÑA FINAL", "visual", "AL TERMINAR LA PELEA, OTAKIN LA CALIFICA CON 1 A 5 ESTRELLAS SEGÚN LOS COMBOS, PERFECTOS Y REMONTADAS. NO CAMBIA LA PELEA.", "resena", {}),
  });
  t(S7, "frase_mimadre", "¡MI MADRE ME LOS COMPRÓ!", "normal", FR("EL FLACO"), "EL FLACO", { luchador: "flaco", fondo: "comic", condicion: FRC("flaco") });
  t(S7, "frase_hell", "GO TO THE HELL, MY BOY!", "normal", FR("POPÍN"), "POPÍN", { luchador: "popin", fondo: "comic", condicion: FRC("popin") });
  t(S7, "frase_carta", "¡CARTA CERTIFICADA!", "normal", FR("DON CARTER"), "DON CARTER", { luchador: "carter", fondo: "comic", condicion: FRC("carter") });
  t(S7, "frase_casualidad", "ESTO NO PUEDE SER CASUALIDAD", "normal", FR("SALFATE"), "SALFATE", { luchador: "salfate", fondo: "comic", condicion: FRC("salfate") });
  t(S7, "frase_titulo", "¡YO TENGO TÍTULO!", "normal", FR("DON COMEDIA"), "DON COMEDIA", {
    luchador: "slimming", fondo: "comic", condicion: FRC("slimming"),
    modo: modo("RISAS GRABADAS", "visual", "SUENAN RISAS DE PÚBLICO CUANDO ALGUIEN TIRA UN GOLPE AL AIRE O SE CAE SOLO. NO CAMBIA LA PELEA.", "risas", {}),
  });
  t(S7, "frase_yafue", "¡YA FUE!", "normal", FR("EL AYUWOKI"), "MAIKEL PÉREZ JACKSON", { luchador: "ayuwoki", fondo: "comic", condicion: FRC("ayuwoki") });

  /* ---------- 8. OBJETOS Y PODERES (074-081) · normales, sin cara ---------- */
  var S8 = "OBJETOS Y PODERES";
  t(S8, "obj_zapatilla", "LA ZAPATILLA CON LUCES", "normal", "PÉGALE 5 ZAPATILLAZOS AL RIVAL CON EL FLACO", "LUCES FIJAS, NADA DE PARPADEO.", { color: "#B6F910", icono: "estrella", dibujo: "zapatilla", de: "flaco", pronto: true });
  t(S8, "obj_huevo", "EL HUEVO GIGANTE", "normal", "GANA CON EL ULTRA DE GURU GURU", "LE CAYÓ DEL CIELO.", { color: "#ffffff", icono: "estrella", dibujo: "huevo", de: "guru" });
  t(S8, "obj_sarten", "LA SARTÉN DE TUTU", "normal", "PEGA 3 SARTENAZOS EN UNA PELEA CON TUTU TUTU", "SUENA A RIMA.", { color: "#c9c9d6", icono: "estrella", dibujo: "sarten", de: "tutu", pronto: true });
  t(S8, "obj_cartera", "LA CARTERA DE PATY", "normal", "PEGA 3 CARTERAZOS EN UNA PELEA CON PATY", "PESA MÁS DE LO QUE PARECE.", { color: "#ff8fc8", icono: "estrella", dibujo: "cartera", de: "paty" });
  // t40/comunidad: antes "EL SOMBRERO BUMERÁN". Desde t40/variedad Maikel ya no tira el sombrero: lanza su GUANTE DE
  // LENTEJUELAS (¡GUANTAZO!, el rival se va haciendo moonwalk). Misma clave y número (no se rompen los guardados).
  t(S8, "obj_sombrero", "EL GUANTE DE LENTEJUELAS", "normal", "PEGA 3 GUANTAZOS EN UNA PELEA CON MAIKEL PÉREZ JACKSON", "SIEMPRE VUELVE A SU MANO.", { color: "#3a2a6a", icono: "estrella", dibujo: "guante", de: "ayuwoki", pronto: true });
  t(S8, "obj_regalito", "EL REGALITO", "normal", TAXI43 ? "ROMPE 5 DE LOS REGALITOS QUE CAEN EN EL BONUS" : "ROMPE EL REGALO GIGANTE EN EL BONUS ¡DESENVUÉLVELO A COSCACHOS!", "PUEDE SER UN JUGUETE... O CARBÓN.", { // t43/ajustes: el regalo gigante ya no está (volvió el taxi)
    color: "#ff3b4e", icono: "estrella", dibujo: "regalo",
    modo: modo("REGALOS DEL CIELO", "pareja", "CADA 25 SEGUNDOS CAE UN REGALO AL PISO. EL PRIMERO QUE LO TOMA PUEDE LANZARLO UNA VEZ (GOLPE CHICO). CUALQUIERA DE LOS DOS.", "objeto_cae", { cada: 25 }),
  });
  t(S8, "obj_choclo", "EL CHOCLO", "normal", "PEGA UN CHOCLAZO CON FILOMENO", "DIRECTO DEL CAMPO.", { color: "#ffd23b", icono: "estrella", dibujo: "choclo", de: "huaso", pronto: true });
  t(S8, "obj_bandeja", "LA BANDEJA DE PAPAS", "normal", "GANA CON EL BANDEJAZO DE OTAKIN", "CON MAYO, POR FAVOR.", { color: "#ff8a1f", icono: "estrella", dibujo: "bandeja", de: "otakin", pronto: true });

  /* ---------- 9. RAROS DEL RECREO (082-083) · secretos (de pura suerte) ---------- */
  var S9 = "RAROS DEL RECREO";
  t(S9, "r_tioia", "EL TÍO IA", "secreto", "SALE MUY DE VEZ EN CUANDO AL GANAR UNA PELEA CONTRA LA CPU (1 EN 100)", "DICEN QUE LO HIZO UNA MÁQUINA.", {
    color: "#3bff7a", icono: "estrella", dibujo: "tioia", condicion: { suerte: 0.01 }, del2: ["r_tioia"], pista: T53B ? "DE LOS MÁS RAROS. DICEN QUE LO HIZO UNA MÁQUINA." : "EL MÁS RARO DE TODOS. DICEN QUE LO HIZO UNA MÁQUINA.", // t53/tazosb: el más raro ahora es ELTIOIA.CL
    modo: modo("LA MÁQUINA ELIGE", "visual", "EL RIVAL, EL MAPA Y LA MÚSICA SALEN AL AZAR. LA PELEA ES NORMAL.", "azar", {}),
  });
  t(S9, "r_conchetufait", "EL CONCHETUFAIT", "secreto", "A VECES SALE CUANDO TE TOCA UN TAZO REPETIDO (1 EN 30)", "ERROR DE FÁBRICA: VALE ORO.", {
    color: "#ff8fc8", icono: "estrella", dibujo: "malimpreso", del2: ["r_falla"], pista: "LA FÁBRICA SE EQUIVOCA DE VEZ EN CUANDO... SOBRE TODO CON LOS REPETIDOS.",
    modo: modo("MAL IMPRESO", "visual", "LOS NOMBRES EN PANTALLA SALEN CON ERRORES DE IMPRENTA Y LOS COLORES DE LAS BARRAS CAMBIADOS. NO CAMBIA LA PELEA.", "mal_impreso", {}),
  });

  /* ---------- 10. LA COMUNIDAD (084-100) · los canales y la gente que apoyó el juego, CON SU LOGO.
     t40/comunidad (30-nov): el creador mandó los 18 logos (carpeta "Tazos comunidad/logos", fuera del repo) y pidió un
     tazo para cada uno. Las claves com_01 a com_17 son las de las casillas que antes decían GAMEPLAYER (nadie las podía
     tener: eran "pendiente"), así que no se rompe ningún guardado. El 18.º (ARCONTE CÓSMICO) es el Nº 104, fuera de los
     100 (como los de regalo) para no mover la numeración: ver docs/t40-comunidad.md.
     Orden: los 8 que ya estaban en el 2.0 (mismo orden de allá) y después por fecha en que llegó su logo.
     logo  la imagen del centro (assets/img/<logo>.webp, cuadrada; se recorta en redondo)
     Se ganan DE SORPRESA: al ganarle a la CPU desde NORMAL, 1 en 10 sale uno de los que te faltan (game.js,
     tz3ComSorpresa), como en el 2.0. del2 = su tazo de la comunidad del 2.0 (el traspaso lo trae). ---------- */
  var S10 = "LA COMUNIDAD";
  var COMO_COM = "SALE DE SORPRESA AL GANAR PELEAS CONTRA LA CPU (NO VALE EN FÁCIL)"; // t40/comunidad
  var GRACIAS_COM = "¡GRACIAS POR APOYAR CONCHETUFIGHT!"; // t40/comunidad
  /* t42/tazos (2-dic): LA COMUNIDAD EN UNA SOLA LISTA. Aquí está TODO lo de cada canal o persona: su tazo, su logo y sus
     REDES (dónde encontrarlo). De aquí salen los tazos de LA COMUNIDAD, la lista de AGRADECIMIENTOS (una sola, con los
     íconos de cada red) y el final de los CRÉDITOS. PARA SUMAR A ALGUIEN: docs/t42-tazos.md (3 pasos: logo, nombre, redes).
       clave      com_NN (la que sigue; NUNCA cambiar una que ya existe: es la del guardado)
       numero     (solo los que van fuera de los 100) 104, 105...
       nombre     como sale en el tazo y en AGRADECIMIENTOS
       logo       assets/img/<logo>.webp (cuadrado, 256 x 256). Sin logo todavía: logoTexto: "NOMBRE" (logo provisional de letras)
       color      color del fondo del tazo
       frase      (opcional) su saludo; si no, "¡GRACIAS POR APOYAR CONCHETUFIGHT!"
       del2       (opcional) su tazo del 2.0 (u_...), para el TRASPASO
       redes      dónde encontrarlo: { youtube, tiktok, twitch, instagram, facebook, kick }. Cada una con su @ (sin la @),
                  o "?" si se sabe que está en esa red pero falta el @. Las que no se saben, NO se ponen (no se inventa nada).
       provisional  true = todavía falta algo (el logo de verdad o sus redes): la ficha y AGRADECIMIENTOS lo dicen
     Las redes salen de docs/tazos-100.md (sección 5, lo que se encontró en YouTube) y de lo que muestra su propio logo. */
  var COMUNIDAD = [
    { clave: "com_01", nombre: "KOKEGOLDZEO", logo: "com-kokegoldzeo", color: "#ffd23b", del2: "u_kokegoldzeo", redes: { youtube: "kokegoldzeo" } },
    { clave: "com_02", nombre: "BERNAGONIA", logo: "com-bernagonia", color: "#ff2a2a", del2: "u_bernagonia", redes: {} },
    { clave: "com_03", nombre: "HENKKA GAMES", logo: "com-henkka", color: "#ff3b3b", del2: "u_henkka", redes: {} },
    { clave: "com_04", nombre: "MAISHEETAPP", logo: "com-maisheetapp", color: "#ffc81e", del2: "u_maisheetapp", redes: {} },
    { clave: "com_05", nombre: "MANUELCASS_", logo: "com-manuelcass", color: "#ffd23b", del2: "u_manuelcass", redes: {} },
    { clave: "com_06", nombre: "RAPHAGH", logo: "com-raphagh", color: "#3f8cff", del2: "u_raphagh", redes: {} },
    { clave: "com_07", nombre: "TÍO SEKTOR", logo: "com-tiosektor", color: "#ff2a2a", del2: "u_tiosektor", redes: { youtube: "tiosektor" } },
    { clave: "com_08", nombre: "XWOLFR", logo: "com-xwolfr", color: "#c79bff", del2: "u_xwolfr", redes: { youtube: "X_wolfr" } },
    { clave: "com_09", nombre: "RESTOBAR EL TRUENOZ", logo: "com-eltruenoz", color: "#b45bff", frase: "AQUÍ NADIE JUEGA SOLO.", redes: {} }, // la frase sale de su logo
    { clave: "com_10", nombre: "FROMHELL PODCAST", logo: "com-fromhell", color: "#ffd23b", redes: { youtube: "FROMHELLPODCAST" } },
    { clave: "com_11", nombre: "TIORAGNAR", logo: "com-tioragnar", color: "#c9c9d6", redes: { tiktok: "?", twitch: "?" } }, // su logo trae los íconos de Twitch y TikTok (falta el @)
    { clave: "com_12", nombre: "JP_", logo: "com-jp", color: "#3ff0ff", redes: {} },
    { clave: "com_13", nombre: "GAMEDXS", logo: "com-gamedxs", color: "#b45bff", redes: { youtube: "GaMeDxS" } },
    { clave: "com_14", nombre: "SONIDO URBANO TV", logo: "com-sonidourbano", color: "#ff00e7", redes: {} },
    { clave: "com_15", nombre: "MAESTRO SHENGUE", logo: "com-shengue", color: "#B6F910", frase: "¡SABEEEEE!", redes: { youtube: "shengue4138" } }, // la frase sale de su logo
    { clave: "com_16", nombre: "PIPE RETROGAMER", logo: "com-piperetro", color: "#ff3b4e", redes: { youtube: "PipeRetrogamer" } },
    { clave: "com_17", nombre: "MALACLASE INK", logo: "com-malaclase", color: "#ff3b4e", redes: { youtube: "MalaclaseinK" } },
    { clave: "com_18", numero: 104, nombre: "ARCONTE CÓSMICO", logo: "com-arconte", color: "#ffb21e", redes: { youtube: "arcontecosmico" } },
    // t42/tazos: TROY (3-dic: el creador confirmó su logo, Eltroy.jpg → com-troy.webp). Sus redes todavía no se saben
    // (sale PRONTO). Alguien nuevo sin logo puede ir con logoTexto: "NOMBRE", provisional: true. Ver docs/t42-tazos.md
    { clave: "com_19", numero: 105, nombre: "TROY", logo: "com-troy", color: "#39A2EA", redes: {}, t42: true },
    // t52/tazos (6-dic): dos COLABORADORES. Campos nuevos (opcionales):
    //   agr    cómo sale en AGRADECIMIENTOS y en los CRÉDITOS (si no, sale "nombre", como todos)
    //   colab  qué hizo: sale en la sección COLABORADORES de los CRÉDITOS y en la cinta de AGRADECIMIENTOS
    //   quien  (con colab) el nombre de la persona en esas dos partes
    // BATOUSAITTV: Renato Constanzo hizo (con su hijo) la página de ATAQUES de la web. Su logo es el que mandó (ya era redondo).
    { clave: "com_20", numero: 106, nombre: "BATOUSAITTV", agr: "RENATO CONSTANZO (BATOUSAITTV)", logo: "com-batousaittv", color: "#7a2be2",
      frase: "¡GRACIAS POR LA PÁGINA DE ATAQUES!", redes: { tiktok: "batousaittv" }, colab: "PÁGINA DE ATAQUES DE LA WEB", quien: "RENATO CONSTANZO (BATOUSAITTV)", t52: true },
    // JORGE MANCILLA: le dio las DOS voces al Pascuerito (el tierno y el enojado). Su dibujo: él abrazado con los dos
    // Pascueritos, en pixel art (Higgsfield, hecho sobre su foto y el arte del juego)
    { clave: "com_21", numero: 107, nombre: "JORGE MANCILLA", logo: "com-jorgemancilla", color: "#c4141e",
      frase: "LA VOZ DEL PASCUERITO", redes: { instagram: "_mancoke_" }, colab: "VOZ DEL PASCUERITO", quien: "JORGE MANCILLA", t52: true },
    // t53/tazosb (7-dic): ALONSO SAN MARTÍN, la VOZ DE MR. RATING (DON RATING). Su logo (la guitarra blanca con el prisma) recortado
    // en cuadrado. Va aquí, justo después de JORGE, para que en la cinta y en los CRÉDITOS las dos VOCES salgan juntas.
    // Se gana al GANARLE A DON RATING contra la CPU, en cualquier modo y dificultad (en el ARCADE lo da game.js, parrillaFin).
    { clave: "com_24", numero: 111, nombre: "ALONSO SAN MARTÍN", logo: "com-alonso", color: "#1fa3b8", frase: "LA VOZ DE MR. RATING", redes: {},
      colab: "VOZ DE MR. RATING", quien: "ALONSO SAN MARTÍN", condicion: { rival: "rating" },
      como: "GÁNALE A DON RATING CONTRA LA CPU, EN CUALQUIER MODO Y DIFICULTAD (TAMBIÉN EN EL ARCADE)", t53b: true },
    // t53/tazos (7-dic): FRIKIGONIA mostró el juego en su ANIVERSARIO N.º 1. Su logo tal cual (el pingüino), sin el gris de
    // fondo, sobre un disco morado para que quepa entero en el tazo redondo (no se generó nada). COLABORADOR: sale en la
    // cinta de AGRADECIMIENTOS y en los CRÉDITOS. colabAntes = en la cinta y en los créditos va primero SU NOMBRE.
    { clave: "com_22", numero: 108, nombre: "FRIKIGONIA", logo: "com-frikigonia", color: "#ff2a8a",
      frase: "¡GRACIAS POR MOSTRAR EL JUEGO EN SU ANIVERSARIO N.º 1!", redes: { instagram: "frikigonia" }, // t55/redes (8-dic): su Instagram, lo mandó el creador
      colab: "POR APOYARNOS Y MOSTRAR NUESTRO JUEGO EN SU ANIVERSARIO NÚMERO 1", quien: "FRIKIGONIA", colabAntes: true, t53: true },
    // t53/tazos: JAMES probó el juego. Va SOLO como tazo (soloTazo: no sale en AGRADECIMIENTOS ni en los CRÉDITOS)
    { clave: "com_23", numero: 109, nombre: "JAMES", logo: "com-james", color: "#1f4bff", frase: "¡GRACIAS POR PROBAR EL JUEGO!", redes: {}, soloTazo: true, t53: true },
    // t53/tazosb: LAS AVENTURAS DE WILSON (el títere naranja; su foto de perfil, ya redonda). Sale de sorpresa como los otros.
    // video = el enlace a su canal que mandó el creador (para la ficha de la web; el juego no muestra enlaces, ver ARROBA43).
    // t55/redes (8-dic): su canal es @LasAventurasDeWilson (sale en la página del video que mandó el creador).
    { clave: "com_25", numero: 114, nombre: "LAS AVENTURAS DE WILSON", logo: "com-wilson", color: "#ff8a1f", redes: { youtube: "LasAventurasDeWilson" },
      video: "https://www.youtube.com/watch?v=l6MRlzm8Dgo", t53b: true },
  ].filter(function (p) { return (T42 || !p.t42) && ((T52 && T42) || !p.t52) && ((T53 && T52 && T42) || !p.t53) && ((T53B && T52 && T42) || !p.t53b); }); // t52/tazos: con ?tazos42=0 tampoco van (es la lista de t42) // t53/tazos: ni con ?tazos52=0
  // t53/tazos: JORGE MANCILLA RIVERA, "MANCOKE". Su dibujo ahora va SIN BARBA (solo bigote; editado en Higgsfield sobre el
  // dibujo aprobado) y su tazo YA NO sale de sorpresa: se gana al GANARLE AL PASCUERITO contra la CPU, en cualquier modo
  // (también al jefe sorpresa del ARCADE: game.js, parrillaFin). corto = como sale en la lista de LA COMUNIDAD de los créditos.
  if (T53)
    COMUNIDAD.forEach(function (p) {
      if (p.clave !== "com_21") return;
      p.nombre = "JORGE MANCILLA RIVERA";
      p.corto = "JORGE MANCILLA";
      p.agr = "JORGE MANCILLA RIVERA — \"MANCOKE\"";
      p.quien = "JORGE MANCILLA RIVERA — \"MANCOKE\"";
      p.frase = "\"MANCOKE\" · LA VOZ DEL PASCUERITO";
      p.logo = "com-jorgemancilla53";
      p.como = "GÁNALE AL PASCUERITO CONTRA LA CPU, EN CUALQUIER MODO (TAMBIÉN AL JEFE SORPRESA DEL ARCADE)";
      p.condicion = { rival: "pascuero" };
    });
  // t53/tazosb: FRIKIGONIA con el logo más grande (lo importante es el PINGÜINO; se cortan la cinta y los bordes)
  if (T53B)
    COMUNIDAD.forEach(function (p) {
      if (p.clave === "com_22") p.logo = "com-frikigonia53b";
    });
  window.COMUNIDAD = COMUNIDAD;
  function tCom(p) {
    var ex = { color: p.color, icono: "estrella", del2: p.del2 ? [p.del2] : [], redes: p.redes || {} };
    if (p.logo) ex.logo = p.logo;
    if (p.logoTexto) ex.logoTexto = p.logoTexto;
    if (p.provisional) ex.provisional = true;
    if (p.numero) (ex.numero = p.numero), (ex.extra = true);
    if (p.condicion) ex.condicion = p.condicion; // t53/tazos: JORGE se gana ganándole al Pascuerito (no de sorpresa)
    if (p.video) ex.video = p.video; // t53/tazosb: WILSON (enlace a su canal)
    t(S10, p.clave, p.nombre, "comunidad", p.como || COMO_COM, p.frase || GRACIAS_COM, ex);
  }
  // los de dentro de los 100 (084-100) van aquí; los de fuera (104, 105...) van más abajo, después de los REGALOS
  COMUNIDAD.forEach(function (p) {
    if (!p.numero) tCom(p);
  });

  /* ---------- 11. SECRETOS DE LOS MAPAS (101-103) · DE REGALO. 30-nov (t31/huevos), ver docs/t31-huevos.md
     NO cuentan para los 100 del álbum (el contador sigue "X DE 100") y no pisan LA COMUNIDAD.
     extra: true = el álbum los muestra en su propia hoja, con "DE REGALO" en vez de "/ 100". ---------- */
  if (REP43 || DUD55) n = Math.max(n, 100); // t43/ajustes: los de regalo siguen siendo 101-103 aunque el álbum ya no llegue a 100 // t55/tazos: también sin los dudosos
  var S11 = "REGALOS DE LOS MAPAS"; // t34/tazos: antes "SECRETOS DE LOS MAPAS" (se confundía con la rareza SECRETO)
  t(S11, "sec_huemul", "EL HUEMUL TE MIRA", "regalo", "EN LA CARRETERA AUSTRAL, PELEA ENTERA SIN PEGARLE NUNCA AL HUEMUL (TIENE QUE APARECER)", "RESPETASTE AL HUEMUL.", {
    extra: true, mapa: "austral3", color: "#c98a4a", icono: "estrella",
  });
  t(S11, "sec_estatua", "EL HOMBRE ESTATUA", "regalo", "EN LA PLAZA DE ARMAS, PELEA ENTERA SIN TOCAR AL HOMBRE ESTATUA: AL FINAL TE HACE UNA REVERENCIA", "¡GRACIAS, RESPETABLE PÚBLICO!", {
    extra: true, mapa: "plaza3", color: "#ffd23b", icono: "estrella",
  });
  t(S11, "sec_completo", "¡CON PALTA Y MAYO!", "regalo", "EN VALPARAÍSO, PÉGALE A LA GAVIOTA LADRONA PARA QUE SUELTE EL COMPLETO, Y CÓMETELO", "¡GAVIOTA SINVERGÜENZA!", {
    extra: true, mapa: "valpo3", color: "#ff8a1f", icono: "estrella",
  });
  // t53/tazos (7-dic): PUERTO AYSÉN, LA CASA DEL CREADOR (110). DORADO (lámina de oro con el brillo lento que gira, como los
  // dorados; sin destellos), fuera de los 100. Dibujo: el puente colgante rojo y el cartel PUERTO AYSÉN en pixel art, hecho en
  // Higgsfield SOBRE el arte del mapa (assets/img/mv-aysen-vista.webp) → assets/img/tazo-aysen.webp. Se gana al GANAR UNA
  // PELEA contra la CPU en PUERTO AYSÉN, en cualquier modo y dificultad (la SUPERVIVENCIA parte ahí, así que basta con ganar la
  // primera pelea; el ARCADE lo da game.js, parrillaFin). Sin "mapa": así el centro lleva su dibujo y no la foto del mapa.
  if (T53 && T52 && T42) // como los de LA COMUNIDAD de t52/t53: con ?tazos42=0 o ?tazos52=0 tampoco va
    t(S11, "sec_aysen", "PUERTO AYSÉN", "dorado", "GANA UNA PELEA CONTRA LA CPU EN PUERTO AYSÉN, EN CUALQUIER MODO (LA SUPERVIVENCIA PARTE AHÍ)", "LA CASA DEL CREADOR", {
      extra: true, numero: 110, color: "#e0a020", icono: "estrella", logo: "tazo-aysen", condicion: { mapa: "aysen3" },
    });

  /* ---------- t53/tazosb (7-dic): REGALOS ESPECIALES (112-113), fuera de los 100 (el álbum sigue "DE 80"), con su rareza:
     ELTIOIA.CL  SECRETO (lámina HOLOGRÁFICA, el arcoíris suave que gira; sin destellos). EL MÁS RARO DEL JUEGO: 1 en 200 al
                 ganarle a la CPU desde NORMAL, en cualquier modo (también el ARCADE). unaVez: si ya lo tienes, no se repite.
                 Dibujo: el globo "IA" y los 5 monstruos de la marca en pixel art (Higgsfield, sobre el arte de la marca).
     TAITA VALENCIA  PLATINO. En honor al papá del creador. Sin foto (no se dibuja a ninguna persona): un corazón con la
                 bandera de Chile, un mate y una boina, con la cordillera de Aysén. 1 en 25 al ganarle a la CPU desde NORMAL. ---------- */
  if (T53B && T53 && T52 && T42) {
    var S12B = "REGALOS ESPECIALES";
    t(S12B, "esp_eltioia", "ELTIOIA.CL", "secreto", "SALE DE PURA SUERTE AL GANARLE A LA CPU DESDE NORMAL, EN CUALQUIER MODO (1 EN 200). EL MÁS RARO DEL JUEGO", "EL MÁS RARO DEL JUEGO", {
      extra: true, numero: 112, color: "#b8f03a", icono: "estrella", logo: "tazo-eltioia", condicion: { dificultad: 1, suerte: 0.005 }, unaVez: true,
      pista: "EL MÁS RARO DE TODO EL JUEGO. DICEN QUE SALE UNA VEZ CADA 200 VICTORIAS...",
    });
    t(S12B, "esp_taita", "TAITA VALENCIA", "platino", "SALE AL AZAR AL GANARLE A LA CPU DESDE NORMAL, EN CUALQUIER MODO (1 EN 25)", "QUE CUIDE SU SALUD PARA QUE VIVA MUCHOS AÑOS MÁS", {
      extra: true, numero: 113, color: "#c4141e", icono: "corazon", logo: "tazo-taita", condicion: { dificultad: 1, suerte: 0.04 }, unaVez: true,
    });
    /* t57/navidad (22-dic): LAS FIESTAS. Se REGALAN al terminar una pelea ese día (hora de Chile), ganes o pierdas, en cualquier
       modo (game.js, tz57Regalo). condicion.fecha = "MM-DD": vuelven todos los años, así nadie se queda sin ellos para siempre.
       Dibujos: herramientas/tazos-fiestas57.py (con código y arte del juego, 0 créditos). */
    if (T57) {
      t(S12B, "fie_nochebuena", "NOCHEBUENA", "dorado", "DE REGALO: PELEA EL 24 DE DICIEMBRE, GANES O PIERDAS (VUELVE CADA AÑO)", "PAN DE PASCUA CON COLA DE MONO.", {
        extra: true, numero: 115, color: "#c81e30", icono: "estrella", logo: "tazo-nochebuena57", condicion: { fecha: ["12-24"] },
      });
      t(S12B, "fie_navidad", "NAVIDAD", "dorado", "DE REGALO: PELEA EL 25 DE DICIEMBRE, GANES O PIERDAS (VUELVE CADA AÑO)", "¿TE PORTASTE BIEN?", {
        extra: true, numero: 116, color: "#1f7a3f", icono: "estrella", logo: "tazo-navidad57", condicion: { fecha: ["12-25"] },
      });
      t(S12B, "fie_anonuevo", "AÑO NUEVO EN EL MAR", "platino", "DE REGALO: PELEA EL 31 DE DICIEMBRE O EL 1 DE ENERO, GANES O PIERDAS (VUELVE CADA AÑO)", "¡LOS FUEGOS DE VALPARAÍSO!", {
        extra: true, numero: 117, color: "#2b3f9a", icono: "estrella", logo: "tazo-anonuevo57", condicion: { fecha: ["12-31", "01-01"] },
      });
    }
  }

  /* ---------- t40/comunidad (30-nov): el 18.º tazo de LA COMUNIDAD. Va al final con su número fijo (104, el que dejó libre
     el VETERANO DEL 2.0) para no mover los 101-103. extra: true = no cuenta para los 100 (el álbum sigue "DE 100"),
     pero se ve y se gana igual que los otros 17 de LA COMUNIDAD (misma página, mismo diseño). ---------- */
  COMUNIDAD.forEach(function (p) {
    if (p.numero) tCom(p); // t42/tazos: ARCONTE CÓSMICO (104), TROY (105) y los que vengan
  });

  /* ---------- 12. REGALOS ESPECIALES (104) · DE REGALO. t35/tazos (29-nov), ver docs/t35-tazos.md
     EL VETERANO DEL 2.0: se regala UNA vez a quien jugó el ConchetuFight 2.0 (TRASPASO DEL 2.0: solo, si el 3.0 está en
     la misma página que el 2.0, o con el código CF2- en AJUSTES > PROGRESO). No cuenta para los 100. ---------- */
  // 30-nov: el creador pidió OMITIR el VETERANO DEL 2.0 (el traspaso trae los tazos, sin regalo extra). Para volver: quitar los //
  // var S12 = "REGALOS ESPECIALES";
  // t(S12, "v_veterano2", "VETERANO DEL 2.0", "regalo", "SE REGALA A QUIEN JUGÓ EL CONCHETUFIGHT 2.0: TRAE TUS TAZOS DEL 2.0 (AJUSTES > PROGRESO)", "DESDE EL 2.0, PELEANDO.", {
  //   extra: true, color: "#470087", icono: "estrella", dibujo: "veterano",
  // });

  /* ---------- 13. CLÁSICOS DEL 2.0 (C-01 a C-57) · t42/tazos (2-dic), ver docs/t42-tazos.md ----------
     Pedido del creador: "mucha gente tiene todos los tazos del 2.0, la idea es que no los pierdan". El 2.0 publicado (v157)
     tiene 96 tazos. 39 ya tenían su casilla en el 3.0 (campo del2 de arriba). Los otros 57 llegan AQUÍ, con su DIBUJO DEL
     2.0 (el mismo código del 2.0, que el 3.0 todavía lleva por dentro: drawTazo). Fuera de los 100 (extra), rareza "clasico".
       dib2   la clave del 2.0 cuyo dibujo va al centro (si no, luchador = su retrato del 3.0, para los dorados de la historia)
       gana   cómo se gana EN EL 3.0:
                "puente"   el 3.0 todavía revisa la misma hazaña del 2.0 (darTazo del 2.0 → este tazo)
                "parrilla" al terminar el ARCADE (LA PARRILLA), que es lo que reemplaza a la HISTORIA del 2.0
                "gira"     una victoria en cada mapa del 3.0 · "ultimo" = todos los demás que se pueden ganar
                "siempre"  todos lo tienen (como en el 2.0: los de los sobrinos y el homenaje de la Rupertina)
                "regalo"   rompe el regalo gigante (el bonus del taxi, ahora navideño)
                condicion  (los raros de ¡A TAZEAR!) de pura suerte al ganar
                "traido"   no hay cómo en el 3.0: SOLO llega con el TRASPASO del 2.0 ("SE TRAÍA DEL 2.0")
       oculto true = el nombre no se ve hasta tenerlo (los invitados de la tele: gente real que no está en el 3.0) */
  if (T42) {
    var S13 = "CLÁSICOS DEL 2.0";
    var TRAIDO = "SE TRAÍA DEL 2.0: TRÁELO EN AJUSTES > PROGRESO > TRAER TAZOS DEL 2.0";
    var nC = 0;
    var cl = function (id, nombre, gana, como, en2, ex) {
      nC++;
      var e = { extra: true, numero: "C-" + (nC < 10 ? "0" : "") + nC, del2: [id], gana: gana, frase: "EN EL 2.0: " + en2 };
      if (gana === "puente") e.puente = true;
      if (gana === "siempre") e.siempre = true;
      for (var k in ex || {}) e[k] = ex[k];
      if (!e.luchador && !e.dib2) e.dib2 = id;
      t(S13, "cl_" + id, nombre, "clasico", gana === "traido" ? TRAIDO : como, e.frase, e);
    };
    // los DORADOS de la HISTORIA del 2.0 (o_<luchador>). El del Profe ya existía (PROFE 8 BITS). En el 3.0 se ganan
    // terminando el ARCADE con ese luchador; los EN PAUSA (no se pueden elegir) solo llegan con el traspaso.
    [
      ["guru", "GURU GURU"], ["salomon", "PROFESOR SALOMÓN"], ["tutu", "TUTU TUTU"], ["carter", "DON CARTER"], ["paty", "PATY COFRÉ"],
      ["popin", "POPÍN"], ["leo", "LEO REY"], ["otakin", "OTAKIN"], ["paolita", "PAOLITA Y MIGUELITO"], ["flaco", "EL FLACO"],
      ["huaso", "HUASO FILOMENO"], ["candy", "LA GUATONA CANDY"], ["dostor", "EL DOSTOR"], ["salfate", "SALFATE"], ["christian", "CHRISTIÁN ÁNGEL"],
      ["botota", "LA BOTOTA"], ["slimming", "DON COMEDIA"], ["rocha", "PASTOR ROCHA"], ["kike", "KIKE MORANDÉ"], ["rupertina", "RUPERTINA"],
    ].forEach(function (x) {
      var pausa = ["guru", "paty", "paolita", "kike", "slimming"].indexOf(x[0]) >= 0;
      cl("o_" + x[0], x[1] + " DE ORO", pausa ? "traido" : "parrilla", "TERMINA EL ARCADE (LA PARRILLA) CON " + x[1], "TERMINA EL MODO HISTORIA CON " + x[1], { luchador: x[0], color: "#e0a020", oro2: true });
    });
    // los ESPECIALES del 2.0 (¡PERFECTO! y SIN DOLOR ya tenían casilla)
    // t46/ajustes (5-dic): el 3.0 ya no tiene humillaciones (?hum46=1 = vuelven): el tazo se gana con 3 ¡HECHO PEBRE! distintos
    var HUM46 = /[?&]hum46=1(&|$)/.test(Q43);
    // t47/ajustes (5-dic): el tazo se llama TRIPLE PEBRE y su frase ya no habla de humillaciones (?pebre47=0 = como antes;
    // con ?hum46=1 vuelven las humillaciones y el tazo vuelve a ser HUMILLACIÓN)
    var PEBRE47 = !/[?&]pebre47=0(&|$)/.test(Q43) && !HUM46;
    var TAZO48 = !/[?&]tazo48=0(&|$)/.test(Q43); // t48/ajustes: el tazo TRIPLE PEBRE con dibujo de pebre (el dibujo está en game.js, tazo48Pebre)
    cl("humil", PEBRE47 ? "TRIPLE PEBRE" : "HUMILLACIÓN", "puente", HUM46 ? "HAZ UNA HUMILLACIÓN AL GANAR (SE APRIETA EL BOTÓN JUSTO AL FINAL)" : "HAZ ¡HECHO PEBRE! CON 3 LUCHADORES DISTINTOS (CADA UNO CON SU CLAVE SECRETA)", "HAZ UNA HUMILLACIÓN AL GANAR", { color: PEBRE47 && TAZO48 ? "#a8281a" : "#2a1a5e" }); // t48/ajustes: anillo color pebre
    if (PEBRE47) L.forEach(function (e) { if (e.clave === "cl_humil") e.frase = "HAZ ¡HECHO PEBRE! CON 3 LUCHADORES DISTINTOS"; }); // t47/ajustes: sin "EN EL 2.0: HAZ UNA HUMILLACIÓN AL GANAR"
    cl("remate", "¡HECHO PEBRE!", "puente", "HAZ UN REMATE BRUTAL AL GANAR", "HAZ UN REMATE BRUTAL AL GANAR", { color: "#3a0a14" });
    cl("ultra", "ULTRA COMBO", "puente", "TERMINA UN ULTRA COMBO (3 BARRAS DE PODER)", "TERMINA UN ULTRA COMBO (3 BARRAS DE PODER)", { color: "#4a1a00" });
    cl("taxi", "TAXI", "regalo", TAXI43 ? "¡GOLPEA EL TAXI EN EL BONUS NAVIDEÑO!" : "ROMPE EL REGALO GIGANTE EN ¡DESENVUÉLVELO A COSCACHOS! (EL BONUS DEL TAXI, AHORA NAVIDEÑO)", "DESTROZA EL TAXI EN LA ETAPA DE BONUS", T52 ? { color: "#1d1d26", logo: "tazo-taxi" } : { color: "#1d1d26" }); // t43/ajustes // t52/tazos: el taxi colectivo en pixel art (assets/img/tazo-taxi.webp, Higgsfield) en vez del dibujo de cuadraditos
    cl("teles", "TELES", "traido", "", "ROMPE 15 TELES EN LA LLUVIA DE TELES", { color: "#12081f" });
    cl("equipo", "2 VS 2", "traido", "", "GANA UNA PELEA DE 2 VS 2", { color: "#0f3a30" });
    cl("festigame", "FICHA FESTIGAME", "parrilla", "TERMINA EL ARCADE (LA PARRILLA) CON CUALQUIER LUCHADOR", "TERMINA EL MODO HISTORIA CON CUALQUIERA", { color: "#470087" });
    // los MISTERIOSOS del 2.0 (AL FILO, RELÁMPAGO, DADA VUELTA, EL ESPEJO y COMBO 10 ya tenían casilla)
    cl("m_intocable", "INTOCABLE", "parrilla", "TERMINA EL ARCADE (LA PARRILLA) SIN QUE TE PEGUEN NI UN GOLPE", "TERMINASTE LA HISTORIA SIN QUE TE PEGARAN NI UN GOLPE", { color: "#12305e" });
    cl("m_cansancio", "POR CANSANCIO", "puente", "GANA UN ROUND PORQUE SE ACABÓ EL TIEMPO", "GANASTE UN ROUND PORQUE SE ACABÓ EL TIEMPO", { color: "#0f2a3a" });
    cl("m_burlon", "BURLÓN", "puente", "GANA UNA PELEA EN LA QUE TE BURLASTE 5 VECES", "GANASTE UNA PELEA EN LA QUE TE BURLASTE 5 VECES", { color: "#3a0a2a" });
    cl("m_trasnoche", "TRASNOCHE", "puente", "GANA UNA PELEA ENTRE LAS 00:00 Y LAS 05:00", "GANASTE UNA PELEA ENTRE LAS 00:00 Y LAS 05:00", { color: "#070B3F" });
    cl("m_cazador", "CAZASECRETOS", "puente", "DESCUBRE 12 SECRETOS", "DESCUBRISTE 12 SECRETOS", { color: "#470087" });
    cl("m_ultimo", "EL ÚLTIMO", "ultimo", "JUNTA TODOS LOS DEMÁS CLÁSICOS DEL 2.0 QUE SE PUEDEN GANAR EN EL 3.0", "JUNTASTE TODOS LOS DEMÁS TAZOS", { color: "#070B3F" });
    // LA COMUNIDAD del 2.0 que no tiene casilla en el 3.0 (los otros 8 están en LA COMUNIDAD): como en el 2.0, TODOS los tienen
    // t43/ajustes (3-dic): ya NO los tienen todos: se GANAN de pura suerte al ganar una pelea, como los RAROS (1 en 50, desde
    // NORMAL). Quien ya los tenía guardados no los pierde. ?tazos43=0 = como antes (los tienen todos)
    var SUERTE43 = "SALE DE PURA SUERTE AL GANAR UNA PELEA CONTRA LA CPU, DESDE NORMAL (1 EN 50)";
    if (TZ43) {
      cl("u_brunoignacio", "BRUNO E IGNACIO", "suerte", SUERTE43, "DEDICADO A MIS SOBRINOS NONO E IGNACIO, CON TODO EL AMOR DEL TÍO.", { color: "#7a4a00", condicion: { dificultad: 1, suerte: 0.02 } });
      cl("u_benjaminlucas", "BENJAMÍN LUCAS", "suerte", SUERTE43, "EL PRIMERO EN DESBLOQUEAR A LA RUPERTINA.", { color: "#470087", condicion: { dificultad: 1, suerte: 0.02 } });
    } else {
      cl("u_brunoignacio", "BRUNO E IGNACIO", "siempre", "LO TIENEN TODOS: DEDICADO A NONO E IGNACIO, LOS SOBRINOS DEL CREADOR", "DEDICADO A MIS SOBRINOS NONO E IGNACIO, CON TODO EL AMOR DEL TÍO.", { color: "#7a4a00" });
      cl("u_benjaminlucas", "BENJAMÍN LUCAS", "siempre", "LO TIENEN TODOS: HOMENAJE AL PRIMERO EN DESBLOQUEAR A LA RUPERTINA", "EL PRIMERO EN DESBLOQUEAR A LA RUPERTINA.", { color: "#470087" });
    }
    // los INVITADOS de la tele del 2.0 (i_): gente real que no está en el 3.0. Se guardan y se ven si los traes; no se ganan
    [
      ["i_bombo", "BOMBO FICA", "GANA 40 PELEAS, LAS QUE SEAN", "#1d5fd1"], ["i_avello", "FELIPE AVELLO", "GANA EN EL STAND UP BURLÁNDOTE 3 VECES", "#3a1a5e"],
      ["i_melon", "MELÓN Y MELAME", "GANA EN VIÑA DEL MAR SIN PERDER UN ROUND", "#0f5a30"], ["i_conache", "HERMÓGENES CONACHE", "PIERDE CONTRA ALGUIEN Y GÁNALE EN LA REVANCHA", "#3a1400"],
      ["i_ruminot", "PEDRO RUMINOT", "GANA EN LA VEGA CENTRAL CON UN ¡PERFECTO!", "#2a0610"], ["i_fiera", "PAMELA DÍAZ", "GANA 3 PELEAS SEGUIDAS SIN PERDER", "#3a0a2a"],
      ["i_pinto", "CARLOS PINTO", "GANA UNA PELEA ENTRE LAS 22:00 Y LAS 23:59", "#0a0a14"], ["i_massu", "NICOLÁS MASSÚ", "GANA UNA PELEA CON 20% DE VIDA O MENOS", "#0f3a30"],
      ["i_palma", "CLAUDIO PALMA", "GANA EN EL ESTADIO NACIONAL EN DIFÍCIL", "#0a2a14"], ["i_pinilla", "MAURICIO PINILLA", "PIERDE UNA PELEA CON TU RIVAL AL 10% DE VIDA O MENOS", "#c4141e"],
    ].forEach(function (x) {
      cl(x[0], x[1], "traido", "", x[2], { color: x[3], oculto: true });
    });
    // los SECRETOS del 2.0 (s_): el 3.0 todavía los cuenta (las claves cf3_derrotas, cf3_dias, cf3_vict...)
    cl("s_porfiado", "EL PORFIADO", "puente", "PIERDE 20 PELEAS Y SIGUE JUGANDO", "PERDISTE 20 PELEAS Y SEGUISTE JUGANDO", { color: "#3a0a2a" });
    cl("s_habitue", "EL HABITUÉ", "puente", "JUEGA 7 DÍAS DISTINTOS", "JUGASTE 7 DÍAS DISTINTOS", { color: "#070B3F" });
    cl("s_terreno", "TODO TERRENO", "puente", "GANA AL MENOS UNA PELEA CON CADA LUCHADOR", "GANASTE AL MENOS UNA PELEA CON CADA LUCHADOR", { color: "#1a3a00" });
    cl("s_gira", "GIRA NACIONAL", "gira", "GANA UNA PELEA CONTRA LA CPU EN CADA MAPA DEL 3.0", "GANASTE UNA PELEA EN CADA ESCENARIO", { color: "#0d3a6e" });
    cl("s_canal", "CANAL ABIERTO", "puente", "A LA PORTADA LE GUSTA QUE LA TOQUEN: TOCA SU LOGO HASTA QUE PASE ALGO", "TOCASTE 10 VECES EL 2.0 DE LA PORTADA", { color: "#070B3F" });
    cl("s_centenario", "EL CENTENARIO", "puente", "GANA 100 PELEAS", "GANASTE 100 PELEAS", { color: "#4a1a00" });
    // los RAROS de ¡A TAZEAR! (EL TÍO IA y el MAL IMPRESO ya tenían casilla). ¡A TAZEAR! no está en el 3.0: salen de suerte
    [["r_holo", "HOLOGRÁFICO", "#3a0a5e"], ["r_metal", "TAZO DE METAL", "#2a2a34"], ["r_glow", "BRILLA EN LA OSCURIDAD", "#0a1a0a"], ["r_papas", "EL DE LAS PAPAS", "#c4141e"]].forEach(function (x) {
      cl(x[0], x[1], "suerte", "SALE DE PURA SUERTE AL GANAR UNA PELEA CONTRA LA CPU, DESDE NORMAL (1 EN 50)", "LO GANASTE EN ¡A TAZEAR!", { color: x[2], condicion: { dificultad: 1, suerte: 0.02 } });
    });
    // los LUCHADORES del 2.0 que no están en el 3.0 (c_): Bombo Fica y Carlos Pinto. Solo con el traspaso
    cl("c_bombo", "BOMBO FICA (LUCHADOR)", "traido", "", "GÁNALE A BOMBO FICA SIN PERDER UN ROUND", { color: "#ffd23b" });
    cl("c_pinto", "CARLOS PINTO (LUCHADOR)", "traido", "", "GÁNALE A CARLOS PINTO SIN PERDER UN ROUND", { color: "#2a2a34" });
  }

  /* ---------- t35/tazos: EJEMPLO de un tazo NUEVO (TEMPORADA 2). NO está activo: el creador todavía está eligiendo.
     Sale de docs/investigacion-tazos-memes.md (SERIE 1, LA MESA CHILENA: "LA SOPAIPILLA PASADA", riesgo VERDE).
     Para activarlo: quitar los // de las 3 líneas, agregar su dibujo en tazos-arte.js (o dejar icono), correr
     node herramientas/validar-tazos.mjs y subir el ?v= de tazos-catalogo.js en index.html. Paso a paso: docs/agregar-tazos.md

  // var T2 = "LA MESA CHILENA";
  // t(T2, "t2_sopaipilla", "LA SOPAIPILLA PASADA", "normal", "GANA UNA PELEA CON LLUVIA CONTRA LA CPU", "SI LLUEVE, SE HACEN SOPAIPILLAS.", {
  //   numero: "T2-01", temporada: 2, color: "#c98a4a", icono: "estrella", condicion: { clima: "lluvia" } });
  ---------- */

  window.TAZOS_CATALOGO = L;
  window.TAZOS_RETIRADOS43 = REP43 ? RETIRADOS43.slice() : []; // t43/ajustes: los que salieron por repetir a uno del 2.0 (pruebas)
  window.TAZOS_RETIRADOS55 = DUD55 ? RETIRADOS55.slice() : []; // t55/tazos: los 9 dudosos que salieron (game.js no los da; validador y pruebas)

  /* t35/tazos: LAS CONDICIONES QUE EL JUEGO YA SABE REVISAR (game.js, tz3CondCumple). Un tazo con
     condicion: { ... } usa SOLO estas palabras; el validador avisa si aparece otra. Todas se revisan al GANAR una pelea
     contra la CPU (VERSUS, LOCURA, SUPERVIVENCIA o TORNEO); si hay varias, tienen que cumplirse TODAS. */
  window.TAZOS_CONDICIONES = {
    rival: "le ganaste a ese luchador (clave de CHARS, o una lista)",
    con: "ganaste jugando con ese luchador (clave, o una lista)",
    mapa: "ganaste en ese mapa (clave de STAGES, ej. \"vina3\", o una lista)",
    clima: "ganaste con ese clima: \"sol\", \"lluvia\", \"niebla\" o \"nieve\" (o una lista)",
    hora: "ganaste entre esas horas del reloj del aparato: [desde, hasta]. [22, 5] = de 22:00 a 05:00",
    dificultad: "la CPU estaba al menos en esa dificultad: 0 FÁCIL, 1 NORMAL, 2 DIFÍCIL",
    vidaMax: "terminaste con esa vida o menos (0.05 = 5 %)",
    vidaMenos: "terminaste con MENOS de esa vida (0.25 = menos de 25 %)",
    perfecto: "true: ganaste con un ¡PERFECTO! (un round sin que te toquen)",
    combo: "hiciste un combo de al menos esos golpes en la pelea",
    relampago: "true: ganaste un round en 10 segundos o menos",
    remonta: "true: perdiste el primer round y ganaste la pelea",
    espejo: "true: el mismo luchador contra el mismo",
    furia: "true: terminaste la pelea en MODO FURIA (el Profe)",
    transformado: "true: el rival se transformó en la pelea (el Pascuerito)",
    especial: "true: el último golpe fue tu especial o tu súper",
    seguidas: "ganaste esa cantidad de peleas SEGUIDAS con el mismo luchador",
    veces: "esa cantidad de peleas ganadas que cumplan lo demás (se van sumando en el aparato)",
    suerte: "además, sale con esa probabilidad (0.01 = 1 en 100)",
    fecha: "se REGALA esos días, \"MM-DD\" (hora de Chile), ganes o pierdas, ej. [\"12-24\"]", // t57/navidad
  };
  window.TAZOS_RAREZAS = ["normal", "dorado", "platino", "secreto", "comunidad", "regalo"].concat(T42 ? ["clasico"] : []); // t42/tazos: + CLÁSICO DEL 2.0
})();
