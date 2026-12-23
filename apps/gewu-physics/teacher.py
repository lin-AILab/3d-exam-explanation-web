"""Embed only the reviewed public teacher tracks, with sample-accurate lesson timing."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent / 'narration'
MANIFEST_SHA256 = 'c02a319f6fd1746064a00000657cded89fa6f27b5579ec3e339af12a278d054c'
RATE = 24000


def approved_tracks():
    raw = (ROOT / 'manifest.json').read_bytes()
    if sha256(raw).hexdigest() != MANIFEST_SHA256:
        raise ValueError('Review the public teacher manifest and the audio rights before updating it.')
    tracks = json.loads(raw)
    expected = {f'{y}_{n}' for y in range(2022, 2027)
                for n in range(1, 17 if y == 2022 else 16)}
    if (set(tracks) != expected or len({v['sha256'] for v in tracks.values()}) != 76 or
            sum(len(v['samples']) for v in tracks.values()) != 465):
        raise ValueError('Expected 76 distinct teacher tracks and 465 narrated steps')
    return tracks


def narration_clock(rows, info):
    script = '\n'.join(row[4] for row in rows)
    if (sha256(script.encode('utf8')).hexdigest() != info['script'] or
            len(rows) != len(info['samples']) or len(rows) != len(info['captions'])):
        raise ValueError('Teacher recording does not match the current lesson')
    bounds, times, cues = [], [], []
    total = 0
    for i, row in enumerate(rows):
        size, captions = info['samples'][i], info['captions'][i]
        if not isinstance(size, int) or not RATE < size < 150 * RATE:
            raise ValueError('Invalid teacher segment')
        if not i or rows[i-1][0] != row[0]:
            bounds.append(total / RATE)
        times.append([total / RATE, (total + round(.55 * size)) / RATE, (total + size) / RATE])
        # Each cue is [sample offset, character offset]. Text comes from the
        # reviewed script. Neither embedded audio nor a voice pack supplies it.
        if not captions or captions[0] != [0, 0]:
            raise ValueError('Missing first caption')
        for j, (start, char) in enumerate(captions):
            end, stop = captions[j+1] if j+1 < len(captions) else (size, len(row[4]))
            if not (0 <= start < end <= size and 0 <= char < stop <= len(row[4])):
                raise ValueError('Invalid teacher caption')
            cues.append([(total + start) / RATE, row[4][char:stop]])
        total += size
    bounds.append(total / RATE)
    return dict(t=times, b=bounds, s=cues, seconds=total / RATE)


def embed(papers):
    data = json.loads(papers)
    tracks = approved_tracks()
    tags = []
    for y, paper in data.items():
        for q in paper['questions']:
            key = f"{y}_{q['n']}"
            info = tracks[key]
            content = (ROOT / (key + '.mp3')).read_bytes()
            if (not content.startswith(b'\xff\xf3') or len(content) != info['bytes'] or
                    sha256(content).hexdigest() != info['sha256']):
                raise ValueError('Unapproved public audio: ' + key)
            # Existing bookmarks use these earlier step offsets. Store no second transcript.
            q['bookmarkStarts'] = [t[0] for t in q['sync']['t']]
            q['teacherSha256'] = info['sha256']
            q['sync'] = narration_clock(q['lines'], info)
            if abs(len(content) - q['sync']['seconds'] * 6000) > 1500:
                raise ValueError('Check teacher track length: ' + key)
            payload = b64encode(content).decode('ascii')
            tags.append(f'<script type="audio/mpeg" id="teacher_{key}">{payload}</script>\n')
    if len(tags) != 76:
        raise ValueError('Missing teacher track')
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c'), ''.join(tags)
