#!/usr/bin/env python3

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import scrape  # noqa: E402


class SafeRelTest(unittest.TestCase):
    def test_strips_query_and_fragment(self):
        self.assertEqual(scrape.safe_rel("game.js?v=st167"), "game.js")
        self.assertEqual(scrape.safe_rel("assets/img/a.webp?x=1#y"), "assets/img/a.webp")

    def test_strips_leading_slash_and_dot(self):
        self.assertEqual(scrape.safe_rel("/assets/img/a.webp"), "assets/img/a.webp")
        self.assertEqual(scrape.safe_rel("./rank-reglas.js"), "rank-reglas.js")

    def test_unquotes(self):
        self.assertEqual(scrape.safe_rel("assets/a%20b.png"), "assets/a b.png")

    def test_rejects_parent(self):
        for bad in ("../secreto", "assets/../../secreto", "assets/../x"):
            with self.assertRaises(ValueError):
                scrape.safe_rel(bad)

    def test_empty(self):
        self.assertEqual(scrape.safe_rel(""), "")


class HtmlRefsTest(unittest.TestCase):
    def test_relative_refs_only(self):
        html = (
            '<script src="game.js?v=1"></script>'
            '<link rel="manifest" href="manifest.webmanifest">'
            '<link rel="icon" href="data:image/svg+xml,abc">'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">'
            '<img srcset="assets/a.webp 1x, assets/b.webp 2x">'
            '<a href="https://example.com/x.js"></a>'
            '<meta name="color-scheme" content="black">'
        )
        self.assertEqual(
            scrape.html_refs(html),
            ["game.js?v=1", "manifest.webmanifest", "icons/apple-touch-icon.png", "assets/a.webp"],
        )

    def test_ignores_content_attribute(self):
        html = '<div id="carga"></div><script>e.textContent = "PRIMERA PARTE";</script>'
        self.assertEqual(scrape.html_refs(html), [])


class JsRefsTest(unittest.TestCase):
    def test_assets_and_root_refs(self):
        js = (
            'const x = "assets/img/portada.webp?v=3";'
            'import("./rank-reglas.js?v=t52");'
            'const y = "https://example.com/no.js";'
            'const z = "core/index.js";'
            'i.src = "assets/fx/" + nombre;'
            'fetch(`assets/audio/${a}.mp3`);'
        )
        found = scrape.js_refs(js)
        self.assertIn("assets/img/portada.webp", found)
        self.assertIn("./rank-reglas.js", found)
        self.assertIn("core/index.js", found)
        self.assertNotIn("https://example.com/no.js", found)
        self.assertNotIn("assets/fx/", found)

    def test_urls_are_not_root_refs(self):
        found = scrape.js_refs('const u = "https://example.com/a.js"; x("//cdn/x.json");')
        self.assertEqual(found, set())


class ParseTest(unittest.TestCase):
    def test_parse_cf_lista(self):
        raw = (
            '// comentario\n'
            'self.CF_LISTA = {"version":"v1","codigo":["a.js?v=1"],'
            '"archivos":{"assets/x.webp":"abcdef0123"}};\n'
        )
        cf = scrape.parse_cf_lista(raw)
        self.assertEqual(cf["version"], "v1")
        self.assertEqual(cf["codigo"], ["a.js?v=1"])
        self.assertEqual(cf["archivos"]["assets/x.webp"], "abcdef0123")

    def test_parse_cf_lista_bad(self):
        with self.assertRaises(scrape.ScrapeError):
            scrape.parse_cf_lista("no hay nada")
        with self.assertRaises(scrape.ScrapeError):
            scrape.parse_cf_lista("self.CF_LISTA = {roto};")

    def test_parse_cf_pesos(self):
        raw = 'window.CF_PESOS = {"c":10,"f":{"audio/a.mp3":12}};'
        self.assertEqual(scrape.parse_cf_pesos(raw), {"c": 10, "f": {"audio/a.mp3": 12}})
        self.assertEqual(scrape.parse_cf_pesos("nada"), {})


class ChangesTest(unittest.TestCase):
    def test_has_changes_and_format(self):
        empty = {
            "added": {"code": [], "asset": [], "extra": []},
            "updated": {"code": [], "asset": [], "extra": []},
            "removed": {"code": [], "asset": [], "extra": []},
        }
        self.assertFalse(scrape.has_changes(empty))
        ch = {
            "added": {"code": ["game.js"], "asset": [], "extra": []},
            "updated": {"code": [], "asset": [], "extra": []},
            "removed": {"code": [], "asset": ["assets/viejo.webp"], "extra": []},
        }
        self.assertTrue(scrape.has_changes(ch))
        text = "\n".join(scrape.format_changes(ch))
        self.assertIn("código:", text)
        self.assertIn("+ nuevos (1): game.js", text)
        self.assertIn("recursos:", text)
        self.assertIn("- eliminados (1): assets/viejo.webp", text)

    def test_hash_changed(self):
        self.assertTrue(scrape.Mirror._hash_changed(
            "code", {"sha256": "a"}, {"sha256": "b"}))
        self.assertFalse(scrape.Mirror._hash_changed(
            "code", {"sha256": "a"}, {"sha256": "a"}))
        self.assertFalse(scrape.Mirror._hash_changed(
            "code", {}, {"sha256": "b"}))
        self.assertTrue(scrape.Mirror._hash_changed(
            "asset", {"expected_sha1": "aaaaaaaaaa"}, {"expected_sha1": "bbbbbbbbbb"}))
        self.assertFalse(scrape.Mirror._hash_changed(
            "asset", {"expected_sha1": "aaaaaaaaaa"}, {"expected_sha1": "aaaaaaaaaa"}))


class InferKindTest(unittest.TestCase):
    def test_infer_kind(self):
        self.assertEqual(scrape._infer_kind("game.js"), "code")
        self.assertEqual(scrape._infer_kind("index.html"), "code")
        self.assertEqual(scrape._infer_kind("manifest.webmanifest"), "code")
        self.assertEqual(scrape._infer_kind("assets/fx/fx-data.js"), "code")
        self.assertEqual(scrape._infer_kind("assets/pixelfx/src/core/act.js"), "code")
        self.assertEqual(scrape._infer_kind("assets/pixelfx/package.json"), "code")
        self.assertEqual(scrape._infer_kind("assets/img/a.webp"), "asset")
        self.assertEqual(scrape._infer_kind("assets/audio/a.mp3"), "asset")
        self.assertEqual(scrape._infer_kind("assets/cine/hsd-ultra-alfa.mp4"), "extra")


if __name__ == "__main__":
    unittest.main()
