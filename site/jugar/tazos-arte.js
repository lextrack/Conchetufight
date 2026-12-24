/* TAZOS 3.0 · ARTE (t35/tazos, 29-nov). Los ACABADOS de cada rareza y los DIBUJOS de los tazos que no llevan cara.
   Solo dibuja con el lienzo (Canvas 2D): no sabe nada del juego. Lo usan el álbum (game.js, bloque TAZOS 3.0) y la
   herramienta para imprimir (herramientas/tazos-imprimir.mjs), así el tazo impreso es IGUAL al del juego.

   ACABADOS (el anillo de afuera):
     dorado    LÁMINA DE ORO: oro cepillado en círculos, relieve en los bordes y un brillo que gira lento
     platino   PLATA / CROMO: bandas de cromo, cepillado fino y el mismo brillo lento (más frío)
     secreto   HOLOGRÁFICO: arcoíris suave que cambia de a poco con el tiempo, con el mouse y al inclinar el tazo
     regalo    PAPEL DE REGALO BRILLANTE: las rayas de siempre con una capa de brillo
   REGLA DURA (el creador cuida la vista): NADA de destellos ni parpadeos. Todo lo que se mueve GIRA alrededor del centro
   del tazo, siempre con la misma fuerza: así el brillo medio del tazo NO cambia de un cuadro a otro (lo mide
   pruebas/prueba-t35-tazos.mjs). El mouse solo empuja el giro, con un tope de velocidad (nunca un salto).

   DIBUJOS (TAZOS_ARTE.dibujos): uno por nombre. En el catálogo, el campo  dibujo: "copa"  elige cuál va al centro.
   Se dibujan en "unidades": el centro del tazo es (0, 0) y el círculo del centro mide 1 de radio. La cinta con el
   nombre ocupa de y = 0.5 a 0.82 y las chapitas van arriba en las esquinas: el dibujo vive más o menos en
   x de -0.72 a 0.72, y de -0.8 a 0.48.
   Para AGREGAR UN DIBUJO: escribe  dibujos.minombre = function (g, U) { ... }  copiando uno parecido (ver
   docs/agregar-tazos.md). U trae ayudas: U.trazo, U.lin, U.rad, U.brillo, U.texto, U.estrella, U.semilla... */
(function () {
  "use strict";
  const OSC = "#140b24";
  const TAU = Math.PI * 2;
  // números al azar CON SEMILLA: el cepillado y el confeti salen siempre iguales (el impreso = el del juego)
  function semilla(s) {
    s = s >>> 0 || 1;
    return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  }
  const disco = (g, r, f) => (g.beginPath(), g.arc(0, 0, r, 0, TAU), (g.fillStyle = f), g.fill());
  function paradas(gr, cols) {
    cols.forEach((c, i) => (Array.isArray(c) ? gr.addColorStop(c[0], c[1]) : gr.addColorStop(i / (cols.length - 1), c)));
    return gr;
  }
  // conic: si el navegador no lo tiene, un degradado lineal (se ve parecido y tampoco se mueve de golpe)
  function conico(g, a, r, cols) {
    const f = g.createConicGradient ? g.createConicGradient(a, 0, 0) : g.createLinearGradient(-r, -r, r, r);
    return paradas(f, cols);
  }

  /* =================== ACABADOS: el anillo quieto (se guarda dibujado) =================== */
  // cepillado: muchas circunferencias finas, unas claras y otras oscuras (como el metal pulido en círculos)
  function cepillado(g, r, claro, oscuro, fuerza, seed) {
    const R = semilla(seed),
      paso = Math.max(0.9, r / 210),
      w = Math.max(0.6, r / 300);
    g.save();
    g.lineWidth = w;
    for (let q = r * 0.55; q < r; q += paso) {
      const v = R();
      g.strokeStyle = v < 0.5 ? claro : oscuro;
      g.globalAlpha = fuerza * (0.25 + R() * 0.75);
      g.beginPath();
      g.arc(0, 0, q, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  // el reflejo quieto del metal cepillado: dos "alas" de luz opuestas (como un moño), del centro hacia afuera
  // lóbulos de luz (n alas opuestas, como un moño) en un degradado que da la vuelta
  function lobulosCols(col, alfa, n) {
    const C = [],
      w = (0.16 / n) * 2;
    for (let i = 0; i < n; i++) {
      const c = i / n;
      C.push([c, `rgba(${col},${alfa})`], [c + w, `rgba(${col},0)`], [c + 1 / n - w, `rgba(${col},0)`]);
    }
    C.push([1, `rgba(${col},${alfa})`]);
    return C;
  }
  // el reflejo quieto del metal cepillado: dos "alas" de luz opuestas (como un moño), del centro hacia afuera
  function alas(g, r, a, col, alfa, n = 2) {
    g.save();
    g.fillStyle = conico(g, a, r, lobulosCols(col, alfa, n));
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    g.restore();
  }
  const ACABADO = {
    dorado(g, r) {
      g.fillStyle = paradas(g.createLinearGradient(-r, -r, r, r), ["#fff3b0", "#f2c230", "#b8780a", "#ffe27a", "#c98a10", "#fff0a0", "#a86a06"]);
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
      alas(g, r, -Math.PI * 0.75, "255,248,210", 0.45);
      cepillado(g, r, "#fff7d0", "#7a4c00", 0.22, 7);
    },
    platino(g, r) {
      g.fillStyle = conico(g, -0.6, r, ["#f4f7ff", "#9aa6c4", "#ffffff", "#6d7896", "#e8eefc", "#aab4d0", "#ffffff", "#7d88a8", "#dfe6f7", "#f4f7ff"]);
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
      alas(g, r, -Math.PI * 0.25, "255,255,255", 0.35);
      cepillado(g, r, "#ffffff", "#4a5576", 0.2, 11);
    },
    secreto(g, r) {
      // holográfico quieto: arcoíris pastel (lo que se ve impreso) + las líneas finas de la lámina
      const C = [];
      for (let i = 0; i <= 12; i++) C.push(`hsl(${(i * 30 + 280) % 360},78%,74%)`);
      g.fillStyle = conico(g, 0.4, r, C);
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
      g.fillStyle = paradas(g.createRadialGradient(0, 0, r * 0.6, 0, 0, r), ["rgba(91,42,156,0.05)", "rgba(91,42,156,0.32)"]);
      g.fill();
      g.save();
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.clip();
      g.rotate(-0.5);
      g.lineWidth = Math.max(0.6, r / 260);
      const p = Math.max(2.2, r / 70);
      for (let x = -r; x < r; x += p) (g.strokeStyle = (x / p) % 2 ? "rgba(255,255,255,0.22)" : "rgba(60,20,110,0.10)"), g.beginPath(), g.moveTo(x, -r), g.lineTo(x, r), g.stroke();
      g.restore();
      alas(g, r, 0.9, "255,255,255", 0.3);
    },
    regalo(g, r) {
      g.save();
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.clip();
      g.rotate(Math.PI / 4);
      const P = r * 0.3;
      for (let x = -r * 1.6; x < r * 1.6; x += P)
        for (const [c, a, w] of [["#c23a3a", 0, 0.33], ["#f3e2bd", 0.33, 0.17], ["#2f8a4a", 0.5, 0.33], ["#f3e2bd", 0.83, 0.17]]) (g.fillStyle = c), g.fillRect(x + a * P, -r * 1.6, w * P + 0.5, r * 3.2);
      g.restore();
      // la capa de brillo del papel
      g.fillStyle = paradas(g.createLinearGradient(-r, -r, r, r), [[0, "rgba(255,255,255,0.42)"], [0.35, "rgba(255,255,255,0.08)"], [0.6, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.12)"]]);
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
    },
  };
  // RELIEVE: el borde levantado (luz arriba a la izquierda, sombra abajo a la derecha) en el canto y alrededor del centro,
  // y dos estrellitas en relieve a los lados del anillo (donde no hay letras). Se dibuja DESPUÉS del centro.
  function relieve(g, R, ri, rz) {
    if (!ACABADO[rz] || rz === "regalo") return;
    const luz = rz === "dorado" ? "255,246,200" : rz === "platino" ? "255,255,255" : "255,255,255",
      som = rz === "dorado" ? "90,52,0" : rz === "platino" ? "40,48,80" : "50,20,90";
    const bisel = (q, w, afuera) => {
      const gr = g.createLinearGradient(-q, -q, q, q);
      gr.addColorStop(0, `rgba(${afuera ? luz : som},0.85)`);
      gr.addColorStop(0.5, "rgba(0,0,0,0)");
      gr.addColorStop(1, `rgba(${afuera ? som : luz},0.85)`);
      g.lineWidth = w;
      g.strokeStyle = gr;
      g.beginPath();
      g.arc(0, 0, q, 0, TAU);
      g.stroke();
    };
    bisel(R * 0.925, R * 0.018, true); // el canto de afuera: sube
    bisel(ri + R * 0.03, R * 0.016, false); // alrededor del centro: baja (el centro queda hundido)
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * R * 0.865, 0);
      estrella(g, 0, 0, R * 0.04, R * 0.017, 5, -Math.PI / 2);
      g.fillStyle = `rgba(${som},0.55)`;
      g.save();
      g.translate(R * 0.004, R * 0.004);
      g.fill();
      g.restore();
      g.fillStyle = rz === "dorado" ? "#fff3b0" : rz === "platino" ? "#ffffff" : "#f6ecff";
      g.fill();
      g.restore();
    }
  }

  /* =================== BRILLO QUE SE MUEVE (en vivo, encima del tazo) ===================
     Todo GIRA alrededor del centro: el promedio de luz del tazo es el mismo en cada cuadro (sin destellos).
     fase = tiempo lento + lo que se inclina el tazo + el mouse (suavizado, con tope de velocidad). */
  const MOUSE = { x: 0.5, s: 0.5, t: 0 };
  try {
    window.addEventListener("pointermove", (e) => (MOUSE.x = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)))), { passive: true });
  } catch (e) {}
  function mouseSuave() {
    const ahora = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000,
      dt = Math.min(0.1, Math.max(0, ahora - (MOUSE.t || ahora)));
    MOUSE.t = ahora;
    const d = MOUSE.x - MOUSE.s,
      tope = 0.35 * dt; // como mucho un tercio de pantalla por segundo: el brillo nunca salta
    MOUSE.s += Math.max(-tope, Math.min(tope, d * Math.min(1, dt * 3)));
    return MOUSE.s;
  }
  function anilloClip(g, r0, r1) {
    g.beginPath();
    g.arc(0, 0, r1, 0, TAU);
    g.arc(0, 0, r0, 0, TAU, true);
    g.clip();
  }
  // g: el lienzo donde va el tazo (centro en 0,0), r: radio del tazo, t: segundos, inclina: ángulo del tazo (giro)
  function brillo(g, r, rz, t, inclina) {
    if (!ACABADO[rz]) return;
    const fase = t * 0.32 + Math.sin(inclina || 0) * 0.9 + (mouseSuave() - 0.5) * 2.2;
    const pinta = (r0, r1, fill) => {
      g.save();
      anilloClip(g, r0, r1);
      g.fillStyle = fill;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    };
    const lobulos = (col, a, n = 2) => conico(g, fase, r, lobulosCols(col, a, n));
    g.save();
    if (rz === "dorado") pinta(r * 0.79, r * 0.99, lobulos("255,244,196", 0.42)), pinta(0, r * 0.79, lobulos("255,236,170", 0.13));
    else if (rz === "platino") pinta(r * 0.79, r * 0.99, lobulos("255,255,255", 0.38, 3)), pinta(0, r * 0.79, lobulos("235,242,255", 0.1, 3));
    else if (rz === "secreto") {
      const C = [];
      for (let i = 0; i <= 12; i++) C.push(`hsla(${i * 30},90%,66%,1)`);
      g.globalAlpha = 0.34;
      pinta(r * 0.79, r * 0.99, conico(g, -fase * 1.4, r, C));
      g.globalAlpha = 0.1;
      pinta(0, r * 0.79, conico(g, -fase * 1.4, r, C));
      g.globalAlpha = 1;
      pinta(r * 0.79, r * 0.99, lobulos("255,255,255", 0.22));
    } else if (rz === "regalo") pinta(r * 0.79, r * 0.99, lobulos("255,255,255", 0.24));
    g.restore();
  }

  /* =================== AYUDAS PARA DIBUJAR (en unidades: radio del centro = 1) =================== */
  function estrella(g, x, y, R, r, n = 5, a0 = -Math.PI / 2) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + (i / (n * 2)) * TAU,
        q = i % 2 ? r : R;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath();
  }
  function hazU(g, k) {
    const U = {
      g,
      k,
      osc: OSC,
      semilla,
      estrella: (x, y, R, r, n, a0) => estrella(g, x, y, R, r, n, a0),
      // rellena el camino actual y le pone el contorno oscuro grueso (como todo el juego)
      trazo(fill, w = 0.045, col = OSC) {
        if (fill) (g.fillStyle = fill), g.fill();
        if (w) (g.lineWidth = w), (g.strokeStyle = col), (g.lineJoin = "round"), (g.lineCap = "round"), g.stroke();
      },
      lin: (x0, y0, x1, y1, cols) => paradas(g.createLinearGradient(x0, y0, x1, y1), cols),
      rad: (x, y, r0, r1, cols, x1, y1) => paradas(g.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1), cols),
      // el brillito blanco de los objetos (un óvalo suave)
      brillo(x, y, w, h, rot = -0.5, a = 0.75) {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.scale(1, h / w);
        g.fillStyle = paradas(g.createRadialGradient(0, 0, 0, 0, 0, w), [[0, `rgba(255,255,255,${a})`], [0.6, `rgba(255,255,255,${a * 0.5})`], [1, "rgba(255,255,255,0)"]]);
        g.beginPath();
        g.arc(0, 0, w, 0, TAU);
        g.fill();
        g.restore();
      },
      sombra(x, y, w, h, a = 0.35) {
        g.save();
        g.translate(x, y);
        g.scale(1, h / w);
        g.fillStyle = paradas(g.createRadialGradient(0, 0, 0, 0, 0, w), [[0, `rgba(10,6,24,${a})`], [1, "rgba(10,6,24,0)"]]);
        g.beginPath();
        g.arc(0, 0, w, 0, TAU);
        g.fill();
        g.restore();
      },
      // texto con contorno (letra 'Lilita One' del juego). size en unidades.
      texto(t, x, y, size, fill = "#ffffff", borde = OSC, rot = 0, bw = 0.22) {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.scale(1 / k, 1 / k);
        g.font = `${Math.round(size * k)}px 'Lilita One', sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        if (borde) (g.lineWidth = size * k * bw), (g.strokeStyle = borde), g.strokeText(t, 0, 0);
        g.fillStyle = fill;
        g.fillText(t, 0, 0);
        g.restore();
      },
      // líneas de velocidad (quietas)
      rayas(x0, y0, x1, y1, n, sep, col = "rgba(255,255,255,0.85)", w = 0.03) {
        g.save();
        g.lineCap = "round";
        for (let i = 0; i < n; i++) {
          const o = (i - (n - 1) / 2) * sep,
            l = 0.6 + ((i * 37) % 10) / 25;
          g.lineWidth = w + 0.03;
          g.strokeStyle = OSC;
          g.beginPath();
          g.moveTo(x0, y0 + o);
          g.lineTo(x0 + (x1 - x0) * l, y1 + o);
          g.stroke();
          g.lineWidth = w;
          g.strokeStyle = col;
          g.stroke();
        }
        g.restore();
      },
      // confeti quieto
      confeti(n, seed, zona = 0.75) {
        const R = semilla(seed),
          C = ["#ff3b4e", "#3ff0ff", "#B6F910", "#ffd23b", "#ff8fc8", "#b45bff"];
        for (let i = 0; i < n; i++) {
          const a = R() * TAU,
            d = 0.45 + R() * (zona - 0.45);
          g.save();
          g.translate(Math.cos(a) * d, Math.sin(a) * d * 0.9 - 0.12);
          g.rotate(R() * TAU);
          g.fillStyle = C[i % C.length];
          g.strokeStyle = OSC;
          g.lineWidth = 0.012;
          g.beginPath();
          g.rect(-0.035, -0.014, 0.07, 0.028);
          g.fill();
          g.stroke();
          g.restore();
        }
      },
      // laurel: hojas a los lados (lado = -1 izquierda, 1 derecha)
      laurel(lado, cx, cy, rad, col1, col2, n = 7) {
        for (let i = 0; i < n; i++) {
          const a = Math.PI / 2 + lado * (0.55 + i * 0.27),
            x = cx + Math.cos(a) * rad,
            y = cy + Math.sin(a) * rad;
          g.save();
          g.translate(x, y);
          g.rotate(a + (lado > 0 ? -Math.PI / 2 : Math.PI / 2) - lado * 0.5);
          g.beginPath();
          g.ellipse(0, 0, 0.055, 0.12, 0, 0, TAU);
          U.trazo(paradas(g.createLinearGradient(-0.05, -0.1, 0.05, 0.1), [col1, col2]), 0.022);
          g.restore();
        }
      },
    };
    return U;
  }

  /* =================== LOS DIBUJOS =================== */
  const dibujos = {};
  // ¡PERFECTO!: escudo sin un rasguño, con estrella y laurel
  dibujos.perfecto = function (g, U) {
    U.laurel(-1, 0, -0.1, 0.56, "#fff3b0", "#c8860a");
    U.laurel(1, 0, -0.1, 0.56, "#fff3b0", "#c8860a");
    const esc = (s) => {
      g.beginPath();
      g.moveTo(-0.42 * s, -0.55 * s - 0.08);
      g.quadraticCurveTo(0, -0.68 * s - 0.08, 0.42 * s, -0.55 * s - 0.08);
      g.quadraticCurveTo(0.48 * s, 0.05 * s - 0.08, 0, 0.5 * s - 0.08);
      g.quadraticCurveTo(-0.48 * s, 0.05 * s - 0.08, -0.42 * s, -0.55 * s - 0.08);
      g.closePath();
    };
    U.sombra(0, 0.44, 0.38, 0.06);
    esc(1);
    U.trazo(U.lin(-0.4, -0.6, 0.4, 0.4, ["#c9fbff", "#3ff0ff", "#0e7fa8"]), 0.055);
    esc(0.8);
    U.trazo(U.lin(0.3, -0.5, -0.3, 0.3, ["#e8feff", "#7ff6ff", "#25a9c9"]), 0.02, "rgba(20,11,36,0.6)");
    U.estrella(0, -0.16, 0.27, 0.12);
    U.trazo(U.lin(0, -0.43, 0, 0.1, ["#ffffff", "#fff3b0"]), 0.04);
    U.texto("100%", 0, 0.17, 0.15, "#ffffff", "#0e3f5e");
    U.brillo(-0.2, -0.42, 0.12, 0.05, -0.3, 0.9);
  };
  // SUPERVIVIENTE: corazón parchado, con el electro que sigue latiendo
  dibujos.superviviente = function (g, U) {
    g.save();
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(-0.75, -0.02);
    [[-0.38, -0.02], [-0.3, -0.2], [-0.22, 0.14], [-0.14, -0.02], [0.14, -0.02], [0.22, -0.32], [0.3, 0.2], [0.38, -0.02], [0.75, -0.02]].forEach(([x, y]) => g.lineTo(x, y));
    g.lineWidth = 0.075;
    g.strokeStyle = OSC;
    g.stroke();
    g.lineWidth = 0.035;
    g.strokeStyle = "#B6F910";
    g.stroke();
    g.restore();
    const cor = (s, dy) => {
      g.beginPath();
      g.moveTo(0, 0.42 * s + dy);
      g.bezierCurveTo(-0.62 * s, 0 + dy, -0.46 * s, -0.5 * s + dy, 0, -0.24 * s + dy);
      g.bezierCurveTo(0.46 * s, -0.5 * s + dy, 0.62 * s, 0 + dy, 0, 0.42 * s + dy);
      g.closePath();
    };
    U.sombra(0, 0.42, 0.32, 0.05);
    cor(1, -0.12);
    U.trazo(U.rad(-0.12, -0.3, 0.02, 0.6, ["#ff9aa6", "#ff3b4e", "#a3101f"]), 0.055);
    // las curitas en cruz
    for (const a of [-0.65, 0.65]) {
      g.save();
      g.translate(0.08, -0.16);
      g.rotate(a);
      g.beginPath();
      g.roundRect ? g.roundRect(-0.3, -0.075, 0.6, 0.15, 0.07) : g.rect(-0.3, -0.075, 0.6, 0.15);
      U.trazo("#f6d3a8", 0.03);
      g.beginPath();
      g.rect(-0.08, -0.06, 0.16, 0.12);
      U.trazo("#e7b884", 0.015, "rgba(20,11,36,0.4)");
      g.fillStyle = "rgba(120,70,30,0.5)";
      for (const [x, y] of [[-0.2, -0.03], [-0.16, 0.03], [0.16, -0.03], [0.2, 0.03]]) g.beginPath(), g.arc(x, y, 0.012, 0, TAU), g.fill();
      g.restore();
    }
    U.brillo(-0.2, -0.36, 0.1, 0.05, -0.6, 0.85);
    g.beginPath();
    g.arc(0.38, 0.22, 0.13, 0, TAU);
    U.trazo("#ffd23b", 0.035);
    U.texto("×5", 0.38, 0.225, 0.13, "#140b24", null);
  };
  // CAMPEÓN: la copa de oro sobre su base, con confeti
  dibujos.copa = function (g, U) {
    U.confeti(16, 50);
    U.sombra(0, 0.45, 0.4, 0.06);
    // base
    g.beginPath();
    g.rect(-0.3, 0.26, 0.6, 0.18);
    U.trazo(U.lin(0, 0.26, 0, 0.44, ["#7a3f1c", "#4a2410"]), 0.04);
    g.beginPath();
    g.rect(-0.2, 0.18, 0.4, 0.1);
    U.trazo(U.lin(0, 0.18, 0, 0.28, ["#8a4a22", "#5a2c12"]), 0.035);
    g.beginPath();
    g.rect(-0.13, 0.3, 0.26, 0.1);
    U.trazo(U.lin(-0.13, 0, 0.13, 0, ["#c8860a", "#fff3b0", "#c8860a"]), 0.02);
    U.texto("1°", 0, 0.352, 0.09, "#5a3a00", null);
    // asas
    g.lineCap = "round";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(s * 0.36, -0.36, 0.15, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : (Math.PI * 3) / 2, s < 0);
      g.lineWidth = 0.11;
      g.strokeStyle = OSC;
      g.stroke();
      g.lineWidth = 0.055;
      g.strokeStyle = "#e8a915";
      g.stroke();
    }
    // pie
    g.beginPath();
    g.moveTo(-0.06, -0.02);
    g.lineTo(0.06, -0.02);
    g.lineTo(0.09, 0.19);
    g.lineTo(-0.09, 0.19);
    g.closePath();
    U.trazo(U.lin(-0.09, 0, 0.09, 0, ["#a86a06", "#ffe27a", "#a86a06"]), 0.035);
    // la copa
    g.beginPath();
    g.moveTo(-0.38, -0.58);
    g.lineTo(0.38, -0.58);
    g.bezierCurveTo(0.38, -0.2, 0.2, -0.02, 0, -0.02);
    g.bezierCurveTo(-0.2, -0.02, -0.38, -0.2, -0.38, -0.58);
    g.closePath();
    U.trazo(U.lin(-0.38, 0, 0.38, 0, ["#a86a06", "#ffd23b", "#fff6c4", "#ffd23b", "#b8780a"]), 0.055);
    g.beginPath();
    g.ellipse(0, -0.58, 0.38, 0.07, 0, 0, TAU);
    U.trazo(U.lin(-0.38, 0, 0.38, 0, ["#7a4c00", "#c8860a", "#7a4c00"]), 0.04);
    U.estrella(0, -0.32, 0.13, 0.055);
    U.trazo("#fff3b0", 0.025, "#8a5a00");
    U.brillo(-0.2, -0.36, 0.05, 0.16, 0.15, 0.9);
  };
  // COMBO 10: una explosión de cómic con el 10 y el guante que llega
  dibujos.combo10 = function (g, U) {
    U.rayas(-0.95, -0.05, -0.4, -0.05, 5, 0.1);
    U.estrella(0.05, -0.15, 0.62, 0.42, 14, -0.2);
    U.trazo(U.rad(0.05, -0.15, 0.05, 0.62, ["#fff6c4", "#ffd23b", "#ff8a1f"]), 0.05);
    U.estrella(0.05, -0.15, 0.44, 0.32, 14, 0);
    U.trazo("rgba(255,59,78,0.9)", 0.025);
    U.texto("10", 0.08, -0.2, 0.52, "#ffffff", OSC, -0.12, 0.2);
    U.texto("¡GOLPES!", 0.1, 0.2, 0.16, "#ffd23b", OSC, -0.12);
    // el guante (de lado, llega desde la izquierda)
    g.save();
    g.translate(-0.5, 0.12);
    g.rotate(-0.15);
    g.beginPath();
    g.roundRect ? g.roundRect(-0.28, -0.08, 0.14, 0.2, 0.03) : g.rect(-0.28, -0.08, 0.14, 0.2);
    U.trazo("#f3f3f3", 0.035);
    g.beginPath();
    g.ellipse(0, 0, 0.18, 0.15, 0, 0, TAU);
    U.trazo(U.rad(-0.05, -0.06, 0.01, 0.2, ["#ff8a8a", "#e8232f", "#8a0a12"]), 0.045);
    g.beginPath();
    g.ellipse(0.02, 0.06, 0.1, 0.06, 0.3, 0, TAU);
    U.trazo("#c41a25", 0.025);
    U.brillo(-0.04, -0.08, 0.07, 0.03, -0.2, 0.9);
    g.restore();
  };
  // AL FILO: el corazón trizado y la barra de vida con un pelito
  dibujos.alfilo = function (g, U) {
    const cor = () => {
      g.beginPath();
      g.moveTo(0, 0.12);
      g.bezierCurveTo(-0.48, -0.18, -0.36, -0.62, 0, -0.42);
      g.bezierCurveTo(0.36, -0.62, 0.48, -0.18, 0, 0.12);
      g.closePath();
    };
    cor();
    U.trazo(U.rad(-0.1, -0.4, 0.02, 0.5, ["#ff9aa6", "#ff3b4e", "#8a0a12"]), 0.05);
    g.beginPath();
    g.moveTo(0, -0.42);
    [[-0.06, -0.3], [0.05, -0.2], [-0.04, -0.08], [0.02, 0.06]].forEach(([x, y]) => g.lineTo(x, y));
    g.lineWidth = 0.03;
    g.strokeStyle = OSC;
    g.stroke();
    U.brillo(-0.18, -0.38, 0.08, 0.04, -0.6, 0.85);
    // la gota de sudor
    g.beginPath();
    g.moveTo(0.42, -0.5);
    g.quadraticCurveTo(0.52, -0.36, 0.47, -0.3);
    g.arc(0.42, -0.32, 0.055, 0.3, Math.PI - 0.1);
    g.quadraticCurveTo(0.35, -0.38, 0.42, -0.5);
    U.trazo("#9fe3ff", 0.025);
    // la barra
    g.beginPath();
    g.roundRect ? g.roundRect(-0.62, 0.2, 1.24, 0.2, 0.06) : g.rect(-0.62, 0.2, 1.24, 0.2);
    U.trazo("#2a1a40", 0.045);
    g.beginPath();
    g.rect(-0.56, 0.25, 1.12, 0.1);
    g.fillStyle = "#4a3a64";
    g.fill();
    g.beginPath();
    g.rect(-0.56, 0.25, 0.075, 0.1);
    U.trazo(U.lin(0, 0.25, 0, 0.35, ["#ff9aa6", "#ff3b4e"]), 0);
    U.texto("5%", 0.32, 0.3, 0.13, "#ff3b4e", OSC);
  };
  // DADA VUELTA: el marcador 0-1 que se da vuelta a 2-1
  dibujos.vuelta = function (g, U) {
    const carton = (x, y, rot, s, txt, f1, f2, col) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.beginPath();
      g.roundRect ? g.roundRect(-0.3 * s, -0.2 * s, 0.6 * s, 0.4 * s, 0.06 * s) : g.rect(-0.3 * s, -0.2 * s, 0.6 * s, 0.4 * s);
      U.trazo(U.lin(0, -0.2 * s, 0, 0.2 * s, [f1, f2]), 0.045);
      g.beginPath();
      g.moveTo(-0.3 * s, 0);
      g.lineTo(0.3 * s, 0);
      g.lineWidth = 0.015;
      g.strokeStyle = "rgba(20,11,36,0.5)";
      g.stroke();
      U.texto(txt, 0, 0.01 * s, 0.24 * s, col, OSC);
      g.restore();
    };
    carton(-0.32, -0.38, -0.2, 0.8, "0-1", "#8a8aa0", "#5a5a72", "#d8d8e8");
    carton(0.24, 0.12, 0.12, 1.15, "2-1", "#7dffcf", "#1f9a72", "#ffffff");
    // la flecha que da la vuelta
    g.save();
    g.lineCap = "round";
    g.beginPath();
    g.arc(0.1, -0.3, 0.36, Math.PI * 1.15, Math.PI * 0.2);
    g.lineWidth = 0.13;
    g.strokeStyle = OSC;
    g.stroke();
    g.lineWidth = 0.07;
    g.strokeStyle = "#ffd23b";
    g.stroke();
    const ax = 0.1 + Math.cos(Math.PI * 0.2) * 0.36,
      ay = -0.3 + Math.sin(Math.PI * 0.2) * 0.36;
    g.translate(ax, ay);
    g.rotate(Math.PI * 0.2 + Math.PI / 2);
    g.beginPath();
    g.moveTo(-0.13, -0.04);
    g.lineTo(0.13, -0.04);
    g.lineTo(0, 0.14);
    g.closePath();
    U.trazo("#ffd23b", 0.035);
    g.restore();
  };
  // RELÁMPAGO: el cronómetro en 10 y el rayo que pasa por delante
  dibujos.rayo = function (g, U) {
    U.rayas(0.4, -0.5, 0.95, -0.5, 3, 0.12);
    g.beginPath();
    g.rect(-0.06, -0.72, 0.12, 0.1);
    U.trazo("#c9c9d6", 0.03);
    g.beginPath();
    g.arc(0, -0.72, 0.08, Math.PI, 0);
    U.trazo("#ff3b4e", 0.03);
    g.beginPath();
    g.arc(0, -0.2, 0.44, 0, TAU);
    U.trazo(U.lin(-0.44, -0.6, 0.44, 0.2, ["#ffffff", "#c9d4ea", "#7d88a8"]), 0.055);
    g.beginPath();
    g.arc(0, -0.2, 0.36, 0, TAU);
    U.trazo("#fbfbff", 0.025);
    g.beginPath();
    g.moveTo(0, -0.2);
    g.arc(0, -0.2, 0.36, -Math.PI / 2, -Math.PI / 2 + TAU * (10 / 60));
    g.closePath();
    g.fillStyle = "rgba(255,59,78,0.55)";
    g.fill();
    g.strokeStyle = OSC;
    g.lineWidth = 0.015;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.3, -0.2 + Math.sin(a) * 0.3);
      g.lineTo(Math.cos(a) * 0.35, -0.2 + Math.sin(a) * 0.35);
      g.stroke();
    }
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, -0.2);
    const ah = -Math.PI / 2 + TAU * (10 / 60);
    g.lineTo(Math.cos(ah) * 0.28, -0.2 + Math.sin(ah) * 0.28);
    g.lineWidth = 0.04;
    g.stroke();
    g.beginPath();
    g.arc(0, -0.2, 0.04, 0, TAU);
    U.trazo(OSC, 0);
    U.texto("10", -0.17, -0.06, 0.13, "#ff3b4e", null);
    U.brillo(-0.2, -0.42, 0.12, 0.05, -0.6, 0.8);
    // el rayo
    g.beginPath();
    [[0.12, -0.62], [-0.3, -0.04], [-0.02, -0.06], [-0.2, 0.42], [0.34, -0.2], [0.06, -0.18], [0.22, -0.62]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    U.trazo(U.lin(0, -0.62, 0, 0.42, ["#fffbe0", "#ffe14a", "#ff8a1f"]), 0.05);
  };
  // EL ESPEJO: un espejo de marco dorado: YO a un lado, YO al revés al otro
  dibujos.espejo = function (g, U) {
    g.beginPath();
    g.ellipse(0, -0.14, 0.5, 0.62, 0, 0, TAU);
    U.trazo(U.lin(-0.5, -0.7, 0.5, 0.5, ["#fff3b0", "#c79bff", "#5b2a9c", "#e0c8ff"]), 0.055);
    g.beginPath();
    g.ellipse(0, -0.14, 0.4, 0.52, 0, 0, TAU);
    U.trazo(U.lin(-0.4, -0.6, 0.4, 0.4, ["#f4ecff", "#b9a4e8", "#6a4fa8"]), 0.03);
    g.save();
    g.beginPath();
    g.ellipse(0, -0.14, 0.4, 0.52, 0, 0, TAU);
    g.clip();
    g.fillStyle = "rgba(255,255,255,0.35)";
    for (const [x, w] of [[-0.3, 0.12], [-0.1, 0.05]]) g.save(), g.rotate(0.5), g.fillRect(x, -1, w, 2), g.restore();
    g.beginPath();
    g.moveTo(0, -0.7);
    g.lineTo(0, 0.4);
    g.lineWidth = 0.02;
    g.strokeStyle = "rgba(20,11,36,0.45)";
    g.setLineDash([0.05, 0.04]);
    g.stroke();
    g.restore();
    U.texto("YO", -0.19, -0.16, 0.22, "#ff8a1f", OSC);
    g.save();
    g.scale(-1, 1);
    U.texto("YO", -0.19, -0.16, 0.22, "#3ff0ff", OSC);
    g.restore();
    g.beginPath();
    g.arc(0, 0.2, 0.11, 0, TAU);
    U.trazo("#ffd23b", 0.035);
    U.texto("VS", 0, 0.205, 0.1, "#140b24", null);
    U.estrella(0, -0.82, 0.09, 0.04);
    U.trazo("#fff3b0", 0.025);
  };
  // LA ZAPATILLA CON LUCES (luces FIJAS, de colores, nada de parpadeo)
  dibujos.zapatilla = function (g, U) {
    U.rayas(-0.95, -0.1, -0.55, -0.1, 4, 0.1);
    U.sombra(0, 0.32, 0.6, 0.06);
    g.save();
    g.rotate(-0.12);
    // suela
    g.beginPath();
    g.moveTo(-0.62, 0.08);
    g.lineTo(0.6, 0.08);
    g.quadraticCurveTo(0.74, 0.1, 0.7, 0.24);
    g.lineTo(-0.6, 0.24);
    g.quadraticCurveTo(-0.7, 0.16, -0.62, 0.08);
    U.trazo(U.lin(0, 0.08, 0, 0.24, ["#ffffff", "#d8d8e8"]), 0.045);
    const L = ["#ff3b4e", "#ffd23b", "#3ff0ff", "#B6F910", "#ff8fc8", "#ffd23b", "#3ff0ff"];
    L.forEach((c, i) => {
      g.beginPath();
      g.arc(-0.48 + i * 0.17, 0.165, 0.035, 0, TAU);
      U.trazo(c, 0.015);
    });
    // la parte de arriba
    g.beginPath();
    g.moveTo(-0.6, 0.08);
    g.quadraticCurveTo(-0.64, -0.3, -0.5, -0.38);
    g.lineTo(-0.2, -0.38);
    g.quadraticCurveTo(-0.1, -0.2, 0.1, -0.14);
    g.quadraticCurveTo(0.5, -0.08, 0.62, 0.08);
    g.closePath();
    U.trazo(U.lin(0, -0.38, 0, 0.08, ["#d8ff7a", "#B6F910", "#5a9a00"]), 0.05);
    g.beginPath();
    g.moveTo(0.2, -0.12);
    g.quadraticCurveTo(0.52, -0.06, 0.62, 0.08);
    g.lineTo(0.22, 0.08);
    g.closePath();
    U.trazo("#ffffff", 0.03);
    g.beginPath();
    g.moveTo(-0.55, -0.05);
    g.quadraticCurveTo(-0.2, -0.1, 0.0, 0.05);
    g.lineWidth = 0.06;
    g.strokeStyle = "#470087";
    g.stroke();
    // cordones
    g.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(-0.22 + i * 0.09, -0.34 + i * 0.05);
      g.lineTo(-0.12 + i * 0.09, -0.28 + i * 0.05);
      g.lineWidth = 0.05;
      g.strokeStyle = OSC;
      g.stroke();
      g.lineWidth = 0.025;
      g.strokeStyle = "#ffffff";
      g.stroke();
    }
    U.brillo(-0.42, -0.26, 0.08, 0.035, -0.2, 0.8);
    g.restore();
  };
  // EL HUEVO GIGANTE (le cayó del cielo)
  dibujos.huevo = function (g, U) {
    U.rayas(-0.3, -0.95, -0.3, -0.7, 1, 0, "rgba(255,255,255,0.7)");
    for (const x of [-0.3, 0, 0.3]) {
      g.beginPath();
      g.moveTo(x, -0.9);
      g.lineTo(x * 0.6, -0.7);
      g.lineWidth = 0.035;
      g.strokeStyle = "rgba(255,255,255,0.7)";
      g.lineCap = "round";
      g.stroke();
    }
    U.sombra(0, 0.4, 0.42, 0.07, 0.45);
    g.beginPath();
    g.moveTo(0, -0.66);
    g.bezierCurveTo(0.34, -0.66, 0.46, -0.06, 0.4, 0.14);
    g.bezierCurveTo(0.33, 0.38, -0.33, 0.38, -0.4, 0.14);
    g.bezierCurveTo(-0.46, -0.06, -0.34, -0.66, 0, -0.66);
    g.closePath();
    U.trazo(U.rad(-0.12, -0.32, 0.03, 0.6, ["#ffffff", "#fff3dc", "#e6cfa2"]), 0.055);
    const R = semilla(9);
    g.fillStyle = "rgba(170,120,60,0.55)";
    for (let i = 0; i < 18; i++) {
      const x = (R() - 0.5) * 0.6,
        y = -0.5 + R() * 0.8;
      if (x * x / 0.13 + (y + 0.15) ** 2 / 0.25 < 1) g.beginPath(), g.ellipse(x, y, 0.025 + R() * 0.02, 0.018, R() * 3, 0, TAU), g.fill();
    }
    g.beginPath();
    [[-0.32, -0.28], [-0.2, -0.2], [-0.12, -0.32], [0.0, -0.18], [0.1, -0.3], [0.2, -0.2], [0.3, -0.3]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = 0.03;
    g.strokeStyle = OSC;
    g.lineJoin = "round";
    g.stroke();
    U.brillo(-0.16, -0.42, 0.1, 0.05, -0.8, 0.95);
    // una pluma de Guru
    g.save();
    g.translate(0.5, -0.3);
    g.rotate(0.5);
    g.beginPath();
    g.ellipse(0, 0, 0.05, 0.16, 0, 0, TAU);
    U.trazo("#ffb21e", 0.02);
    g.beginPath();
    g.moveTo(0, -0.16);
    g.lineTo(0, 0.2);
    g.lineWidth = 0.012;
    g.stroke();
    g.restore();
  };
  // LA SARTÉN DE TUTU (suena a rima)
  dibujos.sarten = function (g, U) {
    g.save();
    g.rotate(-0.5);
    g.beginPath();
    g.roundRect ? g.roundRect(0.36, -0.06, 0.52, 0.12, 0.05) : g.rect(0.36, -0.06, 0.52, 0.12);
    U.trazo(U.lin(0, -0.06, 0, 0.06, ["#a0623a", "#5a3018"]), 0.04);
    g.beginPath();
    g.arc(0, 0, 0.44, 0, TAU);
    U.trazo(U.lin(-0.44, -0.44, 0.44, 0.44, ["#e8eefc", "#7d88a8", "#3a3f58"]), 0.055);
    g.beginPath();
    g.arc(0, 0, 0.35, 0, TAU);
    U.trazo(U.rad(-0.1, -0.1, 0.02, 0.4, ["#5a5f78", "#2a2d40", "#16182a"]), 0.025);
    // un huevo frito adentro
    g.beginPath();
    g.ellipse(0.02, 0.02, 0.2, 0.16, 0.4, 0, TAU);
    U.trazo("#ffffff", 0.02);
    g.beginPath();
    g.arc(0.04, 0.0, 0.07, 0, TAU);
    U.trazo(U.rad(0.02, -0.02, 0.01, 0.07, ["#fff6c4", "#ffb21e"]), 0.018);
    U.brillo(-0.2, -0.22, 0.12, 0.04, 0.8, 0.5);
    g.restore();
    // notas musicales
    const nota = (x, y, s) => {
      g.beginPath();
      g.ellipse(x, y, 0.06 * s, 0.045 * s, -0.4, 0, TAU);
      U.trazo("#ffd23b", 0.022);
      g.beginPath();
      g.moveTo(x + 0.05 * s, y - 0.01);
      g.lineTo(x + 0.05 * s, y - 0.22 * s);
      g.quadraticCurveTo(x + 0.14 * s, y - 0.16 * s, x + 0.12 * s, y - 0.08 * s);
      g.lineWidth = 0.025;
      g.strokeStyle = OSC;
      g.stroke();
    };
    nota(-0.52, -0.42, 1.1);
    nota(0.44, -0.6, 0.9);
    U.texto("¡CLANG!", 0.36, 0.28, 0.14, "#ffffff", OSC, -0.15);
  };
  // LA CARTERA DE PATY (pesa más de lo que parece)
  dibujos.cartera = function (g, U) {
    U.sombra(0, 0.38, 0.5, 0.06);
    g.beginPath();
    g.arc(0, -0.28, 0.3, Math.PI * 1.05, Math.PI * 1.95);
    g.lineWidth = 0.11;
    g.strokeStyle = OSC;
    g.stroke();
    g.lineWidth = 0.06;
    g.strokeStyle = "#c2306e";
    g.stroke();
    g.beginPath();
    g.moveTo(-0.5, -0.22);
    g.lineTo(0.5, -0.22);
    g.lineTo(0.42, 0.34);
    g.quadraticCurveTo(0, 0.4, -0.42, 0.34);
    g.closePath();
    U.trazo(U.lin(-0.5, -0.2, 0.5, 0.35, ["#ffc6e2", "#ff8fc8", "#c2306e"]), 0.055);
    g.beginPath();
    g.moveTo(-0.44, 0.27);
    g.quadraticCurveTo(0, 0.33, 0.44, 0.27);
    g.setLineDash([0.04, 0.03]);
    g.lineWidth = 0.015;
    g.strokeStyle = "#fff0f7";
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(-0.5, -0.22);
    g.lineTo(0.5, -0.22);
    g.lineTo(0.44, 0.02);
    g.quadraticCurveTo(0, 0.14, -0.44, 0.02);
    g.closePath();
    U.trazo(U.lin(0, -0.22, 0, 0.1, ["#ff8fc8", "#d8459a"]), 0.045);
    g.beginPath();
    g.roundRect ? g.roundRect(-0.08, 0.0, 0.16, 0.12, 0.03) : g.rect(-0.08, 0, 0.16, 0.12);
    U.trazo(U.lin(-0.08, 0, 0.08, 0, ["#c8860a", "#fff3b0", "#c8860a"]), 0.028);
    U.brillo(-0.3, -0.12, 0.1, 0.035, -0.1, 0.7);
    // el corazoncito colgando
    g.beginPath();
    g.moveTo(0.36, -0.2);
    g.lineTo(0.38, -0.02);
    g.lineWidth = 0.014;
    g.strokeStyle = "#c8860a";
    g.stroke();
    g.beginPath();
    g.moveTo(0.38, 0.12);
    g.bezierCurveTo(0.28, 0.04, 0.32, -0.04, 0.38, 0.0);
    g.bezierCurveTo(0.44, -0.04, 0.48, 0.04, 0.38, 0.12);
    U.trazo("#ff3b4e", 0.018);
  };
  // EL SOMBRERO BUMERÁN (siempre vuelve)
  dibujos.sombrero = function (g, U) {
    g.save();
    g.lineCap = "round";
    g.setLineDash([0.08, 0.06]);
    g.beginPath();
    g.ellipse(0, -0.12, 0.66, 0.5, -0.2, Math.PI * 0.1, Math.PI * 1.75);
    g.lineWidth = 0.07;
    g.strokeStyle = OSC;
    g.stroke();
    g.lineWidth = 0.035;
    g.strokeStyle = "#ffd23b";
    g.stroke();
    g.setLineDash([]);
    g.restore();
    g.save();
    g.translate(0, -0.12);
    g.rotate(-0.2);
    const a = Math.PI * 1.75; // la punta de la flecha, al final del camino, mirando hacia donde sigue
    g.translate(Math.cos(a) * 0.66, Math.sin(a) * 0.5);
    g.rotate(Math.atan2(Math.cos(a) * 0.5, -Math.sin(a) * 0.66) - Math.PI / 2);
    g.beginPath();
    g.moveTo(-0.1, -0.04);
    g.lineTo(0.1, -0.04);
    g.lineTo(0, 0.12);
    g.closePath();
    U.trazo("#ffd23b", 0.03);
    g.restore();
    U.sombra(0, 0.3, 0.5, 0.05);
    g.save();
    g.rotate(-0.12);
    g.beginPath();
    g.ellipse(0, 0.12, 0.6, 0.14, 0, 0, TAU);
    U.trazo(U.lin(0, 0, 0, 0.26, ["#4a4a5a", "#1a1a24"]), 0.05);
    g.beginPath();
    g.moveTo(-0.34, 0.12);
    g.bezierCurveTo(-0.38, -0.3, -0.26, -0.46, -0.08, -0.4);
    g.quadraticCurveTo(0, -0.32, 0.08, -0.4);
    g.bezierCurveTo(0.26, -0.46, 0.38, -0.3, 0.34, 0.12);
    g.quadraticCurveTo(0, 0.2, -0.34, 0.12);
    g.closePath();
    U.trazo(U.lin(-0.34, 0, 0.34, 0, ["#3a3a4a", "#5a5a6e", "#22222e"]), 0.05);
    g.beginPath();
    g.moveTo(-0.35, -0.02);
    g.quadraticCurveTo(0, 0.04, 0.35, -0.02);
    g.lineTo(0.345, 0.1);
    g.quadraticCurveTo(0, 0.17, -0.345, 0.1);
    g.closePath();
    U.trazo("#ffffff", 0.03);
    U.brillo(-0.2, -0.22, 0.06, 0.14, 0.1, 0.45);
    g.restore();
  };
  // t40/comunidad: EL GUANTE DE LENTEJUELAS (el especial de Maikel Pérez Jackson desde t40/variedad: lo tira derecho,
  // girando, y siempre vuelve a su mano). Guante blanco con el puño de lentejuelas plateadas. TODO QUIETO: las
  // lentejuelas son puntitos fijos y las estrellitas no se prenden ni se apagan (el brillo lo pone el acabado).
  dibujos.guante = function (g, U) {
    const RR = (x, y, w, h, r) => (g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h));
    U.rayas(-0.98, 0.12, -0.5, 0.12, 4, 0.1); // va volando derecho
    // la vuelta del giro (dos arcos quietos alrededor del guante)
    g.save();
    g.lineCap = "round";
    for (const [a0, a1] of [[Math.PI * 0.95, Math.PI * 1.35], [Math.PI * 1.95, Math.PI * 2.35]]) {
      g.beginPath();
      g.ellipse(0.02, -0.12, 0.66, 0.56, -0.35, a0, a1);
      g.lineWidth = 0.075;
      g.strokeStyle = OSC;
      g.stroke();
      g.lineWidth = 0.035;
      g.strokeStyle = "#ffd23b";
      g.stroke();
    }
    g.restore();
    U.sombra(0.02, 0.36, 0.42, 0.05);
    g.save();
    g.translate(0.02, -0.06);
    g.rotate(0.42); // un poco chueco, como girando en el aire
    const BL = (y0, y1) => U.lin(-0.3, y0, 0.3, y1, ["#ffffff", "#f1eff8", "#c9c6dc"]);
    // el pulgar (atrás, a la izquierda)
    g.save();
    g.translate(-0.26, 0.02);
    g.rotate(-0.75);
    g.beginPath();
    RR(-0.075, -0.24, 0.15, 0.3, 0.075);
    U.trazo(BL(-0.24, 0.06), 0.045);
    g.restore();
    // los 4 dedos
    const D = [[-0.19, -0.5, 0.34], [-0.065, -0.58, 0.42], [0.065, -0.56, 0.4], [0.185, -0.46, 0.32]];
    for (const [x, y, h] of D) {
      g.beginPath();
      RR(x - 0.062, y, 0.124, h + 0.12, 0.062);
      U.trazo(BL(y, y + h), 0.045);
    }
    // la palma
    g.beginPath();
    RR(-0.26, -0.2, 0.52, 0.44, 0.13);
    U.trazo(BL(-0.2, 0.24), 0.045);
    // las costuras del dorso (tres rayitas, como el guante de verdad)
    g.lineCap = "round";
    for (const x of [-0.1, 0.0, 0.1]) {
      g.beginPath();
      g.moveTo(x, -0.14);
      g.lineTo(x * 0.8, 0.08);
      g.lineWidth = 0.022;
      g.strokeStyle = "#b9b5d0";
      g.stroke();
    }
    // el puño de lentejuelas
    g.beginPath();
    RR(-0.25, 0.2, 0.5, 0.2, 0.05);
    U.trazo(U.lin(0, 0.2, 0, 0.4, ["#e8e8f2", "#9a9ab4", "#5a5a74"]), 0.045);
    g.save();
    g.beginPath();
    RR(-0.23, 0.215, 0.46, 0.17, 0.04);
    g.clip();
    const C = ["#ffffff", "#c9d6ff", "#e6d2ff", "#fff3c4"];
    for (let f = 0; f < 3; f++)
      for (let i = 0; i < 9; i++) {
        const x = -0.22 + i * 0.055 + (f % 2) * 0.027,
          y = 0.24 + f * 0.055;
        g.beginPath();
        g.arc(x, y, 0.026, 0, Math.PI * 2);
        g.fillStyle = C[(i + f * 2) % C.length];
        g.fill();
        g.lineWidth = 0.008;
        g.strokeStyle = "#5a5a74";
        g.stroke();
      }
    g.restore();
    U.brillo(-0.13, -0.32, 0.05, 0.11, 0.1, 0.6);
    g.restore();
    // estrellitas quietas (las lentejuelas que saltan)
    U.estrella(0.56, -0.5, 0.075, 0.032);
    U.trazo("#fff3b0", 0.02);
    U.estrella(-0.5, -0.42, 0.06, 0.026);
    U.trazo("#ffffff", 0.02);
    U.estrella(0.5, 0.18, 0.05, 0.022);
    U.trazo("#e6d2ff", 0.018);
  };
  // EL REGALITO (puede ser un juguete... o carbón)
  dibujos.regalo = function (g, U) {
    U.confeti(8, 21, 0.7);
    U.sombra(0, 0.42, 0.45, 0.06);
    g.beginPath();
    g.rect(-0.38, -0.2, 0.76, 0.6);
    U.trazo(U.lin(-0.38, 0, 0.38, 0, ["#ff6a78", "#ff3b4e", "#a3101f"]), 0.05);
    g.beginPath();
    g.rect(-0.08, -0.2, 0.16, 0.6);
    U.trazo(U.lin(-0.08, 0, 0.08, 0, ["#ffe27a", "#fff6c4", "#e8a915"]), 0.03);
    g.beginPath();
    g.rect(-0.45, -0.36, 0.9, 0.18);
    U.trazo(U.lin(0, -0.36, 0, -0.18, ["#ff7a88", "#d8232f"]), 0.05);
    g.beginPath();
    g.rect(-0.09, -0.36, 0.18, 0.18);
    U.trazo(U.lin(-0.09, 0, 0.09, 0, ["#ffe27a", "#fff6c4", "#e8a915"]), 0.03);
    // el moño
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, -0.38);
      g.bezierCurveTo(s * 0.12, -0.66, s * 0.4, -0.6, s * 0.28, -0.42);
      g.quadraticCurveTo(s * 0.16, -0.36, 0, -0.38);
      U.trazo(U.lin(0, -0.6, 0, -0.36, ["#fff6c4", "#ffd23b", "#c8860a"]), 0.035);
    }
    g.beginPath();
    g.arc(0, -0.39, 0.06, 0, TAU);
    U.trazo("#ffd23b", 0.03);
    U.brillo(-0.26, -0.06, 0.05, 0.16, 0, 0.55);
    U.texto("?", 0.24, 0.12, 0.2, "#ffffff", OSC, 0.2);
  };
  // EL CHOCLO (directo del campo)
  dibujos.choclo = function (g, U) {
    g.save();
    g.rotate(0.45);
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0.5);
      g.quadraticCurveTo(s * 0.42, 0.2, s * 0.3, -0.38);
      g.quadraticCurveTo(s * 0.16, 0.0, 0, 0.5);
      U.trazo(U.lin(0, -0.4, 0, 0.5, ["#9ae05a", "#3a9a2a"]), 0.04);
    }
    g.beginPath();
    g.ellipse(0, -0.1, 0.22, 0.56, 0, 0, TAU);
    U.trazo(U.lin(-0.22, 0, 0.22, 0, ["#e8a915", "#ffd23b", "#fff3b0", "#e8a915"]), 0.05);
    g.save();
    g.beginPath();
    g.ellipse(0, -0.1, 0.2, 0.54, 0, 0, TAU);
    g.clip();
    for (let r = -0.62; r < 0.46; r += 0.075)
      for (let c = -0.24; c < 0.25; c += 0.08) {
        g.beginPath();
        g.ellipse(c + (((r * 100) | 0) % 2 ? 0.04 : 0), r, 0.032, 0.03, 0, 0, TAU);
        g.fillStyle = "rgba(255,246,196,0.85)";
        g.fill();
        g.lineWidth = 0.008;
        g.strokeStyle = "rgba(138,90,0,0.6)";
        g.stroke();
      }
    g.restore();
    U.brillo(-0.08, -0.3, 0.04, 0.2, 0, 0.6);
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0.48);
      g.quadraticCurveTo(s * 0.34, 0.3, s * 0.22, -0.05);
      g.quadraticCurveTo(s * 0.1, 0.25, 0, 0.48);
      U.trazo(U.lin(0, 0, 0, 0.5, ["#7ad04a", "#2a7a1a"]), 0.04);
    }
    g.restore();
  };
  // LA BANDEJA DE PAPAS (con mayo, por favor)
  dibujos.bandeja = function (g, U) {
    const R = semilla(33);
    // las papas (atrás)
    for (let i = 0; i < 22; i++) {
      const x = (R() - 0.5) * 0.8,
        y = -0.12 - R() * 0.32 + Math.abs(x) * 0.4,
        rot = (R() - 0.5) * 1.4;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.beginPath();
      g.rect(-0.035, -0.2, 0.07, 0.4);
      U.trazo(U.lin(-0.035, 0, 0.035, 0, ["#ffe27a", "#ffd23b", "#e8a915"]), 0.02);
      g.restore();
    }
    // la mayo
    g.beginPath();
    g.moveTo(-0.22, -0.3);
    g.bezierCurveTo(-0.2, -0.46, 0.2, -0.46, 0.2, -0.3);
    g.bezierCurveTo(0.14, -0.22, -0.16, -0.22, -0.22, -0.3);
    U.trazo("#fffbe6", 0.03);
    g.beginPath();
    g.moveTo(-0.08, -0.38);
    g.quadraticCurveTo(0.02, -0.56, 0.06, -0.4);
    g.quadraticCurveTo(0.0, -0.36, -0.08, -0.38);
    U.trazo("#fffbe6", 0.03);
    U.brillo(-0.06, -0.36, 0.06, 0.025, -0.3, 0.9);
    // la bandeja
    g.beginPath();
    g.moveTo(-0.66, 0.02);
    g.lineTo(0.66, 0.02);
    g.lineTo(0.56, 0.3);
    g.lineTo(-0.56, 0.3);
    g.closePath();
    U.trazo(U.lin(0, 0.02, 0, 0.3, ["#ff6a3a", "#c4141e"]), 0.05);
    g.beginPath();
    g.rect(-0.66, -0.02, 1.32, 0.07);
    U.trazo(U.lin(0, -0.02, 0, 0.05, ["#ffffff", "#d8d8e8"]), 0.035);
    U.texto("PAPAS", 0, 0.17, 0.13, "#ffd23b", OSC);
  };
  // EL TÍO IA (dicen que lo hizo una máquina)
  dibujos.tioia = function (g, U) {
    g.save();
    g.lineWidth = 0.02;
    g.strokeStyle = "rgba(59,255,122,0.55)";
    g.fillStyle = "rgba(59,255,122,0.8)";
    const R = semilla(5);
    for (let i = 0; i < 9; i++) {
      const y = -0.7 + i * 0.16,
        x0 = i % 2 ? -0.9 : 0.9,
        x1 = x0 * (0.45 + R() * 0.2);
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.lineTo(x1 * 0.85, y + 0.08);
      g.stroke();
      g.beginPath();
      g.arc(x1 * 0.85, y + 0.08, 0.025, 0, TAU);
      g.fill();
    }
    g.restore();
    // antena
    g.beginPath();
    g.moveTo(0, -0.56);
    g.lineTo(0, -0.74);
    g.lineWidth = 0.05;
    g.strokeStyle = OSC;
    g.stroke();
    g.beginPath();
    g.arc(0, -0.78, 0.07, 0, TAU);
    U.trazo(U.rad(-0.02, -0.8, 0.01, 0.07, ["#d8ffe4", "#3bff7a"]), 0.03);
    // orejas
    for (const s of [-1, 1]) {
      g.beginPath();
      g.roundRect ? g.roundRect(s * 0.46 - 0.06, -0.3, 0.12, 0.26, 0.04) : g.rect(s * 0.46 - 0.06, -0.3, 0.12, 0.26);
      U.trazo("#7d88a8", 0.035);
    }
    // cabeza
    g.beginPath();
    g.roundRect ? g.roundRect(-0.44, -0.58, 0.88, 0.76, 0.16) : g.rect(-0.44, -0.58, 0.88, 0.76);
    U.trazo(U.lin(-0.44, -0.58, 0.44, 0.18, ["#e8eefc", "#a8b4cc", "#5a6680"]), 0.055);
    g.beginPath();
    g.roundRect ? g.roundRect(-0.34, -0.46, 0.68, 0.5, 0.1) : g.rect(-0.34, -0.46, 0.68, 0.5);
    U.trazo(U.lin(0, -0.46, 0, 0.04, ["#0f2a1a", "#05140a"]), 0.03);
    // la cara en la pantalla (cuadritos verdes)
    g.fillStyle = "#3bff7a";
    const px = 0.045;
    for (const [x, y] of [[-0.18, -0.3], [-0.135, -0.3], [-0.18, -0.255], [-0.135, -0.255], [0.09, -0.3], [0.135, -0.3], [0.09, -0.255], [0.135, -0.255]]) g.fillRect(x, y, px - 0.006, px - 0.006);
    for (const [x, y] of [[-0.2, -0.13], [-0.155, -0.09], [-0.11, -0.07], [-0.065, -0.07], [-0.02, -0.07], [0.025, -0.07], [0.07, -0.07], [0.115, -0.09], [0.16, -0.13]]) g.fillRect(x, y, px - 0.006, px - 0.006);
    U.brillo(-0.28, -0.46, 0.1, 0.03, -0.1, 0.6);
    U.texto("IA", 0.3, 0.12, 0.1, "#3bff7a", OSC);
  };
  // EL CONCHETUFAIT: MAL IMPRESO (las tintas corridas: cian, magenta y amarillo fuera de registro)
  dibujos.malimpreso = function (g, U) {
    const tazo = (dx, dy, col, a) => {
      g.save();
      g.globalAlpha = a;
      g.translate(dx, dy);
      U.estrella(0, -0.14, 0.46, 0.22, 5);
      g.fillStyle = col;
      g.fill();
      g.restore();
    };
    g.save();
    g.globalCompositeOperation = "multiply";
    tazo(-0.07, -0.04, "#00c8ff", 0.85);
    tazo(0.06, 0.03, "#ff2a9a", 0.85);
    tazo(0.01, 0.07, "#ffe100", 0.85);
    g.restore();
    U.estrella(0.03, -0.12, 0.46, 0.22, 5);
    g.lineWidth = 0.04;
    g.strokeStyle = OSC;
    g.lineJoin = "round";
    g.stroke();
    U.texto("CF", 0.03, -0.1, 0.2, "#ffffff", OSC);
    // las marcas de registro de la imprenta
    const marca = (x, y) => {
      g.beginPath();
      g.arc(x, y, 0.06, 0, TAU);
      g.moveTo(x - 0.1, y);
      g.lineTo(x + 0.1, y);
      g.moveTo(x, y - 0.1);
      g.lineTo(x, y + 0.1);
      g.lineWidth = 0.015;
      g.strokeStyle = OSC;
      g.stroke();
    };
    marca(-0.5, 0.2);
    marca(0.52, -0.5);
    // el timbre ERROR
    g.save();
    g.translate(0.18, 0.28);
    g.rotate(-0.25);
    g.beginPath();
    g.rect(-0.3, -0.09, 0.6, 0.18);
    g.lineWidth = 0.03;
    g.strokeStyle = "#c4141e";
    g.stroke();
    U.texto("¡ERROR!", 0, 0.005, 0.13, "#c4141e", null);
    g.restore();
  };
  // VETERANO DEL 2.0: la medalla con la cinta morada y lima (los colores del 2.0)
  dibujos.veterano = function (g, U) {
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(s * 0.06, -0.86);
      g.lineTo(s * 0.34, -0.86);
      g.lineTo(s * 0.16, -0.24);
      g.lineTo(s * -0.06, -0.3);
      g.closePath();
      U.trazo(s < 0 ? "#470087" : "#B6F910", 0.04);
      g.beginPath();
      g.moveTo(s * 0.16, -0.86);
      g.lineTo(s * 0.24, -0.86);
      g.lineTo(s * 0.08, -0.28);
      g.closePath();
      g.fillStyle = s < 0 ? "#B6F910" : "#470087";
      g.fill();
    }
    U.sombra(0, 0.38, 0.36, 0.05);
    U.estrella(0, -0.02, 0.44, 0.36, 16, 0);
    U.trazo(U.lin(-0.44, -0.44, 0.44, 0.4, ["#fff3b0", "#ffd23b", "#b8780a", "#ffe27a"]), 0.05);
    g.beginPath();
    g.arc(0, -0.02, 0.3, 0, TAU);
    U.trazo(U.lin(0.3, 0.3, -0.3, -0.3, ["#fff6c4", "#e8a915", "#a86a06"]), 0.035);
    g.beginPath();
    g.arc(0, -0.02, 0.24, 0, TAU);
    g.lineWidth = 0.015;
    g.strokeStyle = "rgba(90,52,0,0.6)";
    g.stroke();
    U.texto("2.0", 0, 0.0, 0.25, "#470087", "#fff6c4", 0, 0.16);
    U.estrella(0, -0.18, 0.055, 0.025);
    U.trazo("#fff6c4", 0.012, "#8a5a00");
    U.brillo(-0.14, -0.2, 0.09, 0.035, -0.7, 0.9);
  };

  // las FRASES CÉLEBRES: fondo de cómic (puntitos de imprenta y rayas de acción) detrás del retrato
  const FONDOS = {
    comic(g, U, col) {
      g.save();
      g.fillStyle = "rgba(255,255,255,0.3)";
      for (let y = -1; y <= 1; y += 0.075)
        for (let x = -1; x <= 1; x += 0.075) {
          const d = Math.hypot(x, y),
            r = 0.026 * (1 - d * 0.75);
          if (r > 0.004) g.beginPath(), g.arc(x + ((Math.round(y / 0.075) % 2) * 0.0375), y, r, 0, TAU), g.fill();
        }
      g.strokeStyle = "rgba(20,11,36,0.3)";
      g.lineWidth = 0.016;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        g.beginPath();
        g.moveTo(Math.cos(a) * 0.62, Math.sin(a) * 0.62);
        g.lineTo(Math.cos(a) * 1.05, Math.sin(a) * 1.05);
        g.stroke();
      }
      g.restore();
    },
  };

  // pinta un dibujo en un lienzo nuevo de px × px (transparente). op.fondo = nombre de un FONDO (opcional).
  const CACHE = new Map();
  function pintar(nombre, px, op = {}) {
    const f = op.fondo ? FONDOS[op.fondo] : dibujos[nombre];
    if (!f || typeof document === "undefined") return null;
    px = Math.max(8, Math.round(px));
    const key = (op.fondo ? "F:" : "") + nombre + "|" + px;
    if (CACHE.has(key)) return CACHE.get(key);
    const c = document.createElement("canvas");
    c.width = c.height = px;
    const g = c.getContext("2d");
    if (!g) return null;
    const k = px / 2;
    g.translate(k, k);
    g.scale(k, k);
    try {
      f(g, hazU(g, k), op.col);
    } catch (e) {
      return null;
    }
    if (CACHE.size > 80) CACHE.delete(CACHE.keys().next().value);
    CACHE.set(key, c);
    return c;
  }

  window.TAZOS_ARTE = {
    version: "t35",
    dibujos,
    fondos: FONDOS,
    nombres: () => Object.keys(dibujos),
    acabados: () => Object.keys(ACABADO),
    // el anillo quieto de una rareza (devuelve false si esa rareza no tiene acabado especial)
    anillo(g, r, rz) {
      if (!ACABADO[rz]) return false;
      ACABADO[rz](g, r);
      return true;
    },
    relieve,
    brillo,
    pintar,
  };
})();
