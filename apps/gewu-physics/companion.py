"""Compile a companion with approved, offline question scans and authored explanations."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path
import re
from unicodedata import east_asian_width
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding='utf8')


def wrap(text, columns):
    line, width = '', 0
    for word in re.findall(r'[0-9A-Za-z.⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹×]+|.', text):
        w = sum(1 if east_asian_width(c) in 'FW' else .59 for c in word)
        if line and width + w > columns and word not in '，。、。？：；）':
            yield line.rstrip()
            line, width = '', 0
        line += word
        width += w
    if line.strip():
        yield line.rstrip()


def question_image(name, manifest):
    # Only the curated images are allowed in the standalone HTML. No user
    # directories, remote URLs or PDFs are traversed during the public build.
    meta = manifest[name]
    data = (ROOT / 'papers' / name).read_bytes()
    if (data[:4] != b'RIFF' or data[8:12] != b'WEBP' or
            int.from_bytes(data[4:8], 'little') != len(data) - 8 or
            sha256(data).hexdigest() != meta['sha256']):
        raise ValueError('Missing or changed exam image: ' + name)
    if data[12:16] == b'VP8X':
        width = 1 + int.from_bytes(data[24:27], 'little')
        height = 1 + int.from_bytes(data[27:30], 'little')
    elif data[12:16] == b'VP8 ':
        width = int.from_bytes(data[26:28], 'little') & 16383
        height = int.from_bytes(data[28:30], 'little') & 16383
    else:
        raise ValueError('Unexpected exam image encoding: ' + name)
    if (width, height) != (meta['width'], meta['height']) or not width or not height:
        raise ValueError('Check exam image dimensions: ' + name)
    return 'data:image/webp;base64,' + b64encode(data).decode('ascii'), height / width


def timeline(rows):
    bounds, captions, spans = [],[],[]
    t = 0
    for i, (phase, label, board, eq, speech) in enumerate(rows):
        if i == 0 or phase != rows[i-1][0]:
            bounds.append(t)
        duration = round(max(5.5,len(speech)/4.25),3)
        pieces = list(wrap(speech,17))
        for j,part in enumerate(pieces):
            captions.append([round(t+duration*j/len(pieces),3),part])
        spans.append([t,round(t+duration*.56,3),round(t+duration,3)])
        t = spans[-1][-1]
    return dict(s=captions,t=spans,b=bounds+[t],seconds=t)


def lessons(builtin=True):
    data = {}
    if builtin:
        manifest = json.loads(read('papers/manifest.json'))
        expected = {f'{y}_{n}.webp' for y in range(2022, 2027)
                    for n in range(1, 17 if y == 2022 else 16)}
        if set(manifest) != expected or len({v['sha256'] for v in manifest.values()}) != len(expected):
            raise ValueError('Expected 76 distinct approved exam images')
    cues = json.loads(read('reading.json'))
    for y in range(2022,2027):
        p = json.loads(read(f'lessons/{y}.json'))
        if p['year']!=y or len(p['questions'])!=(16 if y==2022 else 15):
            raise ValueError(f'Unexpected year or size {y}')
        if p['archive'] != 'https://github.com/deekur/gaokaophysics/blob/main/'+quote(f'普通高考/{y}/{y}广东.pdf'):
            raise ValueError('Check the archive URL')
        if y == 2026:
            valid = (p['sourceKind'] == 'search' and p['source'] ==
                     'https://basic.smartedu.cn/search?keyword=' + quote(f'{y}年高考广东卷物理真题'))
        else:
            uuid = r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
            valid = p['sourceKind'] == 'resource' and re.fullmatch(
                rf'https://basic\.smartedu\.cn/tStudio/{uuid}\?module=resource&contentId={uuid}', p['source'])
        if not valid or not p['credit']:
            raise ValueError(f'Check the SmartEdu reference for {y}')
        for n,q in enumerate(p['questions'],1):
            key=f'{y}_{n}'
            if set(q)!=set('n title summary steps answer lines course'.split()) or q['n']!=n:
                raise ValueError(f'Only authored commentary is allowed in {key}')
            cue=cues[key]
            if not cue or not (ROOT/'scenes'/f'{key}.jpg').is_file():
                raise ValueError('Missing reading cue or diagram for '+key)
            if builtin:
                q['img'], q['ratio'] = question_image(key+'.webp', manifest)
                q['fullPaper'] = q['localPaper'] = True
            q['text']=q['summary']+('　【读题提示】'+cue if cue else '')
            q['sync']=timeline(q['lines'])
            if len(q['sync']['b'])!=len(q['steps'])+1:
                raise ValueError(f'Stage mismatch in {key}')
        data[y]=p
    return data


def make_guide(main,styles,shell,full_paper=False):
    main+='\n;\n'+read('voicepack.js')
    data=lessons(builtin=not full_paper)
    if full_paper:
        main=main.replace('home=year===2026&&j===8','home=year===2026&&j===8&&!group.some(k=>question(k).localPaper)')
        main=main.replace('year===2026&&j===10?magnetic():','year===2026&&j===10&&!question(j).localPaper?magnetic():')
    else:
        main=main.replace('home=year===2026&&j===8','home=false')
        main=main.replace('year===2026&&j===10?magnetic():','')
    for a,b in [
        ('查看原题','查看题面'),('看过原题','看过题面'),
        ('打开原题或互动实验','打开题面或互动实验'),
        ('原题加载失败','题面加载失败'),('alt="原题"','alt="题面"')
    ]:
        main=main.replace(a,b)
    shell=shell.replace('>题目要点<','>要点<')
    styles+='\n'+read('voicepack.css')
    main+=r"""
;(()=>{
 const target=location.hash.match(/^#q=(202[2-6])-(\d{1,2})$/);
 if(target && papers[target[1]].questions[+target[2]-1]){
  year=+target[1];n=+target[2];desk();launch(n,true);haltPlay();endFlight()
 }
})();
"""
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    return raw, main, styles, shell
