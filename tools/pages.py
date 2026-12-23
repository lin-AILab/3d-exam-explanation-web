"""Prepare GitHub Pages in a new directory. Keep the demo URL stable on forks."""
import argparse
import os
from pathlib import Path
import re
import shutil

from build import LESSON, ROOT, SITE, SUMS, checksums
from online import replace_once, stage_online


def stage(dest, repository):
    dest = dest.resolve()
    if dest == ROOT or ROOT in dest.parents or dest.exists():
        raise SystemExit("Use a new directory outside the repository.")
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", repository, flags=re.ASCII):
        raise SystemExit("Expected a GitHub owner/repository name.")
    if SUMS.read_bytes() != checksums():
        raise SystemExit("Rebuild and review the two downloads before staging the site.")

    # Only copy reviewed site assets. Do not publish the whole checkout.
    manifest = (ROOT / "tools/public-files.txt").read_text("utf-8").splitlines()
    dest.mkdir(parents=True)
    offline = 'downloads/' + LESSON.name
    (dest / 'downloads').mkdir()
    for entry in manifest:
        if not entry.startswith("docs/"):
            continue
        source = (ROOT / entry).resolve()
        if not source.is_relative_to(SITE):
            raise SystemExit("Unexpected path outside the site.")
        target = dest / source.relative_to(SITE)
        target.parent.mkdir(exist_ok=True, parents=True)
        if source.name == "index.html":
            html = replace_once(source.read_text('utf-8'),
                                'id="htmlDownload" href="../examples/physics.html" download',
                                f'id="htmlDownload" href="{offline}" download')
            html = html.replace('../examples/physics.html', LESSON.name)
            html = re.sub(r'data-repo="([^"]*)" href="\.\./[^"]+"',
                          lambda m: f'href="https://github.com/{repository}{m[1]}"', html)
            if 'href="../' in html or 'data-repo=' in html:
                raise SystemExit("Check unresolved site links.")
            target.write_bytes(html.encode("utf-8"))
        elif source == SUMS:
            # The online player is not a standalone download.
            rows = (row.split("  ", 1) for row in source.read_text("utf-8").splitlines())
            paths = {LESSON.name: offline, 'exam-courseware.zip': 'exam-courseware.zip'}
            target.write_bytes("".join(f"{digest}  {paths[Path(name).name]}\n" for digest, name in rows).encode())
        else:
            shutil.copyfile(source, target)
    shutil.copyfile(LESSON, dest / offline)
    stage_online(LESSON, dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dest", type=Path)
    repo = os.environ.get("GITHUB_REPOSITORY")
    parser.add_argument("--repo", default=repo, required=not repo, help="GitHub owner/repository")
    args = parser.parse_args()
    stage(args.dest, args.repo)
