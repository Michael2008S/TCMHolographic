"""Build preview archives only from tracked files at a chosen revision."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile
from portable import add_guides, check_guides, write_source, check_bundle

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--ref', default='HEAD')
parser.add_argument('--offline', action='store_true')
parser.add_argument('--installers', action='store_true', help='Include existing matching installers in the checksum file')
parser.add_argument('--output', type=Path, default=root / 'release', help='Output folder for both ZIPs and their checksums')
args = parser.parse_args()
release = args.output.resolve()
release.mkdir(parents=True, exist_ok=True)


def git(*flags):
    return subprocess.check_output(['git', *flags], cwd=root)


def digest(path):
    result = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1048576), b''):
            result.update(chunk)
    return result.hexdigest()


revision = git('rev-parse', '--verify', '--end-of-options', args.ref + '^{commit}').decode().strip()
version = json.loads(git('show', revision + ':package.json'))['version']
if 'preview' not in version:
    raise SystemExit('Only preview builds are supported')
prefix = 'GuanLuo-' + version
npm = shutil.which('npm')
with tempfile.TemporaryDirectory(prefix='preview-', dir=release) as scratch:
    stage = Path(scratch)
    source = stage / (prefix + '-source.zip')
    portable = stage / (prefix + '-portable.zip')
    pristine = stage / 'tracked.zip'
    git('archive', '--format=zip', '--prefix=guanluo/', '-o', str(pristine), revision)
    with zipfile.ZipFile(pristine) as archive:
        archive.extractall(stage)
    project = stage / 'guanluo'
    subprocess.run([npm, 'ci', '--ignore-scripts', '--no-audit', '--no-fund'] +
                   (['--offline'] if args.offline else []), cwd=project, check=True)
    for script in ['build', 'review']:
        subprocess.run([npm, 'run', script], cwd=project, check=True)
    html = project / 'dist/index.html'
    info = '观络 待审预览 ' + version + '\nGit ' + revision + '\nHTML SHA256 ' + digest(html) + '\n'
    print(info)
    updates = json.loads(subprocess.check_output(
        ['node', str(root / 'tools/archive-docs.mjs'), revision], cwd=project))
    write_source(pristine, source, updates, html, info)
    with zipfile.ZipFile(portable, 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.write(html, '打开观络.html')
        add_guides(archive, project, revision, updates)
        archive.writestr('版本.txt', info)
    for path in [source, portable]:
        with zipfile.ZipFile(path) as archive:
            if path == portable:
                check_guides(archive)
            check_bundle(archive, path == source, updates, version, revision, info, digest(html))
            if archive.testzip() is not None:
                raise ValueError('Bad ZIP checksum')
            for name in archive.namelist():
                if name.endswith(('.gguf', '.part', '.pem', '.key')) or {'.work', '.env', 'node_modules'} & set(Path(name).parts):
                    raise ValueError('Unexpected local file ' + name)
    artifacts = []
    if args.installers:
        for folder, suffix, resources in [
            ('win32-x64', 'win-x64-setup.exe', 'win-unpacked/resources'),
            ('darwin-arm64', 'mac-arm64.pkg', 'mac-arm64/观络.app/Contents/Resources'),
        ]:
            base = root / 'release' / folder
            service = base / resources / 'guanluo'
            for path in [service / 'dist/index.html', *sorted((service / 'tools').glob('*.mjs')),
                         *sorted((service / 'runtime').glob('*.mjs'))]:
                if digest(path) != digest(project / path.relative_to(service)):
                    raise ValueError('Different source revision in ' + str(path))
            installer = base / (prefix + '-' + suffix)
            if installer.stat().st_size < 1000000:
                raise ValueError('Incomplete installer')
            if release != root / 'release':
                destination = release / folder
                destination.mkdir(exist_ok=True)
                installer = Path(shutil.copy2(installer, destination))
            artifacts.append(installer)
    for path in [portable, source]:
        artifacts.append(path.replace(release / path.name))
    manifest = release / 'SHA256SUMS.txt'
    manifest.write_text(''.join(digest(f) + '  ' + f.relative_to(release).as_posix() + '\n'
                                for f in artifacts), encoding='utf-8')
    print(manifest.read_text())
