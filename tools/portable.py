"""Curated offline documentation. Never follow links into the operator's files."""
import hashlib
import json
import posixpath
import zipfile
import re
from urllib.parse import unquote, urlsplit

DOCS = (
    'LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md',
    '课堂讲稿复核清单.md', '病机与图谱复核清单.md', 'data/teaching-graph.json',
    'docs/desktop.md', 'docs/projection.md', 'docs/flash.md',
    'docs/competition-delivery.md', 'docs/guide-trial.html',
    'docs/time-atlas.md', 'docs/yi-atlas.md', 'docs/medical-study.md',
    'docs/linked-books.md', 'docs/teacher-reading.md',
)


def add_guides(archive, project, revision, updates=None):
    if not re.fullmatch('[0-9a-f]{40}', revision):
        raise ValueError('Missing source revision')
    for name in DOCS:
        source = project / name
        if name == 'docs/desktop.md':
            ref = 'https://github.com/Michael2008S/TCMHolographic/blob/' + revision
            text = (updates[name] if updates else source.read_text(encoding='utf-8')).replace(
                '[安装回归工作流](../.github/workflows/desktop.yml)',
                '[安装回归工作流，需联网](' + ref + '/.github/workflows/desktop.yml)')
            data = text.encode('utf-8')
        else:
            data = source.read_bytes()
        # ZipFile.write normalizes the original member name to backslashes
        # on Windows. Keep the ZIP name identical when reading before close.
        archive.writestr(name, data)


def check_guides(archive, *, source=False):
    prefix = 'guanluo/' if source else ''
    kind = 'source' if source else 'portable'
    names = set(archive.namelist())
    missing = {prefix + guide for guide in DOCS} - names
    if missing:
        raise ValueError('Missing guides ' + ', '.join(sorted(missing)))
    for name in names:
        if not name.endswith('.md'):
            continue
        for raw in re.findall(r'\]\(([^)\s]+)', archive.read(name).decode('utf-8')):
            ref = urlsplit(raw)
            if ref.scheme in ('https', 'http') and ref.netloc:
                continue
            if not ref.path and not ref.scheme and not ref.netloc:
                continue
            # Resolve relative to the actual Markdown file, confined to its
            # package root even if the ZIP contains an entry outside it.
            path = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(ref.path)))
            if (ref.scheme or ref.netloc or path not in names or not path.startswith(prefix)
                    or path.startswith(('/', '../')) or '\\' in path):
                raise ValueError(f'Broken {kind} link in {name}: {raw}')


def write_source(pristine, output, updates, html, info):
    """Replace only the archive documentation, preserving tracked file modes."""
    with zipfile.ZipFile(pristine) as original, zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as dest:
        dest.comment = original.comment
        for item in original.infolist():
            data = original.read(item)
            path = item.filename
            _, _, relative = path.partition('/')
            if path.startswith('guanluo/') and relative in updates:
                data = updates[relative].encode('utf-8')
            dest.writestr(item, data)
        dest.write(html, 'guanluo/dist/index.html')
        dest.writestr('guanluo/BUILD.txt', info)


def check_bundle(archive, source, updates, version, revision, info, html_hash):
    """Check the finished files, including the version visible to recipients."""
    names = archive.namelist()
    if len(names) != len(set(names)):
        raise ValueError('Duplicate archive member')
    manifest = json.loads(updates['docs/published-preview.json'])
    if manifest.get('scope') != 'archive' or manifest['version'] != version or manifest['commit'] != revision:
        raise ValueError('Wrong archive revision')
    desktop = updates['docs/desktop.md']
    block = desktop.partition('<!-- published-preview -->')[2].partition('<!-- /published-preview -->')[0]
    if ('/releases/tag/v' + version + ')' not in block or manifest['build'] not in block or
            any(name not in block for name in manifest['files']) or '/releases/download/' in desktop):
        raise ValueError('Wrong archive links')
    if source:
        for key, value in updates.items():
            if archive.read('guanluo/' + key).decode() != value:
                raise ValueError('Wrong source guide ' + key)
        if json.loads(archive.read('guanluo/package.json'))['version'] != version:
            raise ValueError('Wrong source version')
        page, stamp = 'guanluo/dist/index.html', 'guanluo/BUILD.txt'
    else:
        if block not in archive.read('docs/desktop.md').decode():
            raise ValueError('Wrong portable guide')
        page, stamp = '打开观络.html', '版本.txt'
    if archive.read(stamp).decode() != info or hashlib.sha256(archive.read(page)).hexdigest() != html_hash:
        raise ValueError('Wrong build in ZIP')
