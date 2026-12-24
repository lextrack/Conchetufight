/* DEMO pixelfx · EFECTOS POR GOLPE. Qué efecto de pixelfx acompaña a cada golpe de cada luchador.
   Esta es la tabla que se toca para probar ideas; no hay que tocar game.js.

   luchador -> nombre del golpe (el de def.moves en game.js) -> uno o varios efectos:
     fx      id del efecto de pixelfx (ver la pestaña EFECTOS del lab)
     tam     cuánto se agranda cada pixel del efecto (5 por defecto)
     dx, dy  corrimiento desde los pies del luchador: adelante y arriba, en pixeles de pantalla
     ang     giro en radianes (positivo: hacia abajo) · vuelta: true lo da vuelta
     opts    opciones del efecto (palette, seed, radius...)
     dura    cuánto dura un efecto que se repite (fuego, remolino) antes de apagarse solo (0.7 s)
     mas     segundos de atraso (o adelanto, negativo) respecto del momento en que el golpe pega
   El efecto sale solo en el momento justo: su "corte" calza con el instante en que el golpe conecta. */
(() => {
  const FX = window.CF_FX;
  if (!FX || !FX.vivo) return;
  // paletas del Profe, de oscuro a claro
  const AFRO = ["#3a1206", "#8a2a0a", "#d94a12", "#ff6a2a", "#ff9a3a", "#ffd23b", "#fff6c4"]; // el afro colorín: cabezazos y ganchos
  const PINTURA = ["#0b1f4a", "#123a8a", "#1c62c8", "#2f8cf0", "#62b8ff", "#b6e2ff", "#ffffff"]; // la brocha
  const MANO = ["#40343a", "#7a6a70", "#b3a3a6", "#dccfcf", "#f3ebe8", "#fffaf5", "#ffffff"]; // cachetazos y combos de mano
  const ZAPATO = ["#2a1608", "#5a3413", "#8f5a24", "#c98a3c", "#f0c070", "#ffe9b0", "#ffffff"]; // patadas
  const CHISPA = ["#fff6c4", "#ffd23b", "#ff9a3a", "#ff6a2a"];

  const mano = (fx, o = {}) => ({ fx, tam: 4, dy: 70, opts: { palette: MANO, sparks: CHISPA }, ...o });
  const afro = (fx, o = {}) => ({ fx, tam: 5, dy: 60, opts: { palette: AFRO, sparks: CHISPA }, ...o });
  const brocha = (fx, o = {}) => ({ fx, tam: 5, dy: 50, opts: { palette: PINTURA, sparks: ["#ffffff", "#b6e2ff", "#62b8ff", "#2f8cf0"] }, ...o });
  const pata = (fx, o = {}) => ({ fx, tam: 5, dy: 40, opts: { palette: ZAPATO, sparks: CHISPA }, ...o });

  FX.golpes = {
    prof: {
      // ---- [X] GOLPE: manos rápidas ----
      jab: mano("melee/claw-swipe"), // ¡CACHETAZO!: los dedos marcados
      jab2: mano("melee/thrust", { tam: 3, dy: 110 }),
      jab3: mano("melee/dagger-flurry"), // ¡RÁFAGA!
      gancho: afro("melee/uppercut"),
      low2: mano("melee/thrust", { tam: 3, dy: 40 }),
      airPunch: mano("melee/claw-swipe", { dy: 40 }),
      // ---- [Y] GOLPE FUERTE: el afro ----
      hp: afro("melee/thrust", { dy: 120 }), // ¡AFROTAZO!
      hp2: afro("melee/uppercut", { tam: 4, dy: 90 }), // ¡OTRO AFROTAZO!
      hp3: afro("melee/uppercut", { tam: 6 }), // ¡SÚPER GANCHO!
      hpF: afro("melee/thrust", { tam: 6, dy: 110 }), // ¡EMBESTIDA!
      hpD: afro("melee/uppercut", { tam: 4, dy: 110 }), // ¡AFRO AL CIELO!
      airHP: afro("melee/thrust", { dy: 60, ang: 0.6 }), // ¡AFRO DE PICADA!
      airDive: afro("melee/thrust", { dy: 60, ang: 0.8 }),
      // ---- [A] PATADA: la brocha ----
      kick: brocha("melee/sword-slash"), // ¡BROCHAZO!
      kick2: brocha("melee/double-slash"), // ¡PATADA DOBLE!
      kick3: pata("melee/dagger-flurry", { dy: 70 }), // ¡TRIPLE PATADA!
      low: brocha("melee/spear-sweep", { tam: 4, dy: 0 }),
      lowK: pata("melee/spear-sweep", { tam: 4, dy: 0 }),
      sweep: pata("melee/spear-sweep", { dy: 0 }), // ¡BARRIDA!
      airKick: pata("melee/sword-slash", { dy: 20, ang: 0.5 }),
      // ---- [B] PATADA FUERTE ----
      hk: pata("melee/sword-slash", { tam: 6, dy: 60 }), // ¡PATADÓN!
      hkF: pata("melee/thrust", { tam: 6, dy: 90 }), // ¡PATADA VOLADORA!
      airHK: pata("melee/thrust", { dy: 30, ang: 0.5 }), // ¡PATADA BALA!
      giro: pata("melee/spin-slash", { dy: 70 }), // ¡PATADA GIRATORIA!
      remate: pata("melee/sword-slash", { tam: 6, dy: 60 }),
      upkick: pata("melee/uppercut", { dy: 40 }), // ¡PATADA AL CIELO!
      hacha: pata("melee/hammer-smash", { tam: 4, dy: 0 }), // ¡PATADA DE HACHA!
      // ---- COMANDOS ----
      rekka1: afro("melee/thrust", { dy: 120 }), // ¡LECCIÓN 1!
      rekka2: afro("melee/thrust", { dy: 120, tam: 6 }), // ¡LECCIÓN 2!
      rekka3: afro("melee/uppercut", { tam: 6 }), // ¡EXAMEN FINAL!
      dp: afro("melee/uppercut"), // ¡AFRO GANCHO!
      fdp: [afro("melee/uppercut", { tam: 6 }), { fx: "fire/fire-tornado", tam: 3, dx: 110, dura: 0.45 }], // ¡AFRO VOLCÁN!: el gancho con un remolino de fuego
      rush: pata("melee/thrust", { tam: 6, dy: 80 }), // ¡PATADA PAJARERA!
      tatsu: afro("melee/spin-slash", { tam: 6, dy: 90 }), // ¡TORBELLINO DE AFRO!
      slide: pata("melee/spear-sweep", { tam: 6, dy: 0 }), // ¡RESBALÓN DEL LUJO!
      over: pata("melee/hammer-smash", { tam: 5, dy: 0 }), // ¡TIZAZO DESDE ARRIBA!
      stomp: pata("melee/hammer-smash", { tam: 4, dy: 0 }), // ¡PISOTÓN!
      cgrab: afro("melee/dagger-flurry", { dy: 120 }), // ¡DATO!: tres afrotazos
      // ---- SU GOLPE PROPIO ----
      firma: afro("melee/thrust", { tam: 7, dy: 110 }), // ¡CABEZAZO DE AFRO!
    },
  };

  /* ================= 3.0 · PAQUETES DE ATAQUE (23-nov) =================
     PROFE ROSSA = FUEGO Y LAVA: pilares de fuego en los volcanes de su súper, explosión al final, meteoro en el remate
     de la ultra y, en MODO FURIA (poca vida), sus afrotazos explotan.
     GURU GURU = PLUMAS (el agua y el tornado rosado se sacaron el 23-nov: no le gustaron al creador): estallido de plumas en
     los aletazos, el pato bala, la picada, cada pato de la bandada y una lluvia de plumas gigante en el remate de la ultra.
     Las paletas no llegan al blanco puro y en SIN DESTELLOS el brillo de los efectos baja (cuida la vista). */
  const FUEGO = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#fff3a6"];
  const ROSA = ["#3a0f2e", "#6e1a55", "#a8287e", "#d9409f", "#ff6ec7", "#ff9ad8", "#ffc2e8", "#ffe0f2", "#ffe0f2"];
  const PLUMA = { palette: ["#3a3548", "#5e586e", "#8a8499", "#b3aec2", "#d6d3e6", "#efedf6"], glow: "#ff9ad8" };
  const pluma = (o = {}) => ({ fx: "holy/feather-burst", tam: 2, dx: 120, dy: 150, opts: PLUMA, ...o });
  FX.golpes.guru = {
    // [Y] aletazos: estallido de plumas donde pega el ala
    hp: pluma(), hp2: pluma({ tam: 2, dx: 100 }), hp3: pluma({ dy: 230, dx: 80 }), hpF: pluma({ dx: 140 }), airHP: pluma({ dy: 60 }),
    gancho: pluma({ dy: 220 }), hpD: pluma({ dy: 220, dx: 60 }),
    // patada de dos patas y aleteo al cielo: plumas
    kick3: pluma({ dy: 130 }), mortal: pluma({ dx: 40, dy: 60, tam: 2.5 }),
    // pato bala: sale disparado soltando plumas
    hkF: pluma({ dx: 130, dy: 90 }),
  };
  /* SALOMÓN = TIZA Y PIZARRA (23-nov): puntazos y subrayados color tiza (sin humo desde el 24-nov), y la pizarrita
     cuando completa la oración. TUTU = HOJITAS Y RAMITAS (el nido; las plumas son de Guru): hojas en los ramazos,
     tierra en la patada de gallito y en la pataleta. Paletas sin blanco puro (cuida la vista). */
  // t36/estilos: la tiza ahora va sobre VERDE PIZARRA (antes gris): Salomón tenía el mismo blanco que Pastelito y el Pascuerito
  const TIZA = ["#0e241c", "#1a4436", "#2a6a54", "#3a8f70", "#7fc0a4", "#e8e2d0", "#f4ecd0"];
  const TIZA_CH = ["#f4ecd0", "#e8e2d0", "#cfcbbf", "#a8a6a0"];
  const HOJA = ["#1d3a12", "#2f6a1c", "#4a9a2a", "#5cb83a", "#9be26a", "#e0f8b0"]; // t36/estilos: verde un poco más hondo (el lima es de Candy)
  const RAMA = ["#2a1608", "#5a3413", "#8f5a24", "#c98a3c", "#e8c080", "#f6e2b4"];
  const TIERRA = ["#2a1a0e", "#4a2f18", "#6e4a28", "#9a7040", "#c49a62", "#e6c896"];
  const tiza = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: TIZA, sparks: TIZA_CH }, ...o });
  const hoja = (o = {}) => ({ fx: "nature/leaf-storm", tam: 2, dx: 120, dy: 140, dura: 0.45, opts: { palette: HOJA }, ...o });
  const rama = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: RAMA, sparks: HOJA.slice(2) }, ...o });
  const tierra = (o = {}) => ({ fx: "explosions/dirt-explosion", tam: 2, dx: 60, dy: 0, opts: { palette: TIERRA }, ...o });
  FX.golpes.salomon = {
    // [X] puntero: puntazos y el subrayado de tiza
    jab: tiza("melee/thrust", { tam: 3 }), jab2: tiza("melee/thrust", { tam: 3 }), jab3: tiza("melee/sword-slash"),
    rekka1: tiza("melee/thrust", { tam: 3 }), rekka3: tiza("melee/sword-slash"), firma: tiza("melee/dagger-flurry"),
    // [Y] palazo, pizarra y la oración
    hp: tiza("melee/heavy-cleave"), hp2: tiza("melee/uppercut"), hp3: tiza("melee/thrust", { tam: 5 }), // sin humo (24-nov: el creador lo sacó)
    hpF: tiza("melee/thrust", { tam: 5 }), hacha: tiza("melee/hammer-smash", { dy: 0 }),
    // ¡A CORREGIR! y el molino
    hkF: tiza("melee/uppercut", { tam: 5 }), giro: tiza("melee/spin-slash", { dy: 90 }), sweep: tiza("melee/spear-sweep", { dy: 0 }),
    torpedo: tiza("melee/thrust", { tam: 5, dy: 120 }),
  };
  FX.golpes.tutu = {
    // [Y] la ramita: hojas donde pega
    hp: [rama("melee/sword-slash"), hoja({ tam: 1.4 })], hp2: rama("melee/heavy-cleave"), hp3: [rama("melee/hammer-smash", { dy: 0 }), hoja()],
    hpF: rama("melee/sword-slash"), airHP: rama("melee/sword-slash", { dy: 60, ang: 0.5 }), dp: [rama("melee/uppercut"), hoja({ dy: 220 })],
    // patada de gallito: tira tierra hacia atrás; pataleta en el suelo: tierra
    giro: tierra({ dx: -40 }), tatsu: tierra({ dx: -40 }), sweep: tierra({ dx: 80 }), stomp: tierra({ dx: 0 }),
    // kajarita voladora y la carrera: hojitas
    hkF: hoja({ dx: 130, dy: 120 }), torpedo: hoja({ dx: 140, dy: 80 }),
  };
  // Leo Rey: dorado de escenario. Aros de sonido (el micrófono) y lentejuelas (la chaqueta). SIN fuego ni dragón
  const ORO = ["#3a2606", "#6e4a0a", "#a8740f", "#d9a21c", "#ffc83b", "#ffe17a", "#fff3c4"];
  const ORO_CH = ["#fff3c4", "#ffe17a", "#ffc83b", "#d9a21c"];
  const oro = (fx, o = {}) => ({ fx, tam: 5, dy: 60, opts: { palette: ORO, sparks: ORO_CH }, ...o });
  const aros = (o = {}) => ({ fx: "water/ripples", tam: 1.6, dx: 110, dy: 150, dura: 0.5, opts: { palette: ORO }, ...o });
  const lentejuelas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.4, dx: 120, dy: 130, opts: { palette: ORO }, ...o });
  FX.golpes.leo = {
    // [X] patadas cortas y el talonazo
    jab: oro("melee/thrust", { tam: 3, dy: 90 }), jab2: oro("melee/thrust", { tam: 3, dy: 110 }), jab3: [oro("melee/sword-slash", { dy: 130 }), lentejuelas({ tam: 1 })],
    rekka1: oro("melee/thrust", { tam: 3 }), rekka3: oro("melee/sword-slash", { dy: 130 }),
    // [Y] el micrófono dorado: aros de sonido donde pega
    hp: [oro("melee/heavy-cleave", { tam: 4, dy: 110 }), aros()], hp2: oro("melee/uppercut", { tam: 4, dy: 100 }), hp3: [oro("melee/uppercut"), aros({ dy: 220 })],
    hpF: [oro("melee/thrust", { dy: 110 }), aros({ tam: 1.2 })], hpD: oro("melee/uppercut", { tam: 4, dy: 110 }), airHP: aros({ dy: 90 }),
    // [A] lateral, media luna y patada al cielo
    kick: oro("melee/thrust", { dy: 120 }), kick2: oro("melee/spin-slash", { dy: 120 }), kick3: [oro("melee/uppercut", { dy: 80 }), lentejuelas()],
    // [B] patada alta, kung leo, giratoria
    hk: [oro("melee/uppercut", { tam: 6, dy: 150 }), lentejuelas({ dy: 230 })], hkF: [oro("melee/thrust", { tam: 6, dy: 120 }), lentejuelas()],
    rush: oro("melee/thrust", { tam: 6, dy: 120 }), giro: oro("melee/spin-slash", { dy: 110 }), tatsu: oro("melee/spin-slash", { tam: 4, dy: 110 }),
    sweep: oro("melee/spear-sweep", { dy: 0 }), slide: oro("melee/spear-sweep", { dy: 0 }), low: oro("melee/thrust", { tam: 3, dy: 10 }),
    airKick: oro("melee/sword-slash", { dy: 30, ang: 0.5 }), airHK: oro("melee/dagger-flurry", { dy: 60 }), hacha: oro("melee/hammer-smash", { tam: 4, dy: 0 }),
    torpedo: [oro("melee/dagger-flurry", { tam: 5, dy: 100 }), lentejuelas()], mortal: oro("melee/uppercut", { tam: 5, dy: 160 }),
    // 28-nov: lo nuevo (monje guerrero a lo Leo): patadita doble, VENTOLERA (→↓← + patada) y ESPOLÓN DE JULIO (→↓↘ + golpe)
    jab2: oro("melee/double-slash", { tam: 3, dy: 120 }), rekka2: oro("melee/double-slash", { tam: 3, dy: 120 }),
    fdbK: [oro("melee/spin-slash", { tam: 5, dy: 150 }), lentejuelas({ tam: 1.1, dy: 180 })],
    dp: [oro("melee/uppercut", { tam: 5, dy: 190 }), lentejuelas({ tam: 1, dy: 250 })], fdp: [oro("melee/uppercut", { tam: 6, dy: 210 }), lentejuelas({ dy: 270 })],
    // 29-nov (t29-leo): patadas nuevas: ¡HACHAZO DEL REY! (remate de [X][X][A] y [A][A][B], baja el talón) y ¡METRALLETA DEL REY! (←↓→ + patada)
    remate: [oro("melee/hammer-smash", { tam: 5, dy: 140 }), lentejuelas({ tam: 1, dy: 200 })],
    bdfK: oro("melee/dagger-flurry", { tam: 4, dy: 130 }),
  };
  // Popín: muñeco loco de dibujo animado. Estrellitas, ¡POW! de cómic y confeti morado y amarillo (sus colores)
  // t36/estilos: Popín pasa a MAGENTA DE MUÑECO (su morado era el mismo de Christián); el amarillo de sus rayas se queda
  const MUNECO = ["#3a0a3a", "#6a1468", "#a82aa0", "#e040d0", "#f08ae8", "#ffe14a", "#fff7c0"];
  const MUN_CH = ["#fff7c0", "#ffe14a", "#f08ae8", "#e040d0"];
  const mun = (fx, o = {}) => ({ fx, tam: 4, dy: 90, opts: { palette: MUNECO, sparks: MUN_CH }, ...o });
  const pow = (o = {}) => ({ fx: "explosions/cartoon-pow", tam: 1.2, dx: 120, dy: 160, opts: { palette: MUNECO }, ...o });
  const estrellas = (o = {}) => ({ fx: "pickups/power-star", tam: 1.2, dx: 110, dy: 200, opts: { palette: MUNECO }, ...o });
  FX.golpes.popin = {
    // [X] la cabeza de resorte: ¡POW! de cómic en el cabezazo
    jab: mun("melee/thrust", { tam: 3, dy: 170 }), jab2: mun("melee/thrust", { tam: 3, dy: 170 }), jab3: [mun("melee/thrust", { dy: 170 }), pow()],
    rekka3: pow(), remate: pow(),
    // [Y] brazos de trapo: latigazos
    hp: mun("melee/whip-crack", { dy: 120 }), hp2: mun("melee/whip-crack", { dy: 110 }), hp3: [mun("melee/spin-slash", { dy: 150 }), estrellas()],
    hpF: mun("melee/whip-crack", { dy: 120 }), gancho: mun("melee/uppercut"),
    // [A] piernas de palo
    kick: mun("melee/thrust", { dy: 80 }), kick2: mun("melee/double-slash", { dy: 80 }), kick3: [mun("melee/sword-slash", { tam: 5, dy: 110 }), pow({ tam: 1 })],
    // [B] el mordisco, la cabeza loca, los comandos
    hk: [mun("melee/claw-swipe", { tam: 5, dy: 170 }), pow()], hkF: mun("melee/claw-swipe", { tam: 5, dy: 170 }),
    giro: [mun("melee/spin-slash", { dy: 170 }), estrellas({ tam: 1 })], tatsu: mun("melee/spin-slash", { dy: 170 }),
    low: mun("melee/thrust", { tam: 3, dy: 20 }), sweep: mun("melee/spear-sweep", { dy: 0 }),
    airHP: [mun("melee/thrust", { dy: 30, ang: 0.6 }), pow({ dy: 60 })], airDive: mun("melee/thrust", { dy: 30, ang: 0.7 }),
    torpedo: [mun("melee/thrust", { tam: 6, dy: 130 }), pow()], rush: mun("melee/thrust", { tam: 5, dy: 130 }), mortal: [mun("melee/uppercut", { tam: 5, dy: 260 }), estrellas({ dy: 330 })],
  };
  /* DON CARTER = CORREO Y GALÁN (23-nov): latigazo rojo de corbata, cartas y papeles que vuelan (el cartero), corazones en el
     tango, el paquete que revienta en cartón, y rayos de luz SUAVES (los focos) en el súper. PATY COFRÉ = CENSURA DE TV: marcas
     fucsia de cachetada, perlas del collar en los carterazos, "!" de la sentencia y el letrero #@%! del ¡PIIIP!. Sin blanco puro. */
  // t36/estilos: Don Carter pasa a VINO TINTO (lo curado y su "VINO DON CARTER"); el rojo era el mismo de Rupertina y los Hermanos
  const CORBATA = ["#2a0612", "#5a0c24", "#8a1838", "#b0284e", "#d85a78", "#f0a0b4", "#f8d0da"];
  const PAPEL = ["#4a3a22", "#7a6440", "#b39a6a", "#d9c79a", "#efe2bc", "#f8efd4"];
  const CARTON = ["#2a1a0a", "#4e3216", "#7a5226", "#a8763a", "#d0a060", "#ecc88e"];
  const GALAN = ["#3a0a1e", "#6e1236", "#b0205a", "#e0407a", "#ff7aa2", "#ffb3c8"];
  const FOCO = ["#2a2010", "#4a3a1c", "#7a6430", "#a88e4a", "#d0b46a", "#e8d08a"];
  const car = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: CORBATA, sparks: PAPEL.slice(2) }, ...o });
  const cartas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.4, dx: 120, dy: 150, opts: { palette: PAPEL }, ...o });
  FX.golpes.carter = {
    // [X] corbata: latigazos rojos
    jab: car("melee/whip-crack", { tam: 3 }), jab2: car("melee/whip-crack", { tam: 3 }), jab3: car("melee/whip-crack", { tam: 5, dy: 140 }),
    rekka1: car("melee/whip-crack", { tam: 3 }), rekka3: car("melee/whip-crack", { tam: 5, dy: 140 }),
    // [Y] el saco postal: sacazos con cartas volando
    hp: [car("melee/heavy-cleave"), cartas({ tam: 1 })], hp2: car("melee/heavy-cleave", { tam: 3 }), hp3: [car("melee/uppercut", { tam: 5 }), cartas({ dy: 230 })],
    hpF: car("melee/thrust", { tam: 5 }), gancho: car("melee/uppercut"), airHP: car("melee/hammer-smash", { dy: 40 }),
    // [A] cancán
    kick: car("melee/sword-slash", { dy: 90 }), kick2: car("melee/double-slash", { dy: 100 }), kick3: [car("melee/uppercut", { tam: 5, dy: 150 }), cartas({ dy: 220 })],
    // [B] le llegó el paquete: revienta en cartón y papeles
    hk: [{ fx: "impacts/blunt-hit", tam: 3, dx: 120, dy: 80, opts: { palette: CARTON } }, cartas({ dy: 110 })],
    // →B tango: corazones del galán
    hkF: [car("melee/thrust", { tam: 5, dy: 120 }), { fx: "status/charmed", tam: 1.2, dx: 60, dy: 330, dura: 0.6, opts: { palette: GALAN } }],
    giro: car("melee/spin-slash", { dy: 110 }), tatsu: car("melee/spin-slash", { tam: 4, dy: 110 }),
    sweep: car("melee/spear-sweep", { dy: 0 }), slide: car("melee/spear-sweep", { dy: 0 }), lowK: car("melee/thrust", { tam: 3, dy: 10 }),
    airKick: car("melee/sword-slash", { dy: 30, ang: 0.5 }), airHK: car("melee/thrust", { dy: 40, ang: 0.4 }),
    // →→ CORREO EXPRESO: sale con las cartas por delante · ←← MORTAL CURADO
    torpedo: [car("melee/thrust", { tam: 6, dy: 120 }), cartas()], rush: car("melee/thrust", { tam: 5, dy: 120 }), mortal: car("melee/uppercut", { tam: 5, dy: 200 }),
  };
  const CENSURA = ["#2a0820", "#5a0f42", "#9a1a6e", "#d92b8f", "#ff4fae", "#ff8ac8", "#ffc2e2"];
  const PERLA = ["#4a4450", "#7a7480", "#a8a2ae", "#cfc9d2", "#e6e0ea", "#f4eff6"];
  const LETRERO = ["#0a0a0a", "#1e1e1e", "#3a0a2a", "#9a1a6e", "#ff3b9a", "#ffd23b"];
  const pat = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: CENSURA, sparks: PERLA.slice(2) }, ...o });
  const RAYO_P = ["#2a0a3a", "#5a1a7a", "#9a2ab4", "#d04ae0", "#ff6ad5", "#ffb0ea"]; // rayos fucsia, sin blanco (solo en SUAVES)
  // 25-nov: el creador no quiso los rosados del terremoto → tierra café de verdad y una explosión de tierra y brasa
  const PIEDRA = ["#140c08", "#2a1a0e", "#4a2f18", "#6e4a28", "#9a7040", "#c49a62"]; // tierra y piedra del terremoto (sin rosado)
  const BOOM_P = ["#1a0c06", "#4a1e0a", "#8a3a10", "#c4561a", "#e8862a", "#f0c070"]; // la roca final revienta en tierra y brasa
  const LETRERO_T = ["#0a0a0a", "#1e140c", "#3a2414", "#8a5a2a", "#e8862a", "#ffd23b"]; // el ¡POW! #@%! del terremoto, en tierra
  const perlas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.3, dx: 110, dy: 150, opts: { palette: PERLA }, ...o });
  FX.golpes.paty = {
    // [X] cachetadas: marcas fucsia
    jab: pat("melee/claw-swipe", { tam: 3, dy: 150 }), jab2: pat("melee/claw-swipe", { tam: 3, dy: 150 }), jab3: pat("melee/claw-swipe", { tam: 5, dy: 160 }),
    rekka1: pat("melee/claw-swipe", { tam: 3, dy: 150 }), rekka3: pat("melee/claw-swipe", { tam: 5, dy: 160 }),
    // [Y] la cartera: carterazos con perlas
    hp: [pat("melee/heavy-cleave"), perlas({ tam: 1 })], hp2: pat("melee/heavy-cleave", { tam: 3 }), hp3: [pat("melee/uppercut", { tam: 5 }), perlas({ dy: 230 })],
    hpF: pat("melee/thrust", { tam: 5 }), gancho: pat("melee/uppercut"), airHP: [pat("melee/hammer-smash", { dy: 40 }), perlas({ dy: 60, tam: 1 })],
    // [A] taco
    kick: pat("melee/thrust", { dy: 80 }), kick2: pat("melee/sword-slash", { dy: 90 }), kick3: pat("melee/uppercut", { tam: 5, dy: 140 }),
    // [B] martillazo con la cartera
    hk: [pat("melee/hammer-smash", { tam: 5, dy: 0 }), perlas({ dy: 60 })],
    // →B ¡SENTENCIA!: el dedo acusador y un "!"
    hkF: [pat("melee/thrust", { tam: 5, dy: 170 }), { fx: "ui/exclamation", tam: 1.4, dx: 130, dy: 330, opts: { palette: CENSURA } }],
    giro: pat("melee/spin-slash", { dy: 110 }), tatsu: pat("melee/spin-slash", { tam: 4, dy: 110 }),
    sweep: pat("melee/spear-sweep", { dy: 0 }), slide: pat("melee/spear-sweep", { dy: 0 }), lowK: pat("melee/hammer-smash", { tam: 3, dy: 0 }),
    airKick: pat("melee/thrust", { dy: 30, ang: 0.5 }), airHK: pat("melee/sword-slash", { dy: 40, ang: 0.4 }),
    // →→ ¡ARRANCA, PAJERO! · ←← ¡A LA LUNA!
    torpedo: [pat("melee/thrust", { tam: 6, dy: 120 }), perlas()], rush: pat("melee/thrust", { tam: 5, dy: 120 }), mortal: [pat("melee/uppercut", { tam: 5, dy: 220 }), perlas({ dy: 300 })],
  };
  /* HUASO FILOMENO = POTRERO (23-nov): lazo y cuero café, paja que vuela, polvo de tierra en los pisotones y guatazos,
     y un fardo de paja que cae en el remate de la ultra. Sin humo y sin blanco puro. */
  const CUERO = ["#2a1608", "#4a2a12", "#74451f", "#a86a32", "#d09a5a", "#ecc68e"];
  const PAJA = ["#4a3a10", "#7a6418", "#b0922a", "#e0c04a", "#f0d878", "#f8ebb0"];
  const POLVO = ["#2a1e12", "#4a3622", "#6e5438", "#967a56", "#bca07a", "#dcc6a2"];
  const hua = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: CUERO, sparks: PAJA.slice(2) }, ...o });
  const paja = (o = {}) => ({ fx: "nature/leaf-storm", tam: 1.6, dx: 110, dy: 140, dura: 0.45, opts: { palette: PAJA }, ...o });
  const polvo = (o = {}) => ({ fx: "explosions/dirt-explosion", tam: 1.6, dx: 80, dy: 0, opts: { palette: POLVO }, ...o });
  FX.golpes.huaso = {
    // [X] manotazos con la mano abierta; el ¡ACHÍNCALE! empuja con la guata y levanta paja
    jab: hua("melee/claw-swipe", { tam: 3, dy: 150 }), jab2: hua("melee/claw-swipe", { tam: 3, dy: 150 }), jab3: [hua("impacts/blunt-hit", { tam: 3, dy: 120 }), paja({ tam: 1.2 })],
    rekka1: hua("melee/claw-swipe", { tam: 3, dy: 150 }), rekka3: [hua("impacts/blunt-hit", { tam: 3, dy: 120 }), paja({ tam: 1.2 })],
    // [Y] el sombrero: sombrerazos con paja que se le sale al ala
    hp: [hua("melee/heavy-cleave"), paja({ tam: 1.2 })], hp2: hua("melee/heavy-cleave", { tam: 3 }), hp3: [hua("melee/uppercut", { tam: 5 }), paja({ dy: 240 })],
    hpF: hua("melee/thrust", { tam: 5 }), hpD: hua("melee/uppercut"), gancho: hua("melee/uppercut"), dp: hua("melee/uppercut", { tam: 5 }), fdp: hua("melee/uppercut", { tam: 5 }),
    airHP: [hua("melee/hammer-smash", { dy: 40 }), paja({ dy: 60, tam: 1 })], hacha: hua("melee/hammer-smash", { dy: 40 }),
    // [A] la bota: el pisotón levanta tierra
    kick: hua("melee/thrust", { dy: 80 }), kick2: [hua("melee/hammer-smash", { tam: 3, dy: 0 }), polvo({ tam: 1.2 })], kick3: hua("melee/thrust", { tam: 5, dy: 90 }),
    remate: hua("melee/thrust", { tam: 5, dy: 90 }), upkick: hua("melee/uppercut", { dy: 120 }),
    // [B] ¡GUATAZO DE CAMPO!: cae con la guata y sale tierra
    hk: [{ fx: "impacts/ground-slam", tam: 2, dx: 110, dy: 0, opts: { palette: POLVO } }, polvo()], stomp: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 90, dy: 0, opts: { palette: POLVO } }, polvo({ tam: 1.2 })],
    // →B ¡AL LAZO! (el lazo se dibuja en el juego) · ←B ¡REMOLINO DE LAZO!: latigazos de cuero
    hkF: hua("melee/whip-crack", { tam: 4, dy: 180 }), firma: hua("melee/whip-crack", { tam: 4, dy: 180 }),
    giro: [hua("melee/whip-crack", { tam: 5, dy: 170 }), paja({ tam: 1.2, dy: 200 })], tatsu: hua("melee/whip-crack", { tam: 4, dy: 170 }),
    // abajo: barrida en el barro
    low: hua("melee/thrust", { tam: 3, dy: 30 }), low2: hua("melee/thrust", { tam: 3, dy: 30 }), lowK: hua("melee/thrust", { tam: 3, dy: 10 }),
    sweep: [hua("melee/spear-sweep", { dy: 0 }), polvo({ tam: 1.2 })], slide: [hua("melee/spear-sweep", { dy: 0 }), polvo({ tam: 1.2 })],
    // aire: el ¡GUATAZO DESDE EL PAJAR! cae con paja
    airPunch: hua("melee/claw-swipe", { dy: 40, ang: 0.5 }), airKick: hua("melee/thrust", { dy: 30, ang: 0.5 }),
    airHK: [hua("melee/hammer-smash", { dy: 0 }), paja({ dy: 40 })], airDive: [hua("melee/hammer-smash", { dy: 0 }), paja({ dy: 40 })], over: [hua("melee/hammer-smash", { dy: 0 }), paja({ dy: 40 })],
    // →→ ¡TORO DESBOCADO! · ←← ¡CORCOVEO!
    torpedo: [hua("melee/thrust", { tam: 6, dy: 120 }), polvo()], rush: hua("melee/thrust", { tam: 5, dy: 120 }), mortal: [hua("melee/uppercut", { tam: 5, dy: 200 }), paja({ dy: 260 })],
    cgrab: polvo({ tam: 1.4 }),
  };
  /* CHRISTIÁN ÁNGEL = MAGIA DE CALLE (23-nov): naipes que vuelan, chispas moradas, palomas, pañuelos de colores, esfera de cristal;
     HUMO MORADO solo en el ¡PUF! (lo pidió el creador: "desaparece tirando humo"), cartas en llamas en el especial, círculo mágico bajo
     la caja del súper y fuegos artificiales morados en el remate de la ultra. Sin blanco puro. */
  const MAGIA = ["#1a0a2e", "#3a1a5e", "#5e2a9a", "#7e3ed0", "#9b5cff", "#c79bff", "#e6d4ff"];
  const NAIPE = ["#16161c", "#4a4450", "#c4141e", "#e6e0ea", "#f4eff6", "#cfc9d2"];
  const PALOMA = ["#4a4a55", "#7a7a85", "#a8a8b2", "#cfcfd8", "#e6e6ee", "#f0f0f6"];
  const PANUELO = ["#7a1010", "#c4141e", "#ff8a2a", "#ffd23b", "#2f8cf0", "#62b8ff"];
  const HUMO_M = ["#1a1028", "#2e1e44", "#4a3266", "#6a4a8a", "#8a6aa8", "#a88ac2"];
  const chr = (fx, o = {}) => ({ fx, tam: 4, dy: 110, opts: { palette: MAGIA, sparks: NAIPE.slice(2) }, ...o });
  const naipes = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.4, dx: 120, dy: 150, opts: { palette: NAIPE }, ...o });
  FX.golpes.christian = {
    // [X] naipes: tajos finos y naipes que saltan
    // 30-nov: los tajos van DELANTE de la mano y más chicos (antes tapaban el brazo y "se veía muy corto", dijo el creador)
    jab: [chr("melee/dagger-flurry", { tam: 2.6, dx: 225, dy: 205 }), { fx: "arcane/mana-burst", tam: 0.8, dx: 175, dy: 215, opts: { palette: MAGIA } }],
    jab2: [chr("melee/sword-slash", { tam: 2.6, dx: 235, dy: 205 }), { fx: "arcane/mana-burst", tam: 0.8, dx: 185, dy: 215, opts: { palette: MAGIA } }],
    // 30-nov: ¡ABANICO! con destello morado en la mano (lo extrañó el creador) + tajo y naipes DELANTE de la mano
    jab3: [{ fx: "arcane/mana-burst", tam: 1.3, dx: 190, dy: 225, opts: { palette: MAGIA } }, chr("melee/double-slash", { tam: 3.4, dx: 270, dy: 220 }), naipes({ tam: 1.3, dx: 240 })],
    rekka1: chr("melee/dagger-flurry", { tam: 3, dy: 150 }), rekka3: [chr("melee/double-slash", { tam: 4, dy: 150 }), naipes({ tam: 1.1 })],
    // [Y] magia de escenario: palomas, pañuelo infinito, esfera flotante
    hp: [{ fx: "critters/bird", tam: 1.4, dx: 140, dy: 200, dura: 0.7, opts: { palette: PALOMA } }, chr("impacts/blunt-hit", { tam: 3, dy: 160 })],
    hp2: { fx: "melee/whip-crack", tam: 4, dx: 150, dy: 170, opts: { palette: PANUELO, sparks: PANUELO.slice(2) } },
    hp3: [{ fx: "arcane/mana-burst", tam: 1.5, dx: 170, dy: 230, opts: { palette: MAGIA } }, chr("melee/double-slash", { tam: 4, dx: 230, dy: 220 }), naipes({ tam: 1.6, dx: 220, dy: 210 })], // 29-nov: ¡LLUVIA DE ASES! (antes la esfera). 30-nov: + destello morado en las manos
    hpD: { fx: "arcane/arcane-orb", tam: 1.3, dx: 90, dy: 300, opts: { palette: MAGIA } }, gancho: chr("melee/uppercut"), dp: chr("melee/uppercut", { tam: 5 }), fdp: chr("melee/uppercut", { tam: 5 }),
    hpF: [chr("melee/heavy-cleave", { tam: 5 }), naipes()],
    // [A] botín
    kick: chr("melee/thrust", { dy: 90 }), kick2: chr("melee/hammer-smash", { tam: 3, dy: 10 }), kick3: chr("melee/uppercut", { tam: 5, dy: 170 }),
    remate: chr("melee/uppercut", { tam: 5, dy: 170 }), upkick: chr("melee/uppercut", { dy: 120 }),
    // [B] ¡ABRACADABRA!: estallido arcano y lluvia de naipes
    hk: [{ fx: "arcane/mana-burst", tam: 1.6, dx: 150, dy: 160, opts: { palette: MAGIA } }, naipes({ tam: 1.8, dx: 170 })],
    // →B péndulo hipnótico · ←B trompo de cartas
    hkF: [chr("melee/thrust", { tam: 4, dy: 180 }), { fx: "status/confused", tam: 1.2, dx: 150, dy: 340, dura: 0.6, opts: { palette: MAGIA } }],
    giro: [chr("melee/spin-slash", { dy: 130 }), naipes({ tam: 1.6, dx: 0, dy: 150 })], tatsu: [chr("melee/spin-slash", { tam: 4, dy: 130 }), naipes({ tam: 1.2, dx: 0 })],
    // ¡PUF! / ¡APARECE!: el naipe gigante
    rush: [chr("melee/heavy-cleave", { tam: 5, dy: 140 }), naipes()], torpedo: [chr("melee/heavy-cleave", { tam: 6, dy: 140 }), naipes()],
    // abajo y aire
    low: chr("melee/dagger-flurry", { tam: 3, dy: 30 }), low2: chr("melee/dagger-flurry", { tam: 3, dy: 30 }), lowK: chr("melee/thrust", { tam: 3, dy: 10 }),
    sweep: chr("melee/spear-sweep", { dy: 0 }), slide: chr("melee/spear-sweep", { dy: 0 }),
    airPunch: chr("melee/dagger-flurry", { dy: 40, ang: 0.5 }), airHP: { fx: "arcane/mana-burst", tam: 1.2, dx: 120, dy: 60, opts: { palette: MAGIA } }, hacha: chr("melee/hammer-smash", { dy: 40 }),
    airKick: chr("melee/thrust", { dy: 30, ang: 0.5 }), airHK: chr("melee/hammer-smash", { dy: 0 }), airDive: chr("melee/hammer-smash", { dy: 0 }), over: chr("melee/hammer-smash", { dy: 0 }),
    // ←← ¡LEVITACIÓN!: cae con estrellas moradas
    mortal: [chr("melee/hammer-smash", { tam: 5, dy: 0 }), { fx: "arcane/star-fall", tam: 1.4, dx: 60, dy: 120, opts: { palette: MAGIA } }], stomp: chr("melee/hammer-smash", { tam: 4, dy: 0 }),
    cgrab: naipes({ tam: 1.2 }),
    // 29-nov · → ↓ ← + B ¡HUMAZO!: el golpe de la patada en picada, cuando cae (0,3 s después de reaparecer arriba)
    fdbK: [{ ...chr("melee/hammer-smash", { tam: 5, dy: 20 }), mas: 0.3 }, naipes({ tam: 1.2, dx: 90, dy: 60, mas: 0.3 })],
  };
  /* GUATONA CANDY = FUNCIÓN DE BALLET (23-nov): tul rosado en los tajos, purpurina en los golpes fuertes, pétalos en el ballet,
     corazones en el abrazo y un corazón roto cuando se pone ¡CELOSA!. Lluvia de pétalos y corazones en el remate de la ultra.
     Los rayos verdes del pecho se dibujan en el juego (sin titilar en SIN DESTELLOS). Sin blanco puro. */
  const TUL = ["#3a0a24", "#7a1a4a", "#c43a7a", "#ff6aa8", "#ffa8d0", "#ffe0ee"];
  const PURPURINA = ["#5a1a3a", "#a8327a", "#ff6aa8", "#ffa8d0", "#ffd23b", "#fff0b0"];
  const PETALO = ["#7a1a4a", "#c43a7a", "#ff7ab0", "#ffb0d0", "#ffd6e8", "#fff0f6"];
  const CORAZON = ["#5a0a1a", "#a8142e", "#e83c5a", "#ff6a8a", "#ffa8b8", "#ffe0e6"];
  const VERDE_PECHO = ["#0a3a12", "#1f6a1a", "#3bd66a", "#5ad82a", "#8fff3a", "#c8ff90"]; // 25-nov: los rayos del pecho (sin blanco)
  /* t36/estilos · CANDY CAMBIA DE ESTILO: VERDE CELOS (los celos y sus rayos del pecho) con el ROSA del tutú como acento.
     Antes era rosada igual que la Botota (las dos con cachetadas y brillitos rosados). Ahora: tajos verde celos, el tutú
     rosado solo en el ballet (pétalos y BURBUJAS DE ANIME, como en Candy Candy), y el corazón roto de ¡CELOSA! en verde. */
  const CELOS = ["#1a3a06", "#3a6a10", "#6aa820", "#b4f03a", "#d8ff8a", "#f0ffd0"];
  const BURBUJA = ["#5a1a3a", "#a8327a", "#ff7ab0", "#ffb0d0", "#ffd6e8", "#fff0f6"]; // burbujas de anime (rosa, sin blanco puro)
  const can = (fx, o = {}) => ({ fx, tam: 4, dy: 120, opts: { palette: CELOS, sparks: PETALO.slice(2) }, ...o });
  const burbujas = (o = {}) => ({ fx: "water/bubbles", tam: 1.3, dx: 70, dy: 120, dura: 0.7, opts: { palette: BURBUJA, seed: 11 }, ...o });
  const golpeCelos = (o = {}) => ({ fx: "impacts/ground-slam", tam: 2, dx: 90, dy: 0, opts: { palette: CELOS }, ...o });
  const purpurina = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.3, dx: 120, dy: 160, opts: { palette: PURPURINA }, ...o });
  // >>> t47/ajustes (5-dic): PÉTALOS AGRANDADOS. Sin el cielo oscuro (t46) quedaron muy discretos: ahora cada pétalo (y cada
  // flor) es 3 veces más grande, pero hay menos y casi todos (y las flores enteras) van DETRÁS de los luchadores (la capa de
  // atrás del efecto); adelante quedan pocos. El rectángulo del efecto es el mismo (no tapa más). ?petalos47=0 = como antes
  const PETALOS47 = !/[?&]petalos47=0(&|$)/.test(location.search);
  const PET47 = { grande: 3, cerca: 0.2, lejos: 0.4, flores: 4, floresAtras: true }; // (velo < 1 sale con tramado de puntitos: no se usa)
  const petalos = (o = {}) => (PETALOS47 ? { fx: "weather/cherry-blossoms", tam: 1.4, dx: 100, dy: 200, dura: 0.75, ...o, opts: { palette: PETALO, ...PET47 } } : { fx: "weather/cherry-blossoms", tam: 1.4, dx: 100, dy: 200, dura: 0.5, opts: { palette: PETALO }, ...o });
  // <<< t47/ajustes
  FX.golpes.candy = {
    // t36/estilos · [X] cachetadas celosas en VERDE CELOS; el ¡TE-RRI-BLE! suelta purpurina
    jab: can("melee/claw-swipe", { tam: 3, dy: 170 }), jab2: can("melee/claw-swipe", { tam: 3, dy: 170 }), jab3: [can("melee/double-slash", { tam: 4, dy: 160 }), purpurina({ tam: 1.1 })],
    rekka1: can("melee/claw-swipe", { tam: 3, dy: 170 }), rekka3: [can("melee/double-slash", { tam: 4, dy: 160 }), purpurina({ tam: 1.1 })],
    // [Y] GUATAZO y PECHAZO: golpes de peso (golpe de piso verde, no tajos): Candy es la PESADA del ballet
    hp: [golpeCelos({ tam: 1.6 }), can("impacts/blunt-hit", { tam: 4, dy: 120 })], hp2: [can("impacts/blunt-hit", { tam: 5, dy: 170 }), purpurina({ tam: 1 })], hp3: [can("melee/uppercut", { tam: 5 }), purpurina({ dy: 260 })],
    hpF: [can("impacts/blunt-hit", { tam: 5, dy: 170 }), golpeCelos({ tam: 1.4 })], hpD: can("melee/uppercut"), gancho: can("melee/uppercut"), dp: [can("melee/uppercut", { tam: 5, dy: 220 }), burbujas({ dy: 260 })], fdp: can("melee/uppercut", { tam: 5 }),
    // [A] ballet: el tutú rosado vuelve aquí (pétalos) y las BURBUJAS DE ANIME en el remate
    kick: [can("melee/sword-slash", { dy: 150 }), petalos({ tam: 1.1 })], kick2: [can("melee/uppercut", { dy: 220 }), petalos({ tam: 1.1, dy: 280 })], kick3: [can("melee/heavy-cleave", { tam: 5, dy: 110 }), petalos(), burbujas()],
    remate: [can("melee/heavy-cleave", { tam: 5, dy: 110 }), petalos()], upkick: can("melee/uppercut", { dy: 200 }),
    // [B] ¡SENTÓN TERRIBLE!: el piso se hunde en verde y salta purpurina
    hk: [golpeCelos(), purpurina({ tam: 1.6, dx: 90, dy: 60 })],
    stomp: [golpeCelos({ tam: 1.6, dx: 80 }), purpurina({ tam: 1.2, dx: 80, dy: 40 })],
    // →B ¡GRAND JETÉ! · ←B ¡PIRUETA EN PUNTA!: pétalos y burbujas (su firma de ballet)
    hkF: [can("melee/thrust", { tam: 5, dy: 150 }), petalos({ tam: 1.6 }), burbujas({ dx: 120, dy: 160 })],
    giro: [can("melee/spin-slash", { dy: 140 }), petalos({ tam: 1.6, dx: 0 }), burbujas({ dx: 0, dy: 140 })], tatsu: [can("melee/spin-slash", { tam: 4, dy: 140 }), petalos({ tam: 1.2, dx: 0 })],
    // abajo y aire
    low: can("melee/claw-swipe", { tam: 3, dy: 40 }), low2: can("melee/claw-swipe", { tam: 3, dy: 40 }), lowK: can("melee/thrust", { tam: 3, dy: 20 }),
    sweep: [can("melee/spear-sweep", { dy: 0 }), petalos({ tam: 1.1, dy: 40 })], slide: can("melee/spear-sweep", { dy: 0 }),
    airPunch: can("melee/claw-swipe", { dy: 60, ang: 0.5 }), airHP: can("impacts/blunt-hit", { dy: 60 }), airKick: can("melee/thrust", { dy: 30, ang: 0.5 }),
    airHK: [golpeCelos({ tam: 1.7, dx: 60 }), purpurina({ dy: 40 })], airDive: can("melee/hammer-smash", { dy: 0 }), over: [golpeCelos({ tam: 1.7, dx: 60 }), can("melee/hammer-smash", { dy: 0 })], hacha: can("melee/hammer-smash", { dy: 40 }),
    // →→ ¡NO ME DEJES! (corazones) · ←← ¡ARABESQUE AL CIELO!
    torpedo: [can("melee/thrust", { tam: 6, dy: 160 }), { fx: "status/charmed", tam: 1.4, dx: 130, dy: 330, dura: 0.7, opts: { palette: CORAZON } }],
    rush: [can("melee/thrust", { tam: 5, dy: 160 }), { fx: "status/charmed", tam: 1.2, dx: 130, dy: 330, dura: 0.6, opts: { palette: CORAZON } }],
    mortal: [can("melee/uppercut", { tam: 5, dy: 240 }), petalos({ dy: 320 }), burbujas({ dy: 260 })],
    firma: { fx: "pickups/heart-pickup", tam: 1.3, dx: 150, dy: 240, opts: { palette: CORAZON } }, // el beso volado
    cgrab: [can("impacts/blunt-hit", { tam: 4, dy: 220 }), { fx: "status/charmed", tam: 1.4, dx: 90, dy: 330, dura: 0.8, opts: { palette: CORAZON } }], // abrazo de oso
  };
  /* EL DOSTOR = CONSULTA MÉDICA (23-nov): celeste de clínica en los tajos, pastillas de colores que saltan, jarabe en la receta,
     yeso en el BRAZO ENYESADO y una RADIOGRAFÍA (escáner celeste) en el remate de la ultra. SIN cruz roja. Sin blanco puro. */
  const CLINICA = ["#0a2a3a", "#13506a", "#1f8aa8", "#3fc0d8", "#7fe8ff", "#d0f6ff"];
  const PASTILLA = ["#3a1a4a", "#e85a8a", "#ffd23b", "#7fe8ff", "#e8eef4", "#5ad87a"];
  const JARABE = ["#3a0a12", "#7a1a3a", "#b83a6a", "#ff7aa0", "#ffb0c8", "#ffe0ea"];
  const MUELA = ["#4a3a28", "#8a7658", "#c4b08a", "#e0d2b0", "#f0e6cc", "#f8f2e2"];
  const YESO = ["#4a5a68", "#7a8a98", "#a8b6c2", "#cfd8e0", "#e8eef2", "#f4f6f8"];
  const dos = (fx, o = {}) => ({ fx, tam: 4, dy: 120, opts: { palette: CLINICA, sparks: PASTILLA.slice(1) }, ...o });
  const pastillas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.3, dx: 120, dy: 150, opts: { palette: PASTILLA }, ...o });
  FX.golpes.dostor = {
    // [X] martillo de reflejos: golpecitos secos; el martillazo a la rodilla salta pastillas
    jab: dos("impacts/blunt-hit", { tam: 3, dy: 150 }), jab2: dos("impacts/blunt-hit", { tam: 3, dy: 150 }), jab3: [dos("melee/hammer-smash", { tam: 4, dy: 40 }), pastillas({ dy: 60, tam: 1.1 })],
    rekka1: dos("impacts/blunt-hit", { tam: 3, dy: 150 }), rekka3: [dos("melee/hammer-smash", { tam: 4, dy: 40 }), pastillas({ dy: 60, tam: 1.1 })],
    // [Y] estetoscopio de látigo
    hp: dos("melee/whip-crack", { tam: 4, dy: 180 }), hp2: dos("melee/whip-crack", { tam: 3, dy: 170 }), hp3: [dos("melee/uppercut", { tam: 5 }), pastillas({ dy: 260 })],
    hpF: dos("melee/whip-crack", { tam: 5, dy: 180 }), hpD: dos("melee/uppercut"), gancho: dos("melee/uppercut"), dp: dos("melee/uppercut", { tam: 5, dy: 220 }), fdp: dos("melee/uppercut", { tam: 5 }),
    airHP: dos("melee/whip-crack", { dy: 60, ang: 0.5 }),
    // [A] zapatos de doctor
    kick: dos("melee/thrust", { dy: 90 }), kick2: dos("melee/thrust", { tam: 3, dy: 110 }), kick3: [dos("melee/heavy-cleave", { tam: 5, dy: 100 }), pastillas({ tam: 1.1 })],
    remate: dos("melee/heavy-cleave", { tam: 5, dy: 100 }), upkick: dos("melee/uppercut", { dy: 120 }),
    // [B] ¡DE ALTA, DE ALTA!: patada voladora que suelta el pastillero
    hk: [dos("melee/thrust", { tam: 6, dy: 140 }), pastillas({ tam: 1.6 })],
    // →B ¡JERINGAZO! (pinchazo fino y la anestesia: zzz) · ←B ¡TROMPO DE DELANTAL!
    hkF: [dos("melee/thrust", { tam: 3, dy: 170 }), { fx: "status/sleep", tam: 1.2, dx: 150, dy: 340, dura: 1, opts: { palette: CLINICA } }],
    giro: [dos("melee/spin-slash", { dy: 130 }), pastillas({ tam: 1.4, dx: 0 })], tatsu: dos("melee/spin-slash", { tam: 4, dy: 130 }),
    // abajo: ¡CAMILLA!
    low: dos("impacts/blunt-hit", { tam: 3, dy: 40 }), low2: dos("impacts/blunt-hit", { tam: 3, dy: 40 }), lowK: dos("melee/thrust", { tam: 3, dy: 10 }), firma: dos("impacts/blunt-hit", { tam: 3, dy: 40 }),
    sweep: dos("melee/spear-sweep", { dy: 0 }), slide: [dos("melee/spear-sweep", { tam: 5, dy: 0 }), pastillas({ dy: 40 })],
    // aire: el ¡GUATAZO MÉDICO!
    airPunch: dos("impacts/blunt-hit", { dy: 60 }), airKick: dos("melee/thrust", { dy: 30, ang: 0.5 }), hacha: dos("melee/hammer-smash", { dy: 40 }),
    airHK: [{ fx: "impacts/ground-slam", tam: 1.8, dx: 80, dy: 0, opts: { palette: CLINICA } }, pastillas({ dy: 40 })], airDive: dos("melee/hammer-smash", { dy: 0 }), over: dos("melee/hammer-smash", { dy: 0 }),
    stomp: { fx: "impacts/ground-slam", tam: 1.6, dx: 80, dy: 0, opts: { palette: CLINICA } },
    // →→ ¡A URGENCIAS! · ←← ¡MARTILLO AL CIELO! · la receta lleva jarabe
    torpedo: [dos("melee/thrust", { tam: 6, dy: 120 }), pastillas({ tam: 1.6 })], rush: dos("melee/thrust", { tam: 5, dy: 120 }),
    mortal: [dos("melee/uppercut", { tam: 5, dy: 220 }), pastillas({ dy: 300 })],
    shot: { fx: "pickups/potion", tam: 1.2, dx: 110, dy: 200, opts: { palette: JARABE } }, shot2: { fx: "pickups/potion", tam: 1.2, dx: 110, dy: 200, opts: { palette: JARABE } },
    cgrab: { fx: "status/sleep", tam: 1.2, dx: 90, dy: 330, dura: 1, opts: { palette: CLINICA } },
  };
  /* LA BOTOTA = ¡TÍRAME AGUA! (23-nov): tajos fucsia, brillitos rosados en las cachetadas, salpicones de agua rosada en los
     golpes fuertes, un beso en la burla y una lluvia de agua y brillitos en el remate de la ultra. Sin blanco puro, sin destellos. */
  const FUCSIA = ["#3a0a26", "#7a1450", "#c4146e", "#ff3b8f", "#ff8ac4", "#ffd0e8"];
  const BRILLO = ["#5a1a3a", "#c43a7a", "#ff6ab8", "#ffa8d6", "#ffd23b", "#fff0b0"];
  const AGUA_ROSA = ["#2a1a4a", "#5a3a8a", "#7fa8e8", "#a8d8ff", "#ffb0d8", "#ffe0f0"];
  const bot = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: FUCSIA, sparks: BRILLO.slice(2) }, ...o });
  const brillitos = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 190, opts: { palette: BRILLO }, ...o });
  const salpicon = (o = {}) => ({ fx: "water/splash", tam: 2.2, dx: 120, dy: 120, opts: { palette: AGUA_ROSA }, ...o });
  FX.golpes.botota = {
    // [X] cachetadas con brillitos; el ¡CACHETADÓN! salpica
    jab: bot("melee/claw-swipe", { tam: 3, dy: 190 }), jab2: bot("melee/claw-swipe", { tam: 3, dy: 190, ang: 0.3 }), jab3: [bot("melee/double-slash", { tam: 4, dy: 180 }), salpicon({ tam: 1.2, dy: 180 })],
    rekka1: bot("melee/claw-swipe", { tam: 3, dy: 190 }), rekka2: bot("melee/claw-swipe", { tam: 3, dy: 190 }), rekka3: [bot("melee/double-slash", { tam: 4, dy: 180 }), brillitos()],
    // [Y] melena y cartera
    hp: [bot("melee/sword-slash", { tam: 4, dy: 200 }), brillitos({ dy: 230 })], hp2: [bot("impacts/blunt-hit", { tam: 4, dy: 170 }), salpicon({ tam: 1.1 })], hp3: [bot("melee/uppercut", { tam: 5 }), brillitos({ dy: 280 })],
    hpF: [bot("impacts/blunt-hit", { tam: 5, dy: 170 }), salpicon()], hpD: bot("melee/uppercut"), gancho: bot("melee/uppercut"), fdp: bot("melee/uppercut", { tam: 5 }), dp: [bot("melee/uppercut", { tam: 5, dy: 240 }), brillitos({ dy: 300 })],
    // [A] tacos
    kick: bot("melee/thrust", { dy: 110 }), kick2: bot("melee/thrust", { tam: 3, dy: 130 }), kick3: [bot("melee/uppercut", { tam: 5, dy: 200 }), brillitos({ dy: 260 })],
    remate: [bot("melee/uppercut", { tam: 5, dy: 200 }), brillitos({ dy: 260 })], upkick: bot("melee/uppercut", { dy: 200 }),
    // [B] ¡PASARELA FATAL! · →B ¡TACO DE PASARELA! · ←B ¡TROMPO DE MECHAS!
    hk: [bot("melee/heavy-cleave", { tam: 5, dy: 200 }), salpicon({ tam: 1.6, dy: 200 })],
    hkF: [bot("melee/thrust", { tam: 5, dy: 150 }), brillitos({ tam: 1.4 })],
    giro: [bot("melee/spin-slash", { dy: 160 }), brillitos({ tam: 1.4, dx: 0 })], tatsu: bot("melee/spin-slash", { tam: 4, dy: 160 }),
    // abajo y aire
    low: bot("melee/claw-swipe", { tam: 3, dy: 60 }), low2: bot("melee/claw-swipe", { tam: 3, dy: 50, ang: 0.4 }), lowK: bot("melee/thrust", { tam: 3, dy: 20 }),
    sweep: [bot("melee/spear-sweep", { dy: 0 }), salpicon({ tam: 1.1, dy: 30 })], slide: bot("melee/spear-sweep", { dy: 0 }),
    airPunch: bot("melee/claw-swipe", { dy: 60, ang: 0.5 }), airHP: bot("melee/sword-slash", { dy: 70 }), airKick: bot("melee/thrust", { dy: 30, ang: 0.5 }),
    airHK: [bot("melee/hammer-smash", { dy: 0 }), salpicon({ dy: 30 })], airDive: bot("melee/hammer-smash", { dy: 0 }), over: bot("melee/hammer-smash", { dy: 0 }), hacha: bot("melee/hammer-smash", { dy: 40 }),
    stomp: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 80, dy: 0, opts: { palette: FUCSIA } }, salpicon({ dx: 80, dy: 30 })],
    // →→ ¡PASARELA! · ←← ¡TACO AL CIELO!
    torpedo: [bot("melee/double-slash", { tam: 6, dy: 190 }), salpicon({ tam: 1.6, dy: 190 })], rush: [bot("melee/double-slash", { tam: 5, dy: 190 }), brillitos()],
    mortal: [bot("melee/uppercut", { tam: 5, dy: 240 }), brillitos({ dy: 320 })],
    firma: [bot("melee/double-slash", { tam: 4, dy: 190 }), brillitos({ tam: 1.2 })], // ¡IDA Y VUELTA!
    cgrab: [bot("melee/claw-swipe", { tam: 4, dy: 260 }), brillitos({ dx: 90, dy: 300 })], // agarrón de mechas
  };
  /* EL FLACO = DISCO VIÑA 96 (23-nov): tajos celeste LED, chispitas de colores de las zapatillas (quietas, SIN parpadeo),
     estrellitas en los pasos disco y una lluvia de estrellas de colores en el remate de la ultra. Sin blanco puro. */
  const LED = ["#1a1a3a", "#2a6ad8", "#3fc8ff", "#5ad87a", "#ffd23b", "#ff5a9a"];
  const CELESTE = ["#0a0e3a", "#14287a", "#1f56d0", "#2a8cff", "#7ab8ff", "#cfe4ff"]; // t36/estilos: AZUL LED (el celeste era igual al del Dostor)
  const fla = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: CELESTE, sparks: LED.slice(2) }, ...o });
  const chispitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 60, opts: { palette: LED }, ...o });
  const estrellitas = (o = {}) => ({ fx: "pickups/power-star", tam: 1.1, dx: 110, dy: 260, opts: { palette: LED }, ...o });
  FX.golpes.flaco = {
    // [X] puños de fideo
    jab: fla("impacts/blunt-hit", { tam: 3, dy: 190 }), jab2: fla("impacts/blunt-hit", { tam: 3, dy: 190 }), jab3: [fla("melee/thrust", { tam: 4, dy: 190 }), chispitas({ dy: 190 })],
    rekka1: fla("impacts/blunt-hit", { tam: 3, dy: 190 }), rekka2: fla("impacts/blunt-hit", { tam: 3, dy: 190 }), rekka3: [fla("melee/thrust", { tam: 4, dy: 190 }), chispitas({ dy: 190 })],
    // [Y] pasos disco: estrellitas
    hp: [fla("melee/uppercut", { tam: 4, dy: 230 }), estrellitas()], hp2: fla("impacts/blunt-hit", { tam: 4, dy: 150 }), hp3: [fla("melee/spin-slash", { tam: 5, dy: 170 }), estrellitas({ dy: 230 })],
    hpF: fla("impacts/blunt-hit", { tam: 5, dy: 150 }), hpD: fla("melee/uppercut"), gancho: fla("melee/uppercut"), fdp: fla("melee/uppercut", { tam: 5 }), dp: [fla("melee/uppercut", { tam: 5, dy: 260 }), chispitas({ dy: 260 })],
    // [A] patas de zancudo: chispitas de las zapatillas
    kick: [fla("melee/thrust", { dy: 120 }), chispitas({ tam: 0.9, dy: 120 })], kick2: [fla("melee/thrust", { tam: 3, dy: 150 }), chispitas({ tam: 0.9, dy: 150 })], kick3: [fla("melee/heavy-cleave", { tam: 5, dy: 140 }), chispitas({ dy: 140 })],
    remate: [fla("melee/heavy-cleave", { tam: 5, dy: 140 }), chispitas({ dy: 140 })], upkick: fla("melee/uppercut", { dy: 200 }),
    // [B] ¡PATADÓN DE ZANCUDO! (hacha): golpe de piso con chispitas
    hk: [fla("melee/hammer-smash", { tam: 5, dy: 120 }), chispitas({ tam: 1.5, dy: 80 })],
    hkF: [fla("melee/thrust", { tam: 5, dy: 150 }), chispitas({ tam: 1.3, dy: 150 })],
    giro: [fla("melee/spin-slash", { dy: 140 }), chispitas({ tam: 1.3, dx: 0, dy: 100 })], tatsu: fla("melee/spin-slash", { tam: 4, dy: 140 }),
    // abajo y aire
    low: fla("impacts/blunt-hit", { tam: 3, dy: 60 }), low2: fla("impacts/blunt-hit", { tam: 3, dy: 60 }), lowK: [fla("melee/thrust", { tam: 3, dy: 20 }), chispitas({ tam: 0.8, dy: 20 })],
    sweep: [fla("melee/spear-sweep", { dy: 0 }), chispitas({ dy: 20 })], slide: fla("melee/spear-sweep", { dy: 0 }),
    airPunch: fla("impacts/blunt-hit", { dy: 60 }), airHP: [fla("melee/uppercut", { dy: 120 }), estrellitas({ dy: 200 })], airKick: [fla("melee/thrust", { dy: 30, ang: 0.5 }), chispitas({ tam: 0.8, dy: 30 })],
    airHK: [fla("melee/hammer-smash", { dy: 0 }), chispitas({ dy: 20 })], airDive: fla("melee/hammer-smash", { dy: 0 }), over: fla("melee/hammer-smash", { dy: 0 }), hacha: fla("melee/hammer-smash", { dy: 40 }),
    stomp: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 80, dy: 0, opts: { palette: CELESTE } }, chispitas({ dx: 80, dy: 20 })],
    // →→ ¡AFUERA! · ←← ¡PATADA DISCO AL CIELO!
    torpedo: [fla("impacts/blunt-hit", { tam: 6, dy: 170 }), estrellitas({ tam: 1.4 })], rush: fla("impacts/blunt-hit", { tam: 5, dy: 170 }),
    mortal: [fla("melee/uppercut", { tam: 5, dy: 260 }), chispitas({ tam: 1.4, dy: 300 })],
    firma: [fla("melee/uppercut", { tam: 4, dy: 260 }), chispitas({ dy: 280 })], // ¡PATADA DISCO!
    cgrab: fla("impacts/blunt-hit", { tam: 4, dy: 170 }),
  };
  /* 24-nov: OTAKIN, PAOLITA, RUPERTINA y SALFATE. Un tema por luchador, sin blanco puro ni destellos:
     Otakin = PAPAS FRITAS (papitas, salsas y estrellitas de reseña) · Paolita = COCINA (vapor de olla y verde delantal) ·
     Rupertina = FONDA (polvo de ramada y banderines) · Salfate = OVNI (luz verde tenue, escáner y trigo). */
  const tabla4 = (b, acento, fuerte) => ({
    jab: b("impacts/blunt-hit", { tam: 3, dy: 190 }), jab2: b("impacts/blunt-hit", { tam: 3, dy: 190 }), jab3: [b("melee/double-slash", { tam: 4, dy: 180 }), acento({ dy: 190 })],
    rekka1: b("impacts/blunt-hit", { tam: 3, dy: 190 }), rekka2: b("impacts/blunt-hit", { tam: 3, dy: 190 }), rekka3: [b("melee/double-slash", { tam: 4, dy: 180 }), acento({ dy: 190 })],
    hp: b("melee/sword-slash", { tam: 4, dy: 190 }), hp2: b("impacts/blunt-hit", { tam: 4, dy: 170 }), hp3: [b("melee/uppercut", { tam: 5 }), fuerte({ dy: 260 })],
    hpF: [b("impacts/blunt-hit", { tam: 5, dy: 170 }), acento()], hpD: b("melee/uppercut"), gancho: b("melee/uppercut"), fdp: b("melee/uppercut", { tam: 5 }), dp: [b("melee/uppercut", { tam: 5, dy: 240 }), acento({ dy: 300 })],
    kick: b("melee/thrust", { dy: 90 }), kick2: b("melee/thrust", { tam: 3, dy: 120 }), kick3: [b("melee/heavy-cleave", { tam: 5, dy: 130 }), acento({ dy: 140 })],
    remate: [b("melee/heavy-cleave", { tam: 5, dy: 130 }), acento({ dy: 140 })], upkick: b("melee/uppercut", { dy: 190 }),
    hk: [b("melee/hammer-smash", { tam: 5, dy: 110 }), fuerte({ tam: 1.5, dy: 90 })],
    hkF: [b("melee/thrust", { tam: 5, dy: 150 }), acento({ tam: 1.3 })],
    giro: [b("melee/spin-slash", { dy: 140 }), acento({ tam: 1.3, dx: 0, dy: 110 })], tatsu: b("melee/spin-slash", { tam: 4, dy: 140 }),
    low: b("impacts/blunt-hit", { tam: 3, dy: 60 }), low2: b("impacts/blunt-hit", { tam: 3, dy: 60 }), lowK: b("melee/thrust", { tam: 3, dy: 20 }),
    sweep: [b("melee/spear-sweep", { dy: 0 }), acento({ dy: 30 })], slide: b("melee/spear-sweep", { dy: 0 }),
    airPunch: b("impacts/blunt-hit", { dy: 60 }), airHP: b("melee/sword-slash", { dy: 70 }), airKick: b("melee/thrust", { dy: 30, ang: 0.5 }),
    airHK: [b("melee/hammer-smash", { dy: 0 }), acento({ dy: 30 })], airDive: b("melee/hammer-smash", { dy: 0 }), over: b("melee/hammer-smash", { dy: 0 }), hacha: b("melee/hammer-smash", { dy: 40 }),
    torpedo: [b("melee/thrust", { tam: 6, dy: 170 }), fuerte({ tam: 1.4 })], rush: b("melee/thrust", { tam: 5, dy: 170 }),
    mortal: [b("melee/uppercut", { tam: 5, dy: 250 }), fuerte({ dy: 310 })],
    firma: [b("impacts/blunt-hit", { tam: 4, dy: 180 }), acento({ tam: 1.2 })], cgrab: b("impacts/blunt-hit", { tam: 4, dy: 220 }),
  });
  /* t36/estilos · OTAKIN = AGUA DE PISCINA (la BOMBA de guata, como tirarse a la piscina) con las papitas MOSTAZA de acento.
     Antes su mostaza era el mismo amarillo que Leo, el Ayuwoki y Paul. */
  const MOSTAZA = ["#3a2208", "#7a4a10", "#c4801a", "#ffd23b", "#ffe88a", "#fff4c8"];
  const PAPA = ["#5a3008", "#a86a14", "#e8a82a", "#ffd23b", "#c4141e", "#f4eadc"];
  const RESENA = ["#5a3a08", "#c48a14", "#ffd23b", "#ffe88a", "#fff0b0", "#fff8dc"];
  const PISCINA = ["#062a2a", "#0a5a5a", "#0e8e8c", "#14c4c0", "#7ae8e0", "#d0fff8"];
  const oti = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: PISCINA, sparks: PAPA.slice(2) }, ...o });
  const papitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 160, opts: { palette: PAPA }, ...o });
  const resena = (o = {}) => ({ fx: "pickups/power-star", tam: 1.2, dx: 110, dy: 250, opts: { palette: RESENA }, ...o });
  const chapuzon = (o = {}) => ({ fx: "water/splash", tam: 2, dx: 70, dy: 0, opts: { palette: PISCINA, seed: 5, stone: false }, ...o });
  const ondas = (o = {}) => ({ fx: "water/ripples", tam: 1.3, dx: 110, dy: 150, dura: 0.5, opts: { palette: PISCINA }, ...o });
  FX.golpes.otakin = tabla4(oti, papitas, resena);
  Object.assign(FX.golpes.otakin, {
    hk: [{ fx: "impacts/ground-slam", tam: 2, dx: 90, dy: 0, opts: { palette: PISCINA } }, chapuzon({ tam: 1.8, dx: 90 }), papitas({ tam: 1.3, dy: 60 })], // ¡SENTADÓN!: cae como a la piscina
    stomp: [{ fx: "impacts/ground-slam", tam: 1.7, dx: 80, dy: 0, opts: { palette: PISCINA } }, chapuzon({ tam: 1.4, dx: 80 })],
    over: [chapuzon(), oti("melee/hammer-smash", { dy: 0 })], airHK: [chapuzon(), papitas({ tam: 1.1, dy: 40 })], airDive: chapuzon({ tam: 1.6 }), // ¡BOMBA DE GUATA!: ¡PISCINAZO!
    hkF: [oti("impacts/blunt-hit", { tam: 5, dy: 150 }), chapuzon({ tam: 1.5, dx: 130, dy: 110 })], // ¡GUATA VOLADORA!
    jab3: [oti("impacts/blunt-hit", { tam: 4, dy: 160 }), ondas()], rekka3: [oti("impacts/blunt-hit", { tam: 4, dy: 160 }), ondas()], // ¡GUATAZO!: la guata hace olas
    hp: [oti("melee/sword-slash", { tam: 4, dy: 190 }), papitas({ tam: 1 })], hp2: [oti("impacts/blunt-hit", { tam: 4, dy: 170 }), papitas({ tam: 1.1 })], // ¡PAPAZO! y ¡DOBLE PAPA!
  });
  const VERDE = ["#14320a", "#2a6a14", "#5aa82a", "#9be22d", "#d8f04a", "#f0f8c8"];
  const VAPOR = ["#4a4a58", "#7a7a88", "#a8a8b8", "#cfcfd8", "#e4e4ec", "#eeeef2"];
  const pao = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: VERDE, sparks: VERDE.slice(3) }, ...o });
  const vapor = (o = {}) => ({ fx: "spawn/poof", tam: 1.1, dx: 120, dy: 170, opts: { palette: VAPOR }, ...o });
  const cucharitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 170, opts: { palette: VERDE }, ...o });
  FX.golpes.paolita = tabla4(pao, cucharitas, vapor);
  FX.golpes.paolita.hk = [pao("melee/thrust", { tam: 6, dy: 160 }), vapor({ tam: 1.5 })]; // ¡EMPUJÓN A LA PIEZA!
  FX.golpes.paolita.stomp = { fx: "impacts/ground-slam", tam: 1.6, dx: 80, dy: 0, opts: { palette: VERDE } };
  const ROJO = ["#3a0a10", "#7a141e", "#c4141e", "#ff3b4e", "#ff8a9a", "#ffd0d8"];
  const BANDERIN = ["#1a2a6a", "#2a5ad8", "#c4141e", "#ff3b4e", "#dcdce8", "#eeeef4"];
  const RAMADA = ["#3a2810", "#6a4a20", "#9a7438", "#c4a060", "#e0c890", "#f0e2c0"];
  const rup = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: ROJO, sparks: BANDERIN.slice(1) }, ...o });
  const banderines = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 190, opts: { palette: BANDERIN }, ...o });
  const ramada = (o = {}) => ({ fx: "explosions/dirt-explosion", tam: 1.2, dx: 110, dy: 0, opts: { palette: RAMADA }, ...o });
  FX.golpes.rupertina = tabla4(rup, banderines, banderines);
  Object.assign(FX.golpes.rupertina, {
    hp: rup("melee/whip-crack", { tam: 4, dy: 190 }), hp2: rup("melee/whip-crack", { tam: 4, dy: 180, ang: 0.3 }), hp3: [rup("melee/spin-slash", { tam: 5, dy: 170 }), banderines({ dy: 220 })], // trenzas: latigazos
    kick: [rup("melee/thrust", { tam: 3, dy: 20 }), ramada({ tam: 0.7 })], kick3: [rup("melee/spear-sweep", { dy: 0 }), ramada()], remate: [rup("melee/spear-sweep", { dy: 0 }), ramada()], // zapateo: polvo de ramada
    sweep: [rup("melee/spear-sweep", { dy: 0 }), ramada()], stomp: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 80, dy: 0, opts: { palette: RAMADA } }, ramada({ dx: 80 })],
    // t36/estilos: el PAÑUELO de cueca: tajos finos (no golpes romos) en ¡PAÑUELAZO! y ¡PAÑUELO AL OJO!; ¡PAÑUELO AL CIELO! sube con banderines
    jab: rup("melee/sword-slash", { tam: 3, dy: 200 }), jab2: rup("melee/sword-slash", { tam: 3, dy: 190, ang: -0.3 }), jab3: [rup("melee/uppercut", { tam: 4, dy: 200 }), banderines({ dy: 240 })],
    rekka1: rup("melee/sword-slash", { tam: 3, dy: 200 }), rekka2: rup("melee/sword-slash", { tam: 3, dy: 190, ang: -0.3 }),
  });
  // t36/estilos: Salfate pasa a VERDE MENTA DE OVNI (el lima quedó para los celos de Candy)
  const OVNI = ["#0a2a1e", "#145a3e", "#22a878", "#4dffb0", "#a8ffd8", "#e0fff0"];
  const TRIGO = ["#4a3a10", "#8a6a20", "#c4a040", "#e8d27a", "#f4e6b0", "#f8f0d0"];
  const slf = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: OVNI, sparks: OVNI.slice(3) }, ...o });
  const lucecitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 170, opts: { palette: OVNI }, ...o });
  const trigo = (o = {}) => ({ fx: "explosions/dirt-explosion", tam: 1.2, dx: 110, dy: 0, opts: { palette: TRIGO }, ...o });
  FX.golpes.salfate = tabla4(slf, lucecitas, lucecitas);
  Object.assign(FX.golpes.salfate, {
    hk: [{ fx: "impacts/ground-slam", tam: 2, dx: 90, dy: 0, opts: { palette: OVNI } }, trigo({ tam: 1.4 })], // ¡ATERRIZAJE FORZOSO!
    giro: [slf("melee/spear-sweep", { dy: 0 }), trigo({ tam: 1.4, dx: 0 })], kick3: [slf("melee/uppercut", { tam: 5, dy: 200 }), trigo({ dy: 30 })], // el trigal
    mortal: [slf("melee/uppercut", { tam: 5, dy: 250 }), { fx: "scifi/scanner", tam: 1.2, dx: 110, dy: 0, dura: 0.7, opts: { palette: OVNI } }], // ¡ABDUCCIÓN AL CIELO!
    // t36/estilos: la LINTERNA: ¡LUZ DE LA VERDAD! pasa un escáner chico (suave, sin destello)
    jab3: [slf("melee/thrust", { tam: 4, dy: 180 }), { fx: "scifi/scanner", tam: 0.9, dx: 140, dy: 0, dura: 0.45, opts: { palette: OVNI } }],
    rekka3: [slf("melee/thrust", { tam: 4, dy: 180 }), { fx: "scifi/scanner", tam: 0.9, dx: 140, dy: 0, dura: 0.45, opts: { palette: OVNI } }],
  });
  /* 24-nov: los JEFES. Kike = ESTUDIO DE TELE (confeti y estrellitas de show, lavanda y dorado) ·
     Don Rating = TELE. t36/estilos: Don Rating pasa a GRIS ESTÁTICA DE TELE ("sin señal") con chispas ámbar de su pantalla
     (su ámbar era casi el dorado de Leo). Sin blanco puro ni destellos. */
  const SHOW = ["#2a1a5a", "#5a3ab4", "#9a6ae0", "#c9a0ff", "#ffd23b", "#fff0b0"];
  const CONFETI = ["#c9a0ff", "#ffd23b", "#6ad7ff", "#ff6aa8", "#9be36a", "#f4eadc"];
  const kik = (fx, o = {}) => ({ fx, tam: 4, dy: 150, opts: { palette: SHOW, sparks: CONFETI }, ...o });
  const confeti = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 190, opts: { palette: CONFETI }, ...o });
  const estrellaShow = (o = {}) => ({ fx: "pickups/power-star", tam: 1.2, dx: 110, dy: 250, opts: { palette: SHOW }, ...o });
  FX.golpes.kike = tabla4(kik, confeti, estrellaShow);
  FX.golpes.kike.hk = [{ fx: "impacts/ground-slam", tam: 1.9, dx: 90, dy: 0, opts: { palette: SHOW } }, confeti({ tam: 1.5, dy: 60 })]; // ¡TACONAZO ESTELAR!
  FX.golpes.kike.torpedo = [kik("impacts/blunt-hit", { tam: 6, dy: 190 }), confeti({ tam: 1.5 })]; // ¡ABRAZO DE ANIMADOR!
  const AMBAR = ["#2a1a08", "#6a3a08", "#c4741a", "#ffb21e", "#ffd88a", "#fff0c8"];
  const ESTATICA = ["#1a1c24", "#3a3e4c", "#62687a", "#8f96a8", "#c4cad8", "#e4e8f0"];
  const PAUTA = ["#3a3a44", "#8a8a96", "#c8c8d0", "#e4e2dc", "#c4141e", "#f0ece0"];
  const rat = (fx, o = {}) => ({ fx, tam: 4, dy: 190, opts: { palette: ESTATICA, sparks: AMBAR.slice(3) }, ...o });
  const pauta = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.3, dx: 120, dy: 230, opts: { palette: PAUTA }, ...o });
  const senal = (o = {}) => ({ fx: "pickups/power-star", tam: 1.2, dx: 110, dy: 300, opts: { palette: AMBAR }, ...o });
  FX.golpes.rating = tabla4(rat, pauta, senal);
  FX.golpes.rating.hk = [{ fx: "impacts/ground-slam", tam: 2.2, dx: 90, dy: 0, opts: { palette: ESTATICA } }, pauta({ tam: 1.4, dy: 60 })]; // ¡PISOTÓN DE PATRÓN!
  FX.golpes.rating.hp2 = [rat("melee/sword-slash", { tam: 5, dy: 230 }), pauta()]; // ¡PAUTAZO!
  FX.golpes.rating.hp = [rat("melee/sword-slash", { tam: 4, dy: 220 }), { fx: "scifi/scanner", tam: 0.9, dx: 130, dy: 0, dura: 0.4, opts: { palette: ESTATICA } }]; // t36/estilos: ¡ZAPPING!: barre como cambio de canal
  /* 24-nov: DON COMEDIA, PASTOR ROCHA y PASCUERITO. Don Comedia = ESCENARIO DE STAND-UP (foco tibio y estrellitas de risa) ·
     Rocha = ORO SUAVE (polvito dorado, sin aureola) · Pascuerito = NAVIDAD (pelusa de algodón, regalos y nieve; enojado: chispas
     rojas de la armadura). Sin blanco puro ni destellos.
     t36/estilos: Rocha pasa a AZUL DILUVIO (su súper y su ultra: el diluvio y el arca) con el oro de la MANO SANTA de acento
     (su oro era el mismo de Leo); el Pascuerito pasa a BLANCO NIEVE con copos (su crema era la de Pastelito). */
  const FOCO_TIBIO = ["#2a1a0e", "#5a3a1a", "#a8742a", "#e0b04a", "#ffd88a", "#fff0c8"];
  const RISA = ["#ffd23b", "#ff8a3a", "#ff5a9a", "#6ad7ff", "#f4eadc"];
  const sli = (fx, o = {}) => ({ fx, tam: 4, dy: 180, opts: { palette: FOCO_TIBIO, sparks: RISA }, ...o });
  const risitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 220, opts: { palette: RISA }, ...o });
  const estrellaRisa = (o = {}) => ({ fx: "pickups/power-star", tam: 1.2, dx: 110, dy: 280, opts: { palette: FOCO_TIBIO }, ...o });
  FX.golpes.slimming = tabla4(sli, risitas, estrellaRisa);
  FX.golpes.slimming.hk = [{ fx: "impacts/ground-slam", tam: 1.9, dx: 90, dy: 0, opts: { palette: FOCO_TIBIO } }, risitas({ tam: 1.4, dy: 60 })];
  const ORO_SUAVE = ["#3a2606", "#6e4a0a", "#a8740f", "#d9a21c", "#f0c860", "#f8e2a8"];
  const TUNICA = ["#4a3a22", "#8a6a3a", "#c8a060", "#e8d0a0", "#f4e6c4"];
  const DILUVIO = ["#0a1438", "#14286e", "#1f3ea8", "#2f55c8", "#7a9ae8", "#c8d6ff"];
  const roc = (fx, o = {}) => ({ fx, tam: 4, dy: 190, opts: { palette: DILUVIO, sparks: ORO_SUAVE.slice(3) }, ...o });
  const polvoOro = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 220, opts: { palette: ORO_SUAVE }, ...o });
  const polvoTunica = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 110, dy: 260, opts: { palette: TUNICA }, ...o });
  const gotas = (o = {}) => ({ fx: "water/splash", tam: 1.5, dx: 110, dy: 0, opts: { palette: DILUVIO, seed: 7, stone: false }, ...o });
  FX.golpes.rocha = tabla4(roc, polvoOro, polvoTunica);
  Object.assign(FX.golpes.rocha, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.8, dx: 90, dy: 0, opts: { palette: DILUVIO } }, gotas({ tam: 1.7, dx: 90 }), polvoOro({ tam: 1.1, dy: 60 })], // ¡LA GAVIOTA!: cae en un charco
    hp3: [roc("melee/uppercut", { tam: 5 }), gotas({ dx: 100 })], kick3: [roc("melee/heavy-cleave", { tam: 5, dy: 130 }), gotas()], // ¡AL CIELO, HIJO! y ¡AMÉN!: salpica
    mortal: [roc("melee/uppercut", { tam: 5, dy: 250 }), gotas({ tam: 1.7, dx: 60 })],
  });
  // t51/rocha (6-dic): los golpes nuevos del Pastor, con su oro suave (sin destellos). ?roc51=0 = como antes
  const ROC51 = !/[?&]roc51=0(&|$)/.test(location.search);
  const VERDE_CURA = ["#0e3a1a", "#1f6a32", "#3fa85a", "#6dff8a", "#c8ffd0", "#f8e2a8"];
  if (ROC51)
    Object.assign(FX.golpes.rocha, {
      bdfK: [roc("melee/heavy-cleave", { tam: 4.5, dy: 150 }), polvoOro({ tam: 1.3 })], // ¡ÁNDATE PA' LA CASA, HIJO!
      fdbP: [roc("impacts/blunt-hit", { tam: 4, dy: 230 }), polvoOro({ tam: 1.5, dy: 300 })], // ¡CAE EN EL ESPÍRITU!
      qcbK51: [roc("melee/uppercut", { tam: 5, dy: 250 }), polvoOro({ tam: 1.2, dy: 300 })], // ¡ESCALERA AL CIELO!
    });
  const ALGODON = ["#5a4a40", "#9a8a7a", "#d0c0b0", "#e8dccc", "#f4ecdc", "#f8f0e4"];
  const NIEVE = ["#3a4a5e", "#6a7e96", "#a8bcd4", "#dce8f8", "#eaf2fc", "#f2f6fc"];
  const NAVI = ["#c4141e", "#ffd23b", "#1f7a3a", "#e8dccc", "#6ad7ff"];
  const ACERO = ["#3a0808", "#7a1410", "#c4281e", "#ff5a3a", "#ffb03b", "#ffd88a"];
  const pcu = (fx, o = {}) => ({ fx, tam: 3.4, dy: 120, opts: { palette: NIEVE, sparks: NAVI }, ...o });
  const regalitos = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 110, dy: 150, opts: { palette: NAVI }, ...o });
  const pelusa = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1, dx: 100, dy: 140, opts: { palette: ALGODON }, ...o }); // sin humo
  const copos = (o = {}) => ({ fx: "ice/snowflake-burst", tam: 1, dx: 110, dy: 170, opts: { palette: NIEVE, count: 6, seed: 3 }, ...o });
  FX.golpes.pascuero = tabla4(pcu, regalitos, copos);
  Object.assign(FX.golpes.pascuero, { kick3: [pcu("melee/heavy-cleave", { tam: 4, dy: 110 }), copos()], hk: [pcu("melee/hammer-smash", { tam: 4, dy: 100 }), copos({ tam: 1.2, dy: 90 })] }); // ¡PATADÓN! y ¡PANZAZO VOLADOR!: copos de nieve
  // enojado: los mismos golpes con chispas rojas de la armadura y más grandes (lo elige alGolpe según f.fase2)
  const pcuE = (fx, o = {}) => ({ fx, tam: 4.6, dy: 200, opts: { palette: ACERO, sparks: NAVI }, ...o });
  const chispasAcero = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.4, dx: 120, dy: 230, opts: { palette: ACERO }, ...o });
  FX.golpes.pascueroEnojado = tabla4(pcuE, chispasAcero, regalitos);
  FX.golpes.pascueroEnojado.hk = [{ fx: "impacts/ground-slam", tam: 2.4, dx: 90, dy: 0, opts: { palette: ACERO } }, regalitos({ tam: 1.6, dy: 60 })]; // ¡TERREMOTO DE NAVIDAD!
  /* 25-nov: RUPERTO, PASTELITO y el AYUWOKI. Ruperto = CIRCO (telas rojas del trapecio y confeti) · Pastelito = PAYASO
     (crema, confeti y frutilla) · Ayuwoki = ESCENARIO POP (lentejuelas doradas y foco suave). Sin blanco puro ni destellos.
     t36/estilos: Ruperto pasa a NARANJO (su chaqueta; el rojo era de Rupertina y Carter), el Ayuwoki a AMARILLO FOCO (luz de
     escenario; su dorado era el de Leo) y Pastelito se queda con la CREMA. */
  const CIRCO = ["#3a1606", "#7a3010", "#c45a14", "#ff9a1f", "#ffc070", "#ffe4b8"];
  const CONFETI_CIRCO = ["#ff5a3a", "#ffd23b", "#6ad7ff", "#9be36a", "#ff6aa8"];
  const rpt = (fx, o = {}) => ({ fx, tam: 4, dy: 170, opts: { palette: CIRCO, sparks: CONFETI_CIRCO }, ...o });
  const telas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 210, opts: { palette: CIRCO }, ...o });
  const confetiCirco = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 110, dy: 250, opts: { palette: CONFETI_CIRCO }, ...o });
  FX.golpes.ruperto = tabla4(rpt, telas, confetiCirco);
  Object.assign(FX.golpes.ruperto, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.8, dx: 90, dy: 0, opts: { palette: CIRCO } }, confetiCirco({ tam: 1.4, dy: 60 })], // ¡VOLTERETA DE CIRCO!
    // t36/estilos: ¡DO DE PECHO! = aros de sonido naranjos · ¡PATADA DE GOMA! = latigazo elástico · ¡CAÍDA DE LAS TELAS! = tajo largo con telas
    jab3: [rpt("impacts/blunt-hit", { tam: 4, dy: 190 }), { fx: "water/ripples", tam: 1.3, dx: 120, dy: 200, dura: 0.5, opts: { palette: CIRCO } }],
    kick3: [rpt("melee/whip-crack", { tam: 4, dy: 130 }), confetiCirco({ dy: 140 })], hkF: [rpt("melee/whip-crack", { tam: 5, dy: 150 }), telas({ tam: 1.2 })],
    airHK: [rpt("melee/heavy-cleave", { tam: 5, dy: 0 }), telas({ dy: 60 })],
  });
  const CREMA = ["#6a4a3a", "#c8a07a", "#e2c7a4", "#f4e2c8", "#fff0de", "#fff6ea"];
  const PAYASO = ["#e8304a", "#ffd23b", "#4a8aff", "#9be36a", "#ff8ac0"];
  const pas = (fx, o = {}) => ({ fx, tam: 3.8, dy: 160, opts: { palette: CREMA, sparks: PAYASO }, ...o });
  const crema = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.2, dx: 120, dy: 220, opts: { palette: CREMA }, ...o });
  const confetiPayaso = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 110, dy: 250, opts: { palette: PAYASO }, ...o });
  FX.golpes.pastelito = tabla4(pas, crema, confetiPayaso);
  Object.assign(FX.golpes.pastelito, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.7, dx: 90, dy: 0, opts: { palette: CREMA } }, confetiPayaso({ tam: 1.4, dy: 60 })], // ¡BICICLETA DE PAYASO!
    gancho: [pas("impacts/blunt-hit", { tam: 5, dy: 230 }), crema({ tam: 1.6, dy: 240 })], // ¡PASTELAZO EN LA CARA!
    // t36/estilos: el ¡PASTELAZO EN LA CARA! del [X][X][X] revienta en crema; el ¡ZAPATAZO DE PAYASO! tira confeti de verdad
    jab3: [pas("impacts/blunt-hit", { tam: 5, dy: 210 }), crema({ tam: 1.6, dy: 220 })], rekka3: [pas("impacts/blunt-hit", { tam: 5, dy: 210 }), crema({ tam: 1.6, dy: 220 })],
    kick3: [pas("melee/heavy-cleave", { tam: 5, dy: 130 }), { fx: "ui/confetti", tam: 1.2, dx: 120, dy: 200, opts: { palette: PAYASO } }],
  });
  const LENTEJUELA = ["#3a3406", "#7a6e10", "#c8b820", "#fff07a", "#fff6b0", "#fffbe0"];
  const POP = ["#fff07a", "#fff6b0", "#c8b820", "#f2efe6", "#1a1a1a"];
  const ayu = (fx, o = {}) => ({ fx, tam: 3.8, dy: 190, opts: { palette: LENTEJUELA, sparks: POP }, ...o });
  const lentejuelasPop = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 230, opts: { palette: LENTEJUELA }, ...o });
  const focoPop = (o = {}) => ({ fx: "pickups/power-star", tam: 1.1, dx: 110, dy: 290, opts: { palette: LENTEJUELA }, ...o });
  FX.golpes.ayuwoki = tabla4(ayu, lentejuelasPop, focoPop);
  Object.assign(FX.golpes.ayuwoki, {
    hk: [ayu("melee/spin-slash", { tam: 5, dy: 230 }), lentejuelasPop({ tam: 1.4 })], // ¡PATADA DE ESCENARIO!
    // t36/estilos: baile pop: ¡PALMADA GIRATORIA! y ¡PATADA DEL UY! giran; ¡DESLIZADA! se va rasante por el piso
    jab3: [ayu("melee/spin-slash", { tam: 3.4, dy: 200 }), lentejuelasPop()], kick3: [ayu("melee/spin-slash", { tam: 4.4, dy: 180 }), focoPop({ dy: 230 })],
    hkF: [ayu("melee/spear-sweep", { tam: 4, dy: 0 }), lentejuelasPop({ dy: 40 })],
  });
  // 25-nov BLONDON BOYS: brillo ochentero (escarcha, sin destellos fuertes). t36/estilos: LILA OCHENTERO (su plata se confundía con la nieve del Pascuerito)
  const PLATA = ["#2a1a48", "#4e3480", "#8a68c8", "#d0b0ff", "#e6d6ff", "#f4eeff"];
  const OCHENTA = ["#e6d6ff", "#c9b0ff", "#ffd23b", "#c0c0c8", "#ff8ac0"];
  const blo = (fx, o = {}) => ({ fx, tam: 3.8, dy: 190, opts: { palette: PLATA, sparks: OCHENTA }, ...o });
  const escarcha = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 230, opts: { palette: PLATA }, ...o });
  const estrellaOro = (o = {}) => ({ fx: "pickups/power-star", tam: 1.0, dx: 110, dy: 290, opts: { palette: ["#5a4010", "#a07a20", "#d8b040", "#ffd23b", "#ffe89a", "#fff2c8"] }, ...o });
  FX.golpes.blondon = tabla4(blo, escarcha, estrellaOro);
  Object.assign(FX.golpes.blondon, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 90, dy: 0, opts: { palette: PLATA } }, escarcha({ tam: 1.4, dy: 60 })], // ¡PISOTÓN DE ESTRELLA!
    // t36/estilos: ¡TÚ MÁS LINDO!: el ABRAZO DE OSO suelta un corazón lila; el ¡HOMBRAZO! pega como de lucha libre
    firma: [blo("impacts/blunt-hit", { tam: 4, dy: 200 }), { fx: "pickups/heart-pickup", tam: 1.1, dx: 120, dy: 280, opts: { palette: PLATA } }],
    cgrab: [blo("impacts/blunt-hit", { tam: 4, dy: 220 }), { fx: "pickups/heart-pickup", tam: 1.1, dx: 100, dy: 300, opts: { palette: PLATA } }],
    hp: [{ fx: "impacts/ground-slam", tam: 1.3, dx: 120, dy: 0, opts: { palette: PLATA } }, blo("impacts/blunt-hit", { tam: 5, dy: 190 })],
  });
  // 26-nov HERMANOS SIN DOLOR (nada blanco). t36/estilos: ROJO CAPA DE TORERO; las cachetadas ahora dejan MARCA (tajo de dedos), no golpe romo
  const DOLOR = ["#2a0604", "#6a0e08", "#a81a10", "#d0281a", "#ff6a4a", "#ffb090"];
  const PLAF = ["#ffb347", "#ff7a3a", "#ffd23b", "#c4301f"];
  const hsd = (fx, o = {}) => ({ fx, tam: 3.8, dy: 190, opts: { palette: DOLOR, sparks: PLAF }, ...o });
  const chispaDolor = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 230, opts: { palette: DOLOR }, ...o });
  const estrellaDolor = (o = {}) => ({ fx: "pickups/power-star", tam: 1.0, dx: 110, dy: 290, opts: { palette: DOLOR }, ...o });
  FX.golpes.hermanos = tabla4(hsd, chispaDolor, estrellaDolor);
  Object.assign(FX.golpes.hermanos, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.7, dx: 90, dy: 0, opts: { palette: DOLOR } }, chispaDolor({ tam: 1.4, dy: 60 })], // ¡EL ZAPATÓN!
    jab: hsd("melee/claw-swipe", { tam: 3, dy: 200 }), jab2: hsd("melee/claw-swipe", { tam: 3, dy: 200, ang: 0.3 }), rekka1: hsd("melee/claw-swipe", { tam: 3, dy: 200 }), rekka2: hsd("melee/claw-swipe", { tam: 3, dy: 200, ang: 0.3 }),
    jab3: [hsd("melee/claw-swipe", { tam: 4.4, dy: 210 }), { fx: "status/stunned", tam: 1, dx: 130, dy: 330, dura: 0.5, opts: { palette: DOLOR } }], // ¡CACHETADA TARZÁN!: estrellitas de dolor
    hp: [hsd("melee/whip-crack", { tam: 4.4, dy: 170 }), chispaDolor()], // ¡EL TORERO!: la capa
  });
  // 30-nov (t31) PAUL McDOWELL: CAMPO DE SAN GÜANO (paja del sombrero, la cinta de colores y migas de empanada). Sin blanco puro.
  // t36/estilos: paja un poco más tostada (la de antes era casi el dorado de Leo)
  const PMC_PAJA = ["#3a2a0e", "#6e5420", "#9a7c34", "#c0a050", "#e0c880", "#f4e6b8"];
  const PMC_CINTA = ["#e8304a", "#ff9a1f", "#ffd23b", "#3fae4a", "#3a6ad8", "#8a3ad8"];
  const PMC_MIGAS = ["#5a3010", "#8a4a1a", "#c9862a", "#e8b04a", "#f4d48a"];
  const PMC_PAICO = ["#1f4a14", "#2f7a1f", "#4aa82a", "#7fd04a", "#b8e86a"]; // t32: hojas de paico (sin blanco)
  const pmc = (fx, o = {}) => ({ fx, tam: 3.6, dy: 180, opts: { palette: PMC_PAJA, sparks: PMC_CINTA }, ...o });
  const pajitas = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.1, dx: 120, dy: 230, opts: { palette: PMC_PAJA }, ...o });
  const cintaPmc = (o = {}) => ({ fx: "pickups/collect-burst", tam: 1.0, dx: 110, dy: 280, opts: { palette: PMC_CINTA }, ...o });
  FX.golpes.paul = tabla4(pmc, pajitas, cintaPmc);
  Object.assign(FX.golpes.paul, {
    hk: [{ fx: "impacts/ground-slam", tam: 1.6, dx: 90, dy: 0, opts: { palette: PMC_PAJA } }, pajitas({ tam: 1.4, dy: 60 })], // ¡PATADA DEL HUASO!
    // t36/estilos: reportero de campo: ¡TOMA DE MUESTRA! es un pinchazo fino; ¡LIBRETAZO! suelta la cinta; ¡EL LAZO DEL MICRÓFONO! es un latigazo
    jab: pmc("melee/thrust", { tam: 2.6, dy: 200 }), jab2: pmc("melee/thrust", { tam: 2.6, dy: 200 }), rekka1: pmc("melee/thrust", { tam: 2.6, dy: 200 }), rekka2: pmc("melee/thrust", { tam: 2.6, dy: 200 }),
    jab3: [pmc("impacts/blunt-hit", { tam: 4, dy: 200 }), cintaPmc({ dy: 230 })], rekka3: [pmc("impacts/blunt-hit", { tam: 4, dy: 200 }), cintaPmc({ dy: 230 })],
    giro: [pmc("melee/whip-crack", { tam: 4.4, dy: 180 }), pajitas({ dx: 0 })], tatsu: pmc("melee/whip-crack", { tam: 3.6, dy: 180 }),
  });
  // lo del remate de la ultra espera a que se vayan las viñetas de cómic (si no, quedaría tapado)
  const trasVin = [];
  const trasVinetas = (fn) => trasVin.push(fn);
  const ev = (k, x, y, spec) => FX.vivo.lanzar({ x, y: 0, facing: 1 }, { ...spec, en: { x, y } });
  const quien = (f) => f && f.def && f.def.key;
  FX.alEvento = function (tipo, f, otro, o = {}) {
    if (FX.golpesOn === false || !FX.vivo) return;
    const k = quien(f);
    if (k === "guru" && tipo === "golpe") {
      const sc = f.superCrit, enSuper = sc && window.__GG && window.__GG.game.time < sc.hasta;
      if (o.ultraFin) {
        // remate de la ultra: lluvia de plumas gigante sobre el rival (después de las viñetas)
        trasVinetas(() => {
          ev("plumas", otro.x, 150, { fx: "holy/feather-burst", tam: 3.2, opts: PLUMA });
          ev("plumas", otro.x - 90, 260, { fx: "holy/feather-burst", tam: 2.2, opts: { ...PLUMA, seed: 9 } });
          ev("plumas", otro.x + 90, 230, { fx: "holy/feather-burst", tam: 2.2, opts: { ...PLUMA, seed: 13 } });
        });
      } else if (f.state === "special") {
        ev("plumas", otro.x, 150, { fx: "holy/feather-burst", tam: 2.4, opts: PLUMA }); // la picada kamikaze: plumas al chocar
      } else if (enSuper) {
        ev("plumas", otro.x, 170, { fx: "holy/feather-burst", tam: 1.6, opts: PLUMA }); // la bandada: plumas en cada pato
      }
    }
    // Salomón: SIN HUMO (24-nov: el creador sacó las nubes de tiza de la oración y del remate de la ultra; la pizarrita ya avisa)
    // Tutu: la pataleta levanta tierra; el remate de la ultra, una tormenta de hojas
    if (k === "tutu" && tipo === "pataleta") ev("tierra", f.x, 0, { fx: "explosions/dirt-explosion", tam: 2.2, opts: { palette: TIERRA } });
    if (k === "tutu" && tipo === "golpe" && o.ultraFin) trasVinetas(() => ev("hojas", otro.x, 170, { fx: "nature/leaf-storm", tam: 3, dura: 0.9, opts: { palette: HOJA } }));
    // Leo: la RACHA BRÍGIDA tira lentejuelas doradas; el remate de la ultra, fuegos artificiales dorados (después de las viñetas)
    if (k === "ayuwoki" && tipo === "guantazo" && otro) ev("lentejuelas", otro.x, 240, { fx: "pickups/collect-burst", tam: 1.8, opts: { palette: LENTEJUELA } }); // t40/variedad: ¡GUANTAZO! de lentejuelas
    if (k === "leo" && tipo === "racha") ev("lentejuelas", f.x, 200, { fx: "pickups/collect-burst", tam: 2.4, opts: { palette: ORO } });
    if (k === "leo" && tipo === "golpe" && o.ultraFin) trasVinetas(() => ev("fuegos", otro.x, 260, { fx: "explosions/firework-burst", tam: 2.4, opts: { palette: ORO } }));
    // Popín: ¡SHHH! deja al rival confundido (sin poderes); el remate de la ultra, confeti y un ¡POW! gigante
    if (k === "popin" && tipo === "shhh" && otro) ev("shhh", otro.x, 330, { fx: "status/confused", tam: 1.6, dura: 3, opts: { palette: MUNECO } });
    if (k === "popin" && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        ev("pow", otro.x, 200, { fx: "explosions/cartoon-pow", tam: 2.6, opts: { palette: MUNECO } });
        ev("confeti", otro.x, 320, { fx: "ui/confetti", tam: 2.4, opts: { palette: MUNECO } });
      });
    // Don Carter: TAMBALEO CURADO (estrellitas cortas de mareo), focos suaves en el súper, lluvia de cartas en el remate de la ultra
    if (k === "carter" && tipo === "tambaleo") ev("tambaleo", f.x, 360, { fx: "status/stunned", tam: 1.3, dura: 0.5, opts: { palette: CORBATA } });
    if (k === "carter" && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin)
        trasVinetas(() => {
          ev("cartas", otro.x, 200, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PAPEL } });
          ev("cartas", otro.x - 80, 300, { fx: "pickups/collect-burst", tam: 2, opts: { palette: PAPEL, seed: 7 } });
          ev("cartas", otro.x + 80, 280, { fx: "pickups/collect-burst", tam: 2, opts: { palette: PAPEL, seed: 11 } });
        });
      else if (enSuper && !(f.focoT > G.game.time)) {
        f.focoT = G.game.time + 1.2; // un foco suave cada tanto, no en cada golpe
        ev("focos", otro.x, 0, { fx: "weather/god-rays", tam: 2, dura: 1, opts: { palette: FOCO } });
      }
    }
    // Paty Cofré: ¡PIIIP! = letrero de censura #@%! sobre el rival; el remate de la ultra, collar reventado (perlas)
    if (k === "paty" && tipo === "piiip" && otro) ev("piiip", otro.x, 300, { fx: "explosions/cartoon-pow", tam: 2, opts: { palette: LETRERO } });
    if (k === "paty" && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        ev("perlas", otro.x, 220, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PERLA } });
        ev("letrero", otro.x, 330, { fx: "explosions/cartoon-pow", tam: 2.4, opts: { palette: LETRERO } });
      });
    // Paty Cofré · ESPECIAL ¡VÁYANSE A LA CH#@%! y SÚPER TERREMOTO DE GARABATOS (23-nov, pedido del creador: "que no se vea tan simple").
    // Rayos SOLO en modo SUAVES (fucsia, sin blanco, una descarga por garabato o columna, nada que parpadee rápido).
    // En SIN DESTELLOS (lo normal) van letreros #@%!, rocas y tierra en su lugar.
    if (k === "paty" && tipo === "garabato") {
      const x = f.x + (f.facing || 1) * 110;
      if (o.n === 1) ev("rabia", f.x, 380, { fx: "status/rage", tam: 1.4, dura: 1.6, opts: { palette: CENSURA } });
      if (!FX.sinDestellos) ev("rayo", x, 210, { fx: "lightning/spark-arc", tam: 2.3, dura: 0.4, opts: { palette: RAYO_P } });
      else ev("letrero", x, 230, { fx: "explosions/cartoon-pow", tam: 1.3, opts: { palette: LETRERO, seed: o.n } });
    }
    // 25-nov: SÚPER en TIERRA (sin rosados ni rayos fucsia): temblor y golpe de piso más grandes, cada roca con su pica de tierra
    // y polvo de piedra; la última: pica gigante, una roca que sale volando, explosión de tierra y brasa y el ¡POW! #@%! en tierra
    if (k === "paty" && tipo === "terremoto") {
      ev("quake", f.x, 0, { fx: "nature/quake", tam: 2.8, dura: 2, opts: { palette: PIEDRA } });
      ev("golpe-piso", f.x, 0, { fx: "impacts/ground-slam", tam: 2.6, opts: { palette: PIEDRA } });
    }
    if (k === "paty" && tipo === "columna") {
      const big = o.big, x = o.x;
      ev("roca", x, 0, { fx: "nature/earth-spike", tam: big ? 3.4 : 2.1, opts: { palette: PIEDRA, seed: o.n } });
      // 25-nov: pedazos de roca en vez de polvareda (las nubes grises parecían humo)
      ev("tierra", x, 40, { fx: "ice/ice-shatter", tam: big ? 2.8 : 1.7, opts: { palette: PIEDRA, seed: o.n } });
      if (big) {
        ev("boom", x - 90, 0, { fx: "nature/earth-spike", tam: 2.6, opts: { palette: PIEDRA, seed: 7 } });
        ev("boom2", x + 90, 0, { fx: "nature/earth-spike", tam: 2.4, opts: { palette: PIEDRA, seed: 9 } });
        ev("pedrusco", x, 0, { fx: "nature/boulder", tam: 2, opts: { palette: PIEDRA } });
        ev("golpe-piso", x, 0, { fx: "impacts/ground-slam", tam: 3, opts: { palette: PIEDRA } });
        ev("letrero", x, 320, { fx: "explosions/cartoon-pow", tam: 2.6, opts: { palette: LETRERO_T } });
      }
    }
    // 25-nov: notas de Leo y gritos de Paty (sus especiales): al salir y al reventar en el rival
    if (k === "leo" && tipo === "brigido") ev("chispa", o.x, o.h, { fx: "pickups/power-star", tam: 1.3, opts: { palette: ORO } });
    if (k === "leo" && tipo === "bola-leo") ev("lentejuelas", o.x, o.h, { fx: "pickups/collect-burst", tam: 1.8, opts: { palette: ORO } }); // 28-nov: ¡BOLA BRÍGIDA! revienta en lentejuelas
    if (tipo === "grito-pega" && o.estilo === "leo") {
      ev("fuegos", o.x, o.h, { fx: "explosions/firework-burst", tam: o.last ? 2.6 : 1.6, opts: { palette: ORO, seed: o.h | 0 } });
      ev("lentejuelas", o.x, o.h, { fx: "pickups/collect-burst", tam: o.last ? 2.6 : 1.7, opts: { palette: ORO } });
    }
    if (tipo === "grito-pega" && o.estilo === "paty") {
      ev("letrero", o.x, o.h, { fx: "explosions/cartoon-pow", tam: o.last ? 2.4 : 1.5, opts: { palette: LETRERO, seed: o.h | 0 } });
      ev("garabatos", o.x, o.h, { fx: "pickups/collect-burst", tam: o.last ? 2.4 : 1.5, opts: { palette: CENSURA } });
    }
    // Christián: ¡PUF! (humo morado donde desaparece y donde aparece), cartas en llamas, la caja mágica y su ¡TA-DÁ!, carta marcada
    if (k === "christian" && tipo === "puf") ev("humo", o.x ?? f.x, 0, { fx: "spawn/poof", tam: 2.2, dura: 0.8, opts: { palette: HUMO_M } });
    if (k === "christian" && tipo === "cartas-fuego") ev("fuego", f.x + (f.facing || 1) * 120, 200, { fx: "explosions/small-explosion", tam: 1.2, opts: { palette: FUEGO } });
    if (k === "christian" && tipo === "caja" && otro) ev("circulo", otro.x, 0, { fx: "arcane/magic-circle-cast", tam: 2, dura: 1.3, opts: { palette: MAGIA } });
    if (k === "christian" && tipo === "tada" && otro) {
      ev("confeti", otro.x, 300, { fx: "ui/confetti", tam: 2.2, opts: { palette: [...MAGIA.slice(3), "#ffd23b", "#d9a21c"] } });
      ev("naipes", otro.x, 220, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: NAIPE } });
    }
    if (k === "christian" && tipo === "marcada" && otro) ev("naipes", otro.x, 250, { fx: "pickups/collect-burst", tam: 1.2 + (o.n || 1) * 0.4, opts: { palette: NAIPE } });
    if (k === "christian" && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        ev("fuegos", otro.x, 260, { fx: "explosions/firework-burst", tam: 2.4, opts: { palette: MAGIA } });
        ev("fuego", otro.x, 120, { fx: "explosions/small-explosion", tam: 1.6, opts: { palette: FUEGO } });
        ev("naipes", otro.x, 200, { fx: "pickups/collect-burst", tam: 3, opts: { palette: NAIPE } });
      });
    // Huaso Filomeno: AMARRADO (nudos de cuerda al rival), ¡RODEO! (lo voltea y sale tierra) y un fardo de paja en el remate de la ultra
    if (k === "huaso" && tipo === "amarrado" && otro) ev("nudo", otro.x, 150, { fx: "nature/root-snare", tam: 1.3, dura: 1.4, opts: { palette: CUERO } });
    if (k === "huaso" && tipo === "rodeo" && otro) {
      ev("tierra", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2, opts: { palette: POLVO } });
      ev("paja", otro.x, 160, { fx: "nature/leaf-storm", tam: 2, dura: 0.6, opts: { palette: PAJA } });
    }
    if (k === "huaso" && tipo === "golpe" && !o.ultraFin) {
      const G = window.__GG, sc = f.superCrit;
      if (sc && G && G.game.time < sc.hasta && !(f.polvoT > G.game.time)) {
        f.polvoT = G.game.time + 1; // súper ¡EL LAZO!: polvareda de rodeo cada tanto, no en cada golpe
        ev("polvareda", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2.2, opts: { palette: POLVO } });
        ev("paja", otro.x, 180, { fx: "nature/leaf-storm", tam: 2, dura: 0.6, opts: { palette: PAJA } });
      }
    }
    if (k === "huaso" && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        ev("fardo", otro.x, 0, { fx: "nature/boulder", tam: 1.8, opts: { palette: PAJA } });
        ev("paja", otro.x, 200, { fx: "nature/leaf-storm", tam: 3, dura: 0.9, opts: { palette: PAJA } });
        ev("tierra", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2.2, opts: { palette: POLVO } });
      });
    // Guatona Candy: ¡CELOSA! (corazón roto sobre ella), ¡NO ME DEJES! (corazones al rival), súper con purpurina cada tanto,
    // remate de la ultra: lluvia de pétalos y corazones (después de las viñetas)
    if (k === "candy" && tipo === "celosa") ev("celos", f.x, 380, { fx: "ui/heart-lost", tam: 1.6, opts: { palette: CELOS } }); // t36/estilos: corazón roto VERDE (de celos)
    if (k === "candy" && tipo === "abrazo" && otro) ev("corazones", otro.x, 300, { fx: "status/charmed", tam: 1.8, dura: 1.2, opts: { palette: CORAZON } });
    if (k === "candy" && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin)
        trasVinetas(() => {
          ev("petalos", otro.x, 260, { fx: "weather/cherry-blossoms", tam: 2.6, dura: 1.2, opts: PETALOS47 ? { palette: PETALO, grande: 2, cerca: 0.3, lejos: 0.55, flores: 5, floresAtras: true } : { palette: PETALO } }); // t47/ajustes: pétalos más grandes
          ev("corazones", otro.x, 300, { fx: "status/charmed", tam: 2.4, dura: 1.2, opts: { palette: CORAZON } });
          ev("purpurina", otro.x, 200, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PURPURINA } });
        });
      else if (enSuper && !(f.purpT > G.game.time)) {
        f.purpT = G.game.time + 1; // súper ¡PIRUETA TERRIBLE!: purpurina cada tanto, no en cada golpe
        ev("purpurina", otro.x, 220, { fx: "pickups/collect-burst", tam: 2.2, opts: { palette: PURPURINA } });
      }
    }
    // El Dostor: cada síntoma salta una pastilla; el BRAZO ENYESADO suelta polvo de yeso; súper ¡TREINTA LUCAS! con pastillas cada tanto;
    // remate de la ultra: RADIOGRAFÍA (escáner celeste) sobre el rival y un pastillero que revienta
    if (k === "dostor" && tipo === "sintoma" && otro) ev("pastilla", otro.x, 260, { fx: "pickups/collect-burst", tam: 0.9 + (o.n || 1) * 0.3, opts: { palette: PASTILLA } });
    if (k === "dostor" && tipo === "yeso" && otro) ev("yeso", otro.x, 180, { fx: "explosions/dirt-explosion", tam: 1.4, opts: { palette: YESO } });
    // especial nuevo: la MUELA DEL JUICIO FINAL cae (golpe de piso y pedazos de muela) · súper nuevo: la BOLETA (pastillas y billetes)
    // 25-nov: ahora caen tres muelas meteoro (o.big = la gigante del final): las chicas con golpe de piso chico
    if (k === "dostor" && tipo === "juicio") {
      ev("golpe-piso", o.x, 0, { fx: "impacts/ground-slam", tam: o.big === false ? 1.4 : 2.6, opts: { palette: MUELA } });
      ev("pedazos", o.x, 80, { fx: "ice/ice-shatter", tam: o.big === false ? 1.1 : 1.9, opts: { palette: MUELA } }); // pedazos de muela (sin polvareda que parezca humo)
      if (o.big) ev("chispas", o.x, 60, { fx: "pickups/collect-burst", tam: 2.2, opts: { palette: CLINICA } });
    }
    // 25-nov ULTRA ¿QUIÉN ES EL DOSTOR? más brutal: cada placa que llega golpea con esquirlas celestes, cada pinchazo de la jeringa
    // salta jarabe, y el remate remece el piso (golpe de piso clínico + pastillero que revienta al tiro, antes de las viñetas)
    if (k === "dostor" && tipo === "placa") ev("placa", o.x, o.h, { fx: "impacts/blunt-hit", tam: 1.5, opts: { palette: CLINICA, seed: o.n } });
    if (k === "dostor" && tipo === "pinchazo") ev("jarabe", o.x, 190, { fx: "pickups/collect-burst", tam: 1.6, opts: { palette: JARABE } });
    if (k === "dostor" && tipo === "dostor-remate") {
      ev("golpe-piso", o.x, 0, { fx: "impacts/ground-slam", tam: 3, opts: { palette: CLINICA } });
      ev("pastillas", o.x, 200, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PASTILLA } });
    }
    // 25-nov ¡CHUPALLAZO! del Huaso: al salir, paja; al pegar, paja + polvo de potrero (y golpe de piso en la vuelta, que lo bota)
    if (k === "huaso" && tipo === "chupallazo-sale") ev("paja", o.x, 230, { fx: "nature/leaf-storm", tam: 1.6, dura: 0.4, opts: { palette: PAJA } });
    if (k === "huaso" && tipo === "chupallazo") {
      ev("paja", o.x, o.h, { fx: "nature/leaf-storm", tam: o.back ? 2.8 : 2.2, dura: 0.6, opts: { palette: PAJA } });
      if (o.back) ev("polvo", o.x, 0, { fx: "explosions/dirt-explosion", tam: 1.5, opts: { palette: POLVO } }); // polvo chico (sin nube que parezca humo)
      ev("golpe", o.x, o.h, { fx: "impacts/blunt-hit", tam: o.back ? 2.2 : 1.6, opts: { palette: CUERO } });
      if (o.back) ev("golpe-piso", o.x, 0, { fx: "impacts/ground-slam", tam: 2.4, opts: { palette: POLVO } });
    }
    // 25-nov LA PAYA DEL HUASO: polvo de potrero cada tanto y, al rematar, plumas de las gallinas y paja volando
    if (k === "huaso" && tipo === "paya-polvo") ev("polvo", o.x, 0, { fx: "explosions/dirt-explosion", tam: 1.2, opts: { palette: POLVO } });
    if (k === "huaso" && tipo === "paya-fin") {
      ev("plumas", o.x, 220, { fx: "holy/feather-burst", tam: 2.6, opts: { palette: ["#4a2a12", "#8a5a2b", "#c99a5b", "#e8dccc", "#f4ecdc", "#f8f2e8"], glow: "#e8b84a" } });
      ev("paja", o.x, 160, { fx: "nature/leaf-storm", tam: 2.6, dura: 0.8, opts: { palette: PAJA } });
    }
    // 25-nov ¡MI MADRE ME LOS COMPRÓ! del Flaco: cada patada revienta en luces LED (sin humo); cada zapatillazo, luces y golpe celeste
    if (k === "flaco" && tipo === "zapatillazo") {
      ev("patada", o.x, o.h, { fx: "pickups/collect-burst", tam: 1.7, opts: { palette: LED } }); // sin explosión con humo
      ev("pum", o.x, o.h, { fx: "impacts/blunt-hit", tam: 1.3, opts: { palette: CELESTE } });
    }
    if (k === "flaco" && tipo === "zapatilla-pega") {
      ev("luces", o.x, o.h, { fx: "pickups/collect-burst", tam: o.grande ? 2.8 : 1.8, opts: { palette: LED } });
      ev("pum", o.x, o.h, { fx: "impacts/blunt-hit", tam: o.grande ? 2.2 : 1.5, opts: { palette: CELESTE } });
    }
    // 25-nov ¡RAYOS DEL PECHO! de Candy: cada rayo que le llega revienta en chispas verdes (sin blanco puro)
    if (k === "candy" && tipo === "pecho-pega") {
      ev("chispas", o.x, o.h, { fx: "pickups/collect-burst", tam: o.last ? 2.6 : 1.5, opts: { palette: VERDE_PECHO } });
      if (o.last) ev("golpe", o.x, o.h, { fx: "impacts/blunt-hit", tam: 2.2, opts: { palette: VERDE_PECHO } });
    }
    if (k === "dostor" && tipo === "boleta" && otro) ev("pastillas", otro.x, 240, { fx: "pickups/collect-burst", tam: 2.4, opts: { palette: PASTILLA } });
    if (k === "dostor" && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin)
        trasVinetas(() => {
          ev("radiografia", otro.x, 0, { fx: "scifi/scanner", tam: 2.4, dura: 1.3, opts: { palette: CLINICA } });
          ev("pastillas", otro.x, 220, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PASTILLA } });
        });
      else if (enSuper && !(f.pastT > G.game.time)) {
        f.pastT = G.game.time + 1;
        ev("pastillas", otro.x, 220, { fx: "pickups/collect-burst", tam: 2, opts: { palette: PASTILLA } });
      }
    }
    // La Botota: ¡REGIA! (brillitos rosados sobre ella); súper ¡LLUVIA DE CACHETADAS! con salpicones cada tanto;
    // remate de la ultra: TÍRAME AGUA (chorro de agua rosada y brillitos sobre el rival, después de las viñetas)
    // ¡TÍRAME AGUA! (especial): el baldazo moja al rival con un chapuzón grande (pedido del creador: el agua era muy chica)
    if (k === "botota" && tipo === "agua") {
      ev("agua", o.x ?? otro.x, 0, { fx: "water/geyser", tam: 3, dura: 1, opts: { palette: AGUA_ROSA } });
      ev("salpicon", o.x ?? otro.x, 200, { fx: "water/splash", tam: 3.2, opts: { palette: AGUA_ROSA } });
    }
    if (k === "botota" && tipo === "regia") ev("brillitos", f.x, 330, { fx: "pickups/collect-burst", tam: 1.8, opts: { palette: BRILLO } });
    if (k === "botota" && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin)
        trasVinetas(() => {
          ev("agua", otro.x, 0, { fx: "water/geyser", tam: 3.8, dura: 1.4, opts: { palette: AGUA_ROSA } });
          ev("brillitos", otro.x, 260, { fx: "pickups/collect-burst", tam: 3, opts: { palette: BRILLO } });
        });
      else if (enSuper && !(f.salpT > G.game.time)) {
        f.salpT = G.game.time + 1;
        ev("salpicon", otro.x, 180, { fx: "water/splash", tam: 3, opts: { palette: AGUA_ROSA } });
      }
    }
    // El Flaco: súper ¡RAYO LÁSER! con chispitas LED cada tanto; remate de la ultra: lluvia de estrellas de colores (sin parpadeo)
    if (k === "flaco" && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin)
        trasVinetas(() => {
          ev("estrellas", otro.x, 0, { fx: "arcane/star-fall", tam: 2.4, dura: 1.2, opts: { palette: LED } });
          ev("chispitas", otro.x, 220, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: LED } });
        });
      else if (enSuper && !(f.ledT > G.game.time)) {
        f.ledT = G.game.time + 1;
        ev("chispitas", otro.x, 200, { fx: "pickups/collect-burst", tam: 2, opts: { palette: LED } });
      }
    }
    // Otakin, Paolita, Rupertina y Salfate (24-nov): sus rasgos y el remate de la ultra (después de las viñetas)
    if (k === "otakin" && tipo === "colacion") ev("papitas", f.x, 300, { fx: "pickups/collect-burst", tam: 1.6, opts: { palette: PAPA } });
    if (k === "paolita" && tipo === "cuatroPatas" && otro) ev("vapor", otro.x, 120, { fx: "spawn/poof", tam: 1.4, opts: { palette: VAPOR } });
    if (k === "paolita" && tipo === "tropiezo" && otro) ev("polvo", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 1.8, opts: { palette: VAPOR } });
    if (k === "rupertina" && tipo === "ara" && otro) ev("banderines", otro.x, 300, { fx: "pickups/collect-burst", tam: 1.3, opts: { palette: BANDERIN } });
    if (k === "salfate" && tipo === "abduce" && otro) ev("escaner", otro.x, 0, { fx: "scifi/scanner", tam: 1.6, dura: 0.9, opts: { palette: OVNI } });
    // los jefes (24-nov): ¡APLAUSOS! de Kike (confeti sobre él) y ¡PAUSA! de Don Rating (hojitas de pauta sobre el rival)
    if (k === "kike" && tipo === "aplausos") ev("confeti", f.x, 330, { fx: "pickups/collect-burst", tam: 2, opts: { palette: CONFETI } });
    if (k === "rating" && tipo === "pausa" && otro) ev("pauta", otro.x, 260, { fx: "pickups/collect-burst", tam: 1.4, opts: { palette: PAUTA } });
    if ((k === "kike" || k === "rating") && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        if (k === "kike") {
          ev("confeti", otro.x, 240, { fx: "pickups/collect-burst", tam: 3, opts: { palette: CONFETI } });
          ev("estrellas", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: SHOW } });
        } else {
          ev("senal", otro.x, 0, { fx: "scifi/scanner", tam: 2.4, dura: 1.3, opts: { palette: AMBAR } });
          ev("pauta", otro.x, 260, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PAUTA } });
        }
      });
    if (k === "slimming" && tipo === "badum" && otro) ev("risa", otro.x, 330, { fx: "pickups/collect-burst", tam: 1.6, opts: { palette: RISA } });
    if (k === "rocha" && tipo === "diezmo" && otro) ev("diezmo", otro.x, 260, { fx: "pickups/collect-burst", tam: 1.3, opts: { palette: ORO_SUAVE } });
    if (k === "pascuero" && tipo === "transforma") {
      ev("pelusa", f.x, 330, { fx: "pickups/collect-burst", tam: 2.2, opts: { palette: NAVI } }); // pelusitas, sin humo que tape la cara
      ev("tierra", f.x, 0, { fx: "explosions/dirt-explosion", tam: 2, opts: { palette: ALGODON } });
    }
    // 30-nov (t31) PAUL: migas de la empanada, polvo del tejo y, en el remate de la ultra, confeti de la cinta y paja
    if (k === "paul" && tipo === "empanada" && otro) ev("migas", o.x ?? otro.x, 230, { fx: "pickups/collect-burst", tam: 1.4, opts: { palette: PMC_MIGAS } });
    if (k === "paul" && tipo === "come") ev("migas", f.x, 260, { fx: "pickups/collect-burst", tam: 0.9, opts: { palette: PMC_MIGAS } });
    if (k === "paul" && tipo === "tejo" && otro) ev("tierra", o.x ?? otro.x, 0, { fx: "explosions/dirt-explosion", tam: o.fuerte ? 1.8 : 1.1, opts: { palette: TIERRA } });
    // t32: ¡EL PAICO! (súper): hojitas de paico al tomarse la agüita y en cada tacita; en el ojo, más hojas y polvo verde
    if (k === "paul" && tipo === "paico" && otro) ev("paico", o.x ?? otro.x, 250, { fx: "pickups/collect-burst", tam: 1.3, opts: { palette: PMC_PAICO } });
    if (k === "paul" && tipo === "paicoOjo" && otro) {
      ev("paico", o.x ?? otro.x, 260, { fx: "pickups/collect-burst", tam: 2.2, opts: { palette: PMC_PAICO } });
      ev("tierra", o.x ?? otro.x, 0, { fx: "explosions/dirt-explosion", tam: 1.4, opts: { palette: PMC_PAICO } });
    }
    if (k === "paul" && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        ev("cinta", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: PMC_CINTA } });
        ev("paja", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: PMC_PAJA } });
      });
    // 25-nov: el remate de las ultras de Ruperto, Pastelito y el Ayuwoki (después de las viñetas)
    if ((k === "ruperto" || k === "pastelito" || k === "ayuwoki" || k === "blondon" || k === "hermanos") && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        if (k === "ruperto") {
          ev("confeti", otro.x, 240, { fx: "pickups/collect-burst", tam: 3, opts: { palette: CONFETI_CIRCO } });
          ev("telas", otro.x, 0, { fx: "arcane/star-fall", tam: 2, dura: 1.1, opts: { palette: CIRCO } });
        } else if (k === "pastelito") {
          ev("crema", otro.x, 240, { fx: "pickups/collect-burst", tam: 3, opts: { palette: CREMA } });
          ev("confeti", otro.x, 0, { fx: "arcane/star-fall", tam: 2, dura: 1.1, opts: { palette: PAYASO } });
        } else if (k === "hermanos") {
          ev("humo", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2.4, opts: { palette: DOLOR } });
          ev("chispas", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: PLAF } });
        } else if (k === "blondon") {
          ev("escarcha", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: PLATA } });
          ev("ochenta", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: OCHENTA } });
        } else {
          ev("lentejuelas", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: LENTEJUELA } });
          ev("pop", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: POP } });
        }
      });
    if ((k === "slimming" || k === "rocha" || k === "pascuero") && tipo === "golpe" && o.ultraFin)
      trasVinetas(() => {
        if (k === "slimming") {
          ev("risa", otro.x, 240, { fx: "pickups/collect-burst", tam: 3, opts: { palette: RISA } });
          ev("estrellas", otro.x, 0, { fx: "arcane/star-fall", tam: 2, dura: 1.1, opts: { palette: FOCO_TIBIO } });
        } else if (k === "rocha") {
          ev("oro", otro.x, 0, { fx: "arcane/star-fall", tam: 2, dura: 1.1, opts: { palette: ORO_SUAVE } });
          ev("tunica", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.4, opts: { palette: TUNICA } });
        } else {
          ev("regalos", otro.x, 240, { fx: "pickups/collect-burst", tam: 3, opts: { palette: NAVI } });
          ev("nieve", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: NIEVE } }); // t36/estilos: nieve de verdad
        }
      });
    const T4 = { otakin: PISCINA, paolita: VERDE, rupertina: BANDERIN, salfate: OVNI, kike: CONFETI, rating: AMBAR }[k];
    if (T4 && tipo === "golpe") {
      const G = window.__GG, sc = f.superCrit, enSuper = sc && G && G.game.time < sc.hasta;
      if (o.ultraFin) {
        if (k !== "kike" && k !== "rating") trasVinetas(() => {
          if (k === "otakin") {
            ev("papitas", otro.x, 200, { fx: "pickups/collect-burst", tam: 3, opts: { palette: PAPA } });
            ev("resena", otro.x, 0, { fx: "arcane/star-fall", tam: 2.2, dura: 1.2, opts: { palette: RESENA } });
            ev("piscina", otro.x, 0, { fx: "water/splash", tam: 3, opts: { palette: PISCINA, seed: 9, stone: false } }); // t36/estilos: ¡PISCINAZO! final
          } else if (k === "paolita") {
            ev("vapor", otro.x, 160, { fx: "spawn/poof", tam: 2.8, opts: { palette: VAPOR } });
            ev("cucharitas", otro.x, 240, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: VERDE } });
          } else if (k === "rupertina") {
            ev("ramada", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2.6, opts: { palette: RAMADA } });
            ev("banderines", otro.x, 260, { fx: "pickups/collect-burst", tam: 2.8, opts: { palette: BANDERIN } });
          } else {
            ev("escaner", otro.x, 0, { fx: "scifi/scanner", tam: 2.4, dura: 1.3, opts: { palette: OVNI } });
            ev("trigo", otro.x, 0, { fx: "explosions/dirt-explosion", tam: 2.2, opts: { palette: TRIGO } });
          }
        });
      } else if (enSuper && !(f.t4T > G.game.time)) {
        f.t4T = G.game.time + 1; // súper: un acento cada tanto, no en cada golpe
        ev("acento", otro.x, 200, { fx: "pickups/collect-burst", tam: 2, opts: { palette: T4 } });
      }
    }
    // ===== 25-nov · TANDA 2 (Sala de efectos). Sin humo ni dirt-explosion; los rayos de pixelfx SOLO en SUAVES (en SIN DESTELLOS
    // el rayo lo dibuja game.js fijo, sin titilar: rayoFijo).
    const AGUA_AZUL = ["#0a1a3a", "#143a7a", "#2a6ad0", "#5aa8e8", "#9fd4ff", "#cfeaff"];
    const GUERRA = ["#2a0808", "#6a0a0a", "#c4141e", "#ff6a5a", "#ffb21e", "#ffd88a"];
    const RAYO_ORO = ["#3a2606", "#6e4a0a", "#a8740f", "#e8b23a", "#7fd8ff", "#ffe9a8"];
    // Kike: el upper de vuelta al aire (¡POW! de show y confeti)
    if (k === "kike" && tipo === "kike-vuelta") {
      ev("pow", o.x, 300, { fx: "explosions/cartoon-pow", tam: 2.4, opts: { palette: SHOW } });
      ev("golpe", o.x, 260, { fx: "impacts/blunt-hit", tam: 2, opts: { palette: SHOW } });
      ev("confeti", o.x, 320, { fx: "pickups/collect-burst", tam: 2.4, opts: { palette: CONFETI } });
    }
    // Don Rating: el controlazo; los misiles revientan en ámbar y rojo (pedazos, no humo); la flecha-misil gigante remece el piso
    if (k === "rating" && tipo === "controlazo") {
      ev("golpe", o.x, 280, { fx: "impacts/blunt-hit", tam: o.fin ? 2.4 : 1.6, opts: { palette: AMBAR } });
      if (o.fin) ev("pow", o.x, 320, { fx: "explosions/cartoon-pow", tam: 2.2, opts: { palette: GUERRA } });
    }
    if (k === "rating" && tipo === "rating-barra") ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 1.6, opts: { palette: AMBAR } });
    if (k === "rating" && tipo === "rating-boom") {
      ev("pow", o.x, Math.max(120, o.h), { fx: "explosions/cartoon-pow", tam: o.grande ? 3 : 1.7, opts: { palette: GUERRA, seed: o.x | 0 } });
      ev("pedazos", o.x, Math.max(60, o.h), { fx: "ice/ice-shatter", tam: o.grande ? 2.6 : 1.4, opts: { palette: GUERRA } });
      if (o.grande) {
        ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 3.2, opts: { palette: GUERRA } });
        ev("pica1", o.x - 110, 0, { fx: "nature/earth-spike", tam: 2.2, opts: { palette: GUERRA, seed: 3 } });
        ev("pica2", o.x + 110, 0, { fx: "nature/earth-spike", tam: 2.2, opts: { palette: GUERRA, seed: 5 } });
        ev("pauta", o.x, 300, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: PAUTA } });
      }
    }
    // Rocha: ¡DIOSITO ME DESPERTÓ! con su rayo (en SUAVES, además, el lightning-strike de pixelfx en dorado)
    if (k === "rocha" && tipo === "rayo-rocha") {
      if (!FX.sinDestellos && !(FX.rayos && FX.rayos.on)) ev("rayo", o.x, 0, { fx: "lightning/lightning-strike", tam: 2.6, dura: 1, opts: { palette: RAYO_ORO } }); // t37/rayos: con los rayos nuevos cae el rayo de verdad (abajo)
      ev("oro", o.x, 40, { fx: "pickups/collect-burst", tam: 2, opts: { palette: ORO_SUAVE } });
      ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 1.8, opts: { palette: ORO_SUAVE } });
    }
    // t51/rocha: ¡DIOSITO ME DESPERTÓ! (se eleva y se cura) y los golpes nuevos. Nada que parpadee
    if (k === "rocha" && ROC51) {
      if (tipo === "roc51-flota") ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 1.4, opts: { palette: ORO_SUAVE } });
      if (tipo === "roc51-cura") ev("cura", o.x, 260, { fx: "pickups/collect-burst", tam: 1.8, opts: { palette: VERDE_CURA } });
      if (tipo === "roc51-andate") {
        ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 2, opts: { palette: ORO_SUAVE } });
        ev("oro", o.x, 220, { fx: "pickups/collect-burst", tam: 1.8, opts: { palette: ORO_SUAVE } });
      }
      if (tipo === "roc51-espiritu") ev("estrellas", o.x, 0, { fx: "arcane/star-fall", tam: 1.6, dura: 0.9, opts: { palette: ORO_SUAVE } });
      if (tipo === "roc51-escalera") ev("estrella", o.x, 280, { fx: "pickups/power-star", tam: 1.3, opts: { palette: ORO_SUAVE } });
    }
    // Rocha: ¡EL DILUVIO! salpicones en cada golpe; al final un géiser, la ola y un chapuzón grande
    if (k === "rocha" && tipo === "diluvio") {
      ev("salpicon", o.x, 0, { fx: "water/splash", tam: o.last ? 3.4 : 1.8, opts: { palette: AGUA_AZUL, seed: (o.x | 0) % 97 } });
      if (o.last) {
        ev("geiser", o.x, 0, { fx: "water/geyser", tam: 3.8, dura: 1.2, opts: { palette: AGUA_AZUL } });
        ev("ola", o.x, 0, { fx: "water/wave-crash", tam: 3.2, dura: 1.2, opts: { palette: AGUA_AZUL } });
      }
    }
    // Rupertina: cada latigazo de trenza con su golpe rojo; el último, ¡POW! de banderines
    if (k === "rupertina" && tipo === "latigazo") {
      ev("golpe", o.x, 240, { fx: "impacts/blunt-hit", tam: o.last ? 2.2 : 1.2, opts: { palette: BANDERIN } });
      if (o.last) ev("pow", o.x, 300, { fx: "explosions/cartoon-pow", tam: 2, opts: { palette: BANDERIN } });
    }
    // Salfate: ¡EL OJO QUE TODO LO VE! con rayos (pixelfx solo en SUAVES) y chispas verdes-doradas en el piso
    if (k === "salfate" && tipo === "ojo-rayo") {
      if (!FX.sinDestellos) ev("rayo", o.x, 0, { fx: "lightning/lightning-strike", tam: o.last ? 2.8 : 1.8, dura: 0.8, opts: { palette: [...ORO.slice(0, 4), "#7dff6a", "#fff3b0"] } });
      ev("chispas", o.x, 30, { fx: "pickups/collect-burst", tam: o.last ? 2.4 : 1.3, opts: { palette: OVNI } });
      if (o.last) ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 2.6, opts: { palette: OVNI } });
    }
    // Don Comedia: el último chiste de la metralleta y los golpes por la espalda
    if (k === "slimming" && tipo === "metralleta-fin") ev("pow", o.x + (f.facing || 1) * 60, 250, { fx: "explosions/cartoon-pow", tam: 1.6, opts: { palette: RISA } });
    if (k === "slimming" && tipo === "sli-espalda") {
      ev("golpe", o.x, 230, { fx: "impacts/blunt-hit", tam: o.last ? 2.4 : 1.3, opts: { palette: FOCO_TIBIO } });
      if (o.last) ev("pow", o.x, 300, { fx: "explosions/cartoon-pow", tam: 2.2, opts: { palette: RISA } });
    }
    // Pascuerito: los regalos del trineo revientan en fuegos navideños; el atropello, ¡POW! y nieve
    if (k === "pascuero" && tipo === "trineo-regalo") {
      ev("fuegos", o.x, Math.max(120, o.h), { fx: "explosions/firework-burst", tam: o.last ? 2.6 : 1.5, opts: { palette: NAVI, seed: o.x | 0 } });
      if (o.last) ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 2.4, opts: { palette: ALGODON } });
    }
    if (k === "pascuero" && tipo === "trineo-choque") {
      ev("pow", o.x, 240, { fx: "explosions/cartoon-pow", tam: 2.8, opts: { palette: NAVI } });
      ev("regalos", o.x, 220, { fx: "pickups/collect-burst", tam: 2.8, opts: { palette: NAVI } });
      ev("piso", o.x, 0, { fx: "impacts/ground-slam", tam: 2.8, opts: { palette: ALGODON } });
    }
    // Otakin: ¡LAS WEAS! revienta en papitas y un ¡POW! mostaza
    if (tipo === "grito-pega" && o.estilo === "otakin") {
      ev("pow", o.x, o.h, { fx: "explosions/cartoon-pow", tam: 2.6, opts: { palette: PAPA } });
      ev("papitas", o.x, o.h, { fx: "pickups/collect-burst", tam: 2.6, opts: { palette: PAPA } });
    }
    if (k === "prof") {
      if (tipo === "volcanes") for (const x of o.xs || []) ev("pilar", x, 0, { fx: "fire/flame-pillar", tam: 2, opts: { palette: FUEGO } });
      if (tipo === "volcanes-boom") for (const x of o.xs || []) ev("boom", x, 0, { fx: "explosions/big-explosion", tam: 1.4, opts: { palette: FUEGO } });
      if (tipo === "golpe" && o.ultraFin) {
        // remate de LA CLASE DE VIDEO: cae un meteoro sobre el rival (entra ya cayendo)
        trasVinetas(() => ev("meteoro", otro.x + f.facing * 60, 0, { fx: "fire/meteor", tam: 2.2, dir: f.facing, adel: 0.2, opts: { palette: FUEGO } }));
      }
    }
  };
  // MODO FURIA del Profe: sus afrotazos explotan (la "antorcha" sobre el afro se sacó el 23-nov: no se veía como afro en llamas)
  const AFRO_MV = new Set(["hp", "hp2", "hp3", "hpF", "hpD", "gancho", "rekka1", "rekka2", "rekka3", "dp", "fdp", "firma", "cgrab", "tatsu"]);
  // lo del remate de la ultra sale cuando se van las viñetas
  const dibujarAntes = FX.dibujarVivos;
  FX.dibujarVivos = function (ctx, dt, capa) {
    const G = window.__GG;
    if (capa !== "atras" && trasVin.length && G && !G.game.vinetas) trasVin.splice(0).forEach((fn) => fn());
    return dibujarAntes(ctx, dt, capa);
  };
  const golpearAntes = FX.alGolpear;
  FX.alGolpear = function (f, nombre, mv) {
    golpearAntes(f, nombre, mv);
    if (FX.golpesOn !== false && f.def.key === "prof" && f.rage && AFRO_MV.has(nombre))
      FX.vivo.pend.push({ f, n: f.mvN, t: Math.max(0, (mv.st || 0) - 0.04), spec: { fx: "explosions/small-explosion", tam: 0.9, dx: 120, dy: 90, opts: { palette: FUEGO } } });
  };

  /* ================= t36/estilos · LA IDENTIDAD DE COLOR DE CADA LUCHADOR (30-nov) =================
     Un COLOR PRINCIPAL por luchador con permiso, distinto de todos los demás (la prueba pruebas/prueba-t36-estilos.mjs mide
     que ningún par se parezca: diferencia de color ΔE2000 de 12 o más). Ese color es el de sus efectos de golpe (arriba), el de
     su ESTELA (smearCol) y el de la lámina docs/t36-estilos.html. "estela" = los dos tonos claros del centro de la estela
     (antes era blanco y celeste para TODOS; ahora cada uno tiene los suyos, sin blanco puro). "abanico": la patada deja un
     abanico más ancho (Leo, el experto en patadas). Los que están EN PAUSA no van aquí. */
  FX.identidad = {
    prof: { color: "#ff6a2a", nombre: "FUEGO DEL AFRO", estela: ["#fff6c4", "#ffd23b"] },
    salomon: { color: "#3a8f70", nombre: "VERDE PIZARRA CON TIZA", estela: ["#f4ecd0", "#7fc0a4"] },
    tutu: { color: "#5cb83a", nombre: "VERDE NIDO", estela: ["#e0f8b0", "#9be26a"] },
    leo: { color: "#ffc83b", nombre: "ORO DE ESCENARIO", estela: ["#fff3c4", "#ffe17a"], abanico: true },
    popin: { color: "#e040d0", nombre: "MAGENTA DE MUÑECO", estela: ["#fff7c0", "#f08ae8"] },
    carter: { color: "#b0284e", nombre: "VINO TINTO", estela: ["#f8d0da", "#d85a78"] },
    huaso: { color: "#a86a32", nombre: "CUERO Y PAJA", estela: ["#f8ebb0", "#d09a5a"] },
    christian: { color: "#9b5cff", nombre: "MORADO MÁGICO", estela: ["#e6d4ff", "#c79bff"] },
    candy: { color: "#b4f03a", nombre: "VERDE CELOS + ROSA TUTÚ", estela: ["#ffd6e8", "#d8ff8a"] },
    dostor: { color: "#7fe8ff", nombre: "CELESTE CLÍNICA", estela: ["#e4faff", "#b0f2ff"] },
    botota: { color: "#ff3b8f", nombre: "FUCSIA REGIA", estela: ["#ffd0e8", "#ff8ac4"] },
    flaco: { color: "#2a8cff", nombre: "AZUL LED", estela: ["#cfe4ff", "#7ab8ff"] },
    otakin: { color: "#14c4c0", nombre: "AGUA DE PISCINA + MOSTAZA", estela: ["#fff4c8", "#7ae8e0"] },
    rupertina: { color: "#ff3b4e", nombre: "ROJO CUECA", estela: ["#ffd0d8", "#ff8a9a"] },
    salfate: { color: "#4dffb0", nombre: "VERDE OVNI", estela: ["#e0fff0", "#a8ffd8"] },
    rocha: { color: "#2f55c8", nombre: "AZUL DILUVIO + ORO", estela: ["#f8e2a8", "#7a9ae8"] },
    pascuero: { color: "#dce8f8", nombre: "BLANCO NIEVE", estela: ["#f2f6fc", "#eaf2fc"] },
    ruperto: { color: "#ff9a1f", nombre: "NARANJO CIRCO", estela: ["#ffe4b8", "#ffc070"] },
    pastelito: { color: "#f4e2c8", nombre: "CREMA DE PASTEL", estela: ["#fff6ea", "#fff0de"] },
    ayuwoki: { color: "#fff07a", nombre: "AMARILLO FOCO", estela: ["#fffbe0", "#fff6b0"] },
    blondon: { color: "#d0b0ff", nombre: "LILA OCHENTERO", estela: ["#f4eeff", "#e6d6ff"] },
    hermanos: { color: "#d0281a", nombre: "ROJO TORERO", estela: ["#ffd9a0", "#ff6a4a"] },
    paul: { color: "#c0a050", nombre: "PAJA DE SAN GÜANO", estela: ["#f4e6b8", "#e0c880"] },
    rating: { color: "#8f96a8", nombre: "GRIS ESTÁTICA + ÁMBAR", estela: ["#fff0c8", "#c4cad8"] },
  };
  // la estela de cada uno toma su color (game.js lee smearCol, estela y abanicoPatada en drawSmear). Los dúos: los dos hermanos.
  (() => {
    const C = window.__GG && window.__GG.CHARS;
    if (!C) return;
    for (const [k, id] of Object.entries(FX.identidad)) {
      for (const d of [C[k], C[k] && C[k].duoOtro]) {
        if (!d) continue;
        d.smearCol = id.color;
        d.estela = id.estela;
        if (id.abanico) d.abanicoPatada = true;
      }
    }
  })();

  /* ================= t37/rayos · RAYOS Y TRUENOS SUAVES (30-nov) =================
     Rayos dibujados por código (0 créditos) para 5 luchadores. CUIDA LA VISTA (pedido del creador: "sin destellos"):
       - nada de flash de pantalla ni de fondo; nada que se prenda y apague rápido;
       - cada rayo es un zigzag con ramitas de FORMA FIJA (se calcula una sola vez con semilla: no titila), que crece en
         unos 60-90 ms y se DESVANECE SUAVE (curva suave) hasta los ~300-420 ms;
       - el resplandor (capa de luz) baja al 35 % en SIN DESTELLOS, igual que los efectos de pixelfx;
       - CALIDAD LIVIANA: sin resplandor y la mitad de chispas. Pocas chispas en total (tope 40) y a lo más 14 rayos vivos.
     Quién y dónde:
       ROCHA   (azul diluvio + oro) ¡DIOSITO ME DESPERTÓ!: cae un rayo de verdad del cielo sobre el rival (reemplaza al rayo
               quieto de game.js) · MANO SANTA ([X] y [Y] que llegan lejos): chispitas azules en la mano del ángel.
       RATING  (gris estática + ámbar) golpes fuertes: chispazos de tele "sin señal" (arcos grises, rayitas de estática, ámbar).
       FLACO   (azul LED) patadas: chispas eléctricas en la zapatilla.
       LEO     (oro) patadas fuertes, patadas en el aire y la METRALLETA DEL REY: estela de rayos dorados ENCIMA de su abanico.
       PROFE   (fuego) MODO FURIA: rayitos chicos alrededor del afro cada 1,1-1,7 s.
     ?rayos=0 lo apaga todo (para comparar antes y ahora). Prueba: pruebas/prueba-t37-rayos.mjs */
  const RAY = (FX.rayos = { on: !/[?&]rayos=0(&|$)/.test(location.search), activos: [], chispas: [], pend: [], lanzados: 0, dibujados: 0, cuenta: {}, error: null });
  const tocaRayos = () => RAY.on && FX.golpesOn !== false;
  const altoDe = (f) => (f && f.def && f.def.frames && f.def.frames.idle && f.def.frames.idle[1]) || 300;
  const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // azar con semilla: la forma de cada rayo sale UNA vez (no cambia de un cuadro a otro)
  const azar = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  let semilla = 37;
  const rnd = azar(9137); // chispas y tiempos con su propio azar: no le mueve el Math.random al juego (la prueba compara cuadro a cuadro)
  // [borde oscuro, cuerpo, centro, resplandor]
  const C_DILUVIO = ["#0a1438", "#4f78e0", "#f8e2a8", "#2f55c8"];
  const C_MANO = ["#0a1438", "#2f55c8", "#c8d6ff", "#7a9ae8"];
  const C_ESTATICA = ["#1a1c24", "#8f96a8", "#e4e8f0", "#c4cad8"];
  const C_LED = ["#0a0e3a", "#2a8cff", "#cfe4ff", "#7ab8ff"];
  const C_ORO = ["#6e4a0a", "#ffc83b", "#fff3c4", "#ffe17a"];
  const C_FUEGO = ["#4a1712", "#ff6a2a", "#ffe26b", "#ffc23d"];
  // un zigzag de (x0,y0) a (x1,y1) en n tramos; los extremos quedan firmes y el medio se quiebra más
  function zigzag(x0, y0, x1, y1, r, amp, n) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [[x0, y0]];
    for (let i = 1; i < n; i++) {
      const k = i / n, j = (r() - 0.5) * 2 * amp * (0.35 + 0.65 * Math.sin(Math.PI * k));
      pts.push([x0 + dx * k + nx * j, y0 + dy * k + ny * j]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  // ramitas: salen de algunos quiebres del rayo, cortas y hacia afuera
  function ramitas(pts, r, cuantas, largo, dirY = 1) {
    const out = [];
    for (let c = 0; c < cuantas; c++) {
      const i = 1 + Math.floor(r() * Math.max(1, pts.length - 2)), [bx, by] = pts[i], [ax, ay] = pts[i - 1];
      const base = Math.atan2(by - ay, bx - ax) + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.45), L = largo * (0.6 + r() * 0.5);
      out.push({ desde: i / (pts.length - 1), pts: zigzag(bx, by, bx + Math.cos(base) * L, by + Math.sin(base) * L * dirY, r, L * 0.14, 3) });
    }
    return out;
  }
  // spec: { pts, ramas, grosor, col, crece, sale, dura, sigue } · sigue = luchador al que va pegado (el afro del Profe)
  function lanzarRayo(spec, tipo) {
    if (RAY.activos.length >= 14) RAY.activos.shift();
    const it = { t: 0, crece: 0.06, sale: 0.1, dura: 0.34, grosor: 4, ramas: [], ...spec };
    if (it.sigue) (it.bx = it.sigue.x), (it.by = it.sigue.y || 0);
    let L = 0;
    it.largos = it.pts.map((p, i) => (L += i ? Math.hypot(p[0] - it.pts[i - 1][0], p[1] - it.pts[i - 1][1]) : 0));
    it.total = L || 1;
    RAY.activos.push(it);
    RAY.lanzados++;
    RAY.cuenta[tipo] = (RAY.cuenta[tipo] || 0) + 1;
    return it;
  }
  // chispitas: cuadraditos que salen, caen un poco y se apagan suave (no titilan)
  function chispas(x, y, n, cols, vel = 220, sube = 200, vida = 0.42, tam = 5) {
    if (FX.liviana) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      if (RAY.chispas.length >= 40) RAY.chispas.shift();
      const an = rnd() * Math.PI * 2, v = vel * (0.35 + rnd() * 0.65);
      RAY.chispas.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - sube * rnd(), g: 520, t: 0, vida: vida * (0.7 + rnd() * 0.5), c: cols[i % cols.length], s: tam * (0.6 + rnd() * 0.6) });
    }
  }
  // "sin señal": rayitas de estática horizontales que se corren de lado y se apagan (Don Rating)
  function estatica(x, y, n) {
    for (let i = 0; i < n; i++) {
      if (RAY.chispas.length >= 40) RAY.chispas.shift();
      RAY.chispas.push({ x: x + (rnd() - 0.5) * 60, y: y + (i - (n - 1) / 2) * 16 + (rnd() - 0.5) * 6, vx: (rnd() < 0.5 ? -1 : 1) * (90 + rnd() * 90), vy: 0, g: 0, t: 0, vida: 0.34, c: C_ESTATICA[1 + (i % 3)], s: 3, w: 26 + rnd() * 34 });
    }
  }
  // arcos chicos que salen de un punto hacia afuera (chispazo)
  function arcos(x, y, n, l0, l1, col, grosor, tipo, o = {}) {
    const r = azar(++semilla * 7919), a0 = o.ang ?? -Math.PI / 2, abre = o.abre ?? Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const an = a0 + (n > 1 ? (i / n - 0.5) * abre : 0) + (r() - 0.5) * 0.5, L = l0 + r() * (l1 - l0);
      const x0 = x + Math.cos(an) * (o.r0 || 6), y0 = y + Math.sin(an) * (o.r0 || 6);
      const pts = zigzag(x0, y0, x0 + Math.cos(an) * L, y0 + Math.sin(an) * L, r, L * 0.18, 4);
      lanzarRayo({ pts, ramas: L > 40 ? ramitas(pts, r, 1, L * 0.4) : [], grosor, col, crece: 0.05, sale: 0.09, dura: o.dura || 0.32, sigue: o.sigue }, tipo);
    }
  }

  // ---------- ROCHA · ¡DIOSITO ME DESPERTÓ!: el rayo cae del cielo sobre el rival ----------
  function rayoDelCielo(x) {
    const r = azar(++semilla * 104729), G = FX.GROUND, y1 = G - 8, y0 = G - 1150, x0 = x + (r() - 0.5) * 180;
    const pts = zigzag(x0, y0, x, y1, r, 52, 15);
    lanzarRayo({ pts, ramas: ramitas(pts.slice(0, 12), r, 3, 210), grosor: 14, col: C_DILUVIO, crece: 0.09, sale: 0.15, dura: 0.42 }, "rocha-cielo");
    chispas(x, y1 - 12, 9, ["#7a9ae8", "#c8d6ff", "#f0c860", "#f8e2a8"], 300, 380, 0.5, 6);
  }
  // ---------- ROCHA · MANO SANTA: chispitas azules en la mano del ángel ----------
  function manoSanta(f, mv) {
    const d = f.facing || 1, h = altoDe(f), x = f.x + d * ((mv.divino || 0) + 70), y = FX.GROUND - (f.y || 0) - h * 0.56;
    arcos(x, y, 4, 30, 56, C_MANO, 4, "rocha-mano", { ang: d > 0 ? 0 : Math.PI, abre: Math.PI * 1.3, dura: 0.3 });
    chispas(x, y, 4, ["#2f55c8", "#7a9ae8", "#c8d6ff", "#f0c860"], 180, 140, 0.36, 4);
  }
  // LA PUNTA DEL DIBUJO: el punto más adelantado del cuadro que se ve ahora (en una patada, el pie; en un golpe, el puño o el
  // control remoto). Se mide una vez por dibujo (achicado, como bordesDe de game.js) y queda guardado.
  const PUNTAS = new WeakMap();
  function puntasDe(im) {
    let pu = PUNTAS.get(im);
    if (pu) return pu;
    const k = Math.min(1, 160 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, op = (x, y) => d[(y * w + x) * 4 + 3] > 90;
    const col = (x) => { let n = 0; for (let y = 0; y < h; y++) if (op(x, y)) n++; return n; };
    let mx = w - 1, mn = 0;
    while (mx > 0 && col(mx) < 2) mx--;
    while (mn < w - 1 && col(mn) < 2) mn++;
    const alto = (x0, x1) => { let s = 0, n = 0; for (let x = x0; x <= x1; x++) for (let y = 0; y < h; y++) if (op(x, y)) (s += y), n++; return n ? s / n / h : 0.5; };
    const fr = Math.max(2, Math.round(w * 0.05));
    pu = { mx: (mx + 1) / w, ymx: alto(Math.max(0, mx - fr), mx), mn: mn / w, ymn: alto(mn, Math.min(w - 1, mn + fr)) };
    PUNTAS.set(im, pu);
    return pu;
  }
  function puntaDe(f) {
    try {
      const G = window.__GG, nm = f.frameName && f.frameName(), fr = nm && (f.def.frames[nm] || f.def.frames.idle), im = fr && G && G.IMG[fr[0]];
      if (!im || !im.width) return null;
      const pu = puntasDe(im), dw = fr[1] < 0 ? -fr[1] : (fr[1] * im.width) / im.height, dh = (dw * im.height) / im.width;
      const flip = fr[2] !== 0 && fr[2] !== f.facing, off = (fr[3] || 0) * dw * f.facing;
      // como bordeDibujo de game.js: borde derecho en pantalla = flip ? 1 - mn : mx
      const der = f.facing > 0, fx = der ? (flip ? 1 - pu.mn : pu.mx) : flip ? 1 - pu.mx : pu.mn, fy = der ? (flip ? pu.ymn : pu.ymx) : flip ? pu.ymx : pu.ymn;
      return { x: f.x + (fx - 0.5) * dw + off, y: FX.GROUND - (f.y || 0) - dh * (1 - fy) };
    } catch (e) {
      return null;
    }
  }
  // dónde pega el golpe: la punta del dibujo; si no se puede medir, adelante según su alcance y a la altura del golpe
  function puntoGolpe(f, k, n, mv) {
    const d = f.facing || 1, h = altoDe(f), pt = !mv.divino && puntaDe(f);
    if (pt && Math.abs(pt.x - f.x) > 40) return { x: pt.x - d * 6, y: pt.y, d, h };
    const tab = FX.golpes[k] && FX.golpes[k][n], sp = tab && [].concat(tab)[0];
    let alto = sp && sp.dy != null ? sp.dy : mv.h === "low" ? 30 : mv.sw === "up" ? h * 0.7 : h * 0.48;
    alto = Math.max(18, Math.min(h * 0.95, alto));
    const lejos = Math.max(110, Math.min(270, ((mv.reach || 200) - (mv.divino || 0)) * 0.78));
    return { x: f.x + d * lejos, y: FX.GROUND - (f.y || 0) - alto, d, h };
  }
  // ---------- DON RATING · golpes fuertes: chispazo de tele "sin señal" ----------
  const RAT_FUERTES = new Set(["hp", "hp2", "hp3", "hpF", "hpD", "gancho", "jab3", "rekka3", "kick3", "remate", "hk", "hkF", "giro", "tatsu", "mortal", "torpedo", "rush", "airHP", "airHK", "firma", "bdfP"]); // t38/especiales: + ¡CAMBIO DE CANAL!
  function chispazoTele(f, mv, n) {
    const P = puntoGolpe(f, "rating", n, mv);
    arcos(P.x, P.y, 5, 50, 96, C_ESTATICA, 5, "rating-tele", { dura: 0.34 });
    estatica(P.x, P.y, 3);
    chispas(P.x, P.y, 5, ["#ffb21e", "#ffd88a", "#c4741a"], 260, 220, 0.42, 5);
  }
  // ---------- EL FLACO · patadas: chispas eléctricas en la zapatilla LED ----------
  const FLA_PATADAS = new Set(["kick", "kick2", "kick3", "remate", "upkick", "hk", "hkF", "giro", "tatsu", "lowK", "sweep", "slide", "airKick", "airHK", "airDive", "over", "hacha", "stomp", "mortal", "firma", "torpedo", "bdfK"]); // t38/especiales: + ¡BARRIDA DEL 96!
  function zapatillaLed(f, mv, n) {
    const P = puntoGolpe(f, "flaco", n, mv);
    arcos(P.x, P.y, 3, 28, 52, C_LED, 4, "flaco-led", { dura: 0.3 });
    chispas(P.x, P.y, 4, ["#2a8cff", "#7ab8ff", "#cfe4ff", "#3fc8ff"], 200, 160, 0.38, 4);
  }
  // ---------- LEO REY · estela de rayos dorados (encima del ABANICO DORADO de t36) ----------
  // arco: la pierna barre desde abajo (o desde arriba en el hachazo) hasta donde pega. recta: patada voladora o en el aire.
  const LEO_ARCO = new Set(["hk", "giro", "tatsu", "kick3", "mortal", "upkick"]), LEO_BAJA = new Set(["remate", "hacha"]);
  const LEO_RECTA = new Set(["hkF", "rush", "torpedo", "airHK", "fdbK", "fdbKH"]); // t38/especiales: + fdbKH (→↓← + [B], ¡VIENTO DEL REY!)
  const leoQue = (n, mv) => (n === "bdfK" ? "metra" : LEO_BAJA.has(n) ? "baja" : LEO_ARCO.has(n) ? "arco" : LEO_RECTA.has(n) ? "recta"
    : /bici|volad/i.test(n) || /BICICLETA|VOLADORA/.test(mv.name || "") || (mv.air && mv.sw === "kick" && n !== "airKick") ? "recta" : null); // las patadas en el aire nuevas (bicicleta, voladora) entran solas
  function estelaLeo(f, mv, n, modo) {
    const r = azar(++semilla * 7727), P = puntoGolpe(f, "leo", n, mv), d = P.d, h = P.h;
    if (modo === "recta") {
      const largo = 210 + r() * 40;
      for (const [dy, g, cr] of [[-12, 6, 0.08], [16, 4, 0.1]]) {
        const pts = zigzag(P.x - d * largo, P.y + dy, P.x, P.y + dy * 0.3, r, 16, 7);
        lanzarRayo({ pts, ramas: ramitas(pts, r, 1, 46), grosor: g, col: C_ORO, crece: cr, sale: 0.12, dura: 0.36 }, "leo-estela");
      }
    } else {
      // centro en la cadera; el rayo sigue el arco de la pierna
      const hx = f.x, hy = FX.GROUND - (f.y || 0) - h * 0.47, rx = P.x - hx, ry = P.y - hy;
      const R = Math.max(90, Math.hypot(rx, ry)), th = Math.atan2(ry, rx * d), barre = modo === "baja" ? -1.5 : modo === "metra" ? 0.9 : 1.55;
      for (const [kR, g, kb] of [[1, 6, 1], [0.8, 4, 0.8]]) {
        const pts = [], N = 9;
        for (let i = 0; i <= N; i++) {
          const a = th + barre * kb * (1 - i / N), rr = R * kR + (i && i < N ? (r() - 0.5) * 22 : 0);
          pts.push([hx + d * Math.cos(a) * rr, hy + Math.sin(a) * rr]);
        }
        lanzarRayo({ pts, ramas: kR === 1 ? ramitas(pts, r, 2, 40) : [], grosor: g, col: C_ORO, crece: 0.08, sale: 0.12, dura: 0.38 }, "leo-estela");
      }
    }
    chispas(P.x, P.y, 3, ["#ffc83b", "#ffe17a", "#fff3c4"], 200, 160, 0.36, 4);
  }
  // ---------- PROFE ROSSA · MODO FURIA: rayitos alrededor del afro ----------
  function furiaProfe(dt) {
    const G = window.__GG;
    if (!G || G.game.scene !== "fight" || !dt) return;
    for (const f of G.game.fighters || []) {
      if (!f || !f.def || f.def.key !== "prof") continue;
      if (!f.rage || f.state === "ko") {
        f.rayo37T = 0.35; // el primero sale al ratito de enfurecerse
        continue;
      }
      if ((f.rayo37T = (f.rayo37T ?? 0.35) - dt) > 0) continue;
      f.rayo37T = 1.1 + rnd() * 0.6;
      const h = altoDe(f), d = f.facing || 1, cx = f.x - d * h * 0.03, cy = FX.GROUND - (f.y || 0) - h * 0.86, r = azar(++semilla * 31337);
      for (let i = 0; i < 2; i++) {
        const an = -Math.PI / 2 + (i ? 1 : -1) * (0.45 + r() * 0.75), r0 = h * 0.15, L = 34 + r() * 26;
        const x0 = cx + Math.cos(an) * r0, y0 = cy + Math.sin(an) * r0;
        const pts = zigzag(x0, y0, x0 + Math.cos(an) * L, y0 + Math.sin(an) * L, r, 9, 4);
        lanzarRayo({ pts, ramas: ramitas(pts, r, 1, 22), grosor: 4, col: C_FUEGO, crece: 0.05, sale: 0.1, dura: 0.34, sigue: f }, "prof-afro");
      }
    }
  }

  // ---------- cuándo salen: al empezar el golpe se agenda para el momento en que pega (su st) ----------
  const golpearAntes37 = FX.alGolpear;
  FX.alGolpear = function (f, nombre, mv) {
    golpearAntes37(f, nombre, mv);
    if (!tocaRayos() || !f || !f.def || !mv) return;
    const k = f.def.key, st = mv.st || 0, ag = (t, fn) => RAY.pend.push({ f, n: f.mvN, t: Math.max(0, t), fn });
    if (k === "rocha" && mv.divino) ag(st, () => manoSanta(f, mv));
    else if (k === "rating" && RAT_FUERTES.has(nombre)) ag(st, () => chispazoTele(f, mv, nombre));
    else if (k === "flaco" && FLA_PATADAS.has(nombre)) ag(st, () => zapatillaLed(f, mv, nombre));
    else if (k === "leo") {
      const modo = leoQue(nombre, mv);
      if (modo === "metra") {
        // ¡METRALLETA DEL REY!: un rayo por la cabeza, la guata y la canilla (golpes 1, 3 y 5)
        const gap = mv.hitGap || 0.085;
        [0, 2, 4].forEach((i) => ag(st + i * gap + 0.01, () => estelaLeo(f, mv, nombre, "metra")));
      } else if (modo) ag(st, () => estelaLeo(f, mv, nombre, modo));
    }
  };
  const eventoAntes37 = FX.alEvento;
  FX.alEvento = function (tipo, f, otro, o = {}) {
    eventoAntes37(tipo, f, otro, o);
    if (tocaRayos() && tipo === "rayo-rocha" && f && f.def && f.def.key === "rocha") rayoDelCielo(o.x ?? (otro ? otro.x : f.x));
  };

  // ---------- dibujo (con la cámara puesta, encima de los luchadores y de los efectos de pixelfx) ----------
  function trazo(ctx, P, hasta, w, c) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i <= hasta && i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
    ctx.stroke();
  }
  function dibujarRayo(ctx, it, luz) {
    const p = it.crece > 0 ? suave(it.t / it.crece) : 1;
    const a = Math.min(1, it.t / 0.035) * (1 - suave((it.t - it.sale) / Math.max(0.01, it.dura - it.sale)));
    if (a <= 0.003) return false;
    // cuánto del zigzag ya bajó (el rayo crece desde su punta)
    const largo = p * it.total;
    let hasta = 0;
    while (hasta < it.pts.length - 1 && it.largos[hasta + 1] <= largo) hasta++;
    let P = it.pts;
    if (hasta < P.length - 1) {
      const [ax, ay] = P[hasta], [bx, by] = P[hasta + 1], seg = it.largos[hasta + 1] - it.largos[hasta] || 1, q = (largo - it.largos[hasta]) / seg;
      P = P.slice(0, hasta + 1).concat([[ax + (bx - ax) * q, ay + (by - ay) * q]]);
      hasta++;
    }
    const ramas = it.ramas.filter((rm) => rm.desde <= p);
    const g = it.grosor, [borde, cuerpo, centro, halo] = it.col;
    ctx.save();
    if (it.sigue) ctx.translate(it.sigue.x - it.bx, -((it.sigue.y || 0) - it.by));
    ctx.lineJoin = "miter";
    ctx.lineCap = "square";
    if (luz > 0) {
      // resplandor: capa de luz (baja al 35 % en SIN DESTELLOS, igual que pixelfx)
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = a * 0.32 * luz;
      trazo(ctx, P, hasta, g * 3.4, halo);
      for (const rm of ramas) trazo(ctx, rm.pts, 9, g * 1.8, halo);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = a;
    trazo(ctx, P, hasta, g + 4, borde);
    for (const rm of ramas) trazo(ctx, rm.pts, 9, g * 0.55 + 3, borde);
    trazo(ctx, P, hasta, g, cuerpo);
    for (const rm of ramas) trazo(ctx, rm.pts, 9, g * 0.55, cuerpo);
    trazo(ctx, P, hasta, Math.max(1.5, g * 0.4), centro);
    ctx.restore();
    return true;
  }
  function pasoRayos(ctx, dt) {
    for (const q of RAY.pend.slice()) {
      if (q.f.mvN !== q.n || q.f.state !== "attack") RAY.pend.splice(RAY.pend.indexOf(q), 1); // lo cortaron antes de pegar
      else if ((q.t -= dt) <= 0) RAY.pend.splice(RAY.pend.indexOf(q), 1), q.fn();
    }
    if (RAY.on && FX.golpesOn !== false) furiaProfe(dt);
    if (!RAY.activos.length && !RAY.chispas.length) return;
    for (const it of RAY.activos.slice()) if ((it.t += dt) >= it.dura) RAY.activos.splice(RAY.activos.indexOf(it), 1);
    for (const s of RAY.chispas.slice()) {
      if ((s.t += dt) >= s.vida) {
        RAY.chispas.splice(RAY.chispas.indexOf(s), 1);
        continue;
      }
      s.vy += s.g * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    pintarRayos(ctx, true);
    // la prueba (pruebas/prueba-t37-rayos.mjs) pide una copia SOLO de los rayos en un lienzo negro, con la misma cámara,
    // para medir cuánto brillo aportan ellos solos
    if (RAY.medir) {
      const m = RAY.medir;
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.globalAlpha = 1;
      m.fillStyle = "#000";
      m.fillRect(0, 0, m.canvas.width, m.canvas.height);
      m.setTransform(ctx.getTransform());
      pintarRayos(RAY.medir, false);
    }
  }
  function pintarRayos(ctx, cuenta) {
    const luz = FX.liviana ? 0 : (FX.luz ?? 1) * (FX.sinDestellos ? 0.35 : 1);
    for (const it of RAY.activos) dibujarRayo(ctx, it, luz) && cuenta && RAY.dibujados++;
    ctx.save();
    for (const s of RAY.chispas) {
      ctx.globalAlpha = 1 - suave(s.t / s.vida);
      ctx.fillStyle = s.c;
      if (s.w) ctx.fillRect(s.x - s.w / 2, s.y - s.s / 2, s.w, s.s);
      else ctx.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
    }
    ctx.restore();
  }
  const dibujarAntes37 = FX.dibujarVivos;
  FX.dibujarVivos = function (ctx, dt, capa) {
    const r = dibujarAntes37(ctx, dt, capa);
    if (capa !== "atras")
      try {
        pasoRayos(ctx, dt || 0);
      } catch (err) {
        RAY.error = String((err && err.message) || err);
        RAY.activos.length = RAY.chispas.length = RAY.pend.length = 0;
      }
    return r;
  };

  // >>> t38/especiales: los especiales nuevos de →↓← y ←↓→ usan el efecto de un golpe parecido del mismo luchador
  // (nada nuevo ni más grande; los efectos de cine siguen solo en súper y ultra). ?esp38=0 = como antes
  if (!/[?&]esp38=0/.test(location.search)) {
    const E38 = {
      leo: { fdbKH: "fdbK" }, prof: { fdbK: "hk", bdfP: "sweep" }, salomon: { fdbP: "over" }, tutu: { fdbP: "hp", bdfK: "tatsu" }, popin: { bdfK: "hk" },
      carter: { bdfP: "hp" }, huaso: { fdbP: "giro" }, candy: { bdfK: "hpF" }, dostor: { fdbP: "hp" }, botota: { bdfP: "hp" }, flaco: { bdfK: "sweep" },
      otakin: { bdfP: "hpF" }, rupertina: { fdbP: "hp" }, salfate: { fdbK: "hk" }, rocha: { bdfP: "hp" }, pascuero: { bdfK: "sweep" }, pascueroEnojado: { bdfK: "sweep" },
      ruperto: { fdbP: "hp" }, pastelito: { fdbP: "hp" }, ayuwoki: { bdfK: "hk" }, blondon: { bdfP: "hp" }, hermanos: { fdbP: "hp" }, rating: { bdfP: "hp" },
    };
    for (const k in E38) for (const n in E38[k]) { const t = FX.golpes[k]; if (t && !t[n] && t[E38[k][n]]) t[n] = t[E38[k][n]]; }
  }
  // <<< t38/especiales
  // >>> t39/especiales-arte: los 8 especiales con dibujos nuevos, cada uno con un efecto chico en el color de su luchador
  // (mismos efectos que ya usan sus golpes; nada de cine ni destellos). ?esp38=0 o ?esp39=0 = como antes
  if (!/[?&]esp3[89]=0/.test(location.search)) {
    const E39 = {
      huaso: { bdfK: [hua("melee/whip-crack", { tam: 4, dy: 20 }), polvo({ tam: 1.2 })] }, // ¡PIALADA!: lazo de cuero por el suelo y tierra
      carter: { fdbK: [car("impacts/blunt-hit", { tam: 4, dy: 120 }), cartas({ tam: 1.1 })] }, // ¡LA DEL ESTRIBO!: patada de mula y cartas
      salfate: { bdfP: lucecitas({ tam: 0.9, dx: 100, dy: 180 }) }, // ¡APAGUEN LAS ANTENAS!: lucecitas de ovni al soltar el gorro
      rating: { fdbK: [rat("melee/thrust", { tam: 4, dy: 200 }), senal({ dy: 260 })] }, // ¡TANDA COMERCIAL!: estática y señal ámbar
      popin: { fdbP: [mun("melee/claw-swipe", { tam: 3.4, dy: 200 }), pow({ tam: 1 })] }, // ¡TÍO, TÍO!: pellizco y ¡POW! magenta
      christian: { bdfP: [chr("impacts/blunt-hit", { tam: 4, dy: 200 }), { fx: "pickups/collect-burst", tam: 1.2, dx: 150, dy: 210, opts: { palette: MAGIA } }] }, // ¡PURA PROSA!: librazo morado
      paul: { bdfK: [pmc("melee/thrust", { tam: 4, dy: 180 }), cintaPmc({ dy: 220 })] }, // ¡PREGUNTA INCÓMODA!: paja y su cinta de colores
      ruperto: { bdfK: [rpt("melee/whip-crack", { tam: 4, dy: 200 }), confetiCirco({ dy: 240 })] }, // ¡VUELTA AL RUEDO!: latigazo naranjo y confeti de circo
    };
    for (const k in E39) for (const n in E39[k]) { const t = FX.golpes[k]; if (t && !t[n]) t[n] = E39[k][n]; }
  }
  // <<< t39/especiales-arte
  // >>> t41/jago: →↓← + [B] (patada de viento a lo Jago) usa el efecto de SU giro de patada (el chico de ↓↘→ + [B]; si no, el giro
  // o la patada fuerte). Nada nuevo ni más grande, sin destellos. ?jago41=0 (o ?esp38=0) = como antes
  if (!/[?&](jago41|esp38)=0/.test(location.search)) {
    for (const k in FX.golpes) { const t = FX.golpes[k]; if (t && !t.fdbKH && (t.tatsu || t.giro || t.hk)) t.fdbKH = t.tatsu || t.giro || t.hk; }
  }
  // <<< t41/jago
  // >>> t42/control: ←↓→ + [B] (el especial nuevo de cada uno) usa el efecto del golpe del que saca los cuadros (el mismo dibujo);
  // si ese no tiene, el de su patada fuerte. Nada nuevo ni más grande. ?ctrl42=0 (o ?ctrl41=0, ?esp38=0) = como antes
  if (!/[?&](ctrl42|ctrl41|esp38)=0/.test(location.search)) {
    const SRC42 = { botota: "hkF", prof: "hacha", salomon: "remate", tutu: "hk", leo: "hk", popin: "upkick", carter: "hkF", huaso: "remate", christian: "mortal", candy: "hkF", dostor: "upkick", flaco: "hkF", otakin: "hk", rupertina: "remate", salfate: "upkick", rocha: "remate", pastelito: "hkF", ruperto: "hkF", ayuwoki: "hkF", blondon: "mortal", hermanos: "hk", paul: "hk", pascuero: "upkick", pascueroEnojado: "upkick", rating: "hkF" };
    for (const k in FX.golpes) { const t = FX.golpes[k]; if (t && !t.bdfKH && (t[SRC42[k]] || t.hk || t.hkF)) t.bdfKH = t[SRC42[k]] || t.hk || t.hkF; }
  }
  // <<< t42/control
  // >>> t43/ajustes: →↓← + [X] cuerpo a cuerpo (fdbX43) usa el efecto del golpe del que saca los cuadros. ?cc43=0 (o ?ctrl42=0) = como antes
  if (!/[?&](cc43|ctrl42|ctrl41|esp38)=0/.test(location.search)) {
    const SRC43 = { rupertina: "hp2", otakin: "jab2", huaso: "hp", candy: "hp2", dostor: "hp2", rating: "hp2", christian: "jab3", botota: "jab3", hermanos: "hp3", blondon: "jab2" };
    for (const k in SRC43) { const t = FX.golpes[k]; if (t && !t.fdbX43 && (t[SRC43[k]] || t.hp)) t.fdbX43 = t[SRC43[k]] || t.hp; }
  }
  // <<< t43/ajustes

  const ids = ["water/geyser", "water/splash", "pickups/power-star", "ui/heart-lost", "weather/cherry-blossoms", "scifi/scanner", "status/sleep", "pickups/potion", "pickups/heart-pickup", "spawn/poof", "arcane/magic-circle-cast", "arcane/star-fall", "arcane/mana-burst", "arcane/arcane-orb", "critters/bird", "nature/root-snare", "nature/boulder", "holy/feather-burst", "fire/flame-pillar", "explosions/big-explosion", "fire/meteor", "explosions/small-explosion", "explosions/firework-burst", "status/confused", "ui/confetti", "explosions/cartoon-pow", "pickups/collect-burst", "status/stunned", "weather/god-rays", "status/charmed", "ui/exclamation", "status/rage", "lightning/spark-arc", "lightning/lightning-strike", "nature/quake", "impacts/ground-slam", "nature/earth-spike", "explosions/dirt-explosion", "nature/leaf-storm", "impacts/blunt-hit", "ice/ice-shatter", "water/wave-crash"];
  for (const t of Object.values(FX.golpes)) for (const l of Object.values(t)) for (const s of [].concat(l)) ids.push(s.fx);
  FX.vivo.precargar([...new Set(ids)]);
})();
