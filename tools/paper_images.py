"""Offline page crops from a user-supplied PDF. Python 3.9+ and Poppler pdftoppm."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import zlib


def columns(year, edge, left, right, rows):
    return dict(year=year, edge=edge, questions={
        str(n): [[p, left, top, right, bottom] for p, top, bottom in row]
        for n, row in enumerate(rows, 1)
    })


# Pixel coordinates for the exact layouts identified below. A matching paper
# year or page count is never sufficient to select one of these layouts.
SCAN = 'd83b22de24e59fd5df2125ae421579d335b35b41a5f505ceb644906196ce9660'
PRESETS = {
    '956ee4027bab707ab3ada6a1e1cf7dcd0fc30ee38af2ffacc4a8b4871af1520e':
    columns(2022, 800, 37, 529, [
        [(1, 375, 576)], [(1, 576, 667)], [(1, 667, 725), (2, 62, 228)],
        [(2, 228, 434)], [(2, 434, 602)], [(2, 602, 665), (3, 60, 211)],
        [(3, 211, 455)], [(3, 491, 680)], [(3, 681, 733), (4, 58, 250)],
        [(4, 250, 492)], [(4, 545, 735), (5, 58, 227)], [(5, 227, 736), (6, 58, 157)],
        [(6, 157, 542)], [(6, 542, 728), (7, 60, 260)], [(7, 279, 576)],
        [(7, 576, 664), (8, 60, 392)],
    ]),
    '3e0f3da7f34be97cddd1d50da2596d9f7ba6beec6e3271101c92920804d10fda':
    columns(2023, 960, 54, 630, [
        [(1, 277, 357)], [(1, 360, 550)], [(1, 551, 710)], [(1, 714, 834)],
        [(2, 71, 185)], [(2, 186, 284)], [(2, 287, 568)], [(2, 569, 794)],
        [(3, 71, 366)], [(3, 367, 579)], [(4, 127, 588)], [(5, 71, 608)],
        [(6, 71, 313)], [(7, 71, 605)], [(8, 71, 402)],
    ]),
    '0725a75b8f077cf17e07b7eca59f33817c41a03529ac69dd02ce58e5d8a7a3e3':
    columns(2024, 1050, 59, 684, [
        [(1, 239, 525)], [(1, 526, 702)], [(1, 702, 889)], [(1, 889, 949), (2, 69, 391)],
        [(2, 391, 762)], [(2, 762, 851), (3, 66, 302)], [(3, 302, 780)],
        [(3, 839, 955), (4, 70, 321)], [(4, 321, 723)], [(4, 723, 946), (5, 69, 221)],
        [(5, 256, 783)], [(5, 783, 941), (6, 69, 648)], [(6, 648, 939), (7, 74, 267)],
        [(7, 267, 745)], [(7, 745, 957), (8, 71, 440)],
    ]),
    '7174674969c23e8480d8b05a04997a14a3017f19ec6646c75260f918eeb8c725':
    columns(2025, 1100, 62, 717, [
        [(1, 263, 412)], [(1, 416, 721)], [(1, 721, 932)], [(1, 937, 1002), (2, 56, 278)],
        [(2, 284, 476)], [(2, 477, 1000)], [(3, 63, 541)], [(3, 602, 880)],
        [(3, 882, 1001), (4, 60, 332)], [(4, 333, 794)], [(4, 824, 915), (5, 58, 721)],
        [(5, 721, 881), (6, 60, 997), (7, 58, 127)], [(7, 134, 603)],
        [(7, 610, 833), (8, 61, 339)], [(8, 334, 836)],
    ]),
    SCAN: dict(year=2026, edge=800, questions={
        '1': [[1, 37, 156, 291, 319]],
        '2': [[1, 37, 319, 291, 535]],
        '3': [[1, 37, 535, 291, 635]],
        '4': [[1, 37, 635, 291, 737]],
        '5': [[1, 294, 106, 546, 325]],
        '6': [[1, 294, 325, 546, 538]],
        '7': [[1, 294, 538, 546, 750], [2, 30, 48, 272, 201]],
        '8': [[2, 30, 266, 272, 442]],
        '9': [[2, 30, 442, 272, 699]],
        '10': [[2, 30, 699, 272, 751], [2, 276, 48, 532, 302]],
        '11': [[2, 276, 335, 532, 751], [3, 18, 51, 276, 286]],
        '12': [[3, 18, 286, 276, 755], [3, 278, 51, 546, 327]],
        '13': [[3, 278, 327, 546, 678]],
        '14': [[4, 24, 53, 272, 427]],
        '15': [[4, 275, 53, 531, 600]],
    }),
}


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('坐标表有重复字段或题号。')
    return result


def validate(layout, digest):
    if not isinstance(layout, dict) or set(layout) - {'edge', 'year', 'questions', 'sha256'}:
        raise ValueError('坐标表需要 year、edge、questions，可选 sha256。')
    if layout.get('sha256', digest) != digest:
        raise ValueError('坐标表与 PDF 的 SHA-256 不一致。')
    year, edge, questions = (layout.get(k) for k in ('year', 'edge', 'questions'))
    if type(year) is not int or not 2022 <= year <= 2026:
        raise ValueError('仅支持当前课件年份 2022–2026。')
    if type(edge) is not int or not 400 <= edge <= 4800:
        raise ValueError('edge 应为 400 至 4800 的整数。')
    if not questions or not isinstance(questions, dict):
        raise ValueError('questions 应至少包含一题。')
    valid = {str(i) for i in range(1, 17 if year == 2022 else 16)}
    for n, rects in questions.items():
        if n not in valid or not isinstance(rects, list) or not 1 <= len(rects) <= 12:
            raise ValueError('题号不属于该卷，或每题片段数不在 1–12 之间。')
        for r in rects:
            if not isinstance(r, list) or len(r) != 5 or not all(type(i) is int for i in r):
                raise ValueError(f'第 {n} 题每个矩形必须有 5 个整数。')
            page, x, y, right, bottom = r
            if not (1 <= page <= 500 and 0 <= x < right <= edge and 0 <= y < bottom <= edge):
                raise ValueError(f'第 {n} 题的页码或边界错误。')


def fingerprint(pdf):
    h = hashlib.sha256()
    with pdf.open('rb') as f:
        if b'%PDF-' not in f.read(1024):
            raise ValueError('文件缺少 PDF 标识。')
        f.seek(0)
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def render(program, pdf, page, edge):
    # Poppler writes one raw RGB PPM to stdout. The long edge bounds memory
    # for both portrait and landscape pages. No shell or source-side files.
    number = str(page)
    result = subprocess.run([program, '-singlefile', '-f', number, '-l', number,
                             '-scale-to', str(edge), str(pdf)], stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, timeout=90)
    raw = result.stdout
    head = re.match(rb'P6\s+(\d+)\s+(\d+)\s+255\r?\n', raw)
    if result.returncode or not head:
        raise ValueError(f'无法读取第 {page} 页。检查实际页数、文件完整性和本地读取权限。')
    w, h = map(int, head.groups())
    if min(w, h) < 1 or max(w, h) > edge+1 or len(raw)-head.end() != 3*w*h:
        raise ValueError(f'第 {page} 页渲染尺寸异常。')
    if result.stderr:
        print(f'注意：渲染器在第 {page} 页给出警告，请核对字体、公式及图形。', file=sys.stderr)
    return w, h, memoryview(raw)[head.end():]


def chunk(label, payload):
    return (struct.pack('>I', len(payload)) + label + payload +
            struct.pack('>I', zlib.crc32(label+payload)))


def png(path, tiles, gap):
    """Vertically concatenate equal-resolution RGB tiles, without resampling."""
    width = max(w for w, _, _ in tiles)
    height = sum(h for _, h, _ in tiles) + gap*(len(tiles)-1)
    if width*height > 36_000_000:
        raise ValueError('拼接图过大，请降低 --scale。')
    white = b'\xff' * (width * 3)
    stream = zlib.compressobj(4)
    with path.open('xb') as f:
        f.write(b'\x89PNG\r\n\x1a\n')
        f.write(chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)))
        def row(data):
            part = stream.compress(b'\0' + data)
            if part:
                f.write(chunk(b'IDAT', part))
        for index, (w, h, data) in enumerate(tiles):
            if index:
                for _ in range(gap):
                    row(white)
            pad = white[3*w:]
            for pos in range(0, 3*w*h, 3*w):
                row(bytes(data[pos:pos+3*w])+pad)
        f.write(chunk(b'IDAT', stream.flush()))
        f.write(chunk(b'IEND', b''))


def export(pdf, folder, program, layout, scale):
    edge = layout['edge'] * scale
    if edge > 4800:
        raise ValueError('edge 与 --scale 之积不能大于 4800。')
    last = None
    for number, boxes in sorted(layout['questions'].items(), key=lambda kv: int(kv[0])):
        tiles = []
        if sum((r-x)*(b-y)*scale**2 for _, x, y, r, b in boxes) > 36_000_000:
            raise ValueError(f'第 {number} 题图片过大，请降低 --scale。')
        for page, x, y, right, bottom in boxes:
            if page != last:
                w, h, rgb = render(program, pdf, page, edge)
                last = page
            x, y, right, bottom = (v*scale for v in (x,y,right,bottom))
            if right > w+scale-1 or bottom > h+scale-1 or x >= w or y >= h:
                raise ValueError(f'第 {number} 题超出第 {page} 页实际尺寸。')
            # A preview's short edge may be rounded up by less than one pixel.
            right, bottom = min(w, right), min(h, bottom)
            data = b''.join(rgb[(j*w+x)*3:(j*w+right)*3] for j in range(y, bottom))
            tiles.append((right-x, bottom-y, data))
        path = folder / f"{layout['year']}_{number}.png"
        png(path, tiles, 6*scale)
        print(path.name)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('pdf', type=Path)
    group = cli.add_mutually_exclusive_group()
    group.add_argument('--layout', type=Path, help='本人核对的坐标 JSON')
    group.add_argument('--preview', nargs='+', type=int, help='预览指定页，长边 1200 像素')
    group.add_argument('--identify', action='store_true', help='只显示 SHA-256 和已知排版')
    cli.add_argument('--accept-scan', action='store_true', help='已知悉 2026 扫描版的遮挡问题')
    cli.add_argument('--scale', type=int, choices=(1, 2, 3, 4), default=2)
    cli.add_argument('--out', type=Path, help='仓库外尚不存在的个人输出文件夹')
    args = cli.parse_args()
    try:
        pdf = args.pdf.resolve(strict=True)
        if not pdf.is_file():
            raise ValueError('请输入本机 PDF 文件。')
        digest = fingerprint(pdf)
        print('SHA-256', digest)
        layout = PRESETS.get(digest)
        if layout:
            print('匹配已知排版', layout['year'])
        else:
            print('未匹配排版。请提供自定义坐标。')
        if digest == SCAN:
            print('2026 双栏扫描件有题号缺损及右下标记覆盖，请重点核对第 7–11、14 题。', file=sys.stderr)
        if args.identify:
            return
        if not args.out:
            raise ValueError('请用 --out 指定仓库外的新文件夹。')
        folder = args.out.resolve()
        repo = Path(__file__).resolve().parents[1]
        if folder == repo or repo in folder.parents or args.out.exists() or args.out.is_symlink():
            raise ValueError('请选择仓库外尚不存在的输出目录。')
        if args.preview:
            if len(args.preview) > 30 or not all(1 <= n <= 500 for n in args.preview):
                raise ValueError('每次预览 1–30 页，页码在 1–500 之间。')
        else:
            if args.layout:
                layout = json.loads(args.layout.read_text('utf-8-sig'), object_pairs_hook=unique)
            if not layout:
                raise ValueError('不凭文件名或年份套用模板。请先 --preview，然后使用 --layout。')
            if digest == SCAN and not args.accept_scan:
                raise ValueError('请先预览并核对原件，确认接受该扫描件的局限后添加 --accept-scan。')
            validate(layout, digest)
        program = shutil.which('pdftoppm')
        if not program:
            raise ValueError('缺少 Poppler 的 pdftoppm，请先安装并加入 PATH。')
        folder.mkdir()
        if args.preview:
            for page in dict.fromkeys(args.preview):
                img = render(program, pdf, page, 1200)
                png(folder/f'page-{page}.png', [img], 0)
        else:
            export(pdf, folder, program, layout, args.scale)
        print('请逐页检查题号、选项、图形、读数及跨页衔接。仅在本地使用，不要提交题图。')
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        cli.error(str(error))


if __name__ == '__main__':
    main()
