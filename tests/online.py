"""Exercise a staged Pages build on loopback, including real MP3 playback and slow loads."""
import argparse
from contextlib import contextmanager
from filecmp import cmp
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from threading import Event, Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REPO = 'lin-AILab/3d-exam-explanation-web'
sys.path.insert(0, str(ROOT / 'tools'))
from voicepack import save_pack

READY = """blobURL?.startsWith('blob:') && track.readyState>=1 && Math.abs(track.duration-length)<.10"""
PLAYING = """running && !track.paused && !track.seeking && secs>timeline[line][0]+.15 &&
    Math.abs(track.currentTime-secs)<.2 && activeCue.row===line && blocks[line].el.classList.contains('active')"""
CLOCK = """() => [line,secs,track.currentTime,writing?.ink,activeCue.row,activeCue.f,slider.value,
    $('caption').textContent,$('chalk').querySelector('.active').dataset.line]"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        gate = self.server.gate
        if gate and urlsplit(self.path).path.endswith('.mp3') and gate[0] in self.path:
            gate[1].set()
            if not gate[2].wait(25):
                return self.send_error(504)
        try:
            super().do_GET()
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            pass  # A rapid question switch can abort an in-flight download.


@contextmanager
def slow_question(server, page, num):
    started, release = Event(), Event()
    server.gate = (f'/2026_{num}.', started, release)
    try:
        page.evaluate('i=>{launch(i,true);endFlight()}', num)
        page.wait_for_selector('#lessonAudioStatus[data-state="loading"]', state='attached')
        assert started.wait(5), num
        yield
    finally:
        server.gate = None
        release.set()


@contextmanager
def session(browser, base, width=1440):
    p = browser.new_page(viewport={'width': width, 'height': 844})
    errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(str(e)[:200]))
    p.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    try:
        yield p, requests
        assert not errors, errors
        assert all(url.startswith(base) for url in requests), 'Request outside staged project'
    finally:
        p.context.close()


def first_open(browser, base, folder):
    for width, count in [(1440, 2), (390, 1)]:
        with session(browser, base, width) as (p, requests):
            p.goto(base + 'physics.html')
            assert p.evaluate("year===2026 && pg===0 && lab.hidden && studyIndex.length===76 && !!book.querySelector('.paperHead')")
            assert p.evaluate("""count=>{
                const scans=[...book.querySelectorAll('.qblock img.scan')];
                return scans.length===count && scans.every((img,i)=>
                    img.naturalWidth>0 && img.src===new URL(question(i+1).img,location.href).href)
            }""", count)
            files = [folder / urlsplit(url).path.lstrip('/') for url in requests]
            size = sum(f.stat().st_size for f in files)
            print(f'First open {width}px: {len(files)} requests, {size:,} bytes')
            assert len(files) == 1 + count and size < 1_600_000, files
            assert sum(f.suffix == '.webp' for f in files) == count, files
            if width == 390:
                p.locator('#book .qblock').first.click()
                p.wait_for_function(READY)
                assert p.evaluate('!lab.hidden && n===1')
    with session(browser, base) as (p, requests):
        p.goto(base, wait_until='networkidle')
        assert not any(urlsplit(u).path.lower().endswith('.gif') for u in requests), requests
        for key, target in [('openCourse', 'physics.html'), ('htmlDownload', 'downloads/physics.html'),
                            ('skillDownload', 'exam-courseware.zip')]:
            assert p.locator('#' + key).evaluate('a=>a.href') == base + target
        assert p.locator('a[download]').count() == 2
        p.locator('.links a[href$="#q=2026-8"]').first.click()
        p.wait_for_url(base + 'physics.html#q=2026-8')
        p.wait_for_function(READY)
        assert p.evaluate('!lab.hidden && year===2026 && n===8')
        assert [u for u in requests if u.endswith('.mp3')] == [p.evaluate("new URL(question().audioSrc,location.href).href")]
        p.click('#play')
        p.wait_for_function(PLAYING + ' && line===0 && writing?.ink>0')
        p.click('#play')
        paused = p.evaluate(CLOCK)
        p.wait_for_timeout(180)
        assert p.evaluate(CLOCK) == paused and paused[3] is not None
        p.evaluate("location.hash='q=2022-16'")
        p.wait_for_function('!lab.hidden && year===2022 && n===16 && ' + READY)
        assert audio_matches(p)
        p.evaluate("location.hash=''")
        p.wait_for_function("""lab.hidden && year===2022 &&
            !!book.querySelector('.qblock[data-q="16"] img.scan')?.naturalWidth""")


def audio_matches(p):
    return p.evaluate("""async ()=>{
        const bytes=await (await fetch(blobURL)).arrayBuffer();
        const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
        return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===question().teacherSha256;
    }""")


def all_questions(p):
    steps = 0
    for year in range(2022, 2027):
        p.evaluate('y=>{if(!lab.hidden)back();year=y;pg=0;desk()}', year)
        for num in range(1, 17 if year == 2022 else 16):
            p.evaluate('i=>{launch(i,true);haltPlay();endFlight()}', num)
            p.wait_for_function(READY + " && !!document.querySelector('#questionText .ps-picture img')?.naturalWidth")
            assert audio_matches(p), (year, num)
            assert p.evaluate("""!running && track.paused && question().sync.t===timeline &&
                document.querySelector('#questionText .ps-picture img').src===new URL(question().img,location.href).href""")
            checks = p.evaluate("""rows.map((_,k)=>{
                jumpTo(k);
                return line===k && activeCue.row===k && blocks[k].el.classList.contains('active') &&
                    $('caption').textContent.trim().length>0
            })""")
            assert checks and all(checks), (year, num, checks)
            steps += len(checks)
    assert steps == 465
    print('76 question images and audio tracks, 465 board/experiment steps OK')


def reading_pause(p):
    p.evaluate('jumpTo(7)')  # 2026, question 15
    p.click('#playerPref8')
    p.fill('#inkRate8', '0.25')
    p.select_option('#rate8', '2')
    p.click('#local8')
    p.fill('#seconds8', '7.5')
    p.click('#ok8')
    p.evaluate('jumpTo(7,true)')
    p.wait_for_function(PLAYING)
    assert p.evaluate('line===7 && track.playbackRate===2 && stepSeconds()===7.5 && +writeRate.value===.25')
    p.wait_for_function('!!dwell && !writing && line===7 && running && track.paused')
    state = p.evaluate(CLOCK)
    p.wait_for_function('t=>!!dwell && dwellElapsed()>=t+250', arg=p.evaluate('dwellElapsed()'))
    assert p.evaluate(CLOCK) == state
    p.click('#dwellPause')
    elapsed = p.evaluate('dwellElapsed()')
    p.wait_for_timeout(180)
    assert p.evaluate('!running && track.paused') and p.evaluate('dwellElapsed()') == elapsed and p.evaluate(CLOCK) == state
    p.click('#dwellPause')
    p.click('#dwellSkip')
    p.wait_for_function(PLAYING + ' && !dwell && line===8')
    p.evaluate('haltPlay()')
    print('2x narration, 0.25x writing, reading pause and synced resume OK')


def network(p, server):
    with slow_question(server, p, 15):
        state = p.evaluate(CLOCK)
        p.wait_for_timeout(6500)  # Beyond the old stalled-audio timeout.
        assert p.evaluate('running && secs===0 && !audioFailed && !blobURL && track.paused')
        assert p.evaluate(CLOCK) == state
    p.wait_for_function(PLAYING)
    assert audio_matches(p)
    with slow_question(server, p, 14):
        p.evaluate('launch(8,true);jumpTo(2,true)')
        p.wait_for_function(PLAYING)
    p.wait_for_timeout(250)
    assert p.evaluate('n===8 && line===2 && activeCue.row===2') and audio_matches(p)
    with slow_question(server, p, 13):
        before_pause = p.evaluate(CLOCK)
        p.click('#play')
        assert before_pause[3] == 0 and p.evaluate(CLOCK) == before_pause
    p.wait_for_function(READY)
    assert p.evaluate('!running && track.paused && secs===0')
    p.click('#play')
    p.wait_for_function(PLAYING + ' && writing?.ink>0')
    with slow_question(server, p, 9):
        p.evaluate("$('speed').value='.1';$('speed').onchange()")
        p.wait_for_function('secs>.05 && running && track.paused && activeCue.row===line')
        p.evaluate("$('speed').value='1';$('speed').onchange()")
        frozen = p.evaluate(CLOCK)
        p.wait_for_timeout(250)
        assert p.evaluate(CLOCK) == frozen
    p.wait_for_function(PLAYING)
    assert p.evaluate('n===9 && line===0 && track.playbackRate===1') and audio_matches(p)
    for num, action in [(12, '#retryLessonAudio'), (11, '#useLessonCaptions')]:
        p.context.set_offline(True)
        p.evaluate('i=>{launch(i,true);jumpTo(1,true)}', num)
        p.wait_for_selector(action)
        state = p.evaluate(CLOCK)
        p.wait_for_timeout(200)
        assert p.evaluate('track.paused && line===1 && !blobURL') and p.evaluate(CLOCK) == state
        if num == 12:
            p.context.set_offline(False)
            p.click(action)
            p.wait_for_function(PLAYING)
            assert p.evaluate('line===1') and audio_matches(p)
        else:
            p.click(action)
            p.wait_for_function("audioFailed && showCaption && !$('captionRow').hidden && secs>timeline[1][0]+.2")
            assert p.evaluate('line===1 && track.paused && activeCue.row===1')
            p.context.set_offline(False)
    print('Slow load, switching, pause during download, offline retry and captions OK')


def voice_pack(p, dest, requests):
    source = ROOT / 'apps/gewu-physics/narration'
    data = json.loads((source / 'manifest.json').read_text('utf-8'))
    tracks = [dict(id=k, size=v['bytes'], samples=v['samples'], sha256=v['sha256'], script=v['script'])
              for k, v in data.items()]
    save_pack(dest, tracks, source)
    p.evaluate('haltPlay()')
    p.click('#playerPref8')
    p.set_input_files('#packFile', dest)
    p.wait_for_function('localVoice.loaded() && ' + READY)
    p.click('#ok8')
    before = len(requests)
    p.evaluate('launch(10,true);jumpTo(2,true)')
    p.wait_for_function(PLAYING)
    assert p.evaluate("voiceLabel()==='本机配音包' && line===2") and not any(u.endswith('.mp3') for u in requests[before:])
    p.click('#playerPref8')
    p.click('#packRemove')
    p.wait_for_function('!localVoice.loaded() && ' + READY)
    assert p.evaluate('line===2 && track.paused') and audio_matches(p)
    print('Local voice pack overrides on-demand tracks and restores the current step OK')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'site'
        site = folder / REPO.split('/')[1]
        subprocess.run([sys.executable, '-B', ROOT / 'tools/pages.py', site, '--repo', REPO], check=True)
        assert cmp(site / 'downloads/physics.html', ROOT / 'examples/physics.html', shallow=False)
        assert cmp(site / 'exam-courseware.zip', ROOT / 'docs/exam-courseware.zip', shallow=False)
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(folder))) as server:
            server.gate = None
            base = f'http://127.0.0.1:{server.server_port}/{site.name}/'
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                with sync_playwright() as pw:
                    browser = pw.chromium.launch(channel=args.channel, args=['--mute-audio', '--disable-background-networking',
                        '--proxy-server=http://127.0.0.1:1', '--proxy-bypass-list=127.0.0.1'])
                    first_open(browser, base, folder)
                    with session(browser, base) as (p, requests):
                        p.goto(base + 'physics.html')
                        network(p, server)
                        voice_pack(p, Path(tmp) / 'test.gewuvoice', requests)
                    with session(browser, base) as (p, _):
                        p.goto(base + 'physics.html')
                        all_questions(p)
                        reading_pause(p)
                    browser.close()
            finally:
                server.shutdown()
                thread.join()


if __name__ == '__main__':
    main()
