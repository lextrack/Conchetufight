# Arquitectura y hallazgos — ConchetuFight 3.0

Notas técnicas sacadas de leer el código extraído (`site/jugar/`, versión
`v245`, `sw-lista.js` `v245-2cb93962`). Todo lo que hay aquí se puede
comprobar en los archivos que baja `scrape.py`.

## 1. Visión general

- Juego **100 % cliente**: un `<canvas id="game" width="1280" height="720">` a
  pantalla completa, sin framework, sin bundler y sin transpilación.
- El código se sirve como archivos sueltos y **legibles** (con comentarios y
  marcas de versión del tipo `t57/musica`, `t44/celular`). No está minificado
  ni ofuscado.
- El servidor solo aporta estáticos y tres endpoints relativos
  (`/api/stats`, `/api/ranking`, `/api/resumen`). Todo lo demás es lógica en
  el navegador (incluido el estado de la partida, que se guarda en
  `localStorage` con claves `cf3_*`).
- El juego mantiene su propia lista de recursos y su service worker para
  funcionar sin conexión (ver §4).

## 2. Archivos de código

Estos archivos —junto con los 101 archivos de código de `assets/` (`pixelfx/`
98, `img/` 2, `fx/` 1; 117 en total)— se versionan **byte a byte** en
`site/jugar/` tal cual los sirve el sitio. No hay hoja `.css` aparte: todo el CSS
va inline en `index.html`.

| Archivo | Bytes | Líneas | Papel |
|---|---:|---:|---|
| `index.html` | 200 587 | ~111 | Página única. Incluye la fuente *Press Start 2P* incrustada en base64 y carga los scripts en orden. |
| `game.js` | 4 272 109 | 70 895 | Todo el juego: motor, personajes, escenarios, HUD, menús, modo arcade, tazos, guardado… |
| `clase-profe.js` | 60 903 | 1 212 | Tutorial «La clase del Profe». |
| `fx-golpes.js` | 140 812 | 1 597 | Efectos de golpes (chispas, estelas, capas…). |
| `fx-vivo.js` | 22 541 | 426 | Cargador dinámico de efectos: `import()` de `assets/pixelfx/src/…`. |
| `tazos-catalogo.js` | 61 835 | 625 | Datos de los 100 tazos del álbum. |
| `tazos-arte.js` | 48 652 | 1 287 | Acabados (oro, plata, holográfico) y dibujos de los tazos. |
| `rank.js` | 14 647 | 287 | Ranking: cola local y envío a `/api/ranking`; importa `rank-reglas.js` y consulta `/api/resumen`. |
| `rank-reglas.js` | 14 145 | 210 | Reglas de puntos y apodos; se carga dinámicamente (`import("./rank-reglas.js?v=t52")`). |
| `stats.js` | 7 560 | 162 | Estadísticas anónimas: cola en `localStorage` y envío a `/api/stats`. |
| `sin-permiso.js` | 4 531 | 32 | Lista `CF_SIN_PERMISO`: contenido que no se muestra. |
| `offline.js` | 3 784 | 52 | Interruptor del service worker (prendido por defecto; apagado en `localhost` y en `?lab`). |
| `sw.js` | 8 734 | 161 | Service worker: cachés `cf3-codigo`, `cf3-archivos`, `cf3-meta`. |
| `sw-lista.js` | 74 060 | 2 | Inventario generado: `self.CF_LISTA = { version, codigo, archivos }`. |
| `pesos.js` | 47 401 | 2 | Tamaños en KB (`window.CF_PESOS`) para la barra de carga. |
| `manifest.webmanifest` | 676 | — | Manifiesto PWA (nombre, iconos, pantalla completa horizontal). |

Orden de carga en `index.html` (todos con `?v=st167` salvo `offline.js`):

```
pesos.js → sin-permiso.js → assets/fx/fx-data.js → assets/img/atlas3-paginas.js
→ tazos-catalogo.js → tazos-arte.js → stats.js → rank.js → game.js
→ clase-profe.js → assets/pixelfx/catalogo.js → fx-vivo.js → fx-golpes.js → offline.js
```

Nota: `assets/fx/fx-data.js`, `assets/img/atlas3-paginas.js` y
`assets/pixelfx/catalogo.js` están en `CF_LISTA.codigo` (se cargan como
scripts) y a la vez en `CF_LISTA.archivos` con huella sha1.

## 3. Recursos (`assets/` e `icons/`)

Inventario de `sw-lista.js` (versión `v245-2cb93962`):

| Carpeta / tipo | Archivos | Peso aprox. | Notas |
|---|---:|---:|---|
| `assets/img/` | 1042 | 332,7 MiB | Hojas de sprites (`.webp`), atlas de personajes (`atlas-*`, `atlas2-*`, `atlas3-*`), escenarios, retratos, tazos, 18 `.jpg`, `atlas3x-caballo-can.json`. |
| `assets/audio/` | 382 | 12,9 MiB | Voces de anunciador (`ann_*`), ayudantes (`ayu_*`), bloques (`blo_*`), etc., y música `mus57-*` (incluye variantes `-m` mono para móvil). |
| `assets/pixelfx/` | 98 | 0,87 MiB | Motor de partículas: `catalogo.js`, `package.json` y 96 módulos en `src/core/` y `src/fx/…`. |
| `assets/sfx46/` | 29 | 0,17 MiB | Efectos de sonido nuevos (`SFX vol. 1`). |
| `assets/fx/` | 4 | 0,43 MiB | `fx-data.js` y hojas `chispas-{golpe,fuerte,bloqueo}.webp`. |
| `assets/fonts/` | 2 | 0,14 MiB | `LilitaOne.ttf`, `PressStart2P.ttf`. |
| `icons/` | 4 | 0,33 MiB | Iconos PWA (192, 512, 512-maskable, apple-touch-icon). |
| `assets/cine/` | 2 | 1,1 MiB | **Fuera de `sw-lista.js`**: `hsd-ultra-alfa.mp4` y `.webm` (video del ultra de los Hermanos Sin Dolor, ver §6). |

Total espejo completo: **1579 archivos, 353,3 MiB**.

Pistas sobre el pipeline original (aparecen en comentarios y cabeceras):

- `sw-lista.js` y `pesos.js`: `herramientas/lista-offline.mjs`.
- `assets/img/atlas3-paginas.js`: `herramientas/paginar-atlas3.py` (parte las
  hojas 3.0 en páginas que el móvil puede dibujar).
- `assets/fx/chispas-*.webp`: `herramientas/recortar-chispas.py`.
- `assets/pixelfx/`: proyecto propio con `src/` y `package.json`.
- El autor referencia a menudo `docs/tNN-*.md` y `herramientas/*` que **no**
  se publican en el sitio.

URLs de recursos: las imágenes usan `assets/img/<nombre>.<ext>` y en algunos
casos `?v=<IMG_VER[n]>`; el audio `assets/audio/<nombre>.mp3` y las voces
`assets/sfx46/<archivo>.mp3?v=<VER>`. El service worker añade `?h=<sha1_10>`
solo en su propia caché.

## 4. Service worker y funcionamiento offline

`offline.js` registra `sw.js` cuando `OFFLINE = true` (valor actual) salvo en
`localhost`/`127.0.0.1` o con `?lab`. Se puede forzar con `?offline=1` y
apagar con `?offline=0`.

`sw.js` usa tres cachés:

- `cf3-codigo`: `index.html` y los JS del juego. Estrategia **network-first**
  (si hay red, siempre gana internet; si falla, lo guardado).
- `cf3-archivos`: recursos de `assets/` e `icons/`. Estrategia **cache-first**
  con clave `ruta?h=<sha1_10>`; si la huella cambia, se descarga de nuevo.
- `cf3-meta`: última copia de `CF_LISTA` leída de `sw-lista.js`.

Detalles:

- En cada navegación se relee `sw-lista.js` de la red (`cache: "no-store"`)
  para detectar versiones nuevas aunque el service worker no se haya
  actualizado.
- Los archivos que no están en `CF_LISTA.archivos`, los videos y las
  peticiones con `?r=` van siempre a la red; no se guardan.
- `sw-lista.js` trae `version` (p. ej. `v245-2cb93962`), `codigo` (15
  entradas) y `archivos` (1561 entradas: 1557 de `assets/` + 4 iconos), cada
  una con los **primeros 10 hex del sha1** del archivo. `scrape.py` verifica
  exactamente eso.

## 5. Endpoints del servidor

| Ruta | Uso | Quién la llama |
|---|---|---|
| `GET /jugar/` | `index.html` | navegación |
| `GET /jugar/<archivo>` | estáticos | navegador / service worker |
| `POST /api/stats` | estadísticas anónimas (cola en `cf3_stats_cola`) | `stats.js` (apagado en localhost) |
| `POST /api/ranking` | ranking (cola en `cf3_rank_cola`) | `rank.js` (apagado en localhost) |
| `GET /api/resumen` | resumen para el ranking | `rank.js` |

Comportamiento observado:

- Cualquier ruta inexistente bajo `/jugar/` responde **HTTP 200 con el
  `index.html`** (`text/html`, 375 766 bytes). Por eso el scraper ignora
  respuestas `text/html` al pedir recursos que no son HTML.
- Los videos aceptan `Range` (`206 Partial Content`), pero el juego los pide
  enteros con `fetch()` y los convierte en `Blob`.
- En `localhost` / `127.0.0.1` el juego no manda estadísticas ni ranking
  (`stats.js` y `rank.js` lo desactivan por código). Aun así, en el espejo
  local las rutas `/api/*` apuntan al propio servidor estático (404).

## 6. Videos (`assets/cine/`)

`game.js` define:

```js
function cineDatos() {
  return { hermanos: { src: "assets/cine/hsd-ultra-alfa", corto: 1.4, zoom: 0.14 } };
}
```

y `cineVideo(k)` hace `fetch(C.src + (mp4 ? ".mp4" : ".webm"))` según el
soporte de códecs (`video/mp4; codecs="avc1.4D401F"` o `video/webm`). Son los
dos únicos archivos del juego que no están en `sw-lista.js`; el scraper los
añade como `extra` (`EXTRA_ASSETS`).

## 7. Características de pruebas en el código

El juego está lleno de interruptores por URL y de modos de depuración. Se
listan con:

```bash
grep -ohE '[?&][a-zA-Z][a-zA-Z0-9_]{1,24}=' site/jugar/*.js | sort -u
```

Los más útiles están en `docs/TESTING.md`.

- El modo laboratorio (`?lab`, `lab.js`) **no está publicado**: `lab.js`
  devuelve el `index.html` de respaldo, así que no funciona ni en el sitio
  real ni en el espejo.
- El «modo administrador» existe (`?admin=<clave>`, guardado en
  `cf3_admin`), pero la clave no está en el código público.
- `game.js` expone varios objetos en `window` para pruebas e integración
  (`CF_LAB`, `CF_FX`, `CF_DEMO`, etc.).
