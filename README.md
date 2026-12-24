# ConchetuFight 3.0 — espejo local y estudio de su código

Copia reproducible + documentación de [conchetufight.cl/jugar/](https://conchetufight.cl/jugar/), hecha para estudiar, depurar y
probar el juego en local. **El repositorio incluye el código original del juego
tal cual se extrae** (HTML, JS, JSON y manifest; el CSS va inline en
`index.html`), además de las herramientas para traer el resto (imágenes, audio,
video, fuentes) y el catálogo de versiones.

| Upstream | Inventario | Requisitos | Licencia |
|---|---|---|---|
| `https://conchetufight.cl/jugar/` | 1579 archivos · 353,3 MiB: 117 de código versionado + binarios ([catálogo](catalog/upstream.json)) | Python 3.9+ (solo stdlib) | MIT para herramientas/docs ([LICENSE](LICENSE)); el juego no está cubierto |

## ¿Es una decompilación?

No en el sentido clásico (no hay binario ni bytecode que descompilar): el sitio
sirve **JavaScript legible tal cual**, sin minificar ni ofuscar. Esto es más
bien un **espejo reproducible + ingeniería inversa ligera**: extraer el cliente
completo byte a byte, verificarlo contra las huellas que el propio juego
publica, guardar un catálogo por versión y documentar cómo está hecho.

## Cómo lo hicieron los autores (inferido del código)

- **Todo corre en el navegador**: un `<canvas>` de 1280×720, sin framework,
  bundler ni build previo. Son archivos sueltos (`index.html` + ~14 JS)
  cargados con `<script>` y `?v=st167`.
- **`game.js` es un monolito de ~4,2 MB y 70 895 líneas**, escrito a mano y
  comentado, organizado por «tandas» (`t43`, `t57`…) con bloques
  `/* >>> tNN/… */`. El resto son módulos por tema: tutorial, efectos, tazos,
  ranking, estadísticas y motor de partículas (`assets/pixelfx/`).
- **Se apoyan en herramientas y docs internos no publicados**
  (`herramientas/lista-offline.mjs`, `paginar-atlas3.py`, `recortar-chispas.py`,
  `docs/tNN-*.md`…), citados en los comentarios pero que no se sirven.
- **Arte y sonido**: hojas `.webp`/atlas paginados para móvil, `.mp3` por
  categorías (voces, música, SFX) y fuentes TTF; el código nombra a los autores
  de música y efectos.
- **PWA casera**: `manifest.webmanifest` y service worker (`offline.js`,
  `sw.js`, `sw-lista.js`). `sw-lista.js` es un inventario generado con la
  versión y el sha1 de cada recurso; el SW guarda el código con
  *network-first* y los recursos con *cache-first* usando esa huella.
- **Versionado por tandas**: ~150 interruptores por URL (`?fx=0`, `?rank47=0`,
  `?navi57=0`…), un «laboratorio» (`?lab`) cuyo `lab.js` no está publicado y
  un modo administrador con clave oculta.
- **Servidor mínimo**: estáticos + tres endpoints relativos (`/api/stats`,
  `/api/ranking`, `/api/resumen`). Las rutas inexistentes devuelven
  `index.html` con HTTP 200. Los videos del ultra
  (`assets/cine/hsd-ultra-alfa.{mp4,webm}`) quedan fuera de `sw-lista.js`.

Detalle completo en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## ¿Para qué sirve este repo?

- **Jugar y depurar en local** sin red: editar `site/jugar/`, poner
  breakpoints, romper cosas y volver al estado original con `sync` o
  `git checkout`.
- **Seguir versiones del juego**: `catalog/upstream.json` es la foto de la
  versión sincronizada (versión, totales, sha256 del código y sha1 de cada
  recurso); `scrape.py check` avisa cuando upstream cambia.
- **Documentar el hallazgo**: archivos, service worker, APIs y trucos de prueba.
- **Código original tal cual**: `index.html`, los JS y los JSON se versionan
  byte a byte sin comentarlos ni reformatearlos; los binarios (imágenes,
  audio, video, fuentes) quedan fuera de Git y se bajan con `sync`.

## Scripts y uso

| Archivo | Para qué |
|---|---|
| `scrape.py` | Extrae, actualiza y verifica el espejo (`sync`, `check`, `verify`). |
| `serve.py` | Sirve `site/` en local con MIME correctos y sin caché. |
| `Makefile` | Atajos: `make sync`, `code`, `check`, `verify`, `test`, `serve`, `clean`. |
| `tests/test_scrape.py` | 15 pruebas unitarias (`unittest`). |
| `.github/workflows/` | CI (tests) y `upstream-sync` (actualiza código + catálogo cada mes). |

```bash
python3 scrape.py sync     # baja/actualiza el espejo en site/jugar/ (~353 MiB, ~45 s)
python3 scrape.py verify   # comprueba integridad (tamaño, sha256, sha1)
python3 serve.py           # http://127.0.0.1:8765/jugar/  (pasa el +18 con Enter)
```

### `scrape.py`

| Comando | Qué hace | Salida |
|---|---|---|
| `sync` (por defecto) | Descarga/actualiza el espejo y el catálogo. Reanudable. | `0` ok · `1` error/discrepancia |
| `sync --only code` | Solo código (HTML, JS y JSON, ~6 MB). | igual |
| `sync --dry-run` | Muestra el plan sin descargar. | `0` |
| `check` | Compara upstream con el catálogo; no baja imágenes ni audio. | `0` al día · `1` cambios · `3` error red |
| `verify` | Verifica el espejo local contra su estado. Sin red. | `0` íntegro · `1` problemas |

Opciones: `--out DIR`, `--workers N` (8), `--timeout S`, `--force`,
`--no-prune`, `--catalog RUTA|none`. Más en `python3 scrape.py --help`.

**Cómo actualiza:** relee `sw-lista.js` (versión + sha1 de cada recurso),
`pesos.js`, `index.html` y `manifest.webmanifest`. El código se vuelve a pedir
siempre (~6 MB) y solo se sobrescribe si cambió su sha256; los recursos se
saltan si ya cumplen el sha1 y se verifica cada descarga; lo nuevo detectado en
HTML/JS se añade (los videos van aparte, en `EXTRA_ASSETS`); lo que ya no está
en upstream se borra (`--no-prune` lo evita); las respuestas que son el
`index.html` de respaldo se ignoran.

```bash
python3 scrape.py check     # 1 = hay cambios; dice cuáles sin bajar el espejo
python3 scrape.py sync      # actualiza site/jugar/ y catalog/upstream.json
python3 scrape.py verify
git add -A && git commit -m "chore: sync upstream vNNN"
```

### `serve.py`

`python3 serve.py [--port 8765] [--bind 127.0.0.1] [--dir site] [--quiet]`.
En `localhost` el propio juego desactiva su service worker, así que siempre se
lee del disco. Interruptores por URL y notas de depuración en
[docs/TESTING.md](docs/TESTING.md).

## Estructura

```
scrape.py  serve.py  Makefile  README.md  LICENSE
catalog/upstream.json     instantánea versionada
docs/                     ARCHITECTURE.md (hallazgos) · TESTING.md (probar/depurar)
tests/  .github/workflows/    pruebas unitarias · CI y upstream-sync
site/jugar/               código del juego (versionado, tal cual) + binarios (ignorados)
```

## Autoría y licencia

Las herramientas, la documentación y el catálogo de este repositorio se publican
bajo [MIT](LICENSE). El código original de ConchetuFight 3.0 se incluye sin
modificar únicamente con fines de estudio y archivo; junto con sus recursos
(arte, música, efectos, personajes y marcas) pertenece a sus autores y queda
fuera de esa licencia. Si algún autor pide retirarlo, se atiende.
