"""Optional local-only Mandarin renderer. No voice service. Never run in a public build."""
import argparse
import base64
import hashlib
import json
import re
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'apps/gewu-physics'
RATE = 24000
WEIGHTS = '577dbfd42c271266cf4e7844ca4b747002586e33e5a0280e53d7c8871f413baf'
LABEL = 'AI 合成讲解 · Tiny Voca 中文女声'


def make_waves(data, model, folder):
    if not model.is_file() or hashlib.sha256(model.read_bytes()).hexdigest() != WEIGHTS:
        raise ValueError('需核验通过的 zh5m_female.pt，请参阅 guide/VOICE.md')
    import numpy as np
    import torch
    torch.set_num_threads(1)
    from tiny_voca_chinese import TTS
    tts = TTS(str(model))
    if tts.sample_rate != RATE:
        raise ValueError('Expected 24 kHz')
    for y,p in data.items():
        for q in p['questions']:
            key = f"{y}_{q['n']}"
            for k,row in enumerate(q['lines'],1):
                parts = []
                for sentence in filter(None,re.split('(?<=[。？！；])', row[4])):
                    parts.extend([tts(sentence, speed=.95),np.zeros(3600, np.float32)])
                x = np.concatenate(parts)
                if not np.isfinite(x).all() or np.max(np.abs(x)) < .02:
                    raise ValueError(f'无效语音 {key} 第 {k} 步')
                with wave.open(str(folder/f'{key}_{k}.wav'),'wb') as w:
                    w.setparams((1,2,RATE,0,'NONE',''))
                    w.writeframes((np.clip(x,-1,1)*31600).astype('<i2').tobytes())
            print('Synthesized',key,flush=True)


def encode(y,q,folder,ffmpeg,cache,voice):
    key = f"{y}_{q['n']}"
    total, frames, chapters, times, cues = 0, [], [], [], []
    from companion import wrap
    for k,row in enumerate(q['lines']):
        path = folder/f'{key}_{k+1}.wav'
        with wave.open(str(path),'rb') as w:
            n = w.getnframes()
            if (w.getsampwidth(),w.getnchannels(),w.getframerate())!=(2,1,RATE) or not RATE < n < 150*RATE:
                raise ValueError(f'Invalid step format: {path.name}')
            pcm = w.readframes(n)
            if len(pcm) != n*2 or not any(pcm):
                raise ValueError(f'Empty step: {path.name}')
        if not k or row[0]!=q['lines'][k-1][0]:
            chapters.append(round(total/RATE,5))
        # Silence on either side prevents rounding at a seek from clipping the next syllable.
        head, tail = 1920, 4320
        frames.extend((bytes(head*2),pcm,bytes(tail*2)))
        start = total/RATE
        total += head+n+tail
        end = total/RATE
        times.append([round(start,5),round(start+(end-start)*.55,5),round(end,5)])
        offset = 0
        for piece in wrap(row[4],17):
            cues.append([round(start+offset/len(row[4])*(end-start),5),piece])
            offset += len(piece)
    seconds = round(total/RATE,5)
    q['sync'] = dict(b=chapters+[seconds],t=times,s=cues,seconds=seconds)
    q['voice'] = voice
    dest=cache/f'{key}.mp3'
    subprocess.run([ffmpeg,'-nostdin','-v','error','-f','s16le','-ar',str(RATE),'-ac','1','-i','pipe:0',
                    '-map_metadata','-1','-c:a','libmp3lame','-b:a','48k','-write_xing','1',
                    '-id3v2_version','0',str(dest)],check=True,input=b''.join(frames))
    payload=base64.b64encode(dest.read_bytes()).decode('ascii')
    return f'<script type="application/octet-stream" id="audio_{key}">{payload}</script>\n'


def render(dest, model=None, waves=None, voice=LABEL):
    dest=dest.resolve()
    if dest.suffix.lower()!='.html' or ROOT in dest.parents or dest.exists():
        raise ValueError('请在仓库外指定新的 .html 文件，不能覆盖已有课件。')
    ffmpeg=shutil.which('ffmpeg')
    if not ffmpeg:
        raise ValueError('需要本地 FFmpeg 和 libmp3lame')
    sys.path.insert(0,str(APP))
    with tempfile.TemporaryDirectory() as td:
        cache=Path(td)
        file=cache/'companion.html'
        from build import build
        build(file, embed_recordings=False)
        html=file.read_text('utf8')
        token='<script>const papers='
        header,body=html.split(token,1)
        raw,tail=body.split(';\nconst models=',1)
        data=json.loads(raw)
        if model:
            waves=cache
            make_waves(data,model,waves)
        scripts=[]
        for year,p in data.items():
            for q in p['questions']:
                scripts.append(encode(year,q,waves,ffmpeg,cache,voice))
        if len(scripts)!=76:
            raise ValueError('Expected 76 lessons')
        out=header+''.join(scripts)+token+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')+';\nconst models='+tail
        dest.parent.mkdir(parents=True,exist_ok=True)
        with dest.open('xb') as f:
            f.write(out.encode('utf8'))
        print('Local file only:',dest.name, len(scripts), 'tracks')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    src=parser.add_mutually_exclusive_group(required=True)
    src.add_argument('--model', type=Path,help='Verified Tiny Voca Chinese zh5m_female.pt')
    src.add_argument('--waves',type=Path,help='Own local step WAVs, e.g. 2026_1_1.wav')
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    render(args.out,args.model,args.waves,LABEL if args.model else '本地分步录音')
