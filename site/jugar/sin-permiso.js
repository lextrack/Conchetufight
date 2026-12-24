/* ConchetuFight 3.0 - VERSIÓN DE PRUEBAS (23-nov). NO es el juego publicado.
   Solo Profesor Rossa y Guru Guru, solo el estudio Henkka Games y solo PRÁCTICA; no trae voces. Para sumar otro luchador o escenario hay que
   agregarlo aquí Y copiar sus imágenes desde el juego original (assets/img). */
window.CF_DEMO = {
  luchadores: ["prof", "salomon", "tutu", "leo", "popin", "carter", "huaso", "christian", "candy", "dostor", "botota", "flaco", "otakin", "rupertina", "salfate", "rating", "rocha", "pascuero", "ruperto", "pastelito", "ayuwoki", "blondon", "hermanos", "paul"], // 29-nov: EN PAUSA por falta de permiso (no se ven en ninguna parte salvo sus tazos): guru, paty, paolita, kike, slimming (+ pinto, que nunca entró). Lista y archivos en en-pausa/. Devolver: node herramientas/pausa.mjs devolver <clave> // 24-nov: + los dos jefes (Kike y Don Rating) // 3.0: Profe y Guru terminados; Salomón y Tutu en obra
  voces: ["prof_", "rat_", "roc_", "ann_", "radio_", "sismo_", "truco_", "inicio_", "sal_", "tutu_", "leo_", "pop_", "car_", "hua_", "chr_", "candy_", "dos_", "bot_", "fla_", "oti_", "rup_", "slf_", "rupo_", "ayu_", "pmc_", "pcuv_", "hsd_", "blo_", "pcuj_", "pcue_"], // t52/voces (7-dic): + voces reales del Pascuerito de Jorge Mancilla (pcuj_ tierno, pcue_ enojado) // t49 (6-dic): + voces reales de los Hermanos Sin Dolor (hsd_) y los Blondon Boys (blo_) // 3.0: voces reales del 2.0 (assets/audio). 24-nov: + Profe, Guru, Kike, Don Comedia, Rating, Rocha y el anunciador (el creador lo pidió)
  escenarios: ["henkka", "santalucia3", "valpo3", "plaza3", "lastarria3", "austral3", "navidad3", "festigame3", "vina3", "estadio3", "multiverso3", "metro3", "vega3", "fonda3", "torre3", "circo3", "ecuador3", "tv3", "micro3", "pucon3"], // 30-nov (t31/pucon): + PUCÓN // 30-nov: + EL ESTUDIO DE TV y LA MICRO // 28-nov: + LA TORRE, EL CIRCO y LA MITAD DEL MUNDO // 27-nov: + 5 mapas vivos (Estadio, Multiverso, Metro, Vega, Fonda) // 24-nov (tarde): + FESTIGAME, VIÑA y MORANDÉ // 24-nov: + LA VILLA DEL PASCUERO // 24-nov: + los cinco MAPAS VIVOS // el único mapa del demo: el estudio gamer. Los otros siguen en assets: "vega", "metro", "bar", "estadio"
  // combos más largos: ventana = segundos que el contador espera el golpe siguiente sin reiniciarse;
  // aturdido = cuánto más dura el rival atontado tras un golpe (1 = como el juego); malabares = golpes en el aire antes de caer (5 en el juego)
  combo: { ventana: 1.1, aturdido: 1.35, malabares: 8 },
};
window.CF_DEMO.escenarios.push("maisheet3"); // t43/maisheet (3-dic): el estudio de MAISHEET LIVE (evento)
window.CF_DEMO.escenarios.push("chiloe3"); // t50/chiloe (6-dic): PALAFITOS DE CHILOÉ
window.CF_DEMO.escenarios.push("talca3", "antofa3", "valdivia3", "ptomontt3", "ptarenas3"); // t57/mapas (22-dic): cinco lugares de Chile
window.CF_DEMO.escenarios.push("rapanui3"); // t57/rapanui (22-dic)
window.CF_DEMO.escenarios.push("aysen3"); // t51/aysen (6-dic): PUERTO AYSÉN (donde nació el juego)
window.CF_SIN_PERMISO = ["ruperto","prof","guru","salomon","tutu","carter","paty","popin","kike","leo","rupertina","otakin","paolita","flaco","willy","huaso","candy","kurt","pablo","bombo","dostor","pinto","rating","salfate","christian","botota","slimming","rocha","pastelito"].filter((k) => !window.CF_DEMO.luchadores.includes(k));
window.CF_ARTE_CON = {};
/* 29-nov: PERSONAJES EN PAUSA (no respondieron o el personaje es de un canal). No se eligen ni se ven en ninguna parte,
   salvo su TAZO (el tazo usa su retrato ret3-<clave>, que se queda en assets). Sus dibujos, hojas y voces se movieron a
   en-pausa/<clave>/ y NO se suben a internet. Su código (golpes, ficha) sigue en game.js, dormido.
   Para devolver a alguien: node herramientas/pausa.mjs devolver <clave>   (y para pausar: pausar <clave>)
   clave: [prefijos de sus archivos]. Esta lista la escribe herramientas/pausa.mjs: no editarla a mano. */
window.CF_PAUSA = {"guru":["guru"],"paolita":["paolita","pao","mig"],"kike":["kike"],"slimming":["slimming","sli"],"pinto":["pinto","pin"],"paty":["paty","pat"],"mapa_morande3":["morande"]};
// ¿este archivo (nombre sin extensión) es de alguien en pausa? Los retratos ret3-* se quedan (son los de sus tazos).
window.CF_EN_PAUSA = (n) => {
  n = String(n || "").replace(/^.*\//, "").replace(/\?.*$/, "").replace(/\.[a-z0-9]+$/i, "");
  if (n.startsWith("ret3-")) return null;
  const t = n.split(/[-_:]/);
  for (const k in window.CF_PAUSA) if (window.CF_PAUSA[k].some((p) => t.includes(p))) return k;
  return null;
};
