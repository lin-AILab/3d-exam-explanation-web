"""Build the five-year companion with its approved question images, Skill and checksums offline."""
import hashlib
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
SKILL = ROOT / "skills" / "exam-courseware"
LESSON = ROOT / "examples" / "physics.html"
PACKAGE = SITE / "exam-courseware.zip"
OUTPUTS = (PACKAGE, LESSON)
SUMS = SITE / "SHA256SUMS.txt"
SKILL_FILES = """SKILL.md agents/openai.yaml references/course.md references/widgets.md
scripts/course.py scripts/verify.py scripts/install.py assets/app.js assets/home.css assets/home.js assets/lesson.css
assets/player.js assets/shell.html assets/widgets.css assets/widgets.js""".split()


def checksums():
    return "".join(hashlib.sha256(path.read_bytes()).hexdigest() + "  " +
                   path.relative_to(ROOT).as_posix() + "\n" for path in OUTPUTS).encode("utf-8")


def lf(path):
    return path.read_bytes().replace(b"\r\n", b"\n")


def run(*args):
    subprocess.run([sys.executable, "-B", *args], check=True, cwd=ROOT)


def build():
    # Do not publish arbitrary files from an installed skill or a local data folder.
    if set(SKILL_FILES) != {p.relative_to(SKILL).as_posix() for p in SKILL.rglob("*") if p.is_file()}:
        raise SystemExit("Review the Skill file list before packaging.")
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp)
        run("apps/gewu-physics/build.py", "--out", out / LESSON.name)
        license_text = lf(ROOT / "LICENSE")
        notice = (b"\n<!--\n" + license_text + b"\nOriginal teaching notes and models: Gewu Classroom contributors"
                  b" (3d-exam-explanation-web), CC BY 4.0\nhttps://creativecommons.org/licenses/by/4.0/\n-->\n")
        notice += (b"<!-- AI-generated classroom narration: ZipVoice-Distill + Vocos. Non-commercial educational use.\n"
                   b"https://huggingface.co/k2-fsa/ZipVoice | https://huggingface.co/charactr/vocos-mel-24khz\n"
                   b"Reference voice sample and model weights are not distributed. -->\n")
        lesson = out / LESSON.name
        lesson.write_bytes(lf(lesson).rstrip() + notice)
        # Stable timestamps, LF and stored entries give the same bytes across platforms.
        with ZipFile(out / PACKAGE.name, "w") as package:
            for name in sorted(SKILL_FILES + ["LICENSE"]):
                info = ZipInfo("exam-courseware/" + name)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                package.writestr(info, license_text if name == "LICENSE" else lf(SKILL / name))
        run("tools/privacy.py", out)
        for path in OUTPUTS:
            path.parent.mkdir(exist_ok=True)
            shutil.copyfile(out / path.name, path)
        SUMS.write_bytes(checksums())
    print("Ready:", *(p.relative_to(ROOT) for p in OUTPUTS))


if __name__ == "__main__":
    build()
