"""Offline publication gate. Python 3.9+, no dependencies.

Run python -B tools/privacy.py . [artifacts...] on a clean export, not on a
private authoring workspace. Scan hidden files too, except root .git metadata.
The policy is intentionally narrow. Review images, attribution and unrecognized
credentials manually. No network requests, archive extraction, or Git mutation.
"""
import argparse
import base64
import hashlib
import html
import io
import json
import re
import stat
from functools import lru_cache
from pathlib import Path
from urllib.parse import unquote
import zipfile


# First 64 bits of SHA-256 of 76 restricted illustrations + 1 underlying scan.
# A match triggers review, even if the file was renamed or embedded in HTML.
PRIVATE_IMAGES = set("""
02ef601a9fee4b0f 05766178a69f1acf 0b4e000d6f04eced 0f3db231e7db8e85 0fb47da81f859726
10f6c9446f4e3a66 119ffdd4f73d5d4c 13bbcb5ea3eca945 14d81ee4a7ef9657 16a46eb734532ed4
19a136e608967d8e 1b2b98c4c77514ed 1b4665e21396ff8d 22afaf822db2593b 267c7b069897d03e
26f4d81f76b3ffee 2abee6ce37fdf35e 2c770c9b56794772 2cb42b0dd74892aa 39c30d9b586d0e02
3af1c1a0f5cd57b2 3be960d2074e51e2 3de6d0789af7ed3e 40665cbd10ab47e3 413d1321aa25ad99
447fef503ad4751d 44b8de368ca7afdd 44daa08abab6b154 4845d0a034ddb4a8 488ca89f36a108a4
4e970b0e0faccf5f 506a7485a6f7b14e 506e7fbd9613e6d1 538fae12ffd02257 55cb47d25ec409bd
5e50bcfad7ac2568 642a01c25935e7d9 66495c3ccc546455 6a1189fab01b26ea 6ce5ee714e85305a
6e3a1b1ccf13f0a8 7b2f027a1f06dab0 7eb3aee3ea946995 8ba5be463ab3a5a6 8db7871a0f7e5f5e
8eedd3ac8c3adb89 8f5b79c2ecdb10aa 9176e954d6d5cd8b 927f0392c144be53 93c03c414b3e44a1
9703a1277fc00804 9b9eeef020080576 9df3257c851d3922 9fecd7d0a4ae5517 a6f7571f5ccbed20
a79bcfbaf944a381 aadfb6332368ca3c ab58245149a45739 ae2b0c32f282a15a b0b1757921fa992f
b2140fcca3bb3ddf b3a2a8170c8c5dfc b7b1c0777c80016e ba4f0d8e7d171442 bc88ae4241632f07
bfc21adc5df24f57 c613a107cfba14c3 cc9587102f6498d2 d44869be173e1a18 d601e40cd42f6c01
d634d8d8d799e0e8 e0e1d72b7ee7657e e44928a357bf9f69 e9e7b3b1dc6e5bcc ee1a5f16f7763fbd
fb7ba5c69c426c08 ff6e5aecb6abfb22
""".split())

TEXT = set(".html .htm .css .js .mjs .svg .py .md .txt .json .yml .yaml .toml .xml "
           ".csv .webmanifest .sha256 .sh .ps1 .gitattributes .gitignore .nojekyll "
           "license notice sha256sums".split())
IMAGES = {".jpg", ".jpeg", ".gif", ".webp", ".png"}
MIME = {"svg+xml": ".svg", "plain": ".txt", "zip": ".zip", "json": ".json"}
MAX_FILE = 32 * 1024**2
MAX_TOTAL = 448 * 1024**2
MAX_DEPTH = 5
MAX_OBJECTS = 5000


# Only the standalone lesson needs a higher limit for its 76 embedded tracks.
def file_limit(name, depth=0):
    if depth == 0 and Path(name).name == 'physics.html':
        return 95 * 1024**2
    return MAX_FILE


# Never use a manifest supplied by a scanned ZIP or a downloaded page.
# No exception for raw WAVs, private audio tags, arbitrary MP3s or voice packs.
NARRATION_PIN = 'c02a319f6fd1746064a00000657cded89fa6f27b5579ec3e339af12a278d054c'
TEACHER_TAG = re.compile(r'<script type="audio/mpeg" id="teacher_(202[2-6]_\d{1,2})">([A-Za-z0-9+/=]+)</script>')


@lru_cache(maxsize=1)
def teacher_hashes():
    path = Path(__file__).resolve().parents[1] / 'apps/gewu-physics/narration/manifest.json'
    if not path.is_file():
        return {}
    content = path.read_bytes()
    if hashlib.sha256(content).hexdigest() != NARRATION_PIN:
        return {}
    return {key: info['sha256'] for key, info in json.loads(content).items()}


# Match real-looking values without prohibiting variable names in examples.
RULES = {name: re.compile(pattern, re.I | re.ASCII) for name, pattern in {
    "credential": r"(?:ark-|sk-|gh[pousr]_|github_pat_|glpat-|xox[baprs]-)[\w.-]{16,}"
                  r"|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{30,}"
                  r"|eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,}",
    "literal secret": r"(?:api[_-]?key|access[_-]?key(?:id|secret)?|client[_-]?secret|"
                      r"token|password|passwd|secret|signature|x-amz-credential)"
                      r"""['"]?\s*[:=]\s*['"]?(?!(?:os\.getenv|os\.environ|process\.env)\b)"""
                      r"[\w.+/%~=-]{8,}",
    "authorization": r"\b(?:bearer|authorization['\"]?\s*:\s*['\"]?basic)\s+[\w./+=~-]{10,}"
                     r"|https?://[^\s/?#]{3,180}@",
    "private endpoint": r"\bep-\d{14}-[a-z0-9]{5,}\b",
    "key material": r"-{4,}BEGIN [\w -]*PRIVATE KEY",
    "personal path": r"(?<!\w)[a-z]:[\\/](?!/)|/(?:users|home|root|mnt/[a-z])/[^\s/]+"
                     r"|file://[a-z0-9]|\\\\[a-z0-9.-]+\\(?:users|share)\\",
    "email": r"(?<![\w.+-])[\w.+-]{1,64}@[\w.-]{1,190}\.[a-z]{2,24}\b",
    "student backup": r'"(?:format|type)"\s*:\s*"(?:gewu-physics-study|exam-courseware)"',
    "private exam source": r"(?:raylogos|gaokaozhitongche)\.com",
    "private recording": r"""<script\b[^>]{0,512}\bid\s*=\s*['"]?audio_20\d\d_\d+"""
                         r"|data:audio/[\w.+-]+;base64,[a-z0-9/+]{6,}",
    "opaque inline data": r"<script\b[^>]{0,512}application/octet-stream[^>]*>\s*[a-z0-9/+]{12,}",
}.items()}
EMBED = re.compile(r"""(?:data:([\w.+/-]*)(?:;[\w=.-]+)*;base64,|\batob\(\s*['"])"""
                   r"([A-Za-z0-9+/=\s]+)", re.I | re.ASCII)
ESCAPE = re.compile(r"\\(?:u([0-9A-Fa-f]{4})|x([0-9A-Fa-f]{2}))")
PRIVATE_NAMES = re.compile(r"(^|/)(?:\.git|\.env(?:\..*)?|\.ssh|\.aws|\.idea|\.codex|"
                           r"__pycache__|node_modules|credentials\.json|private|"
                           r"[^/]*(?:学习备份|学习记录)[^/]*\.json)(?:/|$)", re.I)


def normalize(s):
    """Catch common encodings in JSON, CSS, JS and URLs, without evaluating code."""
    s = html.unescape(s) if "&" in s else s
    s = unquote(s) if "%" in s else s
    s = ESCAPE.sub(lambda m: chr(int(m[1] or m[2], 16)), s)
    return s.replace(r"\/", "/").replace("\u200b", "")


def inspect_name(name):
    # Never echo a suspect path. ZIP names can contain secrets or control bytes.
    name = normalize(name).replace("\\", "/")
    return (not name or any(c in name for c in "\x00\r\n:") or
            any(p in ("", ".", "..") for p in name.split("/")) or
            PRIVATE_NAMES.search(name) or any(rx.search(name) for rx in RULES.values()))


def image_ok(ext, b):
    if ext == ".png":
        return b.startswith(b"\x89PNG\r\n\x1a\n") and b.endswith(b"IEND\xaeB\x60\x82")
    if ext == ".gif":
        return b.startswith((b"GIF87a", b"GIF89a")) and b.endswith(b";")
    if ext == ".webp":
        return b[:4] == b"RIFF" and b[8:12] == b"WEBP" and int.from_bytes(b[4:8], "little") == len(b)-8
    return b.startswith(b"\xff\xd8\xff") and b.endswith(b"\xff\xd9")


class Scanner:
    def __init__(self):
        self.errors = []
        self.files = self.total = self.archives = self.embeds = 0

    def fail(self, location, reason):
        if (location, reason) not in self.errors:
            self.errors.append((location, reason))

    def check_rules(self, location, text):
        for rule, rx in RULES.items():
            hit = rx.search(text)
            if hit:
                line = text.count("\n", 0, hit.start()) + 1
                self.fail(location, f"{rule} (line {line})")

    def scan_text(self, where, text, depth):
        if where.endswith('/physics.html') or text.startswith('<!DOCTYPE html>'):
            seen = set()

            def teacher(m):
                key = m[1]
                self.embeds += 1
                try:
                    digest = hashlib.sha256(base64.b64decode(m[2], validate=True)).hexdigest()
                except ValueError:
                    digest = ''
                if key in seen or teacher_hashes().get(key) != digest:
                    self.fail(where, 'unapproved teacher recording')
                seen.add(key)
                return ' '

            text = TEACHER_TAG.sub(teacher, text)
            if 'type="audio/mpeg" id="teacher_' in text or (seen and seen != set(teacher_hashes())):
                self.fail(where, 'invalid teacher track set')

        def embedded(m):
            self.embeds += 1
            loc = f"{where}#embed{self.embeds}"
            suffix = (m[1] or "plain").lower().split("/")[-1]
            try:
                data = base64.b64decode("".join(m[2].split()), validate=True)
            except ValueError:
                self.fail(loc, "malformed base64")
            else:
                if (m[1] or "").lower().startswith("audio/"):
                    self.fail(loc, "private recording")
                else:
                    self.check_bytes(loc, MIME.get(suffix, "." + suffix), data, depth+1)
            return " " + "\n" * m[2].count("\n")

        # Remove inspected payloads before matching patterns over long data URLs.
        clean = EMBED.sub(embedded, text)
        self.check_rules(where, clean)
        decoded = normalize(clean)
        if decoded != clean:
            self.check_rules(where, EMBED.sub(embedded, decoded))

    def scan_archive(self, where, data, depth):
        self.archives += 1
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            if len(z.infolist()) + self.files > MAX_OBJECTS:
                self.fail(where, "archive entry count limit")
                return
            if (z.comment or not data.startswith(b"PK") or data[-22:-18] != b"PK\x05\x06"):
                self.fail(where, "unexpected archive metadata")
            names = set()
            for i, entry in enumerate(z.infolist(), 1):
                name = entry.orig_filename.rstrip("/")
                key = name.casefold()
                if (inspect_name(name) or key in names or entry.comment or entry.flag_bits & 1 or
                        stat.S_ISLNK(entry.external_attr >> 16)):
                    self.fail(f"{where}#entry{i}", "unexpected archive entry")
                    continue
                names.add(key)
                if entry.is_dir() and not entry.file_size:
                    continue
                if entry.is_dir() or entry.file_size > file_limit(name, depth+1) or self.total + entry.file_size > MAX_TOTAL:
                    self.fail(where, "unexpected archive size")
                    return
                self.check_bytes(f"{where}!{name}", name, z.read(entry), depth+1)

    def check_bytes(self, where, name, data, depth=0):
        self.files += 1
        self.total += len(data)
        if len(data) > file_limit(name,depth) or self.total > MAX_TOTAL or depth > MAX_DEPTH or self.files > MAX_OBJECTS:
            self.fail(where, "size, file count or recursion limit")
            return
        if hashlib.sha256(data).hexdigest()[:16] in PRIVATE_IMAGES:
            self.fail(where, "restricted illustration")
            return
        filename = Path(name).name.lower()
        ext = Path(filename).suffix or filename
        if ext == ".mp3":
            digest = hashlib.sha256(data).hexdigest()
            source = where.endswith('/apps/gewu-physics/narration/' + filename)
            media = re.fullmatch(r'(202[2-6]_\d{1,2})\.([a-f0-9]{16})\.mp3', filename)
            if source:
                approved = teacher_hashes().get(filename[:-4]) == digest
            else:
                approved = (depth == 0 and media and where.endswith('/media/' + filename)
                            and media[2] == digest[:16] and teacher_hashes().get(media[1]) == digest)
            if not approved:
                self.fail(where, 'unapproved audio file')
        elif ext == ".zip":
            self.scan_archive(where, data, depth)
        elif ext in IMAGES:
            if not image_ok(ext, data):
                self.fail(where, "invalid image")
            if any(marker in data for marker in (b"Exif\0\0", b"<x:xmpmeta", b"EXIF", b"eXIf",
                                                  b"XMP DataXMP", b"iTXt", b"zTXt")):
                self.fail(where, "image metadata requires review")
            # Comments and uncompressed metadata only, not OCR.
            for fragment in re.finditer(rb"[\x20-\x7e]{12,}", data):
                self.check_rules(where, fragment[0].decode("ascii"))
        elif ext in TEXT and b"\0" not in data:
            self.scan_text(where, data.decode("utf-8-sig"), depth)
        else:
            self.fail(where, "unexpected file type or binary")

    def scan(self, path, label="input", root=True):
        path = Path(path)
        if inspect_name(path.name) and path.name not in ("", "."):
            self.fail(label, "restricted file or directory name")
            return
        where = label if root else label + "/" + path.name
        try:
            info = path.lstat()
            attr = getattr(info, "st_file_attributes", 0)
            if stat.S_ISLNK(info.st_mode) or attr & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0):
                self.fail(where, "links are not allowed")
            elif stat.S_ISDIR(info.st_mode):
                for sub in sorted(path.iterdir()):
                    if root and sub.name == ".git":
                        continue
                    self.scan(sub, where, False)
            elif stat.S_ISREG(info.st_mode) and info.st_size <= file_limit(path.name) and self.total < MAX_TOTAL:
                self.check_bytes(where, path.name, path.read_bytes())
            else:
                self.fail(where, "unexpected file or size")
        except Exception as exc:
            # Do not expose exception text, including absolute paths and ZIP names.
            self.fail(where, f"unreadable ({type(exc).__name__})")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="*", type=Path, default=[Path(".")])
    scanner = Scanner()
    for i, path in enumerate(parser.parse_args().paths, 1):
        scanner.scan(path, f"input{i}")
    for location, reason in scanner.errors[:50]:
        print(f"BLOCK {ascii(location)}  {reason}")
    print(f"Scanned {scanner.files} objects including {scanner.archives} ZIPs and "
          f"{scanner.embeds} embeds. {len(scanner.errors)} issues.")
    return int(bool(scanner.errors) or not scanner.files)


if __name__ == "__main__":
    raise SystemExit(main())
