"""Offline synthetic checks. Run from the repository with python -B -m unittest discover -s tests."""
import base64
import hashlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.parse import quote
from zipfile import ZIP_DEFLATED, ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import privacy


def archive(name, payload, compression=0):
    output = io.BytesIO()
    with ZipFile(output, "w", compression=compression) as z:
        z.writestr(name, payload)
    return output.getvalue()


def embed(mime, payload):
    return "data:" + mime + ";base64," + base64.b64encode(payload).decode("ascii")


def inspect(payload, name="fixture.txt"):
    scanner = privacy.Scanner()
    scanner.check_bytes("fixture", name, payload.encode() if isinstance(payload, str) else payload)
    return scanner.errors


class PublicationGate(unittest.TestCase):
    def test_size_exception_only_for_standalone_lesson(self):
        name = 'exam-courseware.zip'
        self.assertGreater(privacy.file_limit('physics.html'), privacy.MAX_FILE)
        self.assertEqual(privacy.file_limit('physics.html', 1), privacy.MAX_FILE)
        self.assertEqual(privacy.file_limit(name), privacy.MAX_FILE)
        self.assertTrue(inspect(archive('unexpected.mp3', b'audio'),name))
        with patch.object(privacy, 'MAX_FILE', 512):
            self.assertTrue(inspect(archive('a.txt', b'a'*513, ZIP_DEFLATED), name))
            self.assertFalse(inspect(archive('a.txt', b'a'*512, ZIP_DEFLATED), name))

    def test_text_modules_and_inert_scripts_are_scanned(self):
        self.assertTrue(inspect(self.secret, 'pdf.min.mjs'))
        self.assertTrue(inspect(f'<script type="text/plain" id="pdfjs-pdf.min.mjs">{self.secret}</script>', 'lesson.html'))

    def test_only_approved_narration_is_public(self):
        folder = Path(__file__).resolve().parents[1]/'apps/gewu-physics/narration'
        sample = (folder/'2026_1.mp3').read_bytes()
        location = 'demo/apps/gewu-physics/narration/'
        self.assertFalse(inspect(archive(location+'2026_1.mp3',sample),'lesson.zip'))
        self.assertTrue(inspect(archive(location+'2026_2.mp3',sample),'lesson.zip'))
        self.assertTrue(inspect(archive(location+'2026_1.mp3',sample+b'changed'),'lesson.zip'))
        self.assertTrue(inspect(sample,'2026_1.mp3'))
        digest = hashlib.sha256(sample).hexdigest()[:16]
        for path, ok in [(f'media/2026_1.{digest}.mp3', True), (f'media/2026_2.{digest}.mp3', False),
                         (f'other/2026_1.{digest}.mp3', False), ('media/2026_1.0000000000000000.mp3', False)]:
            scanner = privacy.Scanner()
            scanner.check_bytes('input/' + path, path.split('/')[-1], sample)
            self.assertEqual(not scanner.errors, ok, path)
        tag = '<script type="audio/mpeg" id="teacher_'+'2026_1">QUJD</script>'
        self.assertTrue(inspect('<!DOCTYPE html>'+tag,'physics.html'))

    secret = "ark-" + "7" * 24

    def test_normal_content(self):
        allowed = ("windows path %USERPROFILE%\\.codex\\skills\n"
                   "API_KEY = os.getenv('EXAMPLE')\npermissions: read\n"
                   "https://github.com/organization/project\n"
                   "<script>const node=$('audio_'+year+'_'+n)</script>")
        self.assertFalse(inspect(allowed))
        self.assertFalse(inspect(archive("skills/README.md", allowed), "skill.zip"))
        self.assertFalse(inspect(embed("image/svg+xml", b"<svg></svg>"), "demo.html"))

    def test_private_formats(self):
        payloads = [
            self.secret, "ghp_" + "0" * 32, "sk-" + "p" * 40,
            "Bearer " + "a" * 16, "access_token=" + "1" * 24,
            "ep-" + "2" * 14 + "-fffff", "Authorization: Basic " + "1" * 32,
            json.dumps(dict(apiKey="a" * 12)), "-----BEGIN " + "RSA PRIVATE KEY-----",
            "reader" + "@internal.invalid", "F" + ":\\Workspace\\home.html",
            "/home" + "/student/desk", "/Users" + "/student/desk",
            json.dumps(dict(format="gewu-physics-study")), json.dumps(dict(type="exam-courseware")),
            "www." + "raylogos" + ".com", "app." + "gaokaozhitongche" + ".com",
            '<script id="audio_' + '2026_1" type="application/octet-stream"></script>',
            embed("audio/mpeg", b"placeholder"),
        ]
        for ix, value in enumerate(payloads):
            with self.subTest(ix=ix):
                errors = inspect(value)
                self.assertTrue(errors)
                self.assertNotIn(value, str(errors))

    def test_nested_zip_and_embedded_content(self):
        inner = embed("text/plain", self.secret.encode())
        wrapped = archive("docs/index.html", embed("image/svg+xml", inner.encode()))
        errors = inspect(archive("inside.zip", wrapped), "release.zip")
        self.assertTrue(any("credential" in rule for _, rule in errors))
        self.assertNotIn(self.secret, str(errors))
        self.assertTrue(inspect(archive("../escape.js", "OK"), "bad.zip"))
        self.assertTrue(inspect(archive(".git/config", "OK"), "bad.zip"))
        errors = inspect(archive(self.secret + ".js", self.secret), "bad.zip")
        self.assertTrue(errors)
        self.assertNotIn(self.secret, str(errors))

    def test_encoded_values(self):
        for replacement in ("%2D", "&#45;", r"\u002d", r"\x2d", "-\u200b"):
            self.assertTrue(inspect(self.secret.replace("-", replacement)))
        self.assertTrue(inspect(quote(embed("text/html", self.secret.encode()))))
        encoded = base64.b64encode(self.secret.encode()).decode()
        self.assertTrue(inspect("atob('" + encoded[:8] + "\n  " + encoded[8:] + "')"))

    def test_image_policy(self):
        image = b"<svg>only a synthetic fixture</svg>"
        digest = hashlib.sha256(image).hexdigest()[:16]
        with patch.object(privacy, "PRIVATE_IMAGES", {digest}):
            self.assertTrue(inspect(image, "different.svg"))
            self.assertTrue(inspect(embed("image/svg+xml", image)))
        self.assertTrue(inspect(b"GIF89aExif\0\0;", "picture.gif"))
        self.assertTrue(inspect(b"bogus", "picture.webp"))
        self.assertTrue(inspect(b"\0\1", "script.py"))
        self.assertTrue(inspect(b"bogus", "media.mp3"))

    def test_files_and_hidden_directories(self):
        with tempfile.TemporaryDirectory() as td:
            path = Path(td)
            (path / ".git").mkdir()
            (path / ".git" / "config").write_text(self.secret)
            (path / ".github").mkdir()
            cfg = path / ".github" / "ci.yml"
            cfg.write_text("name: Test")
            scanner = privacy.Scanner()
            scanner.scan(path)
            self.assertEqual(scanner.files, 1)
            self.assertFalse(scanner.errors)
            cfg.write_text(self.secret)
            (path / ".env").write_text("")
            (path / "broken.zip").write_bytes(b"PK")
            scanner.scan(path)
            self.assertEqual(len(scanner.errors), 3)
            self.assertNotIn(self.secret, str(scanner.errors))
            self.assertNotIn(td, str(scanner.errors))


if __name__ == "__main__":
    unittest.main()
