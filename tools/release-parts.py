"""Create independent, uncompressed ZIP parts for size-limited release hosts."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile
from zipfile import ZipFile, ZipInfo

LIMIT = 94_000_000
TEMPLATE = Path(__file__).with_name('merge-parts.html')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def store(z, name, data):
    # Stable local header and no extras. The offline page can read the payload
    # directly from either the ZIP or the extracted .001 / .002 file.
    info = ZipInfo(name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    z.writestr(info, data)


def split(source, out):
    if source.is_symlink() or not re.fullmatch(r'GuanLuo-[A-Za-z0-9.-]+\.(exe|dmg|deb|pkg)', source.name):
        raise ValueError('只接受使用项目命名的安装包')
    size = source.stat().st_size
    if not 1 < size <= 2 * LIMIT:
        raise ValueError('安装包大小超出两卷限制')
    with source.open('rb') as f:
        pieces = [f.read((size + 1) // 2), f.read(size // 2)]
        if sum(map(len, pieces)) != size or f.read(1):
            raise ValueError('读取期间文件发生变化')
    full = hashlib.sha256()
    manifest = dict(name=source.name, size=size, parts=[])
    for number, data in enumerate(pieces, 1):
        full.update(data)
        name = source.name + '.00' + str(number)
        manifest['parts'].append(dict(name=name, size=len(data), sha256=sha(data), offset=30 + len(name)))
    manifest['sha256'] = full.hexdigest()
    page = TEMPLATE.read_text(encoding='utf8').replace('@@MANIFEST@@', json.dumps(manifest))
    for number, data in enumerate(pieces, 1):
        part = manifest['parts'][number - 1]
        zipname = source.name + '.part' + str(number) + '.zip'
        dest = out / zipname
        with ZipFile(dest, 'x') as z:
            store(z, part['name'], data)
            store(z, '合并安装包.html', page.encode())
        with ZipFile(dest) as z:
            if z.testzip() or z.namelist() != [part['name'], '合并安装包.html']:
                raise ValueError('压缩包校验失败')
        with dest.open('rb') as f:
            f.seek(part['offset'])
            if f.read(len(data)) != data or dest.stat().st_size >= 100_000_000:
                raise ValueError('分卷偏移或大小错误')
        print(zipname, dest.stat().st_size, part['sha256'][:12])
    return manifest


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='为待审预览版生成双卷下载和本机校验页')
    parser.add_argument('output', type=Path)
    parser.add_argument('installers', nargs='+', type=Path)
    args = parser.parse_args()
    if args.output.exists():
        parser.error('输出目录已存在，请选择新目录')
    with tempfile.TemporaryDirectory(dir=args.output.parent) as tmp:
        folder = Path(tmp) / 'parts'
        folder.mkdir()
        for src in args.installers:
            split(src, folder)
        folder.rename(args.output)
