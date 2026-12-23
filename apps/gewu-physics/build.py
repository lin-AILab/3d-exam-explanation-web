"""Assemble the physics classroom. Public builds need no network or external data."""
import argparse
import base64
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REFERENCE_SHA256 = '095b55868d4698261bdc27b180720f555755b12638cc9394bf6e09baeac770cd'
CSS = 'frame theme adapt board violet study contrast learn interface home8 immersive player8 chalk8 scene8'
JS = 'home chalk motion desk base board classroom dwell guidance study contrast learn guide interface'
EXTRA = 'home8 immersive player8 chalk8 scene8'


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


def join(directory, names, sep='\n'):
    return sep.join(read(f'{directory}/{name}.{directory}') for name in names.split())


def private_content(path):
    """Only accept the known local release. Never evaluate scripts or follow URLs."""
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != REFERENCE_SHA256:
        raise ValueError('输入须为原版离线 HTML，文件校验不符。')
    src = raw.decode('utf-8').replace('\r\n', '\n')
    papers = src.split('<script>const papers=', 1)[1].split(';\nconst models=', 1)[0]
    audio = dict(re.findall(
        r'<script type="application/octet-stream" id="audio_(20\d\d_\d{1,2})">([A-Za-z0-9+/=]+)</script>',
        src))
    data = json.loads(papers)
    keys = [f"{year}_{q['n']}" for year in data for q in data[year]['questions']]
    if len(keys) != 76 or keys != list(audio):
        raise ValueError('题目与录音不一致')
    # Three hand-typeset illustrations in the original spread. Only read the
    # static markup, never the script wrappers or any executable code.
    art = {}
    for n in (8, 9, 10):
        a = src.index(f'<div class="copy"><b>{n}.</b>')
        b = src.index('<div class="qbar">', a)
        art[n] = src[a:b]
        # The pinned page uses our existing frac() helper for three formulas.
        static = re.sub(r"\$\{frac\('[^']*','[^']*'\)\}", '', art[n])
        if any(c in static for c in ('\x60', '<script', '$' + '{')):
            raise ValueError('插图必须为静态标记')
    return papers, audio, art


def build(out, original=None, online=False, keep_voice=False, full_paper=False, *, embed_recordings=True):
    styles = join('css', CSS)
    models = ''.join('\n{\n' + read(f'experiments/{y}.js') + '\n}\n'
                     for y in range(2022, 2027)) + read('experiments/shared.js')
    main = join('js', JS) + '\n;\n' + join('js', EXTRA, '\n;\n')
    shell = read('shell.html')
    engine = read('experiments/engine.js')
    out = out.resolve()
    if full_paper and (not original or ROOT.parents[1] in out.parents):
        raise ValueError('--full-paper 只用于私有原卷，需指定 --original 并输出到仓库外')
    if full_paper and online and not keep_voice:
        raise ValueError('分离音频需指定 --keep-voice')
    if keep_voice and not original:
        raise ValueError('--keep-voice 需要已校验的原版作为音频来源')
    if original:
        if out == original.resolve() or (out.exists() and out.samefile(original)):
            raise ValueError('请指定另一个输出文件，以保留原件')
        papers, audio, art = private_content(original)
        if keep_voice or full_paper:
            from companion import make_guide
            prev = json.loads(papers)
            if full_paper:
                for n, markup in art.items():
                    main = main.replace(f'/*ART_{n}*/', markup)
            raw, main, styles, shell = make_guide(main, styles, shell, full_paper=full_paper)
            guide = json.loads(raw)
            for year, paper in guide.items():
                for item in paper['questions']:
                    old = prev[year]['questions'][item['n'] - 1]
                    if item['lines'] != old['lines']:
                        raise ValueError('讲稿与原版录音不匹配')
                    if full_paper:
                        for key in ('img','ratio','text','opts','fig','fig2','fig3','figOpts'):
                            if key in old:
                                item[key] = old[key]
                        item['fullPaper'] = True
                    if keep_voice:
                        item['sync'] = old['sync']
                        item['voice'] = '原有本地录音 · ' + old['voice']
            if not keep_voice:
                audio = {}
            papers = json.dumps(guide,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
        else:
            for n, markup in art.items():
                main = main.replace(f'/*ART_{n}*/', markup)
    else:
        if online:
            raise ValueError('--online 仅供原版私用。')
        from companion import make_guide
        papers, main, styles, shell = make_guide(main, styles, shell)
        audio = {}

    if out.suffix.lower() != '.html':
        raise ValueError('输出文件应使用 .html 扩展名')
    out.parent.mkdir(parents=True, exist_ok=True)
    if online:
        media = out.parent / 'audio'
        media.mkdir(exist_ok=True)
        for key, encoded in audio.items():
            dest = media / (key + '.mp3')
            data = base64.b64decode(encoded, validate=True)
            if dest.exists():
                if dest.read_bytes() != data:
                    raise ValueError('同名录音内容不同，已保留原文件')
            else:
                dest.write_bytes(data)
        shell = shell.replace('</head>', '<meta name="gewu-split" content="1"></head>')
        audio = {}

    tags = ''.join(f'<script type="application/octet-stream" id="audio_{k}">{v}</script>\n'
                   for k, v in audio.items())
    if not original and embed_recordings:
        from teacher import embed
        papers, tags = embed(papers)
    result = (shell.replace('/*STYLE*/', styles).replace('/*MODELS*/', models)
              .replace('/*ENGINE*/', engine).replace('/*MAIN*/', main)
              .replace('/*DATA*/', papers).replace('<!--AUDIO-->', tags))
    out.write_bytes(result.replace('\n', '\r\n').encode('utf-8'))


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=Path('dist/physics.html'))
    parser.add_argument('--original', type=Path, help='已核验的本地原版 HTML，仅私用')
    parser.add_argument('--online', action='store_true', help='将原版录音拆到相邻 audio 目录')
    parser.add_argument('--keep-voice',action='store_true',help='仅本地使用，用原版录音和时间轴配合新导读')
    parser.add_argument('--full-paper',action='store_true',help='仅本地使用，恢复原版完整题面和书页，声音另由 --keep-voice 指定')
    args = parser.parse_args()
    try:
        build(args.out, args.original, args.online, args.keep_voice, args.full_paper)
    except (ValueError, OSError) as error:
        parser.error(str(error))
    print('PRIVATE' if args.original else 'COMPANION', args.out.name,
          hashlib.sha256(args.out.read_bytes()).hexdigest())


if __name__ == '__main__':
    run()
