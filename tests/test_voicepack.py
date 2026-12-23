"""Offline private pack checks. All audio fixtures are generated test signals."""
import hashlib
import json
from pathlib import Path
import shutil
import struct
import sys
import tempfile
import unittest
from unittest.mock import patch
import wave

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import voicepack


def unpack(path):
    raw = path.read_bytes()
    if raw[:8] != b'GEWUV01\n':
        raise ValueError('wrong magic')
    start = 12 + struct.unpack_from('<I', raw, 8)[0]
    header = json.loads(raw[12:start].decode('utf8'))
    for item in header['tracks']:
        end = start + item['size']
        if hashlib.sha256(raw[start:end]).hexdigest() != item['sha256']:
            raise ValueError('wrong track hash')
        start = end
    if start != len(raw):
        raise ValueError('trailing bytes')
    return header


class VoicePack(unittest.TestCase):
    def setUp(self):
        td = tempfile.TemporaryDirectory()
        self.addCleanup(td.cleanup)
        self.folder = Path(td.name)
        self.dest = self.folder / 'test.gewuvoice'
        self.items = [(2022, dict(n=1, lines=[[0, '', '', '', '向前。'], [1, '', '', '', '返回。']]))]

    def test_manifest_and_input(self):
        items = voicepack.questions()
        self.assertEqual(len(items), 76)
        self.assertEqual(sum(len(q['lines']) for y, q in items), 465)
        self.assertEqual([(y, q['n']) for y, q in items],
                         [(y, n) for y in range(2022, 2027) for n in range(1, 17 if y == 2022 else 16)])
        with self.assertRaises(ValueError):
            voicepack.build(self.folder, self.dest)
        self.assertFalse(self.dest.exists())

    def test_output_is_private_and_fresh(self):
        self.dest.write_bytes(b'keep')
        for target in (self.dest, self.folder / 'lesson.html', voicepack.ROOT / 'docs/test.gewuvoice'):
            with self.assertRaisesRegex(ValueError, '仓库外'):
                voicepack.build(self.folder, target)
        self.assertEqual(self.dest.read_bytes(), b'keep')

    def test_binary_layout(self):
        tracks = []
        for year in (2022, 2023):
            key = f'{year}_1'
            audio = bytes([year % 100]) * (year - 2020)
            (self.folder / (key + '.mp3')).write_bytes(audio)
            tracks.append(dict(id=key, samples=[36000], size=len(audio),
                               sha256=hashlib.sha256(audio).hexdigest(), script='c' * 64))
        voicepack.save_pack(self.dest, tracks, self.folder)
        self.assertEqual(unpack(self.dest), dict(course='gd-physics-2022-2026', tracks=tracks))

    def write_steps(self, rate=24000, mute=False):
        for i in (1, 2):
            with wave.open(str(self.folder / f'2022_1_{i}.wav'), 'wb') as w:
                w.setparams((1, 2, rate, 0, 'NONE', ''))
                signal = bytes(4) if mute else struct.pack('<hh', -1000, 1000)
                w.writeframes(signal * (12000 + i))

    def test_reject_invalid_steps(self):
        with patch.object(voicepack, 'questions', return_value=self.items), \
                patch.object(voicepack.shutil, 'which', return_value='unused'):
            for options in (dict(rate=16000), dict(mute=True)):
                self.write_steps(**options)
                with self.assertRaises(ValueError):
                    voicepack.build(self.folder, self.dest)
                self.assertFalse(self.dest.exists())

    @unittest.skipUnless(shutil.which('ffmpeg'), 'Requires local FFmpeg with libmp3lame')
    def test_local_encoding(self):
        self.write_steps()
        with patch.object(voicepack, 'questions', return_value=self.items):
            self.assertEqual(voicepack.build(self.folder, self.dest), (1, 2))
        item = unpack(self.dest)['tracks'][0]
        self.assertEqual(item['script'], hashlib.sha256('向前。\n返回。'.encode()).hexdigest())
        self.assertEqual(item['samples'], [24002 + 1920 + 4320, 24004 + 1920 + 4320])
        self.assertEqual(item['id'], '2022_1')
        self.assertNotIn(b'2022_1_1.wav', self.dest.read_bytes())


if __name__ == '__main__':
    unittest.main()
