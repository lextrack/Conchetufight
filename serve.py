#!/usr/bin/env python3

from __future__ import annotations

import argparse
import errno
import http.server
import os
import sys
from functools import partial
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent

MIME = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".ttf": "font/ttf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
}

QUIET = False


class Handler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        ext = os.path.splitext(str(path))[1].lower()
        return MIME.get(ext) or super().guess_type(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt, *args):
        if not QUIET:
            sys.stderr.write("[serve] %s - %s\n" % (self.address_string(), fmt % args))


def main(argv: list[str] | None = None) -> int:
    global QUIET
    ap = argparse.ArgumentParser(description="Servidor estático local para el espejo de ConchetuFight 3.0.")
    ap.add_argument("--dir", default=str(REPO_ROOT / "site"),
                    help="carpeta que contiene jugar/ (por defecto: site/)")
    ap.add_argument("--bind", default="127.0.0.1", help="dirección de escucha (por defecto: 127.0.0.1)")
    ap.add_argument("--port", type=int, default=8765, help="puerto (por defecto: 8765)")
    ap.add_argument("--quiet", action="store_true", help="no registrar peticiones")
    args = ap.parse_args(argv)
    QUIET = args.quiet

    root = Path(args.dir).expanduser().resolve()
    game = root / "jugar"
    if not (game / "index.html").is_file():
        log(f"[serve] no se encontró {game / 'index.html'}")
        log("[serve] ejecuta primero:  python3 scrape.py sync")
        return 1

    handler = partial(Handler, directory=str(root))
    try:
        httpd = http.server.ThreadingHTTPServer((args.bind, args.port), handler)
    except OSError as ex:
        if ex.errno == errno.EADDRINUSE:
            log(f"[serve] el puerto {args.port} está ocupado; prueba con --port {args.port + 1}")
        else:
            log(f"[serve] no se pudo abrir {args.bind}:{args.port}: {ex}")
        return 1

    host = "localhost" if args.bind in ("127.0.0.1", "0.0.0.0", "") else args.bind
    log(f"[serve] espejo: {root}")
    log(f"[serve] jugando en: http://{host}:{args.port}/jugar/")
    log("[serve] Ctrl+C para parar")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        log("\n[serve] adiós")
    finally:
        httpd.server_close()
    return 0


def log(msg: str) -> None:
    print(msg, flush=True)


if __name__ == "__main__":
    sys.exit(main())
