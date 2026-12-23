"""Exercise every generated step in an isolated offline Chromium context."""
import argparse
from pathlib import Path
import sys

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('file',type=Path)
    cli.add_argument('--channel',choices=('chrome','msedge','chromium'))
    args=cli.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        cli.error('Playwright unavailable. Use the manual browser checks in references/course.md.')
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=args.channel,headless=True,args=['--mute-audio'])
        try:
            page=browser.new_page(viewport={'width':1366,'height':768},offline=True)
            page.set_default_timeout(9000)
            page.on('pageerror',lambda ex:errors.append(str(ex)[:180]))
            page.on('request',lambda r:errors.append('Network request') if r.url.startswith(('http:','https:')) else None)
            page.goto(args.file.resolve(strict=True).as_uri(),timeout=90000)
            def first():
                if not page.evaluate("""() => {
                  const p=App.course.papers,first=document.querySelector('[data-open]');
                  return !document.querySelector('#home').hidden && first?.dataset.open==='0' &&
                    +document.querySelector('[data-year][aria-pressed=true]').dataset.year===Math.max(...p.map(x=>x.year))
                }"""):
                    errors.append('First opening is not the newest available paper')
            first()
            counts=page.evaluate('App.course.papers.map(p=>p.questions.length)')
            steps=0
            for pi,count in enumerate(counts):
                for qi in range(count):
                    case=page.evaluate("""([p,q])=>{
                      const question=App.course.papers[p].questions[q],get=id=>document.getElementById(id);
                      const err=[];
                      Lesson.open(p,q);
                      for(let i=0;i<question.steps.length;i++){
                        get('lChapters').children[i].click();
                        if(Lesson.state().playing)get('lPlay').click();
                        const state=Lesson.state(), current=get('lChalk').querySelector('.on');
                        if(state.pi!==p||state.qi!==q||state.si!==i||current?.dataset.at!==String(i)
                          ||current.hidden||!get('lSay').textContent.trim()||!get('lWidget').firstElementChild)
                          err.push('Step '+(i+1)+' lost classroom state');
                      }
                      for(const el of [get('lesson'),get('lChalk'),document.querySelector('.ltransport')]){
                         if(el.clientWidth<10||el.scrollWidth>el.clientWidth+3)err.push('Layout '+el.id)
                      }
                      get('lBack').click();
                      if(Lesson.state()!==null||get('home').hidden)err.push('Back navigation');
                      return {label:App.course.papers[p].year+' #'+question.id, n:question.steps.length,err}
                    }""",[pi,qi])
                    steps+=case['n']
                    errors.extend([case['label']+' '+v for v in case['err']])
            page.reload(timeout=90000)
            first()
            if not page.is_visible('[data-resume]'):
                errors.append('Resume unavailable after reload')
            for width,height in ((390,844),(844,390)):
                page.set_viewport_size({'width':width,'height':height})
                page.evaluate('Lesson.open(0,0)')
                if not page.evaluate("""() => ['#lChalk','#lWidget','.ltransport'].every(
                    sel=>{const el=document.querySelector(sel);return el.clientHeight>=20&&el.scrollWidth<=el.clientWidth+3})"""):
                    errors.append('Compact layout '+str(width))
                page.click('#lBack')
            print('Offline navigation checked:',len(counts),'papers,',sum(counts),'questions,',steps,'steps')
            if errors:
                for error in errors[:12]: print(error,file=sys.stderr)
                raise SystemExit(1)
        finally:
            browser.close()

if __name__=='__main__':
    main()
