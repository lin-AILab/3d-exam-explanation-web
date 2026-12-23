"""Package 465 approved local step WAVs into a private, offline Gewu voice pack."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
import stat
import struct
import subprocess
import sys
import tempfile
import wave

if __package__:
    from .narrate import APP, RATE, ROOT, encode
else:
    from narrate import APP, RATE, ROOT, encode

MAGIC = b'GEWUV01\n'
COURSE = 'gd-physics-2022-2026'


def questions():
    result = []
    for year in range(2022, 2027):
        paper = json.loads((APP / 'lessons' / f'{year}.json').read_text('utf-8'))
        items = paper['questions']
        if paper['year'] != year or len(items) != (16 if year == 2022 else 15):
            raise ValueError(f'请复核 {year} 年的课件目录。')
        for n, item in enumerate(items, 1):
            rows = item['lines']
            if item['n'] != n or not rows or any(
                len(row) != 5 or not isinstance(row[4], str) or not row[4].strip() for row in rows
            ):
                raise ValueError(f'请复核 {year} 年第 {n} 题的讲稿。')
            result.append((year, item))
    if len(result) != 76 or sum(len(q['lines']) for _, q in result) != 465:
        raise ValueError('配音包需要 76 题、465 步对应的讲稿。')
    return result


def check_waves(folder, items):
    names = {f"{year}_{q['n']}_{step}.wav" for year, q in items
             for step in range(1, len(q['lines']) + 1)}
    if not folder.is_dir():
        raise ValueError('请选择本机分步 WAV 文件目录。')
    files = {f.name for f in folder.iterdir() if f.suffix.lower() == '.wav'}
    if names - files:
        raise ValueError('缺少分步录音，例如 ' + min(names - files))
    if files - names:
        raise ValueError('目录中有额外的 WAV 文件，请使用仅含匹配讲稿的分步录音目录。')
    for name in sorted(names):
        info = (folder / name).lstat()
        if (not stat.S_ISREG(info.st_mode) or
                getattr(info, 'st_file_attributes', 0) & getattr(stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0)):
            raise ValueError(f'{name} 必须是普通文件。')


def encode_track(year, q, folder, ffmpeg, cache):
    # Keep exactly the same padding, PCM validation and metadata-free MP3
    # encoding as the offline HTML renderer. Never embed source WAV metadata.
    encode(year, q, folder, ffmpeg, cache, '本地分步录音')
    key = f"{year}_{q['n']}"
    audio = (cache / (key + '.mp3')).read_bytes()
    # The initial Info/Xing seek table may need a 64 kbps frame, even for
    # 48 kbps audio. Validate the first *audio* frame after the seek table.
    start = 0
    if audio[13:17] in (b'Info', b'Xing'):
        start = {0x64: 144, 0x74: 168, 0x84: 192}.get(audio[2] & 0xfc, 0)
    frame = audio[start:start + 4]
    if (not audio.startswith(b'\xff\xf3') or len(frame) != 4 or frame[:2] != b'\xff\xf3'
            or (frame[2] & 0xfc) != 0x64 or (frame[3] & 0xc0) != 0xc0 or audio[-128:-125] == b'TAG'):
        raise ValueError(f'{key} 需要无 ID3 的 MPEG-2 Layer III 单声道 24 kHz、48 kbps。')
    # encode rounds endpoints to 10 microseconds (< 0.5 frames at 24 kHz).
    samples = [round(end * RATE) - round(start * RATE) for start, _, end in q['sync']['t']]
    script = '\n'.join(row[4] for row in q['lines']).encode('utf-8')
    return dict(id=key, size=len(audio), samples=samples, sha256=sha256(audio).hexdigest(),
                script=sha256(script).hexdigest())


def save_pack(dest, tracks, cache):
    header = json.dumps(dict(course=COURSE, tracks=tracks), separators=(',', ':')).encode('utf-8')
    with dest.open('xb') as stream:
        try:
            stream.write(MAGIC + struct.pack('<I', len(header)) + header)
            for track in tracks:
                with (cache / (track['id'] + '.mp3')).open('rb') as src:
                    shutil.copyfileobj(src, stream)
            stream.flush()
        except BaseException:
            stream.close()
            dest.unlink()
            raise


def build(folder, dest):
    if dest.is_symlink():
        raise ValueError('请勿使用链接文件作为输出。')
    dest = dest.resolve()
    if dest.suffix.lower() != '.gewuvoice' or ROOT in dest.parents or dest.exists():
        raise ValueError('请在仓库外指定一个新的 .gewuvoice 文件。')
    items = questions()
    check_waves(folder, items)
    ffmpeg = shutil.which('ffmpeg')
    if not ffmpeg:
        raise ValueError('本机需要 FFmpeg 和 libmp3lame。')
    dest.parent.mkdir(parents=True, exist_ok=True)
    # narrate.encode shares the companion's subtitle wrapping helper.
    sys.path.insert(0, str(APP))
    try:
        with tempfile.TemporaryDirectory(dir=dest.parent) as td:
            cache = Path(td)
            tracks = [encode_track(y, q, folder, ffmpeg, cache) for y, q in items]
            save_pack(dest, tracks, cache)
    finally:
        sys.path.pop(0)
    return len(tracks), sum(len(t['samples']) for t in tracks)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--waves', type=Path, required=True,
                     help='分步录音目录，例 2022_1_1.wav，单声道 24 kHz、16 位 PCM')
    cli.add_argument('--out', type=Path, required=True, help='仓库之外的新 .gewuvoice 文件')
    args = cli.parse_args()
    print('仅处理本地已授权录音。配音包可还原音频，请勿提交到仓库或公开上传。', flush=True)
    try:
        count, steps = build(args.waves, args.out)
    except ValueError as exc:
        cli.error(str(exc))
    except (OSError, subprocess.CalledProcessError, EOFError, wave.Error, struct.error):
        cli.error('打包失败，请检查分步音频格式、本地 FFmpeg 及文件权限。')
    print(f'本地配音包已生成，共 {count} 题、{steps} 步。')


if __name__ == '__main__':
    main()
