"""Offline browser tests for the project site and physics companion, in a fresh profile."""
import argparse
import json
import subprocess
import sys
from zipfile import ZipFile
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[1] / 'docs'
LESSON = SITE.parent / 'examples' / 'physics.html'


def test_site(p):
    p.goto((SITE / 'index.html').as_uri())
    for w, h in [(320, 568), (390, 844), (844, 390), (1024, 768), (1440, 900)]:
        p.set_viewport_size(dict(width=w, height=h))
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), w
    p.click('#toggle')
    p.locator('#omega').fill('1.2')
    assert p.inner_text('#omegaValue') == '1.2 rad/s'
    for item in p.locator('.choices button').all():
        item.click()
        p.wait_for_function("document.querySelector('#gif').naturalWidth > 0")
        assert item.get_attribute('aria-pressed') == 'true'
    assert p.locator('a[download]').count() == 1
    assert p.locator('#skillDownload[download]').is_visible()
    assert '打开 HTML' in p.inner_text('#htmlDownload')
    for selector, path in [('#skillDownload', SITE / 'exam-courseware.zip'), ('#htmlDownload', LESSON)]:
        assert p.locator(selector).is_visible()
        assert p.locator(selector).evaluate('a=>a.href') == path.as_uri()
    assert 'exam-courseware' in p.inner_text('#prompt')
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})")
    p.click('#copyBtn')
    assert p.evaluate('window.copied') == p.inner_text('#prompt')
    p.click('#openCourse')
    p.wait_for_url('**/physics.html')


def test_first_open(browser):
    """A blank browser profile must be able to open every question with no requests."""
    for width, height in [(1440,870),(390,844)]:
        p=browser.new_page(offline=True,viewport=dict(width=width,height=height))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)[:150]))
        p.on('request',lambda r:errors.append('network') if r.url.startswith(('https:', 'http:')) else None)
        # Simulate a nominally connected device behind an unreachable network.
        p.add_init_script("""Object.defineProperty(navigator,'onLine',{value:true});
          window.fetch=()=>{window.unwantedFetch=true;throw Error('unexpected fetch')};
          window.seenGuide=false;
          new MutationObserver(() => {
            if(document.querySelector('#book .guideScan, #book .ps-pending'))window.seenGuide=true;
          }).observe(document,{childList:true,subtree:true});""")
        try:
            p.goto(LESSON.as_uri())
            ev=p.evaluate
            assert ev("year===2026 && pg===0 && lab.hidden && !window.unwantedFetch && !seenGuide")
            assert ev("book.querySelector('.qblock').dataset.q==='1'")
            assert ev("""[...book.querySelectorAll(':scope > .page')].every((page,i)=>{
                const foot=page.querySelector('.foot');
                return foot.textContent==='第 '+(i+1)+' 页（共 '+pages().length+' 页）' &&
                    getComputedStyle(foot).textAlign==='center' &&
                    Math.abs(foot.offsetLeft*2+foot.offsetWidth-page.clientWidth)<=1;
            })""")
            assert ev("studyIndex.every(r=>r.q.fullPaper && r.q.img.startsWith('data:image/webp;base64,'))")
            assert ev("""async ()=>{for(const {q} of studyIndex) {
                const image=new Image();image.src=q.img;await image.decode();
                if(Math.abs(image.naturalHeight/image.naturalWidth-q.ratio)>.00001)return false
            } return true}""")
            p.click('#zoom')
            assert p.locator('.hOrig > img').is_visible()
            assert ev("popup.querySelector('.hOrig img').src===question(1).img")
            p.goto('about:blank')
            p.goto(LESSON.as_uri()+'#q=2024-13')
            assert ev("!lab.hidden && year===2024 && n===13 && !seenGuide && !window.unwantedFetch")
            assert ev("document.querySelector('#questionText .ps-picture img').src===question().img")
            assert not errors, errors
        finally:
            p.context.close()
    print('First open: 76 offline scans, both screen sizes, reader, deep link and zero fetches OK')


def test_physics(p):
    ev = p.evaluate
    assert ev("pg===0&&lab.hidden&&studyIndex.length===76&&book.querySelector('.paperHead')!==null")
    assert ev("Array.from(book.querySelectorAll('.qblock'), b=>b.dataset.q).join(',')==='1,2'")
    steps = 0
    removed = '#paperDesk,#paperLab,#paperMini,#paperRead,#paperSource,#hBackups,#hImport,#hExport'
    assert ev("typeof window.openPaperSource==='undefined' && typeof studyBackups==='undefined'")
    assert not p.locator(removed).count()
    p.click('#menu')
    assert p.locator('#hOpenGuide').is_visible()
    assert not p.locator(removed).count()
    p.click('#close')
    ev("launch(2,true);haltPlay();endFlight()")
    assert ev("voiceLabel()==='AI 教师男声' && blobURL.startsWith('blob:')")
    p.wait_for_function('track.readyState>=1 && Math.abs(track.duration-length)<.10')
    p.click('#play')
    p.wait_for_function('!track.paused && track.currentTime>.2 && Math.abs(track.currentTime-secs)<.2')
    ev("haltPlay();jumpTo(2)")
    p.click('#playerPref8')
    assert not p.locator('#packSource').count()
    assert 'AI 教师男声 · 已内置' in p.inner_text('#packStatus')
    p.click('#packSound')
    assert ev("track.muted && !voice && !!blobURL")
    p.click('#packSound')
    assert ev("!track.muted && voice && !!blobURL")
    p.click('#ok8')
    p.reload()
    ev("launch(2);haltPlay();endFlight()")
    assert ev("line===2 && !!blobURL && activeCue.row===2")
    # A failed recording must not freeze the presentation or displace the user's bookmark.
    ev("""showCaption=false;player();
        window.brokenTrack=URL.createObjectURL(new Blob(['invalid recording'],{type:'audio/mpeg'}));
        track.src=window.brokenTrack;track.load()""")
    p.wait_for_function("audioFailed && !blobURL && showCaption && !$('captionRow').hidden")
    ev("URL.revokeObjectURL(window.brokenTrack);delete window.brokenTrack")
    p.click('#play')
    p.wait_for_function("running && secs>timeline[2][0]+.2 && line===2 && activeCue.row===2")
    ev("haltPlay()")
    p.click('#playerPref8')
    assert '字幕讲解' in p.inner_text('#packStatus')
    p.click('#packSound')
    p.wait_for_function("track.readyState>=2 && !track.seeking && Math.abs(track.currentTime-secs)<.01")
    assert ev("line===2 && voiceLabel()==='AI 教师男声' && blobURL && !audioFailed")
    p.click('#ok8')
    assert p.locator('#questionText .ps-picture').is_visible()
    assert not p.locator(removed).count()
    p.click('#viewOrig')
    assert ev("popup.querySelector('.hOrig > img').src===question(2).img")
    assert not p.locator(removed).count()
    p.click('#close')
    p.click('#summaryTab')
    assert p.locator('#abstract').is_visible()
    p.click('#originalTab')
    assert p.locator('#questionText .ps-picture').is_visible()
    ev("saveText5('记录测试');setStudyMaster(2026,2,true);learnFav(2026,2,true)")
    ev('back()')
    ev("studyExam={y:2023,at:1,work:{},deadline:Date.now()+75*60000};studyExamDraw(12)")
    assert ev("popup.querySelector('.hExamItem img').src===entries(2023)[11].img")
    assert not p.locator(removed).count()
    ev("popup.close();studyExam=null")
    p.reload()
    assert ev("studyData(2026,2).ok && learnFav(2026,2) && notes5['2026.2']==='记录测试'")
    for y, i in [(y,i) for y in range(2022,2027) for i in range(1,17 if y==2022 else 16)]:
        ev('y=>{if(year!==y){back();year=y;pg=0;desk()}}',y)
        result = ev("""i=>{
          launch(i,true);haltPlay();endFlight();
          if(!blobURL || voiceLabel()!=='AI 教师男声')return [];
          if(!document.querySelector('#questionText .ps-picture img') ||
             document.querySelector('#questionText .ps-picture img').src!==question(i).img)return [];
          return rows.map((row,k)=>{
            jumpTo(k);
            return n===i&&line===k&&activeCue.row===k&&
                blocks[k].el.classList.contains('active')&&$('caption').textContent.trim().length>0
          })
        }""", i)
        assert result and all(result), (i, result)
        p.wait_for_function('track.readyState>=1 && Math.abs(track.duration-length)<.10')
        steps += len(result)
    assert steps == 465
    ev("jumpTo(7)")
    p.click('#playerPref8')
    assert '授权' in p.inner_text('#packReason')
    assert p.locator('#packChoose').is_visible()
    assert p.input_value('#boardStyle8') == 'quick'
    p.fill('#inkRate8', '0.25')
    p.select_option('#rate8', '2')
    p.click('#global8')
    p.fill('#seconds8', '3.5')
    p.click('#local8')
    p.fill('#seconds8', '7.5')
    p.click('#ok8')
    p.reload()
    assert ev('pg===0&&lab.hidden')
    ev('launch(15,true);haltPlay();endFlight();jumpTo(7)')
    assert ev("writeRate.valueAsNumber===.25 && +$('speed').value===2 && stepSeconds()===7.5 && defaultDwell===3.5")
    # A rounded media timestamp on the first frame must never return to the previous step.
    assert ev("""async ()=>{
        for (const i of [2,3,8,5,10,3,11,1,7]){
            jumpTo(i,true);
            await new Promise(resolve=>setTimeout(resolve,120));
            if(dwell||!running||line!==i||activeCue.row!==i||secs<timeline[i][0]||
                !blocks[i].el.classList.contains('active'))return false;
        }
        haltPlay();return true
    }""")
    ev("jumpTo(7,true)")
    p.wait_for_function("running && line===7 && !track.paused && secs>timeline[7][0]+.1 && Math.abs(track.currentTime-secs)<.2")
    # Delay the animation frame while the independent audio thread keeps running.
    ev("progress(timeline[8][0]-1.6);cancelAnimationFrame(frame)")
    p.wait_for_function("!track.seeking && track.currentTime>timeline[8][0]+.35")
    assert ev('line===7 && (!stepGain || stepGain.value===0)')
    ev("tick(performance.now())")
    p.wait_for_function("!!dwell && !writing && line===7 && running && track.paused")
    clock = """() => [line,secs,track.currentTime,activeCue.row,activeCue.f,slider.value,
        $('caption').textContent,$('chalk').querySelector('.active').dataset.line]"""
    state = ev(clock)
    p.wait_for_function("t=>!!dwell && dwellElapsed()>=t+250", arg=ev('dwellElapsed()'))
    assert ev(clock) == state, 'Animation, subtitles or board changed during the reading pause'
    p.click('#dwellPause')
    stopped = ev('dwellElapsed()')
    p.wait_for_timeout(150)
    assert ev('!running && track.paused') and ev('dwellElapsed()') == stopped and ev(clock) == state
    p.click('#dwellPause')
    p.click('#dwellSkip')
    p.wait_for_function('running && !dwell && line===8 && activeCue.row===8')
    p.wait_for_function('secs>timeline[8][0]+.2 && !track.paused && (!stepGain || stepGain.value===1)')
    ev('haltPlay()')
    assert ev('stepSeconds()===3.5')
    ev("jumpTo(rows.length-1,true);progress(length-.24)")
    p.wait_for_function("!!dwell && !writing && track.paused && secs===length && activeCue.f===1")
    assert ev("line===rows.length-1 && activeCue.row===line && prevCap===subtitles.length-1")
    p.click('#dwellSkip')
    assert ev("!running && !dwell && track.paused && secs===length && line===rows.length-1")
    p.set_viewport_size(dict(width=390, height=844))
    p.reload()
    assert ev("pg===0&&lab.hidden&&book.querySelector('.qblock').dataset.q==='1'")
    ev('launch(15,true);endFlight();haltPlay();jumpTo(7)')
    assert ev("document.documentElement.scrollWidth<=innerWidth && !lab.hidden")
    print('Offline physics: 76 questions,',steps,'steps, settings, independent clocks and reading pause OK')


def test_skill(p):
    """Compile one reviewed teaching excerpt per year from the unzipped Skill."""
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        with ZipFile(SITE / 'exam-courseware.zip') as bundle:
            bundle.extractall(root)

        def course(*args):
            subprocess.run([sys.executable, '-B', 'exam-courseware/scripts/course.py', *args],
                           cwd=root, check=True)

        course('plan', '离线验证', '--latest', '2026', '--directory', 'test')
        titles = {}
        for year in range(2022, 2027):
            source = SITE.parent / f'apps/gewu-physics/lessons/{year}.json'
            src = json.loads(source.read_text('utf8'))['questions'][0]
            titles[year] = src['title']
            _, prompt, items, correct, *_ = src['course']['quiz'][0]
            q = dict(id='1', title=src['title'], kind='讲解', stem=src['summary'], summary=src['summary'],
                     answer=src['answer'], steps=[dict(title=r[1], say=r[4], board=r[2]) for r in src['lines']],
                     activity=dict(type='quiz', items=items, correct=[correct], prompt=prompt))
            paper = dict(year=year, title=f'{year} 年教学节选', expectedIds=['1'], reviewed=True,
                         questions=[q], sources=[dict(title='格物课堂教学讲稿', url='')])
            (root / f'test/papers/{year}.json').write_text(json.dumps(paper), 'utf8')
        course('build', 'test/course.json', '--partial', '-o', 'lesson.html')
        p.set_viewport_size(dict(width=1366, height=830))
        p.goto((root / 'lesson.html').as_uri())
        assert p.locator('#home').is_visible() and titles[2026] in p.text_content('#home')
        for year in titles:
            p.click(f'[data-year="{year}"]')
            assert titles[year] in p.text_content('#home')
        p.click('[data-open="0"]')
        assert p.locator('#lesson').is_visible()
        assert len(src['lines']) == p.locator('#lChapters [data-at]').count()
        assert prompt in p.text_content('#lWidget')
        p.goto('about:blank')
    print('Unzipped Skill: five offline excerpts, year switching, board and quiz OK')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel', choices=['chrome', 'chromium', 'msedge'])
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel=args.channel, args=['--mute-audio', '--no-first-run'])
        try:
            p = b.new_page(offline=True)
            p.set_default_timeout(20000)
            p.on('pageerror', lambda e: errors.append(str(e)[:150]))
            p.on('request', lambda r: errors.append('External network request') if r.url.startswith(('https:', 'http:')) else None)
            test_site(p)
            test_physics(p)
            test_skill(p)
            test_first_open(b)
            assert not errors, errors
        finally:
            b.close()


if __name__ == '__main__':
    main()
