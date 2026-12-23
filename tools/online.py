"""Build the online player from the reviewed lesson without modifying its source or downloads."""
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import quote

from privacy import TEACHER_TAG, teacher_hashes


APP = Path(__file__).resolve().parents[1] / 'apps/gewu-physics'
ONLINE = APP / 'online'


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Unexpected standalone lesson structure near {old[:40]!r}')
    return text.replace(old, new)


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def stage_online(lesson, dest):
    media = dest / 'media'
    media.mkdir(exist_ok=True)
    images = json.loads((APP / 'papers/manifest.json').read_bytes())
    recordings = teacher_hashes()
    audio = {}

    def extract(key, ext, encoded, expected):
        raw = b64decode(encoded, validate=True)
        digest = sha256(raw).hexdigest()
        if digest != expected:
            raise ValueError(f'Unexpected media for {key}.{ext}')
        path = media / f'{key}.{digest[:16]}.{ext}'
        path.write_bytes(raw)
        return path.relative_to(dest).as_posix()

    def teacher(match):
        key, encoded = match.groups()
        if key in audio:
            raise ValueError(f'Duplicate recording {key}')
        audio[key] = extract(key, 'mp3', encoded, recordings[key])
        return ''

    # Keep the approved scripts, diagrams, models, captions and cue times together.
    html = TEACHER_TAG.sub(teacher, lesson.read_text('utf-8'))
    start = '<script>const papers='
    end = ';\nconst models='
    prefix, payload = html.split(start)
    data, suffix = payload.split(end)
    papers = json.loads(data)
    previews = {}
    for year, paper in papers.items():
        for i, question in enumerate(paper['questions'], 1):
            key = f'{year}_{i}'
            if question['teacherSha256'] != recordings[key]:
                raise ValueError(f'Audio and cues disagree for {key}')
            question['audioSrc'] = audio[key]
            mime, encoded = question['img'].split(',', 1)
            if mime != 'data:image/webp;base64':
                raise ValueError(f'Unexpected image type for {key}')
            digest = images[key + '.webp']['sha256']
            question['img'] = previews[key] = extract(key, 'webp', encoded, digest)

    if not (previews.keys() == audio.keys() == recordings.keys()) or len(images) != len(audio):
        raise ValueError('The lesson and its media inventories differ.')

    def source(name):
        return (ONLINE / name).read_text('utf-8').strip()

    opening = replace_once(source('opening.html'), '/*PREVIEWS*/{}', js(previews))
    icon = quote((dest / 'atom.svg').read_text('utf-8').strip())
    opening = opening.replace('ICON_SVG', 'data:image/svg+xml,' + icon)
    prefix = replace_once(prefix, '</title>', '</title>\n' + opening)
    prefix = replace_once(prefix, '</style></head>', '\n' + source('audio.css') + '\n</style></head>')
    # A direct link opens just the requested question. back() builds the book on demand.
    suffix = replace_once(suffix, '\ndesk();\n', '\nif(!window.openingQuestion)desk();\n')
    # Handwriting is slaved to secs. Preserve partially drawn strokes on pause,
    # even if the user pauses before the first audio byte arrives.
    suffix = replace_once(suffix, '\n finishWriting();\n player();render();remember()',
                          '\n player();render();remember()')
    suffix = replace_once(suffix, 'AI 教师男声 · 已内置', 'AI 教师男声 · 按题加载')
    suffix = replace_once(suffix, '内置讲解由获授权的样音合成', '在线讲解由获授权的样音合成')
    engine, route = suffix.split(';(()=>{\n const target=location.hash.match(')
    _, notice = route.split('</script></body></html>')
    online = (prefix + start + js(papers) + end + engine + '\n' + source('audio.js') +
              '\n' + source('reader.js') + '\n</script></body></html>' + notice)
    if 'data:image/webp;base64,' in online or 'type="audio/mpeg" id="teacher_' in online:
        raise ValueError('Unexpected inline media')
    (dest / lesson.name).write_bytes(online.encode('utf-8'))
