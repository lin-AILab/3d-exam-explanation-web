"""Install exam-courseware from a checkout or extracted ZIP. Offline, Python 3.9+."""
import argparse
import os
from pathlib import Path
import stat
import sys

SOURCE = Path(__file__).resolve().parents[1]
NAME = 'exam-courseware'
# Native project / user locations. The shared location is opt-in in some clients.
TARGETS = {
    'agents': ('.agents', '.agents'),
    'qwen': ('.qwen', '.qwen'),
    'trae': ('.trae', '.trae'),
    'codebuddy': ('.codebuddy', '.codebuddy'),
    'kimi': ('.kimi-code', '.kimi-code'),
    'codex': ('.agents', '.agents'),
    'claude': ('.claude', '.claude'),
    'gemini': ('.gemini', '.gemini'),
    'copilot': ('.github', '.copilot'),
    'vscode': ('.github', '.copilot'),
}
FILES = """SKILL.md agents/openai.yaml references/course.md references/widgets.md
scripts/course.py scripts/verify.py scripts/install.py assets/app.js assets/home.css
assets/home.js assets/lesson.css assets/player.js assets/shell.html assets/widgets.css
assets/widgets.js""".split()


def check_path(path):
    """Reject links, junctions and reparse points, including dangling components."""
    for item in [*reversed(path.parents), path]:
        try:
            info = item.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(info.st_mode) or getattr(info, 'st_file_attributes', 0) & getattr(
                stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0):
            raise ValueError(f'路径含链接或重解析点，请改用实际目录：{item}')


def read_package():
    # Never recursively copy a user's working directory, caches, notes or secrets.
    sources = {name: SOURCE / name for name in FILES}
    license_path = SOURCE / 'LICENSE'
    if not license_path.exists() and SOURCE.parent.name == 'skills':
        license_path = SOURCE.parent.parent / 'LICENSE'
    sources['LICENSE'] = license_path
    contents = {}
    for name, src in sources.items():
        check_path(src)
        if not src.is_file() or not src.stat().st_size:
            raise ValueError(f'缺少文件或内容为空，请使用完整的源码或解压包：{name}')
        contents[name] = src.read_bytes()
    if b'name: exam-courseware' not in contents['SKILL.md'].splitlines()[:5]:
        raise ValueError('技能名称与所选安装包不匹配')
    return contents


def destination(args):
    if args.skills_dir is not None:
        base = args.skills_dir.expanduser()
    else:
        root = Path.home() if args.user else (args.project or Path.cwd()).expanduser()
        if not root.is_dir():
            raise ValueError('请指定已存在的项目目录')
        base = root / TARGETS[args.target][int(args.user)] / 'skills'
    base = Path(os.path.abspath(base))
    dest = base / NAME
    check_path(dest)
    if dest == SOURCE or SOURCE in dest.parents:
        raise ValueError('请选择技能源码目录以外的位置')
    if dest.exists():
        raise ValueError(f'已有同名文件或目录，已保留原内容：{dest}')
    return dest


def install(dest, contents):
    dest.parent.mkdir(exist_ok=True, parents=True)
    check_path(dest)
    dest.mkdir()  # Exclusive creation. Never replace an existing skill.
    written, folders = [], [dest]
    try:
        # Publish the entry point last, when all resources are in place.
        for name in sorted(contents, key=lambda name: name == 'SKILL.md'):
            output = dest / name
            if output.parent not in folders:
                output.parent.mkdir()
                folders.append(output.parent)
            check_path(output)
            with output.open('xb') as stream:
                written.append(output)
                stream.write(contents[name])
    except BaseException:
        # Only roll back files and empty directories this invocation created.
        for path in reversed(written):
            path.unlink(missing_ok=True)
        for folder in reversed(folders):
            folder.rmdir()
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--target', choices=TARGETS, default='agents',
                        help='选择客户端。默认 agents 共用目录，kimi 对应 Kimi Code CLI')
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument('--project', type=Path, help='已有项目根目录，默认当前目录')
    scope.add_argument('--user', action='store_true', help='安装到当前用户目录')
    scope.add_argument('--skills-dir', type=Path, help='指定技能集合目录，自动附加 exam-courseware')
    parser.add_argument('--dry-run', action='store_true', help='核对文件和目标，不写入磁盘')
    args = parser.parse_args()
    try:
        dest = destination(args)
        contents = read_package()
        if not args.dry_run:
            install(dest, contents)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print('预览' if args.dry_run else '已安装', dest / 'SKILL.md')


if __name__ == '__main__':
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, 'reconfigure'):
            stream.reconfigure(encoding='utf-8')
    main()
