"""Offline integration checks for the public package and its approved question images."""
from base64 import b64decode
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'docs'
LESSON = ROOT / 'examples' / 'physics.html'


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = set()
        self.ids = set()
        self.downloads = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a' and 'download' in dict(attrs):
            self.downloads.append(dict(attrs)['href'])
        for k, v in attrs:
            if k == 'id':
                self.ids.add(v)
            if k in ('href', 'src'):
                self.links.add(v)


class PublicBuild(unittest.TestCase):
    def test_site(self):
        links = Links()
        links.feed((SITE / 'index.html').read_text(encoding='utf8'))
        self.assertCountEqual(links.downloads, ['exam-courseware.zip', '../examples/physics.html'])
        for link in links.links:
            if link.startswith('#'):
                self.assertIn(link[1:], links.ids)
            else:
                self.assertTrue((SITE / link.split('#')[0]).is_file(), link)
        for name in ('board', 'experiment', 'flip', 'study', 'physics'):
            self.assertTrue((SITE / 'media' / (name + '.gif')).is_file(), name)

    def test_pages(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp) / 'site'
            subprocess.run([sys.executable, '-B', ROOT / 'tools/pages.py', dest, '--repo', 'sample/fork'],
                           check=True)
            links = Links()
            links.feed((dest / 'index.html').read_text('utf8'))
            offline = Path('downloads/physics.html')
            self.assertCountEqual(links.downloads, ['exam-courseware.zip', offline.as_posix()])
            self.assertIn('physics.html', links.links)
            self.assertIn('physics.html#q=2026-8', links.links)
            self.assertIn('https://github.com/sample/fork/blob/main/README.md', links.links)
            for url in links.links:
                if url.startswith(('#', 'https://github.com/sample/fork')):
                    continue
                target = (dest / url.split('#')[0]).resolve()
                self.assertTrue(target.is_relative_to(dest.resolve()) and target.is_file(), url)
            expected = {p.relative_to(SITE) for p in SITE.rglob('*') if p.is_file()}
            actual = {p.relative_to(dest) for p in dest.rglob('*') if p.is_file()}
            online = dest / 'physics.html'
            self.assertLess(online.stat().st_size, 1500000)
            self.assertEqual((dest / offline).read_bytes(), LESSON.read_bytes())
            player = online.read_text('utf8')
            self.assertNotIn('type="audio/mpeg" id="teacher_', player)
            self.assertNotIn('data:image/webp;base64,', player)

            def papers(html):
                return json.loads(html.split('<script>const papers=', 1)[1].split(';\nconst models=', 1)[0])

            original, streamed = papers(LESSON.read_text('utf8')), papers(player)
            media = set()
            for year, paper in original.items():
                for i, q in enumerate(paper['questions']):
                    item = streamed[year]['questions'][i]
                    image_sha = sha256(b64decode(q['img'].split(',')[1])).hexdigest()
                    for field, ext, digest in [('img', 'webp', image_sha), ('audioSrc', 'mp3', q['teacherSha256'])]:
                        url = item.pop(field)
                        self.assertEqual(url, f'media/{year}_{i + 1}.{digest[:16]}.{ext}')
                        self.assertEqual(sha256((dest / url).read_bytes()).hexdigest(), digest)
                        media.add(Path(url))
                    del q['img']
            self.assertEqual(len(media), 152)
            self.assertEqual(streamed, original)
            self.assertEqual(actual, expected | {Path('physics.html'), offline} | media)
            self.check_hashes(dest, dest / 'SHA256SUMS.txt', links.downloads)

    def check_hashes(self, root, manifest, paths):
        rows = [line.split('  ') for line in manifest.read_text('utf8').splitlines()]
        self.assertCountEqual([name for digest, name in rows], paths)
        for digest, name in rows:
            self.assertEqual(sha256((root / name).read_bytes()).hexdigest(), digest)

    def test_downloads(self):
        self.check_hashes(ROOT, SITE / 'SHA256SUMS.txt',
                          ['docs/exam-courseware.zip', 'examples/physics.html'])
        self.assertEqual(set(SITE.glob('*.zip')), {SITE / 'exam-courseware.zip'})
        self.assertEqual(set(SITE.glob('*.html')), {SITE / 'index.html'})
        self.assertEqual(set(LESSON.parent.glob('*.html')), {LESSON})

    def test_lesson(self):
        html = LESSON.read_text('utf8')
        data = json.loads(html.split('<script>const papers=', 1)[1].split(';\nconst models=', 1)[0])
        qs = [q for p in data.values() for q in p['questions']]
        self.assertEqual(list(data), ['2022','2023','2024','2025','2026'])
        self.assertEqual(len(qs),76)
        self.assertEqual(sum(len(q['lines']) for q in qs),465)
        self.assertNotIn('自编练习',html)
        for removed in ('对照原卷','学习备份','openPaperSource','paperBatchInput','studyBackups','pdfjs-'):
            self.assertNotIn(removed, html)
        self.assertIn('creativecommons.org/licenses/by-nc/4.0/',html)
        self.assertIn('AI 教师男声 · 已内置',html)
        self.assertNotIn('packSource',html)
        self.assertIn('captionFallback()',html)
        for y,p in data.items():
            self.assertIn('github.com/deekur/gaokaophysics/',p['archive'])
            self.assertTrue(p['archive'].endswith('/'+y+'%E5%B9%BF%E4%B8%9C.pdf'))
            if y == '2026':
                self.assertEqual(p['sourceKind'],'search')
                self.assertTrue(p['source'].startswith('https://basic.smartedu.cn/search?keyword=2026'))
                self.assertIn('尚未核实',p['credit'])
            else:
                self.assertEqual(p['sourceKind'],'resource')
                self.assertTrue(p['source'].startswith('https://basic.smartedu.cn/tStudio/'))
                self.assertTrue(p['source'].endswith('?module=resource&contentId='+{
                    '2022':'7b8d4e4f-6da6-4795-8c11-b91f7f8c5354',
                    '2023':'4e80ad4e-4ddc-4cc0-8180-8a7541efdccd',
                    '2024':'556ae975-1647-418c-b6ba-399c0ef9a2fc',
                    '2025':'7b803b46-d91b-45dc-9007-8c3cec3ec845'
                }[y]))
            self.assertEqual([q['n'] for q in p['questions']],list(range(1,17 if y=='2022' else 16)))
        self.assertNotIn('application/octet-stream" id="audio_', html)
        for q in qs:
            self.assertEqual(len(q['lines']), len(q['sync']['t']))
            self.assertGreater(len(q['lines']), 1)
            self.assertTrue(q['fullPaper'] and q['localPaper'])
            self.assertNotIn('examCard',q)
            self.assertNotIn('voice',q)

    def test_included_narration(self):
        folder = ROOT/'apps/gewu-physics/narration'
        manifest = json.loads((folder/'manifest.json').read_text('utf8'))
        html = LESSON.read_text('utf8')
        audio = dict(re.findall(r'<script type="audio/mpeg" id="teacher_(\d+_\d+)">([A-Za-z0-9+/=]+)</script>',html))
        self.assertEqual(set(audio), set(manifest))
        self.assertEqual(len(audio), 76)
        self.assertEqual(len(list(folder.glob('*.mp3'))), 76)
        data = json.loads(html.split('<script>const papers=',1)[1].split(';\nconst models=',1)[0])
        for year,paper in data.items():
            for q in paper['questions']:
                key = f"{year}_{q['n']}"
                item = manifest[key]
                track = b64decode(audio[key], validate=True)
                self.assertEqual(sha256(track).hexdigest(), item['sha256'])
                self.assertEqual(sha256((folder/(key+'.mp3')).read_bytes()).hexdigest(), item['sha256'])
                self.assertTrue(track.startswith(b'\xff\xf3') and track[-128:-125]!=b'TAG')
                self.assertEqual(len(q['bookmarkStarts']),len(q['lines']))
                self.assertEqual(q['bookmarkStarts'],sorted(set(q['bookmarkStarts'])))
                sync=q['sync']
                self.assertEqual(sync['seconds'], sum(item['samples'])/24000)
                self.assertEqual(sync['b'][-1],sync['seconds'])
                for row, (a,b,c), size in zip(q['lines'],sync['t'],item['samples']):
                    self.assertTrue(a<b<c)
                    self.assertAlmostEqual(c-a,size/24000)
                    self.assertEqual(''.join(s for t,s in sync['s'] if a<=t<c),row[4])

    def test_included_papers(self):
        directory = ROOT/'apps/gewu-physics/papers'
        manifest = json.loads((directory/'manifest.json').read_text('utf8'))
        self.assertEqual(set(manifest), {p.name for p in directory.glob('*.webp')})
        self.assertEqual(len(manifest), 76)
        html = LESSON.read_text('utf8')
        self.assertNotIn('raw.githubusercontent.com', html)
        self.assertNotIn('gewu-public-papers-v1', html)
        self.assertNotIn('data:application/pdf;base64,', html)
        data = json.loads(html.split('<script>const papers=',1)[1].split(';\nconst models=',1)[0])
        for year, paper in data.items():
            for q in paper['questions']:
                name = f"{year}_{q['n']}.webp"
                meta = manifest[name]
                prefix, payload = q['img'].split(',',1)
                self.assertEqual(prefix, 'data:image/webp;base64')
                raw = b64decode(payload,validate=True)
                self.assertTrue(raw == (directory/name).read_bytes(),name)
                self.assertEqual(sha256(raw).hexdigest(),meta['sha256'],name)
                self.assertAlmostEqual(q['ratio'],meta['height']/meta['width'],msg=name)

    def test_clean_skill_install(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / '新课堂'
            folder.mkdir()
            with ZipFile(SITE / 'exam-courseware.zip') as z:
                self.assertIsNone(z.testzip())
                entries = {'exam-courseware/LICENSE'}
                entries.update(p.relative_to(ROOT / 'skills').as_posix()
                               for p in (ROOT / 'skills/exam-courseware').rglob('*') if p.is_file())
                self.assertCountEqual(z.namelist(), entries)
                for f in z.namelist():
                    self.assertTrue(f.startswith('exam-courseware/') and '..' not in f)
                    src = ROOT / 'LICENSE' if f.endswith('/LICENSE') else ROOT / 'skills' / f
                    self.assertEqual(src.read_bytes().replace(b'\r\n', b'\n'), z.read(f))
                z.extractall(folder)
            skill = folder / 'exam-courseware'
            self.assertIn('name: exam-courseware', (skill / 'SKILL.md').read_text('utf8'))

            def call(*args, ok=True):
                result = subprocess.run([sys.executable, '-B', skill / 'scripts/course.py', *args],
                                        cwd=folder, capture_output=True)
                self.assertEqual(result.returncode == 0, ok, result.stderr.decode('utf8', 'replace'))

            # A synthetic five-year fixture lives only in the temporary test directory.
            call('plan', '测试课程', '--latest', '2024', '--directory', 'set')
            manifest = folder / 'set/course.json'
            meta = json.loads(manifest.read_text('utf8'))
            self.assertEqual(meta['years'], [2024, 2023, 2022, 2021, 2020])
            # In-memory validation fixture based solely on the project's existing teaching note.
            src = json.loads((ROOT/'apps/gewu-physics/lessons/2026.json').read_text('utf8'))['questions'][0]
            _, prompt, items, correct, *_ = src['course']['quiz'][0]
            q = dict(id='1',title=src['title'],kind='讲解',stem=src['summary'],summary=src['summary'],
                     answer=src['answer'],steps=[dict(title=row[1],say=row[4],board=row[2]) for row in src['lines']],
                     activity=dict(type='quiz',items=items,correct=[correct],prompt=prompt))
            paper = dict(title='Compilation fixture',expectedIds=['1'],questions=[q],
                         sources=[dict(title='Local teaching notes',url='')])
            for y in meta['years']:
                if y != 2022:
                    paper.update(year=y, reviewed=True)
                    (folder / f'set/papers/{y}.json').write_text(json.dumps(paper), 'utf8')
            call('build', manifest, '--check', ok=False)
            call('build', manifest, '--partial', '-o', 'excerpt.html')
            self.assertIn('2022 年缺卷', (folder / 'excerpt.html').read_text('utf8'))
            paper['year'] = 2022
            path = folder / 'set/papers/2022.json'
            path.write_text(json.dumps(paper), 'utf8')
            call('build', manifest, '-o', 'five.html')
            for name in ('excerpt.html', 'five.html'):
                self.assertIn(meta['id'], (folder / name).read_text('utf8'))
            paper['reviewed'] = False
            path.write_text(json.dumps(paper), 'utf8')
            call('build', manifest, '--check', ok=False)
            paper.update(reviewed=True, sources=[dict(title='test', url='https://example.org/?token=x')])
            path.write_text(json.dumps(paper), 'utf8')
            call('build', manifest, '--check', ok=False)


if __name__ == '__main__':
    unittest.main()
