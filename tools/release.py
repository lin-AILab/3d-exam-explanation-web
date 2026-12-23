"""Export the reviewed Skill and offline lesson to a NEW directory outside the repo."""
import argparse
from pathlib import Path
import shutil

from build import OUTPUTS, ROOT, SUMS, checksums, run


def export(dest):
    dest = dest.resolve()
    if dest == ROOT or ROOT in dest.parents or dest.exists():
        raise SystemExit("Use a new, empty output path outside the repository.")
    manifest = (ROOT / "tools/public-files.txt").read_text("utf-8").splitlines()
    allowed = set(manifest)
    actual = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*")
              if p.relative_to(ROOT).parts[0] != ".git" and p.is_file()}
    if allowed != actual or sorted(allowed) != manifest:
        raise SystemExit("Public file list changed. Review the tree and tools/public-files.txt manually.")
    run("tools/privacy.py", ".")
    run("-m", "unittest", "discover", "-s", "tests")
    if SUMS.read_bytes() != checksums():
        raise SystemExit("The release files have changed. Rebuild and review the checksums.")
    dest.mkdir(parents=True)
    for path in OUTPUTS:
        shutil.copyfile(path, dest / path.name)
    run("tools/privacy.py", dest)
    print(SUMS.read_text("utf-8"), end="")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dest", type=Path)
    export(parser.parse_args().dest)
