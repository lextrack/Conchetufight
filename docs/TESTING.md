# Probar y depurar en local

## Levantar el espejo

```bash
python3 scrape.py sync            # completa site/jugar/ con los binarios que falten (~353 MiB)
python3 serve.py                  # http://127.0.0.1:8765/jugar/
# o directamente:
python3 -m http.server 8765 --bind 127.0.0.1 --directory site
```

El código del juego (HTML, JS y JSON) ya viene en el repo dentro de `site/jugar/`;
`sync` solo se baja los recursos binarios (imágenes, audio, video, fuentes) que
Git ignora.

- `serve.py` añade MIME correctos (`.webmanifest`, `.webp`, `.mp3`, `.mp4`…)
  y `Cache-Control: no-store`, para que un cambio en el código se vea al
  recargar (`Ctrl+Shift+R` si el navegador se empeña).
- En `localhost`/`127.0.0.1` el propio `offline.js` mantiene apagado el
  service worker: no hay caché vieja ni archivos de versiones anteriores.
  `serve.py` escucha solo en `127.0.0.1` por defecto.
- Sin binarios (o con `python3 scrape.py sync --only code`, ~6 MB para
  actualizar solo el código) el juego se queda en la pantalla de carga, pero el
  Debugger funciona para leer y depurar scripts.

## Editar y probar cambios

1. Edita cualquier archivo de `site/jugar/` (por ejemplo `game.js`).
2. Recarga `http://127.0.0.1:8765/jugar/`.
3. Para volver al estado original de upstream:
   `git checkout -- site/jugar/<archivo>` o `python3 scrape.py sync` (el código
   se vuelve a pedir y se sobrescribe si difiere; los recursos se verifican por
   sha1).
4. `python3 scrape.py verify` comprueba que todo el espejo coincide con las
   huellas de la última sincronización.

> En `site/jugar/` el código (HTML/JS/JSON) sí está versionado en Git; los
> recursos binarios están en `.gitignore`. Si editas código para probar,
> aparecerá como cambio en `git status` hasta que lo restaures.

## Pantallas y arranque (para orientarse)

1. Aviso `+18` → se pasa con `Enter`.
2. Portada 3.0 (`PRESS START`, mayo 2024: `v245`).
3. `game.js` se organiza en secciones marcadas con `/* >>> … */` y
   comentarios `tNN/…` (cada número es una tanda de cambios). Búsquedas
   útiles: `CINE DEL ULTRA`, `LABORATORIO`, `CF_LAB`, `MODO ADMINISTRADOR`,
   `SUPER`, `TAZOS`, `GUARDADO`.

## Interruptores por URL

Todos se pasan a `http://127.0.0.1:8765/jugar/?…&…`.

| Parámetro | Efecto | Dónde |
|---|---|---|
| `offline=0` / `offline=1` | apaga/prende el service worker en ese navegador (queda anotado en `cf3_offline`) | `offline.js` |
| `stats=0` / `stats=1` | apaga/prende el envío de estadísticas en ese aparato | `stats.js` |
| `rank47=0` / `rank47=1` | apaga/prende el ranking (en localhost está apagado salvo `rank47=1`) | `rank.js`, `game.js` |
| `fx=0` | usa las chispas «originales» en vez de `CF_FX` (pixelfx) | `game.js` |
| `hud=0\|A\|B\|C` | variante de HUD | `game.js` |
| `menu35=a\|b\|0` | variante de menú (`0` = menú anterior) | `game.js` |
| `navi57=0` / `navi57=nuevo` | quita la portada de Navidad / fuerza la nueva | `game.js` |
| `festi46=0` / `festi46=1` | fuerza el escenario/evento FESTIGAME apagado o prendido | `game.js` |
| `completo` | portada e intro completas (sin recortes) | `game.js` |
| `vida=0`, `fluidez=0` | apagan los ajustes de golpes y de fluidez (tanda 40) | `game.js` |
| `liv43=0` | vuelve a las hojas de chispas `.png` en vez de `.webp` | `game.js` |
| `rat53=0`, `rat55v=0` | usan las voces/arte anteriores a esas tandas | `game.js` |
| `lab` | laboratorio: **no disponible**, `lab.js` no está publicado | `game.js` |
| `admin=<clave>` / `admin=salir` | modo administrador del creador (clave desconocida) | `game.js` |

Hay ~150 parámetros; se listan todos con:

```bash
grep -ohE '[?&][a-zA-Z][a-zA-Z0-9_]{1,24}=' site/jugar/*.js | sort -u
```