"""Check portable installation in temporary projects. Never touch actual user settings."""
import json
import os
from pathlib import Path
import runpy
import shutil
import stat
import subprocess
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'skills' / 'exam-courseware'
SCRIPT = SRC / 'scripts' / 'install.py'
CN_CLIENTS = [('qwen', '.qwen'), ('trae', '.trae'), ('codebuddy', '.codebuddy'),
              ('kimi', '.kimi-code')]


class InstallTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.project = self.root / '课程 project'
        self.project.mkdir()

    def call(self, *args, script=SCRIPT, ok=True):
        env = dict(os.environ, HOME=str(self.root), USERPROFILE=str(self.root))
        result = subprocess.run([sys.executable, '-B', script, *args], cwd=self.project,
                                env=env, capture_output=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr.decode('utf8', 'replace'))

    def test_project_targets(self):
        self.call('--dry-run')
        self.assertEqual(list(self.project.iterdir()), [])
        for host, prefix in CN_CLIENTS + [('codex', '.agents'), ('claude', '.claude'),
                                          ('gemini', '.gemini'), ('copilot', '.github'),
                                          ('vscode', '.github')]:
            target = self.root / host
            target.mkdir()
            self.call('--project', target, '--target', host)
            dest = target / prefix / 'skills' / SRC.name
            self.assertEqual((dest / 'SKILL.md').read_bytes(), (SRC / 'SKILL.md').read_bytes())
            self.assertEqual((dest / 'LICENSE').read_bytes(), (ROOT / 'LICENSE').read_bytes())
            self.call('--help', script=dest / 'scripts' / 'course.py')

    def test_chinese_clients_from_extracted_skill(self):
        # Use a simulated user home and a standalone installation with no repository files.
        self.call()
        bundle = self.project / '.agents' / 'skills' / SRC.name
        for host, prefix in CN_CLIENTS:
            with self.subTest(host=host):
                self.call('--target', host, '--user', script=bundle / 'scripts/install.py')
                dest = self.root / prefix / 'skills' / SRC.name
                expected = {p.relative_to(bundle): p.read_bytes() for p in bundle.rglob('*') if p.is_file()}
                self.assertEqual(expected, {p.relative_to(dest): p.read_bytes()
                                            for p in dest.rglob('*') if p.is_file()})
                course = self.project / (host + ' 物理')
                self.call('plan', '物理', '--latest', '2024', '--directory', course,
                          script=dest / 'scripts/course.py')
                result = json.loads((course / 'course.json').read_text('utf8'))
                self.assertEqual(result['years'], [2024, 2023, 2022, 2021, 2020])
                self.assertTrue((course / 'papers').is_dir() and (course / 'media').is_dir())
                self.call('--target', host, '--user', script=bundle / 'scripts/install.py', ok=False)

    def test_extracted_layout_and_no_overwrite(self):
        self.call()
        extracted = self.project / '.agents' / 'skills' / SRC.name
        (extracted / 'notes.txt').write_text('local notes', 'utf8')
        script = extracted / 'scripts' / 'install.py'
        self.call('--skills-dir', self.root / 'custom', script=script)
        self.assertFalse((self.root / 'custom' / SRC.name / 'notes.txt').exists())
        self.call(ok=False)
        self.assertEqual((extracted / 'notes.txt').read_text('utf8'), 'local notes')
        (extracted / 'assets' / 'app.js').unlink()
        self.call('--skills-dir', self.root / 'broken', script=script, ok=False)
        self.assertFalse((self.root / 'broken').exists())

    def test_scope_and_source_protection(self):
        self.call('--target', 'copilot', '--user')
        self.assertTrue((self.root / '.copilot/skills/exam-courseware/SKILL.md').is_file())
        self.call('--project', self.project, '--user', ok=False)
        self.call('--project', self.root / 'missing', ok=False)
        # Check source recursion in a disposable copy only.
        source = self.root / 'scratch' / SRC.name
        shutil.copytree(SRC, source)
        shutil.copyfile(ROOT / 'LICENSE', source / 'LICENSE')
        self.call('--project', source, script=source / 'scripts/install.py', ok=False)
        self.assertFalse((source / '.agents').exists())

    def test_symlink(self):
        link = self.project / '.agents'
        try:
            link.symlink_to(self.root, target_is_directory=True)
        except (OSError, NotImplementedError):
            # Windows commonly blocks symlink creation. Exercise the same lstat guard
            # with a simulated directory junction and an ordinary symlink.
            check = runpy.run_path(str(SCRIPT))['check_path']
            original = Path.lstat
            def fake_lstat(path):
                return info if path == link else original(path)
            for info in (SimpleNamespace(st_mode=stat.S_IFLNK),
                         SimpleNamespace(st_mode=stat.S_IFDIR, st_file_attributes=0x400)):
                with patch.object(Path, 'lstat', fake_lstat), self.assertRaises(ValueError):
                    check(link / 'skills' / SRC.name)
        else:
            self.call(ok=False)
        self.assertFalse((self.root / 'skills').exists())


if __name__ == '__main__':
    unittest.main()
