/* DEMO pixelfx · SALA DE EFECTOS: toca EN VIVO cualquier efecto de pixelfx sobre la pelea (sin exportar hojas).
   Solo para mirar y elegir en el lab: calcula cada pixel en cada cuadro, así que no es para el juego en celular.
   Los que gusten se exportan después como hojas con herramientas/exportar-fx.mjs.

   Desde la consola o una prueba:
     CF_FX.vivo.tocar("moves/fireball-throw")            // dónde y tamaño automáticos
     CF_FX.vivo.tocar("status/frozen", { donde: "jugador", tam: 4, reaccion: false })
     CF_FX.vivo.parar()
   donde: auto | rival | jugador | entre | pantalla.   tam: 0 (auto) o cuántos pixeles de pantalla mide cada pixel del efecto.
   En la pelea (con el panel cerrado): 3 repite · 4 anterior · 5 siguiente · 6 para. */
(() => {
  const FX = window.CF_FX;
  if (!FX || !window.CF_FX_CAT) return;
  const BASE = "./assets/pixelfx/src/";
  const CAT = window.CF_FX_CAT;
  const mods = {};
  let core = null;
  const V = (FX.vivo = { cat: CAT, activos: [], actual: null, opciones: { donde: "auto", tam: 0, reaccion: true }, error: null, tocados: 0, alCambiar: null });

  const esPantalla = (e) => e.w >= 320 && Math.abs(e.w / e.h - 16 / 9) < 0.05;
  const ficha = (id) => CAT.efectos.find((e) => e.id === id);
  async function cargar(id) {
    core = core || (await import(BASE + "core/index.js"));
    return (mods[id] = mods[id] || (await import(BASE + "fx/" + id + ".js")));
  }

  // El personaje que los efectos "envuelven" (congelado, quemado, aura...): en vez del muñeco de pixelfx,
  // la silueta y los colores del luchador del juego, sacados de su dibujo de guardia a la resolución del efecto.
  function actorDe(f, esc) {
    try {
      const [nombre, alto, mira] = f.def.frames.idle, im = window.__GG.IMG[nombre];
      if (!im || !im.width) return null;
      const h = Math.max(8, Math.round(alto / esc)), w = Math.max(4, Math.round((im.width * h) / im.height));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (mira < 0) g.translate(w, 0), g.scale(-1, 1); // en el efecto el personaje mira a la derecha
      g.drawImage(im, 0, 0, w, h);
      const px = g.getImageData(0, 0, w, h).data, data = new Uint8Array(w * h), pixels = new Uint32Array(w * h);
      for (let i = 0; i < w * h; i++)
        if (px[i * 4 + 3] > 110) (data[i] = 1), (pixels[i] = ((255 << 24) | (px[i * 4 + 2] << 16) | (px[i * 4 + 1] << 8) | px[i * 4]) >>> 0);
      const ox = Math.round(w * 0.56), oy = Math.round(h * 0.16);
      return { mask: { w, h, data }, pixels, x: -Math.floor(w / 2), y: -h, w, h, k: 2, head: [0, -h], chest: [0, -Math.round(h * 0.66)], eyes: [[ox, oy], [ox + Math.max(2, Math.round(w * 0.1)), oy]] };
    } catch (e) {
      return null;
    }
  }

  // Un ataque completo de pixelfx está pensado para un muñeco de 38 pixeles. Aquí se estira: lo que vuela llega justo
  // donde está el rival, y lo que sale de la mano sale a la altura de la mano de un luchador del juego.
  function adaptar(mod, kx, ky) {
    const cues = mod.create && mod.create.cues;
    if (!cues) return mod;
    const esc = (v, k) => (typeof v === "function" ? (t) => v(t) * k : (v ?? 0) * k);
    return { ...mod, meta: mod.meta, create: core.chain(cues.map((c) => ({ ...c, x: esc(c.x, kx), y: esc(c.y, ky) }))) };
  }

  V.tocar = async function (id, o = {}) {
    const e = ficha(id), G = window.__GG;
    if (!e || !G || !G.game.fighters || !G.game.fighters[0]) return false;
    o = { ...V.opciones, ...o };
    let mod;
    try {
      mod = await cargar(id);
    } catch (err) {
      V.error = id + ": " + (err.message || err);
      return false;
    }
    V.parar();
    const [A, B] = G.game.fighters, GROUND = FX.GROUND, meta = mod.meta, act = mod.act || {};
    const obj = act.target || (act.targets && act.targets[0]);
    let donde = o.donde;
    if (donde === "auto") donde = esPantalla(e) ? "pantalla" : obj ? "ataque" : e.actor ? "rival" : id.startsWith("impacts/") || id.startsWith("status/") || id.startsWith("spawn/") ? "rival" : "entre";
    const it = { id, e, meta, donde, t: 0, golpes: (act.hits || []).filter((h) => h.t >= 0).map((h) => ({ ...h })), reaccion: o.reaccion, A, B, cuadros: 0 };
    let opts = { x: 0, y: 0 };
    if (donde === "pantalla") {
      it.esc = 1280 / e.w;
      it.caja = [0, 0, e.w, e.h];
      opts = { x: meta.origin[0], y: meta.origin[1] };
    } else {
      it.esc = o.tam || 4;
      const quien = donde === "jugador" ? A : B;
      it.dir = donde === "jugador" || donde === "ataque" ? (A.x <= B.x ? 1 : -1) : A.x <= B.x ? -1 : 1; // el efecto "mira" hacia el otro luchador
      it.y = GROUND;
      let M = 40, x0 = -meta.origin[0], y0 = -meta.origin[1], x1 = e.w - meta.origin[0], y1 = e.h - meta.origin[1];
      if (donde === "ataque") {
        // los dos a la distancia que pide el ataque (de cerca los de espada, de lejos los que lanzan algo),
        // y el ataque estirado para que llegue justo al rival
        const d = it.dir, TX = obj.x ?? 66;
        const sep = Math.max(200, Math.min(640, TX * it.esc * (TX < 125 ? 0.6 : 0.85)));
        (A.x = 640 - (d * sep) / 2), (B.x = 640 + (d * sep) / 2);
        const dist = sep / it.esc, altoA = (A.def.frames.idle[1] || 300) / it.esc;
        const kx = Math.max(0.4, Math.min(2.5, dist / TX)), ky = Math.max(1, altoA / 38);
        mod = adaptar(mod, kx, ky);
        it.x = A.x;
        x1 = Math.max(x1, dist + 110);
        y0 = Math.min(y0 * ky, -700 / it.esc);
      } else if (donde === "entre") it.x = (A.x + B.x) / 2;
      else (it.x = quien.x), (it.sigue = quien);
      if (e.actor && (donde === "rival" || donde === "jugador")) opts.actor = actorDe(quien, it.esc) || undefined;
      it.caja = [Math.floor(x0 - M), Math.floor(y0 - M), Math.ceil(x1 - x0 + 2 * M), Math.ceil(y1 - y0 + 2 * M)];
    }
    const [cx, cy, w, h] = it.caja;
    it.frame = core.createFrame(w, h, cx, cy);
    try {
      it.fx = core.createFx(mod, opts);
    } catch (err) {
      V.error = id + ": " + (err.message || err);
      return false;
    }
    const lienzo = () => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };
    it.cvC = lienzo();
    it.cvL = lienzo();
    it.imgC = new ImageData(new Uint8ClampedArray(it.frame.color.buffer), w, h); // el color del efecto ya viene en orden RGBA
    it.imgL = new ImageData(w, h);
    it.tope = meta.loop ? Math.max(4, (meta.duration || 1) * 2) : Infinity;
    V.activos.push(it);
    V.actual = id;
    V.error = null;
    V.tocados++;
    V.alCambiar && V.alCambiar(id);
    return true;
  };
  V.parar = () => (V.activos = V.activos.filter((it) => it.donde === "cuerpo" || (vaciar(it), false))); // t49b: vacía los que saca
  V.vecino = (paso) => {
    const L = CAT.efectos, i = Math.max(0, L.findIndex((e) => e.id === V.actual));
    return L[(i + paso + L.length) % L.length].id;
  };

  // ---------- efectos pegados a un golpe del juego (la tabla está en fx-golpes.js) ----------
  // 28-nov: efectos que dejan algo EN EL PISO (grietas, hoyo, polvo que rueda, rocas que rebotan): nunca siguen al luchador.
  // El uppercut NO está: su media luna sube con el que pega (shoryuken) y no deja nada en el piso.
  const PISO = (V.piso = new Set(["impacts/ground-slam", "impacts/heavy-landing", "melee/hammer-smash", "melee/heavy-cleave", "melee/spear-sweep", "explosions/dirt-explosion", "explosions/small-explosion", "explosions/big-explosion", "fire/flame-pillar", "fire/meteor", "nature/quake", "nature/earth-spike", "nature/root-snare", "arcane/magic-circle-cast", "lightning/lightning-strike", "water/geyser", "water/wave-crash"]));
  V.pend = [];
  V.precargar = (ids) => Promise.all([...new Set(ids)].map((id) => cargar(id).catch((e) => (V.error = id + ": " + e.message))));
  // lanza un efecto pegado al luchador f. spec: { fx, tam, dx, dy, ang, vuelta, opts, adel }
  V.lanzar = function (f, spec) {
    const mod = mods[spec.fx], e = ficha(spec.fx);
    if (!mod || !e || !core) return cargar(spec.fx).catch(() => {}), false; // la primera vez se baja; sale desde el golpe siguiente
    if (FX.liviana && V.activos.length >= 2) return false; // t34/ajustes: CALIDAD LIVIANA, a lo más 2 efectos a la vez
    const meta = mod.meta, M = 36;
    const it = { id: spec.fx, e, meta, donde: "cuerpo", t: 0, golpes: [], cuadros: 0, sigue: f, dx: spec.dx || 0, dy: spec.dy || 0, esc: spec.tam || 5, dir: (f.facing || 1) * (spec.vuelta ? -1 : 1), tope: Infinity, corta: meta.loop ? spec.dura ?? 0.7 : spec.dura ?? Infinity };
    it.caja = [-meta.origin[0] - M, -meta.origin[1] - M, e.w + 2 * M, e.h + 2 * M];
    const [cx, cy, w, h] = it.caja;
    it.frame = core.createFrame(w, h, cx, cy);
    try {
      it.fx = core.createFx(mod, { x: 0, y: 0, angle: spec.ang || 0, ...(spec.opts || {}) });
      if (spec.adel > 0) it.fx.update(spec.adel), (it.t = spec.adel);
    } catch (err) {
      V.error = spec.fx + ": " + (err.message || err);
      return false;
    }
    const lienzo = () => Object.assign(document.createElement("canvas"), { width: w, height: h });
    it.cvC = lienzo();
    it.cvL = lienzo();
    it.imgC = new ImageData(new Uint8ClampedArray(it.frame.color.buffer), w, h);
    it.imgL = new ImageData(w, h);
    // 3.0: un efecto puede quedar fijo en un punto del escenario (spec.en = { x, y }: y = altura sobre el piso)
    if (spec.en) {
      it.sigue = null;
      it.x = spec.en.x;
      it.y = FX.GROUND - (spec.en.y || 0) - (spec.dy || 0);
      it.dir = spec.dir || 1;
    } else if (spec.suelo ?? ((meta.bg === "ground" && !(spec.dy > 0)) || PISO.has(spec.fx))) {
      // 3.0: los efectos de piso (piso roto, tierra, barrida) quedan clavados donde pegó el golpe: no siguen al luchador si salta o se mueve.
      // 28-nov: también los que traen grietas, polvo o rocas aunque salgan más arriba (hachazo dy 40, heavy-cleave): antes subían con el salto.
      it.sigue = null;
      it.x = f.x + it.dir * (spec.dx || 0);
      it.y = FX.GROUND - (spec.dy > 0 ? f.y || 0 : 0) - (spec.dy || 0);
    }
    if (CUADRO46 && meta.bg === "sky" && /^weather\//.test(spec.fx)) it.sinCielo = true; // t46/ajustes: sin el cielo oscuro de los efectos de clima (ver quitarCielo)
    V.activos.push(it);
    V.lanzados = (V.lanzados || 0) + 1;
    return it;
  };
  // lo llama game.js cada vez que un luchador empieza un golpe
  FX.alGolpear = function (f, nombre, mv) {
    const tabla = FX.golpesOn !== false && FX.golpes && FX.golpes[f.fase2 && FX.golpes[f.def.key + "Enojado"] ? f.def.key + "Enojado" : f.def.key], lista = tabla && tabla[nombre];
    if (!lista) return;
    for (const spec of [].concat(lista)) {
      const mod = mods[spec.fx], toque = spec.toque ?? (mod && mod.act && mod.act.hits && mod.act.hits[0] ? mod.act.hits[0].t : 0.06);
      // el momento en que el efecto "corta" calza con el momento en que el golpe pega (su st)
      const espera = spec.t ?? (mv.st || 0) + (spec.mas || 0) - toque;
      V.pend.push({ f, n: f.mvN, t: Math.max(0, espera), spec: { ...spec, adel: Math.max(0, -espera) } });
    }
  };

  // t40/rendimiento: CAJA SUCIA. Cada efecto tiene un lienzo grande (su dibujo + 36 pixeles de aire por lado) y casi
  // siempre lo dibujado ocupa una parte chica. Antes, en CADA cuadro y en cada capa se borraba, se convertía la luz, se
  // pasaba (putImageData) y se pegaba (drawImage) el lienzo ENTERO, aunque estuviera vacío (la capa de atrás de casi
  // todos los efectos lo está). Ahora se busca el rectángulo que tiene algo dibujado (más 1 pixel vacío de borde) y solo
  // eso se borra, se convierte y se pasa; si la capa quedó vacía no se pega. Los lienzos quedan con los mismos pixeles
  // que antes, así que se ve EXACTAMENTE igual (pruebas/prueba-t40-pixelfx.mjs). Interruptor: CF_FX.rapido = false o
  // ?t40=0 = como antes.
  FX.rapido = !/[?&]t40=0(&|$)/.test(location.search);
  // rectángulo [x0, y0, x1, y1) con algo (color o luz) en el cuadro del efecto, o null si está vacío
  function cajaSucia(f) {
    const C = f.color, L = f.light, w = f.w, h = f.h;
    let y0 = -1, y1 = 0, x0 = w, x1 = 0;
    for (let y = 0, o = 0; y < h; y++, o += w) {
      let a = 0;
      while (a < w && !(C[o + a] | L[o + a])) a++;
      if (a === w) continue;
      let b = w - 1;
      while (b > a && !(C[o + b] | L[o + b])) b--;
      if (y0 < 0) y0 = y;
      y1 = y + 1;
      if (a < x0) x0 = a;
      if (b + 1 > x1) x1 = b + 1;
    }
    return y0 < 0 ? null : [Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(w, x1 + 1), Math.min(h, y1 + 1)];
  }
  const juntar = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  // borra solo lo que quedó dibujado la vez anterior (afuera de esa caja el cuadro ya está en cero)
  function borrarCaja(f, k) {
    const C = f.color, L = f.light, w = f.w;
    for (let y = k[1]; y < k[3]; y++) {
      C.fill(0, y * w + k[0], y * w + k[2]);
      L.fill(0, y * w + k[0], y * w + k[2]);
    }
  }
  // la misma conversión de la luz de siempre, solo dentro de la caja
  function luzCaja(L, d, w, k) {
    for (let y = k[1]; y < k[3]; y++)
      for (let i = y * w + k[0], fin = y * w + k[2], j = i * 4; i < fin; i++, j += 4) {
        const l = L[i] & 0xffffff;
        if (!l) {
          d[j + 3] = 0;
          continue;
        }
        const r = l & 255, g = (l >>> 8) & 255, b = l >>> 16, m = Math.max(r, g, b);
        d[j] = (r * 255) / m;
        d[j + 1] = (g * 255) / m;
        d[j + 2] = (b * 255) / m;
        d[j + 3] = m;
      }
  }
  // >>> t46/ajustes (5-dic): EL CUADRO NEGRO de Candy y Don Carter. Los efectos de CLIMA de pixelfx (weather/*) pintan en
  // su capa de atrás un CIELO OSCURO semitransparente que tapa todo el rectángulo del efecto: los pétalos de Candy
  // (weather/cherry-blossoms: "atardecer ciruela" al 30-42 %) y los focos del súper de Don Carter (weather/god-rays: "aire
  // oscuro" al 66 % y "piso oscuro" al 80 %). En la pelea se veía como un cuadro negro medio transparente. Aquí se borran solo
  // esos pixeles muy oscuros; los pétalos, los rayos de luz y las motas quedan. ?cuadro46=0 = como antes
  const CUADRO46 = !/[?&]cuadro46=0(&|$)/.test(location.search);
  function quitarCielo(f) {
    const c = f.color, l = f.light;
    for (let i = 0; i < c.length; i++) {
      const v = c[i];
      if (!v) continue;
      const a = v >>> 24;
      if (a >= 250) continue;
      const r = v & 255, g = (v >>> 8) & 255, b = (v >>> 16) & 255;
      if (r + g + b < 150) (c[i] = 0), (l[i] = 0);
    }
  }
  // <<< t46/ajustes
  function pintarRapido(ctx, it, capa) {
    if (it.lento) {
      // venía pintado a la antigua (lienzos enteros): se parte de cero con todo marcado como sucio
      const todo = [0, 0, it.frame.w, it.frame.h];
      core.clearFrame(it.frame);
      it.bb = null;
      it.cbC = it.cbL = todo;
      it.lento = false;
    }
    if (it.bb) borrarCaja(it.frame, it.bb);
    it.fx.draw(it.frame, capa);
    if (it.sinCielo) quitarCielo(it.frame); // t46/ajustes
    const bb = (it.bb = cajaSucia(it.frame)), conLuz = !FX.liviana; // t34/ajustes: CALIDAD LIVIANA, sin la capa de luz
    // a cada lienzo se le pasa lo nuevo y lo que tenía antes (para que lo viejo quede borrado)
    const uC = juntar(it.cbC, bb);
    if (uC) it.cvC.getContext("2d").putImageData(it.imgC, 0, 0, uC[0], uC[1], uC[2] - uC[0], uC[3] - uC[1]);
    it.cbC = bb;
    if (conLuz) {
      const uL = juntar(it.cbL, bb);
      if (uL) {
        luzCaja(it.frame.light, it.imgL.data, it.frame.w, uL);
        it.cvL.getContext("2d").putImageData(it.imgL, 0, 0, uL[0], uL[1], uL[2] - uL[0], uL[3] - uL[1]);
      }
      it.cbL = bb;
    }
    if (!bb) {
      if (it.donde !== "pantalla" && it.sigue) it.x = it.sigue.x + it.dir * (it.dx || 0); // (lo mismo que hace al pegar)
      if (it.donde === "cuerpo" && it.sigue) it.y = FX.GROUND - (it.sigue.y || 0) - it.dy;
      return; // nada que pegar: vacío
    }
    const liso = ctx.imageSmoothingEnabled;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (it.donde === "pantalla") {
      const k = 1280 / it.e.w;
      ctx.setTransform(k, 0, 0, k, 0, 0);
    } else {
      if (it.sigue) it.x = it.sigue.x + it.dir * (it.dx || 0);
      if (it.donde === "cuerpo" && it.sigue) it.y = FX.GROUND - (it.sigue.y || 0) - it.dy;
      ctx.translate(it.x, it.y);
      ctx.scale(it.esc * it.dir, it.esc);
    }
    // se pega el lienzo ENTERO, como antes (pegar solo un pedazo cambia dónde cae cada pixel cuando el efecto va
    // agrandado 1,3 o 1,1 veces: Chrome redondea distinto; lo probé y no da igual)
    ctx.drawImage(it.cvC, it.caja[0], it.caja[1]);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = FX.luz * (FX.sinDestellos ? 0.35 : 1);
    if (conLuz) ctx.drawImage(it.cvL, it.caja[0], it.caja[1]);
    ctx.restore();
    ctx.imageSmoothingEnabled = liso;
  }

  // pasa un cuadro del efecto a sus dos lienzos (color y luz) y los dibuja; capa: "back", "front" o todo
  function pintar(ctx, it, capa) {
    if (FX.rapido) return pintarRapido(ctx, it, capa); // t40/rendimiento
    it.lento = true; // t40/rendimiento: (si se vuelve a prender en plena pelea, pintarRapido parte borrando todo)
    core.clearFrame(it.frame);
    it.fx.draw(it.frame, capa);
    if (it.sinCielo) quitarCielo(it.frame); // t46/ajustes
    // la luz: su color a tope y la fuerza en la transparencia (igual que en las hojas exportadas)
    const L = it.frame.light, d = it.imgL.data, conLuz = !FX.liviana; // t34/ajustes: CALIDAD LIVIANA, sin la capa de luz
    if (conLuz) for (let i = 0, j = 0; i < L.length; i++, j += 4) {
      const l = L[i] & 0xffffff;
      if (!l) {
        d[j + 3] = 0;
        continue;
      }
      const r = l & 255, g = (l >>> 8) & 255, b = l >>> 16, m = Math.max(r, g, b);
      d[j] = (r * 255) / m;
      d[j + 1] = (g * 255) / m;
      d[j + 2] = (b * 255) / m;
      d[j + 3] = m;
    }
    it.cvC.getContext("2d").putImageData(it.imgC, 0, 0);
    if (conLuz) it.cvL.getContext("2d").putImageData(it.imgL, 0, 0);
    const liso = ctx.imageSmoothingEnabled;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (it.donde === "pantalla") {
      const k = 1280 / it.e.w; // t34/ajustes: el juego dibuja en 1280 x 720 aunque el lienzo sea más chico (CALIDAD LIVIANA)
      ctx.setTransform(k, 0, 0, k, 0, 0);
    } else {
      if (it.sigue) it.x = it.sigue.x + it.dir * (it.dx || 0);
      if (it.donde === "cuerpo" && it.sigue) it.y = FX.GROUND - (it.sigue.y || 0) - it.dy;
      ctx.translate(it.x, it.y);
      ctx.scale(it.esc * it.dir, it.esc);
    }
    ctx.drawImage(it.cvC, it.caja[0], it.caja[1]);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = FX.luz * (FX.sinDestellos ? 0.35 : 1); // 3.0: cuida la vista (el brillo de los efectos baja)
    if (conLuz) ctx.drawImage(it.cvL, it.caja[0], it.caja[1]);
    ctx.restore();
    ctx.imageSmoothingEnabled = liso;
  }
  // t49b: al sacar un efecto se vacían sus dos lienzos (width 0). Safari de iPhone cuenta la memoria de un lienzo botado
  // hasta que pasa la recolección de basura, y en una pelea se botan cientos: sumaban más del tope y la imagen se pegaba.
  const vaciar = (it) => {
    for (const c of [it.cvC, it.cvL]) if (c) c.width = c.height = 0;
    it.cvC = it.cvL = null;
  };
  const sacar = (it) => {
    const i = V.activos.indexOf(it);
    if (i >= 0) V.activos.splice(i, 1);
    vaciar(it);
  };

  // lo llama game.js dos veces por cuadro, ya con la cámara puesta (coordenadas del mundo):
  // antes de dibujar a los luchadores (capa "atras": lo que va detrás del cuerpo) y junto con las chispas (todo lo demás)
  FX.dibujarVivos = function (ctx, dt, capa) {
    if (capa === "atras") {
      for (const it of V.activos.slice())
        if (it.donde === "cuerpo" && it.cuadros > 0)
          try {
            pintar(ctx, it, "back");
          } catch (err) {
            (V.error = it.id + ": " + (err.message || err)), sacar(it);
          }
      return;
    }
    for (const p of V.pend.slice()) {
      if (p.f.mvN !== p.n || p.f.state !== "attack") V.pend.splice(V.pend.indexOf(p), 1); // lo cortaron antes de pegar
      else if ((p.t -= dt) <= 0) V.pend.splice(V.pend.indexOf(p), 1), V.lanzar(p.f, p.spec);
    }
    for (const it of V.activos.slice()) {
      try {
        if (it.cuadros++ > 0) it.fx.update(dt), (it.t += dt);
        for (const g of it.golpes) if (!g.dado && it.t >= g.t) (g.dado = true), g.target !== false && FX.golpe && FX.golpe(g, it.A, it.B, it.reaccion && (it.donde === "ataque" || it.donde === "rival"));
        if (it.t >= (it.corta ?? Infinity) && !it.cortado) (it.cortado = true), it.fx.stop(); // los que se repiten (fuego, remolinos) se apagan solos
        pintar(ctx, it, it.donde === "cuerpo" ? "front" : undefined);
        if (it.fx.done() || it.t > it.tope) sacar(it);
      } catch (err) {
        V.error = it.id + ": " + (err.message || err);
        sacar(it);
        V.alCambiar && V.alCambiar(it.id);
      }
    }
    // el nombre del efecto que se está viendo, abajo del marcador
    if (V.actual && V.rotulo !== false) {
      const k = 1, e = ficha(V.actual) /* t34/ajustes: antes ctx.canvas.width / 1280 (el juego ya escala el lienzo) */, txt = `FX ${CAT.efectos.indexOf(e) + 1}/${CAT.efectos.length}  ${V.actual}` + (V.error ? "  (ERROR)" : "");
      ctx.save();
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.font = "bold 15px monospace";
      ctx.textAlign = "center";
      const w = ctx.measureText(txt).width + 20;
      ctx.fillStyle = "rgba(12,7,22,.78)";
      ctx.fillRect(640 - w / 2, 176, w, 42);
      ctx.fillStyle = "#ffd23b";
      ctx.fillText(txt, 640, 194);
      ctx.fillStyle = "#c9c0da";
      ctx.font = "12px monospace";
      ctx.fillText("3 repetir · 4 anterior · 5 siguiente · 6 parar", 640, 211);
      ctx.restore();
    }
  };

  // teclas en la pelea (el panel del lab frena las suyas, así que escribir ahí no dispara nada)
  window.addEventListener("keydown", (ev) => {
    const G = window.__GG;
    if (!G || G.game.scene !== "fight" || ev.repeat || /INPUT|SELECT|TEXTAREA/.test((ev.target && ev.target.tagName) || "")) return;
    if (ev.key === "3" && V.actual) V.tocar(V.actual);
    else if (ev.key === "4") V.tocar(V.vecino(-1));
    else if (ev.key === "5") V.tocar(V.actual ? V.vecino(1) : CAT.efectos[0].id);
    else if (ev.key === "6") V.parar(), (V.actual = null);
  });
})();
