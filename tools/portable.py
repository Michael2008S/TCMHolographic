"""Curated offline documentation. Never follow links into the operator's files."""
import posixpath
import re
from urllib.parse import unquote, urlsplit

DOCS = (
    'LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md',
    '课堂讲稿复核清单.md', '病机与图谱复核清单.md', 'data/teaching-graph.json',
    'docs/desktop.md', 'docs/projection.md', 'docs/flash.md',
)


def add_guides(archive, project, revision):
    if not re.fullmatch('[0-9a-f]{40}', revision):
        raise ValueError('Missing source revision')
    for name in DOCS:
        source = project / name
        if name == 'docs/desktop.md':
            ref = 'https://github.com/Michael2008S/TCMHolographic/blob/' + revision
            text = source.read_text(encoding='utf-8').replace(
                '[安装回归工作流](../.github/workflows/desktop.yml)',
                '[安装回归工作流，需联网](' + ref + '/.github/workflows/desktop.yml)')
            data = text.encode('utf-8')
        else:
            data = source.read_bytes()
        # ZipFile.write normalizes the original member name to backslashes
        # on Windows. Keep the ZIP name identical when reading before close.
        archive.writestr(name, data)


def check_guides(archive):
    names = set(archive.namelist())
    missing = set(DOCS) - names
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
            path = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(ref.path)))
            if ref.scheme or ref.netloc or path not in names or path.startswith(('/', '../')):
                raise ValueError(f'Broken portable link in {name}: {raw}')
