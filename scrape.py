#!/usr/bin/env python3

from __future__ import annotations

import argparse
import concurrent.futures
import hashlib
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent
BASE = "https://conchetufight.cl/jugar/"
UA = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0 conchetu-mirror/2.0"

CODE_EXTRA = ("sw.js", "sw-lista.js", "manifest.webmanifest")

EXTRA_ASSETS = (
    "assets/cine/hsd-ultra-alfa.mp4",
    "assets/cine/hsd-ultra-alfa.webm",
)

MEDIA_EXT = {
    ".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico",
    ".mp3", ".ogg", ".wav", ".mp4", ".webm", ".woff", ".woff2", ".ttf",
}
CODE_EXT = {".js", ".mjs", ".html", ".htm", ".json", ".webmanifest", ".css"}
HEAVY_EXT = {".webp", ".jpg", ".jpeg"}

STATE_SCHEMA = 2
CATALOG_SCHEMA = 1

KIND_NAMES = {"code": "código", "asset": "recursos", "extra": "extras"}
ACTION_NAMES = {"added": "nuevos", "updated": "actualizados", "removed": "eliminados"}
ACTION_SYMBOLS = {"added": "+", "updated": "~", "removed": "-"}

TEXT_EXT = (".html", ".htm")


class ScrapeError(RuntimeError):
    pass


def log(msg: str) -> None:
    print(msg, flush=True)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def sha1_hex(data: bytes) -> str:
    return hashlib.sha1(data).hexdigest()


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def file_hashes(path: Path) -> tuple[int, str, str]:
    h1 = hashlib.sha1()
    h2 = hashlib.sha256()
    n = 0
    with open(path, "rb") as f:
        while True:
            chunk = f.read(1 << 20)
            if not chunk:
                break
            h1.update(chunk)
            h2.update(chunk)
            n += len(chunk)
    return n, h1.hexdigest(), h2.hexdigest()


def human_mib(n: int) -> str:
    return f"{n / 1048576:.1f} MiB"


def strip_query(rel: str) -> str:
    return rel.split("?", 1)[0].split("#", 1)[0]


def safe_rel(rel: str) -> str:
    rel = urllib.parse.unquote(strip_query(rel)).strip().replace("\\", "/")
    parts: list[str] = []
    for p in rel.split("/"):
        if p in ("", "."):
            continue
        if p == "..":
            raise ValueError(f"ruta sospechosa: {rel!r}")
        parts.append(p)
    return "/".join(parts)


def write_atomic(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".part")
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, path)


def write_json_atomic(path: Path, obj: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def parse_cf_lista(text: str) -> dict:
    m = re.search(r"self\.CF_LISTA\s*=\s*(\{[\s\S]*\})\s*;", text)
    if not m:
        raise ScrapeError("no se encontró self.CF_LISTA en sw-lista.js")
    try:
        data = json.loads(m.group(1))
    except ValueError as ex:
        raise ScrapeError(f"CF_LISTA no es JSON válido: {ex}") from ex
    if not isinstance(data, dict) or "archivos" not in data:
        raise ScrapeError("CF_LISTA no tiene la forma esperada")
    return data


def parse_cf_pesos(text: str) -> dict:
    m = re.search(r"window\.CF_PESOS\s*=\s*(\{[\s\S]*\})\s*;", text)
    if not m:
        return {}
    try:
        data = json.loads(m.group(1))
    except ValueError:
        return {}
    return data if isinstance(data, dict) else {}


def html_refs(html: str) -> list[str]:
    out: list[str] = []
    for m in re.finditer(
        r"""\b(?:src|href)\s*=\s*["']([^"']+)["']|\bsrcset\s*=\s*["']([^"']+)["']""",
        html,
        re.I,
    ):
        if m.group(2):
            val = m.group(2).split(",")[0].strip().split(" ")[0]
        else:
            val = m.group(1)
        val = val.strip()
        if val and not re.match(r"^(data:|https?:|//|#|mailto:|javascript:)", val, re.I):
            out.append(val)
    return out


_JS_ASSET_RE = re.compile(
    r"""["'`]((?:assets|icons)/[A-Za-z0-9_./\-]+\.(?:m?js|json|webmanifest|webp|png|jpg|jpeg|gif|svg|mp3|ogg|wav|mp4|webm|ttf|woff2?))(?:\?[^"'`\n]*)?["'`]"""
)
_JS_ROOT_RE = re.compile(
    r"""["'`](\.?/?[A-Za-z0-9_][A-Za-z0-9_./\-]*\.(?:m?js|json|webmanifest))(?:\?[^"'`\n]*)?["'`]"""
)


def js_refs(text: str) -> set[str]:
    found: set[str] = set()
    for rx in (_JS_ASSET_RE, _JS_ROOT_RE):
        for m in rx.finditer(text):
            found.add(m.group(1))
    return found

def fetch_url(url: str, timeout: float = 30.0, retries: int = 4) -> tuple[bytes, str]:
    last: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": UA,
                    "Accept": "*/*",
                    "Accept-Encoding": "identity",
                    "Referer": BASE,
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as r:
                ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                return r.read(), ctype
        except urllib.error.HTTPError as ex:
            last = ex
            if ex.code < 500 and ex.code not in (408, 429):
                break
        except Exception as ex:
            last = ex
        time.sleep(0.5 * (2 ** attempt))
    assert last is not None
    raise last


def _is_code_rel(rel: str) -> bool:
    return os.path.splitext(rel)[1].lower() in CODE_EXT


def _infer_kind(rel: str) -> str:
    if _is_code_rel(rel):
        return "code"
    if rel in EXTRA_ASSETS or rel.startswith("assets/cine/"):
        return "extra"
    return "asset"


def _record_kind(rel: str, rec: dict) -> str:
    kind = rec.get("kind")
    return kind if kind in ("code", "asset", "extra") else _infer_kind(rel)


@dataclass
class Entry:
    rel: str
    kind: str
    sha1: str | None = None
    source: str = "sw-lista"


class Mirror:
    def __init__(
        self,
        out_dir: Path,
        *,
        workers: int = 8,
        timeout: float = 30.0,
        force: bool = False,
        only: str = "all",
        prune: bool = True,
        catalog_path: Path | None = None,
    ) -> None:
        self.out_dir = Path(out_dir).resolve()
        self.root = self.out_dir / "jugar"
        self.meta_dir = self.root / "_meta"
        self.state_path = self.meta_dir / "mirror.json"
        self.catalog_path = catalog_path
        self.workers = max(1, int(workers))
        self.timeout = float(timeout)
        self.force = bool(force)
        self.only = only
        self.prune = bool(prune)

        self.lock = threading.Lock()
        self.prefetch: dict[str, bytes] = {}
        self.plan: list[Entry] = []
        self.records: dict[str, dict] = {}
        self.version = "?"
        self.pesos: dict[str, int] = {}
        self.errors: list[tuple[str, str]] = []
        self.mismatches: list[str] = []
        self.done = 0
        self.total = 0
        self.bytes = 0
        self.start = time.time()

    def url_for(self, rel: str) -> str:
        return BASE + urllib.parse.quote(rel, safe="/")

    def local_path(self, rel: str) -> Path:
        p = self.root.joinpath(*rel.split("/")).resolve()
        if p != self.root and self.root not in p.parents:
            raise ValueError(f"ruta fuera del espejo: {rel!r}")
        return p

    @staticmethod
    def _display_path(p: Path | None) -> str:
        if p is None:
            return "-"
        try:
            return p.resolve().relative_to(REPO_ROOT).as_posix()
        except ValueError:
            return str(p)

    def _progress(self) -> None:
        el = max(0.001, time.time() - self.start)
        mb = self.bytes / 1048576
        log(f"[{self.done:4d}/{self.total}] {100.0 * self.done / max(1, self.total):5.1f}%  "
            f"{mb:7.1f} MB  {mb / el:6.2f} MB/s  errores={len(self.errors)}")

    def gather_remote(self) -> list[Entry]:
        sw_bytes, _ = fetch_url(BASE + "sw-lista.js", self.timeout)
        self.prefetch["sw-lista.js"] = sw_bytes
        cf = parse_cf_lista(sw_bytes.decode("utf-8", "replace"))
        self.version = str(cf.get("version") or "?")
        codigo = list(cf.get("codigo") or [])

        archivos: dict[str, str] = {}
        for k, v in (cf.get("archivos") or {}).items():
            try:
                archivos[safe_rel(str(k))] = str(v)
            except ValueError:
                continue

        try:
            pb, _ = fetch_url(BASE + "pesos.js", self.timeout)
            self.prefetch["pesos.js"] = pb
            self.pesos = parse_cf_pesos(pb.decode("utf-8", "replace")).get("f") or {}
        except Exception as ex:
            log(f"[warn] pesos.js: {ex}")
            self.pesos = {}

        html_bytes, _ = fetch_url(BASE, self.timeout)
        self.prefetch["index.html"] = html_bytes
        html = html_bytes.decode("utf-8", "replace")

        icon_refs: list[str] = []
        try:
            mf_bytes, _ = fetch_url(BASE + "manifest.webmanifest", self.timeout)
            self.prefetch["manifest.webmanifest"] = mf_bytes
            mf = json.loads(mf_bytes.decode("utf-8", "replace"))
            for ic in (mf.get("icons") or []):
                icon_refs.append(str(ic.get("src") or ""))
        except Exception as ex:
            log(f"[warn] manifest.webmanifest: {ex}")

        refs: list[str] = []
        for r in html_refs(html) + icon_refs:
            try:
                rel = safe_rel(r)
            except ValueError:
                continue
            if rel:
                refs.append(rel)

        code: list[str] = ["index.html"]

        def add_code(r: str) -> None:
            if r and r not in code:
                code.append(r)

        for c in codigo + list(CODE_EXTRA):
            try:
                add_code(safe_rel(c))
            except ValueError:
                continue
        for r in refs:
            if _is_code_rel(r) or (r not in archivos and os.path.splitext(r)[1].lower() not in MEDIA_EXT):
                add_code(r)

        entries: dict[str, Entry] = {}
        for r in code:
            h = (archivos.get(r) or "")[:10] or None
            entries[r] = Entry(r, "code", h, "html" if r == "index.html" else ("sw-lista" if h else "codigo"))

        for r in EXTRA_ASSETS:
            if r not in entries and r not in archivos:
                entries[r] = Entry(r, "extra", None, "extra")
        for r in refs:
            if r in entries or r in archivos:
                continue
            entries[r] = Entry(r, "extra", None, "html")

        for r, h in archivos.items():
            if r in entries:
                continue
            if _is_code_rel(r):
                entries[r] = Entry(r, "code", (h or "")[:10] or None, "sw-lista")
            else:
                entries[r] = Entry(r, "asset", (h or "")[:10] or None, "sw-lista")

        code_e = [entries[r] for r in entries if entries[r].kind == "code"]
        extra_e = [e for e in entries.values() if e.kind == "extra"]

        def size_hint(e: Entry) -> int:
            if e.kind != "asset":
                return 0
            key = e.rel[len("assets/"):] if e.rel.startswith("assets/") else e.rel
            try:
                return int(self.pesos.get(key, 0) or 0)
            except (TypeError, ValueError):
                return 0

        asset_e = sorted(
            (e for e in entries.values() if e.kind == "asset"),
            key=lambda e: (1 if os.path.splitext(e.rel)[1].lower() in HEAVY_EXT else 0, -size_hint(e), e.rel),
        )
        self.plan = code_e + extra_e + asset_e
        return self.plan

    def _ok_rec(self, url: str, status: str, n: int, h1: str, h2: str, expected: str | None) -> dict:
        rec = {"url": url, "status": status, "bytes": n, "sha1": h1, "sha256": h2}
        if expected:
            rec["expected_sha1"] = expected
        return rec

    def _store(self, e: Entry, rec: dict) -> None:
        rec = {"kind": e.kind, **rec}
        with self.lock:
            self.records[e.rel] = rec
            self.done += 1
            self.bytes += int(rec.get("bytes") or 0)
            d = self.done
        if d == self.total or d % 25 == 0:
            self._progress()

    def download_entry(self, e: Entry) -> None:
        url = self.url_for(e.rel)
        dest = self.local_path(e.rel)
        try:
            dest.parent.mkdir(parents=True, exist_ok=True)
        except OSError as ex:
            with self.lock:
                self.errors.append((e.rel, str(ex)))
            self._store(e, {"url": url, "status": "error", "error": str(ex)})
            return

        prefetched = self.prefetch.pop(e.rel, None)
        local = file_hashes(dest) if (dest.is_file() and dest.stat().st_size > 0) else None

        if local is not None and not self.force:
            if e.kind == "asset" and e.sha1 and local[1].startswith(e.sha1):
                self._store(e, self._ok_rec(url, "cached", local[0], local[1], local[2], e.sha1))
                return
            if e.kind == "extra":
                self._store(e, self._ok_rec(url, "cached", local[0], local[1], local[2], None))
                return

        data: bytes | None = prefetched
        err: str | None = None
        if data is None:
            for attempt in range(4):
                try:
                    d, ctype = fetch_url(url, self.timeout, retries=1)
                    if ctype == "text/html" and not e.rel.endswith(TEXT_EXT):
                        err = "respuesta HTML (¿la ruta no existe?)"
                        break
                    data = d
                    break
                except Exception as ex:
                    err = str(ex)
                    time.sleep(0.5 * (2 ** attempt))
        if data is None:
            with self.lock:
                self.errors.append((e.rel, err or "error desconocido"))
            self._store(e, {"url": url, "status": "error", "error": err or "error desconocido"})
            return

        n = len(data)
        h1 = sha1_hex(data)
        h2 = sha256_hex(data)
        bad_hash = bool(e.sha1 and not h1.startswith(e.sha1))
        if bad_hash:
            with self.lock:
                self.mismatches.append(e.rel)
            log(f"[ojo] sha1 distinto en {e.rel}: esperado {e.sha1}..., recibido {h1[:10]}...")
        status = "mismatch" if bad_hash else "ok"

        if e.kind == "code":
            if local is not None and local[2] == h2:
                self._store(e, self._ok_rec(url, "cached", local[0], local[1], local[2], e.sha1))
                return
            write_atomic(dest, data)
            self._store(e, self._ok_rec(url, status, n, h1, h2, e.sha1))
            return

        if e.kind == "asset":
            write_atomic(dest, data)
            self._store(e, self._ok_rec(url, status, n, h1, h2, e.sha1))
            return

        write_atomic(dest, data)
        self._store(e, self._ok_rec(url, "ok", n, h1, h2, None))

    def scan_extra_refs(self) -> list[str]:
        known = set(self.records)
        candidates: set[str] = set()
        skip = {"index.html", "sw.js", "sw-lista.js", "pesos.js", "offline.js"}
        for rel in list(self.records):
            if rel in skip or "/" in rel or not rel.endswith((".js", ".mjs")):
                continue
            if self.records[rel].get("kind") != "code":
                continue
            p = self.local_path(rel)
            try:
                txt = p.read_text("utf-8", errors="replace")
            except OSError:
                continue
            for cand in js_refs(txt):
                try:
                    c = safe_rel(cand)
                except ValueError:
                    continue
                if c and c not in known:
                    candidates.add(c)

        added: list[str] = []
        for rel in sorted(candidates):
            ext = os.path.splitext(rel)[1].lower()
            kind = "code" if ext in (".js", ".mjs", ".json", ".webmanifest") else "extra"
            url = self.url_for(rel)
            try:
                data, ctype = fetch_url(url, self.timeout, retries=1)
            except Exception:
                continue
            if ctype == "text/html" and not rel.endswith(TEXT_EXT):
                continue
            dest = self.local_path(rel)
            old = file_hashes(dest) if (dest.is_file() and dest.stat().st_size > 0) else None
            h1 = sha1_hex(data)
            h2 = sha256_hex(data)
            changed = old is None or old[2] != h2
            if changed:
                write_atomic(dest, data)
                added.append(rel)
                log(f"[extra] + {rel} ({len(data)} bytes, descubierto en JS)")
            self.records[rel] = {
                "kind": kind, "url": url, "status": "ok" if changed else "cached",
                "bytes": len(data), "sha1": h1, "sha256": h2, "discovered": "js-scan",
            }
        return added

    def _prune_empty_dirs(self) -> None:
        if not self.root.is_dir():
            return
        dirs = sorted((x for x in self.root.rglob("*") if x.is_dir()),
                      key=lambda x: len(x.parts), reverse=True)
        for p in dirs:
            rel = p.relative_to(self.root).as_posix()
            if rel == "_meta" or rel.startswith("_meta/"):
                continue
            try:
                p.rmdir()
            except OSError:
                pass

    def load_state(self) -> dict:
        if not self.state_path.is_file():
            return {}
        try:
            data = json.loads(self.state_path.read_text("utf-8"))
        except (OSError, ValueError) as ex:
            log(f"[warn] no se pudo leer {self.state_path}: {ex}")
            return {}
        files = data.get("files")
        if not isinstance(files, dict):
            return {}
        for rel, rec in list(files.items()):
            if isinstance(rec, dict) and "kind" not in rec:
                rec["kind"] = _infer_kind(rel)
        return data

    def load_reference(self) -> tuple[str | None, dict | None]:
        if self.catalog_path is not None and self.catalog_path.is_file():
            try:
                c = json.loads(self.catalog_path.read_text("utf-8"))
                ref = {
                    "version": c.get("sw_lista_version"),
                    "code": {r: v.get("sha256") for r, v in (c.get("code") or {}).items()},
                    "extra": {r: v.get("sha256") for r, v in (c.get("extras") or {}).items()},
                    "asset": {r: v.get("sha1") for r, v in (c.get("assets") or {}).items()},
                }
                return self._display_path(self.catalog_path), ref
            except (OSError, ValueError) as ex:
                log(f"[warn] catálogo ilegible ({ex}); se usa el estado del espejo")
        st = self.load_state()
        if st:
            files = st.get("files") or {}
            ref = {"version": st.get("sw_lista_version"), "code": {}, "extra": {}, "asset": {}}
            for rel, rec in files.items():
                kind = _record_kind(rel, rec)
                if kind == "asset":
                    prefix = rec.get("expected_sha1") or str(rec.get("sha1") or "")[:10]
                    ref["asset"][rel] = prefix
                else:
                    ref[kind][rel] = rec.get("sha256")
            return self._display_path(self.state_path), ref
        return None, None

    def _build_catalog(self) -> dict:
        totals = {"files": 0, "bytes": 0, "code": 0, "assets": 0, "extras": 0}
        by_ext: dict[str, dict[str, int]] = {}
        code: dict[str, dict] = {}
        extras: dict[str, dict] = {}
        assets: dict[str, dict] = {}
        for rel, rec in sorted(self.records.items()):
            kind = rec.get("kind", "asset")
            n = int(rec.get("bytes") or 0)
            totals["files"] += 1
            totals["bytes"] += n
            totals[{"code": "code", "asset": "assets", "extra": "extras"}[kind]] += 1
            ext = os.path.splitext(rel)[1].lower().lstrip(".") or "(sin extensión)"
            slot = by_ext.setdefault(ext, {"files": 0, "bytes": 0})
            slot["files"] += 1
            slot["bytes"] += n
            if kind == "code":
                code[rel] = {"bytes": n, "sha256": rec.get("sha256")}
            elif kind == "extra":
                extras[rel] = {"bytes": n, "sha256": rec.get("sha256")}
            else:
                prefix = rec.get("expected_sha1") or str(rec.get("sha1") or "")[:10]
                assets[rel] = {"bytes": n, "sha1": prefix}
        return {
            "schema": CATALOG_SCHEMA,
            "base": BASE,
            "sw_lista_version": self.version,
            "synced_at": now_iso(),
            "totals": totals,
            "by_extension": dict(sorted(by_ext.items(), key=lambda kv: (-kv[1]["bytes"], kv[0]))),
            "code": code,
            "extras": extras,
            "assets": assets,
        }

    @staticmethod
    def _hash_changed(kind: str, old: dict, new: dict) -> bool:
        if kind == "asset":
            oh = old.get("expected_sha1") or str(old.get("sha1") or "")[:10]
            nh = new.get("expected_sha1") or str(new.get("sha1") or "")[:10]
            return bool(oh and nh and oh != nh)
        oh = old.get("sha256")
        nh = new.get("sha256")
        if not oh or not nh:
            return False
        return oh != nh

    def _compute_changes(self, old_files: dict, new_files: dict, old_version, new_version, only: str) -> dict:
        kinds = ("code",) if only == "code" else ("code", "asset", "extra")
        out: dict = {"previous_version": old_version, "version": new_version,
                     "added": {}, "updated": {}, "removed": {}}
        for kind in kinds:
            old_k = {r: v for r, v in old_files.items() if _record_kind(r, v) == kind}
            new_k = {r: v for r, v in new_files.items() if v.get("kind", _infer_kind(r)) == kind}
            out["added"][kind] = sorted(set(new_k) - set(old_k))
            out["removed"][kind] = sorted(set(old_k) - set(new_k))
            out["updated"][kind] = sorted(
                r for r in set(new_k) & set(old_k) if self._hash_changed(kind, old_k[r], new_k[r])
            )
        return out

    def cmd_sync(self, dry_run: bool = False) -> int:
        self.start = time.time()
        old_state = self.load_state()
        old_files = old_state.get("files") if isinstance(old_state.get("files"), dict) else {}
        plan = self.gather_remote()
        if self.only == "code":
            plan = [e for e in plan if e.kind == "code"]
        n_kind = Counter(e.kind for e in plan)
        self.total = len(plan)
        log(f"[sync] upstream: {self.version} (sw-lista.js)")
        log(f"[sync] plan: {self.total} archivos · {n_kind.get('code', 0)} código · "
            f"{n_kind.get('asset', 0)} recursos · {n_kind.get('extra', 0)} extras -> {self.root}")

        if dry_run:
            for e in plan[:30]:
                suffix = f"  sha1:{e.sha1}" if e.sha1 else ""
                log(f"  {e.kind:5s} {e.rel}{suffix}")
            if len(plan) > 30:
                log(f"  ... y {len(plan) - 30} más")
            return 0

        self.root.mkdir(parents=True, exist_ok=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=self.workers) as pool:
            list(pool.map(self.download_entry, plan))

        discovered: list[str] = []
        if self.only == "all":
            discovered = self.scan_extra_refs()

        pruned: list[str] = []
        if self.only == "all" and self.prune:
            for rel in sorted(set(old_files) - set(self.records)):
                try:
                    dest = self.local_path(rel)
                    if dest.is_file():
                        dest.unlink()
                    pruned.append(rel)
                except (OSError, ValueError) as ex:
                    log(f"[warn] no se pudo borrar {rel}: {ex}")
            self._prune_empty_dirs()

        changes = self._compute_changes(old_files, self.records, old_state.get("sw_lista_version"),
                                        self.version, self.only)
        for rel in pruned:
            kind = _record_kind(rel, old_files[rel])
            if kind in changes["removed"] and rel not in changes["removed"][kind]:
                changes["removed"][kind].append(rel)
            changes["removed"][kind].sort()

        if self.only == "code":
            merged = {r: v for r, v in old_files.items() if _record_kind(r, v) != "code"}
            merged.update(self.records)
            state_files = dict(sorted(merged.items()))
        else:
            state_files = dict(sorted(self.records.items()))

        n_err, n_mis = len(self.errors), len(self.mismatches)
        complete = self.only == "all" and n_err == 0 and n_mis == 0
        state = {
            "schema": STATE_SCHEMA,
            "base": BASE,
            "sw_lista_version": self.version,
            "synced_at": now_iso(),
            "last_command": "sync",
            "last_only": self.only,
            "complete": complete,
            "summary": {
                "files": len(state_files),
                "bytes": sum(int(v.get("bytes") or 0) for v in state_files.values()),
                "errors": n_err,
                "mismatches": n_mis,
            },
            "changes": changes,
            "files": state_files,
        }
        try:
            write_json_atomic(self.state_path, state)
        except OSError as ex:
            log(f"[warn] no se pudo escribir {self.state_path}: {ex}")

        catalog_written = False
        catalog_status = None
        if complete and self.catalog_path is not None:
            cat = self._build_catalog()
            old_cat = None
            if self.catalog_path.is_file():
                try:
                    old_cat = json.loads(self.catalog_path.read_text("utf-8"))
                except (OSError, ValueError):
                    old_cat = None
            cat_keys = ("base", "sw_lista_version", "totals", "by_extension", "code", "extras", "assets")
            same_cat = isinstance(old_cat, dict) and all(old_cat.get(k) == cat.get(k) for k in cat_keys)
            if same_cat:
                catalog_status = f"sin cambios ({self._display_path(self.catalog_path)})"
            else:
                try:
                    write_json_atomic(self.catalog_path, cat)
                    catalog_written = True
                except OSError as ex:
                    log(f"[warn] no se pudo escribir el catálogo {self.catalog_path}: {ex}")

        el = time.time() - self.start
        log("")
        log(f"[fin] {len(self.records)} archivos procesados · {human_mib(self.bytes)} · {el:.1f}s · "
            f"errores {n_err} · discrepancias {n_mis}")
        if discovered:
            log("[sync] descubiertos en JS: " + ", ".join(discovered))
        old_ver = old_state.get("sw_lista_version")
        if has_changes(changes):
            log(f"[sync] cambios: {old_ver or '—'} -> {self.version}")
            for line in format_changes(changes):
                log(line)
        else:
            log(f"[sync] sin cambios respecto a la sincronización anterior ({self.version})")
        if self.mismatches:
            log(f"[ojo] {len(self.mismatches)} recursos con sha1 distinto al de sw-lista.js:")
            for m in self.mismatches[:15]:
                log(f"   - {m}")
        if self.errors:
            log(f"[ojo] {len(self.errors)} errores de descarga:")
            for rel, err in self.errors[:15]:
                log(f"   - {rel}: {err}")
            log("Vuelve a ejecutar `python3 scrape.py sync` para reintentar lo que falta.")
        if catalog_written:
            log(f"[sync] catálogo actualizado: {self._display_path(self.catalog_path)}")
        elif catalog_status:
            log(f"[sync] catálogo {catalog_status}")
        return 1 if (n_err or n_mis) else 0

    def cmd_check(self) -> int:
        start = time.time()
        plan = self.gather_remote()
        kinds = ("code",) if self.only == "code" else ("code", "extra", "asset")
        code_entries = [e for e in plan if e.kind == "code"]
        extra_entries = [e for e in plan if e.kind == "extra"] if "extra" in kinds else []
        remote: dict[str, dict[str, str]] = {
            "code": {},
            "extra": {},
            "asset": {e.rel: (e.sha1 or "") for e in plan if e.kind == "asset"} if "asset" in kinds else {},
        }

        def grab(e: Entry) -> tuple[str, str, bytes | None, str | None]:
            if e.rel in self.prefetch:
                return e.rel, e.kind, self.prefetch[e.rel], None
            try:
                d, ctype = fetch_url(self.url_for(e.rel), self.timeout)
                if ctype == "text/html" and not e.rel.endswith(TEXT_EXT):
                    return e.rel, e.kind, None, "respuesta HTML (¿la ruta no existe?)"
                return e.rel, e.kind, d, None
            except Exception as ex:
                return e.rel, e.kind, None, str(ex)

        errors: list[tuple[str, str]] = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=self.workers) as pool:
            for rel, kind, data, err in pool.map(grab, code_entries + extra_entries):
                if err or data is None:
                    errors.append((rel, err or "error desconocido"))
                elif kind == "extra":
                    remote["extra"][rel] = sha256_hex(data)
                else:
                    remote["code"][rel] = sha256_hex(data)
        if errors:
            for rel, err in errors[:15]:
                log(f"[error] {rel}: {err}")
            log(f"[check] no se pudo comprobar upstream ({len(errors)} errores)")
            return 3

        n_assets = len(remote["asset"])
        detail = f"{len(remote['code'])} código · {n_assets} recursos" if "asset" in kinds else f"{len(remote['code'])} código"
        log(f"[check] upstream: {self.version} · {detail}")

        ref_name, ref = self.load_reference()
        if ref is None or ref_name is None:
            log("[check] no hay referencia local (catalog/upstream.json ni espejo); ejecuta: python3 scrape.py sync")
            return 1
        log(f"[check] referencia: {ref_name} · versión {ref.get('version')}")

        changes: dict = {"added": {}, "updated": {}, "removed": {}}
        for kind in kinds:
            rmap: dict[str, str | None] = ref.get(kind) or {}
            added = sorted(set(remote[kind]) - set(rmap))
            removed = sorted(set(rmap) - set(remote[kind]))
            updated = sorted(
                r for r in set(remote[kind]) & set(rmap)
                if rmap[r] and remote[kind][r] and rmap[r] != remote[kind][r]
            )
            changes["added"][kind] = added
            changes["updated"][kind] = updated
            changes["removed"][kind] = removed

        same_version = ref.get("version") == self.version
        if not has_changes(changes) and same_version:
            log(f"[check] AL DÍA · {self.version} · sin cambios respecto a {ref_name} ({time.time() - start:.1f}s)")
            return 0

        ver_note = (f"{ref.get('version')} -> {self.version}" if not same_version
                    else f"{self.version} (misma versión)")
        log(f"[check] CAMBIOS DISPONIBLES · versión {ver_note}")
        if has_changes(changes):
            for line in format_changes(changes):
                log(line)
        else:
            log("  (cambió la versión de sw-lista.js pero los archivos son los mismos)")
        log("[check] ejecuta: python3 scrape.py sync")
        return 1

    def cmd_verify(self) -> int:
        state = self.load_state()
        files = state.get("files") if isinstance(state.get("files"), dict) else None
        if not files:
            log(f"[verify] no hay espejo que verificar en {self.root} (falta _meta/mirror.json); ejecuta: python3 scrape.py sync")
            return 1

        ok = 0
        problems: list[str] = []
        for rel, rec in sorted(files.items()):
            try:
                dest = self.local_path(rel)
            except ValueError as ex:
                problems.append(f"ruta inválida: {ex}")
                continue
            if not dest.is_file():
                problems.append(f"falta: {rel}")
                continue
            n, h1, h2 = file_hashes(dest)
            if rec.get("bytes") not in (None, n):
                problems.append(f"tamaño distinto: {rel} ({n} != {rec.get('bytes')})")
                continue
            if rec.get("sha256") and h2 != rec["sha256"]:
                problems.append(f"sha256 distinto: {rel}")
                continue
            expected = rec.get("expected_sha1") or (
                str(rec.get("sha1"))[:10] if len(str(rec.get("sha1") or "")) >= 10 and rec.get("kind") == "asset" else None
            )
            if expected and not h1.startswith(expected):
                problems.append(f"sha1 distinto: {rel} (esperado {expected}..., es {h1[:10]}...)")
                continue
            ok += 1

        unknown: list[str] = []
        if self.root.is_dir():
            for p in sorted(self.root.rglob("*")):
                if p.is_file():
                    rel = p.relative_to(self.root).as_posix()
                    if rel.startswith("_meta/") or rel in files:
                        continue
                    unknown.append(rel)

        log(f"[verify] {ok} ok · {len(problems)} con problemas · {len(unknown)} sin registrar "
            f"(versión {state.get('sw_lista_version')})")
        for p in problems[:25]:
            log(f"   - {p}")
        if len(problems) > 25:
            log(f"   ... y {len(problems) - 25} problemas más")
        if unknown:
            head = ", ".join(unknown[:10]) + (" …" if len(unknown) > 10 else "")
            log(f"[verify] archivos sin registrar (no cuentan como fallo): {head}")
        if problems:
            log("[verify] ejecuta `python3 scrape.py sync` para reparar lo que falla")
            return 1
        log("[verify] espejo íntegro")
        return 0

def has_changes(changes: dict) -> bool:
    for action in ("added", "updated", "removed"):
        for kind in ("code", "asset", "extra"):
            if (changes.get(action) or {}).get(kind):
                return True
    return False


def format_changes(changes: dict, indent: str = "  ") -> list[str]:
    lines: list[str] = []
    for kind in ("code", "asset", "extra"):
        parts = []
        for action in ("added", "updated", "removed"):
            items = (changes.get(action) or {}).get(kind) or []
            if not items:
                continue
            head = ", ".join(items[:10]) + (f" … y {len(items) - 10} más" if len(items) > 10 else "")
            parts.append(f"{indent}  {ACTION_SYMBOLS[action]} {ACTION_NAMES[action]} ({len(items)}): {head}")
        if parts:
            lines.append(f"{indent}{KIND_NAMES[kind]}:")
            lines.extend(parts)
    return lines


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        prog="scrape.py",
        description="Extrae y actualiza un espejo local de ConchetuFight 3.0 (/jugar/).",
        epilog=(
            "códigos de salida:\n"
            "  sync    0 = correcto · 1 = hubo errores o discrepancias de sha1\n"
            "  check   0 = al día · 1 = hay cambios disponibles · 3 = error de red\n"
            "  verify  0 = espejo íntegro · 1 = problemas o espejo inexistente\n"
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("command", nargs="?", default="sync", choices=("sync", "check", "verify"),
                    help="acción a realizar (por defecto: sync)")
    ap.add_argument("--out", default=str(REPO_ROOT / "site"),
                    help="carpeta de salida del espejo (se usa <out>/jugar/); por defecto: site/")
    ap.add_argument("--only", choices=("all", "code"), default="all",
                    help="'all' = espejo completo; 'code' = solo código (HTML, JS y JSON, ~6 MB)")
    ap.add_argument("--workers", type=int, default=8, help="descargas en paralelo (por defecto 8)")
    ap.add_argument("--timeout", type=float, default=30.0, help="timeout por petición en segundos (por defecto 30)")
    ap.add_argument("--force", action="store_true", help="vuelve a bajar todo aunque ya exista")
    ap.add_argument("--no-prune", action="store_true",
                    help="no borrar archivos locales que ya no existen en upstream")
    ap.add_argument("--dry-run", action="store_true", help="muestra el plan de sync sin descargar ni escribir")
    ap.add_argument("--catalog", default=None, metavar="RUTA",
                    help="instantánea versionada (por defecto: catalog/upstream.json; 'none' la desactiva)")
    return ap


def resolve_catalog(args: argparse.Namespace) -> Path | None:
    value = args.catalog
    if value is None:
        return REPO_ROOT / "catalog" / "upstream.json"
    if value.strip().lower() in ("none", ""):
        return None
    return Path(value).expanduser().resolve()


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    mirror = Mirror(
        Path(args.out),
        workers=args.workers,
        timeout=args.timeout,
        force=args.force,
        only=args.only,
        prune=not args.no_prune,
        catalog_path=resolve_catalog(args),
    )
    try:
        if args.command == "sync":
            return mirror.cmd_sync(dry_run=args.dry_run)
        if args.command == "check":
            if args.dry_run:
                log("[check] --dry-run no aplica a check; se ignora")
            return mirror.cmd_check()
        return mirror.cmd_verify()
    except KeyboardInterrupt:
        log("\n[cancelado] lo descargado queda en disco; vuelve a ejecutar para continuar.")
        return 130
    except BrokenPipeError:
        raise
    except (urllib.error.URLError, OSError, ValueError, ScrapeError) as ex:
        log(f"[error] {ex}")
        return 3


def cli() -> int:
    try:
        return main()
    except BrokenPipeError:
        try:
            devnull = os.open(os.devnull, os.O_WRONLY)
            os.dup2(devnull, sys.stdout.fileno())
        except OSError:
            pass
        return 0
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(cli())
