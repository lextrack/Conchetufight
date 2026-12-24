// t47/ranking (5-dic): REGLAS DEL RANKING, las mismas en el juego y en el servidor.
//  - El juego lo carga con import() desde rank.js, solo si el ranking está prendido (window.CF_RANKR). Va en .js y no en .mjs
//    porque hay servidores que no conocen .mjs y entonces el navegador no lo carga.
//  - El servidor usa una copia: herramientas/armar-stats45.mjs la deja en functions/api/_rank-reglas.js al armar con stats45=1.
// Aquí están: los PUNTOS de la HISTORIA (LA PARRILLA), el orden de la SUPERVIVENCIA, el FILTRO de apodos y los TOPES contra trampas.
// El servidor NO confía en los puntos que manda el juego: los vuelve a calcular con puntosHistoria() desde el resumen de la
// partida (peleas, perfectos, tiempo, dificultad...). Detalle: docs/t47-ranking.md

// ---------- puntos ----------
export const MULT_DIF = { facil: 0.5, normal: 1, dificil: 1.5 };
const DIF_TXT = { facil: "0,5", normal: "1", dificil: "1,5" };
export const P = { PELEA: 100, TERMINAR: 1000, PASCUERO: 500, SIN_CONTINUAR: 500, PERFECTO: 150, RAPIDEZ_SEG: 900 };
// LA PARRILLA tiene como máximo 9 peleas (game.js parrillaEmpezar, PARRILLA_PELEAS = 7):
//   con t44 (lo normal): 5 rivales de a dos cartas + 1 pareja + DON RATING = 7, + el PASCUERITO sorpresa = 8;
//   con ?arc44=0 (lo de antes): 5 + 2 parejas = 7, + DON RATING (parrillaRatingSlot) = 8, + el PASCUERITO = 9.
export const HIST_MAX_PELEAS = 9;
export const HIST_MIN_TERMINAR = 7; // para terminar hay que ganar al menos las 7 casillas
export const MIN_SEG_PELEA = 6; // nadie gana una pelea de 2 rounds en menos de 6 s (es el tope contra trampas, no un récord)
export const SUP_MAX_PELEAS = 200;

const ent = (n) => (Number.isInteger(n) ? n : Math.round(+n || 0));
// d = { ganadas, terminado, pascuero, sinContinuar, perfectos, tiempoSeg, dificultad }
// -> { total, lineas: [{ txt, pts }] } en el orden en que salen en pantalla (las que valen 0 no salen)
export function puntosHistoria(d) {
  const g = Math.max(0, ent(d.ganadas)),
    pf = Math.max(0, ent(d.perfectos)),
    fin = d.terminado === true,
    mult = MULT_DIF[d.dificultad] != null ? MULT_DIF[d.dificultad] : 1,
    lineas = [];
  const linea = (txt, pts) => pts && lineas.push({ txt, pts });
  linea("PELEAS GANADAS ×" + g, g * P.PELEA);
  linea("¡TERMINASTE!", fin ? P.TERMINAR : 0);
  linea("¡LE GANASTE AL PASCUERITO!", fin && d.pascuero === true ? P.PASCUERO : 0);
  linea("SIN CONTINUAR", fin && d.sinContinuar === true ? P.SIN_CONTINUAR : 0);
  linea("¡PERFECTO! ×" + pf, pf * P.PERFECTO);
  // la rapidez solo cuenta si terminaste (si no, perder rápido daría puntos): +1 por cada segundo de pelea bajo 15 minutos
  linea("RAPIDEZ", fin ? Math.max(0, P.RAPIDEZ_SEG - Math.max(0, ent(d.tiempoSeg))) : 0);
  const sub = lineas.reduce((s, l) => s + l.pts, 0),
    total = Math.round(sub * mult);
  linea("DIFICULTAD ×" + (DIF_TXT[d.dificultad] || "1"), total - sub);
  return { total, lineas };
}

// SUPERVIVENCIA: más peleas primero; si empatan, menos tiempo
export const ordenSupervivencia = (a, b) => b.peleas - a.peleas || a.tiempoSeg - b.tiempoSeg;
// un solo número para ordenar en la base (mayor = mejor): HISTORIA = puntos; SUPERVIVENCIA = peleas y, a igualdad, menos tiempo
export const ordenNum = (modo, x) => (modo === "s" ? ent(x.peleas) * 1e7 - Math.min(9999999, Math.max(0, ent(x.tiempoSeg))) : ent(x.puntos));

// ---------- topes contra trampas ----------
const esEnt = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const esBool = (b) => b === true || b === false;
export function plausible(modo, d) {
  if (!d || typeof d !== "object") return false;
  if (modo === "h") {
    if (!esEnt(d.ganadas, 0, HIST_MAX_PELEAS) || !esEnt(d.perfectos, 0, d.ganadas) || !esEnt(d.tiempoSeg, MIN_SEG_PELEA * d.ganadas, 36000)) return false;
    if (MULT_DIF[d.dificultad] == null || !esBool(d.terminado) || !esBool(d.pascuero) || !esBool(d.sinContinuar)) return false;
    if (d.terminado && d.ganadas < HIST_MIN_TERMINAR) return false;
    if (d.pascuero && (!d.terminado || d.ganadas < HIST_MIN_TERMINAR + 1)) return false;
    return true;
  }
  if (modo === "s") {
    if (!esEnt(d.peleas, 0, SUP_MAX_PELEAS) || !esEnt(d.tiempoSeg, MIN_SEG_PELEA * d.peleas, SUP_MAX_PELEAS * 1800)) return false;
    return d.dificultad == null || MULT_DIF[d.dificultad] != null;
  }
  return false;
}
// el puntaje que vale (el servidor lo usa en vez del que llega): HISTORIA = puntosHistoria; SUPERVIVENCIA = sin puntos
export const puntos = (modo, d) => (modo === "h" ? puntosHistoria(d).total : null);

// ---------- apodos ----------
export const APODO_MIN = 3,
  APODO_MAX = 10;
// mayúsculas, sin tildes (salvo la Ñ), sin espacios de más
function mayus(s) {
  return String(s == null ? "" : s)
    .toUpperCase()
    .replace(/Ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0001/g, "Ñ")
    .replace(/\s+/g, " ")
    .trim();
}
// el apodo como se guarda: A-Z, Ñ, 0-9, espacio y guion (lo demás se quita)
export function normalizarApodo(s) {
  return mayus(s)
    .replace(/[^A-ZÑ0-9 -]/g, "")
    .replace(/ +/g, " ")
    .trim();
}
// FILTRO. Para pillar los disfrazados, antes de comparar: minúsculas, sin tildes (ñ = n), números y signos por letras
// (4→a 3→e 1→i 0→o 5→s 7→t...), k y q = c, v = b, sin nada que no sea letra (puntos, espacios, guiones) y las letras
// repetidas juntas en una sola (MAAAARACO = maraco). La lista se escribe normal: pasa por lo mismo.
const LEET = { 4: "a", "@": "a", 3: "e", "€": "e", 1: "i", "!": "i", "|": "i", 0: "o", 5: "s", $: "s", 7: "t", "+": "t", 8: "b", 9: "g", 6: "g", 2: "z" };
function limpio(s) {
  let t = String(s == null ? "" : s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  t = [...t].map((c) => (LEET[c] != null ? LEET[c] : c)).join("");
  t = t.replace(/[kq]/g, "c").replace(/v/g, "b").replace(/[^a-z]/g, "");
  return t.replace(/(.)\1+/g, "$1");
}
// palabras normales que llevan adentro un garabato (se sacan antes de buscar)
const PERMITIDAS = ["comput", "disput", "imput", "diput", "reput", "musculo", "circulo", "vehiculo", "articulo", "crepusculo", "ridiculo", "calculo", "peculiar", "sweater", "putaendo"].map(limpio);
// se buscan DENTRO del apodo (garabatos y ofensas de Chile y comunes; no se publica en ninguna página)
const DENTRO = [
  // Chile
  "weon", "huevon", "hueon", "aweonao", "ahueonao", "aweonado", "wea", "huea", "sacowea", "culiao", "culiado", "culia", "culeao", "culeado",
  "culear", "cuyiao", "ctm", "csm", "conchetumare", "conchetumadre", "conchesumare", "conchesumadre", "conchasumare", "conchatumare",
  "chuchetumare", "chuchesumare", "chucha", "chupala", "chupalo", "chupame", "chupapico", "pichula", "pichulon", "caga", "cagon", "mierda",
  "maraco", "maricon", "marica", "maraca", "fleto", "colipato", "tortillera", "puto", "puta", "putita", "prostituta", "pendejo", "pendeja",
  "pajero", "pajera", "hijodeputa", "malparido", "gonorrea", "culo", "pezon", "vagina", "sexo", "porno", "follar", "violar", "violador",
  "violacion", "pedofilo", "mongolico", "mongolo", "retrasado", "subnormal", "idiota", "imbecil", "estupido", "tarado", "nazi", "hitler",
  "terrorista", "marihuana", "verga", "chingada", "ojete",
  "cliao", "cliado", "ptm", "gueon", "guebon", "webon", "mamagueb", "pichul", "penesit", "penecit", // revisión final: QLIAO, GÜEON, PICHULITA...
  // inglés y comunes
  "fucyou", "fucof", "fbc", "motherf", // fbc = FVCK (la v pasa a b)
  "shit", "bitch", "pussy", "cunt", "whore", "slut", "porn", "penis", "asshole", "bastard",
].map(limpio);
// estas valen solo si son el apodo entero o una palabra entera (adentro de otras darían falsos: PICO en ÉPICO, ANO en HUMANO,
// GIL en VIGILANTE, COCK en COCO, DICK en DICIEMBRE, PERRA en ESPERANZA)
const ENTERAS = ["ano", "gil", "wn", "won", "cul", "hdp", "sida", "pajin", "puto", "trolo", "fag", "sex", "fuck", "fck", "dick", "cock", "rape",
  "nigger", "nigga", "faggot", "pico", "pene", "paja", "caca", "pedo", "teta", "tetas", "raja", "poto", "tula", "falo", "anal", "orto",
  "lacra", "concha", "perra", "zorra", "corneta", "mamon", "heil"].map(limpio);
export function esFeo(s) {
  let t = limpio(s);
  for (const p of PERMITIDAS) t = t.split(p).join("_");
  if (DENTRO.some((w) => w.length >= 3 && t.includes(w))) return true;
  const palabras = String(s == null ? "" : s).split(/[\s\-_.]+/).map(limpio).filter(Boolean);
  return [limpio(s), ...palabras].some((w) => ENTERAS.includes(w));
}
// ¿sirve el apodo? motivo: "feo" (garabato u ofensa), "letras" (algo que no es A-Z Ñ 0-9 espacio guion), "largo" (3 a 10)
export function apodoOk(s) {
  const a = mayus(s);
  if (esFeo(a)) return { ok: false, motivo: "feo" };
  if (/[^A-ZÑ0-9 -]/.test(a) || !/[A-ZÑ0-9]/.test(a)) return { ok: false, motivo: "letras" };
  if ([...a].length < APODO_MIN || [...a].length > APODO_MAX) return { ok: false, motivo: "largo" };
  return { ok: true, motivo: null };
}

// ---------- t51/copa (6-dic): COPAS 🏆, COPA FESTIGAME y PELEAS GANADAS / PERDIDAS. Detalle: docs/t51-copa.md ----------
// UNA COPA 🏆 = terminar el ARCADE ganándolo (ganarle a la final: el envío de modo "h" con terminado = true). Se cuenta en el
// servidor cuando entra esa partida (si llega dos veces con el mismo id, cuenta una). Perder contra el PASCUERITO después de
// ganar la final igual es copa (la final ya se ganó).
// COPA FESTIGAME: un ranking especial con su período. t52/copa (7-dic, regla "B" del creador): suman SOLO los ARCADE ganados
// dentro del período, en NORMAL o DIFÍCIL, con continuaciones ilimitadas y máximo 5 por apodo al día (docs/t52-copa.md).
// (En t51 también sumaban los TORNEOS: ahora el torneo da una COPA DE HONOR que no suma.) PARA CAMBIAR EL PERÍODO (o la próxima copa): SOLO ESTA CONSTANTE
// (id nuevo = ranking nuevo desde cero; el viejo queda guardado en la base con su id).
export const COPA_FG = {
  id: "FG2026", // la llave en la base (copa51_fg.per)
  nombre: "COPA FESTIGAME",
  desde: "2026-12-06T00:00:00-03:00", // en Chile (diciembre = horario de verano, UTC-3)
  hasta: "2026-12-13T23:59:59-03:00", // 13 de diciembre de 2026, 23:59 hora de Chile
  torneo: 0, // t52/copa (7-dic): el TORNEO ya NO suma (el servidor lo rechaza: 400 "solo-arcade"); en el juego es una COPA DE HONOR
  arcade: 1, // copas por ARCADE ganado dentro del período
  difs: ["normal", "dificil"], // t52/copa: el ARCADE suma solo en NORMAL o DIFÍCIL (en FÁCIL igual es copa 🏆 normal, pero no FESTIGAME)
  arcadeDia: 5, // t52/copa: máximo de COPAS FESTIGAME por apodo en un día de Chile (las continuaciones son ilimitadas)
};
export const fgActiva = (t = Date.now(), C = COPA_FG) => t >= Date.parse(C.desde) && t <= Date.parse(C.hasta);
// t52/copa: ¿este ARCADE GANADO puede sumar a la COPA FESTIGAME? (sin contar el tope del día, que lo cuenta el servidor)
// d = el resumen de la partida (modo "h"). -> { ok, motivo: null | "cerrada" | "facil" | "no-terminado" }
export function fgArcadeOk(d, t = Date.now(), C = COPA_FG) {
  if (!d || d.terminado !== true) return { ok: false, motivo: "no-terminado" };
  if (!fgActiva(t, C) || !(C.arcade > 0)) return { ok: false, motivo: "cerrada" };
  if (C.difs && !C.difs.includes(d.dificultad)) return { ok: false, motivo: "facil" };
  return { ok: true, motivo: null };
}
const MESES = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
// "13 DE DICIEMBRE" (en hora de Chile, sacado de COPA_FG.hasta: así basta cambiar la constante)
export function fgHastaTxt(C = COPA_FG) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(C.hasta || "");
  return m ? +m[3] + " DE " + MESES[+m[2] - 1] : "";
}
// PELEAS que cuentan para GANADAS / PERDIDAS: una persona con apodo contra la CPU en ARCADE, VERSUS (1 jugador) o
// SUPERVIVENCIA. NO cuentan: 2 jugadores, MIRAR, TORNEO, LOCURA, PRÁCTICA, LA CLASE, la demo, los desafíos ni los bonus.
// El juego las junta y manda un "lote" (modo "p") de vez en cuando: d = { g, p, s, l: { luchador: [usadas, ganadas] } }
export const PEL_MAX_ENVIO = 40; // peleas por lote (el juego manda cada 20 o al volver al menú)
export const PEL_MAX_DIA = 400; // peleas que se cuentan por apodo en un día (lo demás se ignora: ~16 h de juego sin parar)
export const TORNEO_MAX_DIA = 5; // torneos que suman COPA FESTIGAME por apodo en un día (t52/copa: ya no se usa, COPA_FG.torneo = 0)
export const pct = (g, p) => (g + p > 0 ? Math.round((100 * g) / (g + p)) : null);
export function plausiblePeleas(d, luchadorOk = () => true) {
  if (!d || typeof d !== "object") return false;
  const n = d.g + d.p;
  if (!esEnt(d.g, 0, PEL_MAX_ENVIO) || !esEnt(d.p, 0, PEL_MAX_ENVIO) || n < 1 || n > PEL_MAX_ENVIO) return false;
  if (!esEnt(d.s, MIN_SEG_PELEA * n, 1800 * n)) return false;
  if (!d.l || typeof d.l !== "object" || Array.isArray(d.l)) return false;
  const ks = Object.keys(d.l);
  if (!ks.length || ks.length > n) return false;
  let u = 0, g = 0;
  for (const k of ks) {
    const x = d.l[k];
    if (!luchadorOk(k) || !Array.isArray(x) || x.length !== 2 || !esEnt(x[0], 1, n) || !esEnt(x[1], 0, x[0])) return false;
    (u += x[0]), (g += x[1]);
  }
  return u === n && g === d.g;
}
// TORNEO ganado (modo "t"): d = { n: 4|6|8 jugadores, hum: cuántos HUMANOS (2 o más), peleas: las que jugó el campeón, tiempoSeg }
// El campeón tiene que ser HUMANO (el juego no lo ofrece si gana la CPU) y haber jugado al menos 1 pelea (la final siempre).
export function plausibleTorneo(d) {
  if (!d || typeof d !== "object" || ![4, 6, 8].includes(d.n)) return false;
  const rondas = d.n <= 4 ? 2 : 3;
  return esEnt(d.hum, 2, d.n) && esEnt(d.peleas, 1, rondas) && esEnt(d.tiempoSeg, MIN_SEG_PELEA * d.peleas, 7200);
}
// el luchador favorito de un apodo: el más usado (a igualdad, el que más ganó). luch = { k: [usadas, ganadas] }
export function favorito(luch) {
  let mejor = null;
  for (const [k, x] of Object.entries(luch || {})) if (Array.isArray(x) && (!mejor || x[0] > luch[mejor][0] || (x[0] === luch[mejor][0] && x[1] > luch[mejor][1]))) mejor = k;
  return mejor;
}
