"""Publish reviewed preview builds from GitHub-hosted runners only."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from zipfile import ZipFile, ZIP_DEFLATED

REPO = 'Michael2008S/TCMHolographic'
SITE = 'https://michael2008s.github.io/TCMHolographic/'
SUFFIX = {'win32-x64': 'win-x64-setup.exe', 'darwin-arm64': 'mac-arm64.pkg'}
WEB = 'review-site.zip'
SUMS = 'SHA256SUMS.txt'
ENV = os.environ
BUNDLES = Path('.work/bundles')
PAGES = Path('.work/pages')


def require(value, message):
    if not value:
        raise ValueError(message)


def command(*args):
    return subprocess.check_output(args, text=True, encoding='utf-8').strip()


def api(path, method='GET', body=None):
    args = ['gh', 'api', '--method', method, f'repos/{REPO}/{path}']
    if body is not None:
        args += ['--input', '-']
    raw = subprocess.check_output(args, input=json.dumps(body).encode() if body is not None else None)
    return json.loads(raw) if raw.strip() else None


def output(key, value):
    require(re.fullmatch('[a-zA-Z0-9.-]+', str(value)), 'Invalid output')
    with open(ENV['GITHUB_OUTPUT'], 'a', encoding='utf-8') as stream:
        print(f'{key}={value}', file=stream)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def sha(file):
    value = hashlib.sha256()
    with file.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            value.update(block)
    return value.hexdigest()


def version_key(v):
    match = re.fullmatch(r'([0-9]+)\.([0-9]+)\.([0-9]+)-preview\.([0-9]+)', v)
    return tuple(map(int, match.groups())) if match else None


def increased(before, current):
    if current == before or not version_key(current):
        return False
    require(version_key(before) and version_key(current) > version_key(before), 'Expected newer preview')
    return True


def rehearse(version, changed, paths):
    # A pipeline update exercises real builds and a disposable Pages checkout.
    # A receipt-only push must never start another release.
    pipeline = {'.github/workflows/cloud-preview.yml', '.github/workflows/checks.yml',
                'tools/cloud_preview.py', 'tools/preview.py', 'tools/portable.py'}
    return bool(version_key(version) and not changed and pipeline.intersection(paths))


def names(version):
    return [f'GuanLuo-{version}-{suffix}' for suffix in (*SUFFIX.values(), 'portable.zip', 'source.zip')]


def check_archives(build):
    pages = set()
    for name, page, stamp in zip(names(version)[2:], ('打开观络.html', 'guanluo/dist/index.html'),
                                 ('版本.txt', 'guanluo/BUILD.txt')):
        with ZipFile(BUNDLES / name) as archive:
            data = archive.read(page)
            require(f'<meta name="guanluo-build" content="{build}">'.encode() in data,
                    'Archive and web build differ')
            value = digest(data)
            expected = f'观络 待审预览 {version}\nGit {commit}\nHTML SHA256 {value}\n'
            require(archive.read(stamp) == expected.encode(), 'Wrong ZIP source or digest')
            pages.add(value)
    require(len(pages) == 1, 'Different offline pages')


def checksum(version, assets):
    rows = []
    for name in names(version):
        asset = assets[name]
        value = asset['digest']
        require(asset['size'] > 0 and asset['state'] == 'uploaded' and
                re.fullmatch('sha256:[a-f0-9]{64}', value), 'Missing server checksum')
        rows.append(value[7:] + '  ' + name + '\n')
    return ''.join(rows).encode()


def allowed_path(path):
    directory, _, name = path.rpartition('/')
    if directory not in ('', 'guide-v2-plus', 'guide-v3') or '/' in path and not directory:
        return False
    fixed = {'': ('atlas.html', 'icon-192.png', 'icon-512.png', 'cover.jpg', 'app.webmanifest',
                  'review-progress.json', 'progress.html', 'credits.txt', 'sw.js', '.nojekyll'),
             'guide-v2-plus': ('index.html',), 'guide-v3': ('index.html', 'atlas.html')}
    return name in fixed[directory] or bool(re.fullmatch(
        r'(?:tts-[0-9a-f]{16}\.mp3|(?:mesh-[a-z-]+|atlas|player)-[0-9a-f]{16}\.bin|seminar-[0-9a-f]{16}\.js)', name))


def web_files(root, version):
    # Preserve the earlier landing page, QR receivers, recordings and all retired routes.
    site = root / 'site'
    progress = json.loads((site / 'review-progress.json').read_bytes())
    build = progress['build']
    require(progress['version'] == version and re.fullmatch('[a-f0-9]{10}', build), 'Site mismatch')
    files = {}
    for folder in ('', 'guide-v2-plus', 'guide-v3'):
        directory = root / folder if folder else site
        for file in directory.iterdir():
            if not folder and file.name in ('guide-v1.html', 'index.html', 'ga.html'):
                continue
            require(file.is_file() and not file.is_symlink(), 'Unexpected web resource')
            name = file.name
            path = (folder + '/' if folder else '') + name
            require(allowed_path(path), 'Unexpected site path')
            if name != 'sw.js' and name.endswith(('.bin', '.mp3', '.js')):
                require(sha(file).startswith(file.stem.split('-')[-1]), 'Invalid asset fingerprint')
            files[path] = file
    for page in ['atlas.html', 'guide-v3/atlas.html']:
        data = files[page].read_text(encoding='utf-8')
        require('guanluo-build" content="' + build + '"' in data, 'Wrong page build')
        modules = set(re.findall(r'seminar-[a-f0-9]{16}\.js', data))
        require(len(modules) == 1 and str(Path(page).with_name(modules.pop())) in files, 'Missing lesson module')
    # Site-only statistics are opt-in. They cannot cross into a receiver or an offline page.
    stats = b'data-guanluo-analytics'
    active = bool(ENV.get('GUANLUO_GA4_ID', '').strip())
    require((stats in files['atlas.html'].read_bytes()) == active and
            (b'"ga.html"' in files['sw.js'].read_bytes().splitlines()[0]) == active, 'Site settings changed')
    require(all(stats not in file.read_bytes() for path, file in files.items()
                if path.startswith('guide-') and path.endswith('.html')), 'Unexpected receiver analytics')
    for sub, prefix in [('guide-v3', 'player'), ('guide-v2-plus', 'atlas')]:
        html = files[sub+'/index.html'].read_text(encoding='utf-8')
        refs = set(re.findall(prefix + r'-[0-9a-f]{16}\.bin', html))
        require(len(refs) == 1 and sha(files[sub+'/'+refs.pop()]) in html, 'Missing receiver')
    return build, files


def stage_web(root, path, version):
    build, files = web_files(root, version)
    with ZipFile(path, 'x', ZIP_DEFLATED) as out:
        for name, source in sorted(files.items()):
            out.write(source, name)
    return build


def overlay(path, pages):
    for name in ['index.html', 'ga.html', 'guide-v1.html', 'guide-v2/index.html']:
        require((pages/name).is_file(), 'Missing legacy entry')
    with ZipFile(path) as archive:
        files = archive.namelist()
        require(len(set(files)) == len(files) and {'atlas.html','guide-v3/atlas.html','sw.js',
                'guide-v2-plus/index.html','guide-v3/index.html','review-progress.json'} <= set(files), 'Incomplete site')
        changed = {}
        for name in files:
            require(allowed_path(name), 'Unsafe site path')
            target = pages/name
            require(not target.is_symlink() and not target.parent.is_symlink(), 'Unsafe link')
            data = archive.read(name)
            if target.is_file() and data == target.read_bytes():
                continue
            if name != 'sw.js' and name.endswith(('.bin', '.js', '.mp3')):
                require(not target.exists() and digest(data)[:16] == target.stem.split('-')[-1], 'Immutable resource changed')
            changed[name] = data
        for name, data in changed.items():
            (pages/name).write_bytes(data)
        return list(changed)


def reviewed(history, seal):
    relevant = [row for row in history if any(env.get('name') == 'preview-release'
                                             for env in row.get('environments', []))]
    owner = ENV['GITHUB_REPOSITORY_OWNER_ID']
    return bool(re.fullmatch('[0-9a-f]{64}', seal) and owner.isdecimal() and relevant and all(
        row.get('state') == 'approved' and str((row.get('user') or {}).get('id')) == owner
        and (row.get('comment') or '').strip() == seal for row in relevant))


def current():
    require(api('git/ref/heads/main')['object']['sha'] == commit, 'main moved, stop for a fresh review')


def pages_tip():
    site = api('git/ref/heads/gh-pages')['object']['sha']
    require(re.fullmatch('[0-9a-f]{40}', site), 'Invalid site revision')
    return site


def preview_fields(*, draft):
    # A body-only PATCH can replace the intended draft tag with "untagged-…".
    return dict(tag_name=tag, target_commitish=commit, draft=draft, prerelease=True)


def verify_site(site):
    record = json.loads(Path('data/public-receiver.json').read_bytes())
    require(record['version'] == version and record['build'] == ENV['BUILD'],
            'Receiver does not match the approved build')
    require(pages_tip() == site, 'Published Pages revision changed')


def draft(public=False):
    key = ENV['DRAFT']
    require(key.isdecimal(), 'Invalid release id')
    release = api('releases/'+key)
    require(release['id'] == int(key) and release['tag_name'] == tag and release['prerelease']
            and release['target_commitish'] == commit and release['draft'] == (not public), 'Unexpected release')
    return release, {a['name']: a for a in release['assets']}


def attach(path):
    _, assets = draft()
    if path.name not in assets:
        subprocess.run(['gh','release','upload',tag,str(path),'--repo',REPO],check=True)
        _, assets = draft()
    item = assets[path.name]
    require(item['state']=='uploaded' and item['size']==path.stat().st_size and
            item['digest']=='sha256:'+sha(path), 'Attachment was not received intact')
    require(not item.get('label'), 'Unexpected attachment label')
    return item


def uploaded(items):
    # Job outputs are independent of the draft that the following job reads.
    records = sorted((a['name'], a['id'], a['size'], a['digest'], a['state'], a.get('label'))
                     for a in items)
    return digest(json.dumps([ENV['GITHUB_RUN_ID'], ENV['DRAFT'], commit, records]).encode())


def check_uploads(assets):
    win, mac, *archives = names(version)
    for key, group in [('WINDOWS', [win]), ('MACOS', [mac]), ('ARCHIVES', archives + [WEB])]:
        require(ENV[key] == uploaded([assets[name] for name in group]), 'Upload changed before review: '+key)


def pull(item, dest, public=False):
    dest.parent.mkdir(exist_ok=True, parents=True)
    if public:
        url = f'https://github.com/{REPO}/releases/download/{tag}/{dest.name}'
        require(item['browser_download_url']==url, 'Wrong public link')
        args = ['curl','-q','--fail','--silent','--show-error','--location','--proto','=https',
                '--retry','4','--max-time','600',url]
    else:
        args = ['gh','api',f'repos/{REPO}/releases/assets/{item["id"]}','-H','Accept: application/octet-stream']
    with dest.open('xb') as f:
        subprocess.run(args,stdout=f,check=True)
    require(item['name']==dest.name and item['size']==dest.stat().st_size and
            item['digest']=='sha256:'+sha(dest), 'Corrupt download')


def notes(sums):
    return (f'观络 {tag} · 待审预览\n\n构建 {ENV["BUILD"]} · 源码 {commit}\n\n'
            '仅供教学，内容待专业复核。Windows x64 安装包未签名，Apple 芯片 Mac 预览包未经公证。'
            '请保留系统安全设置。可另选离线版或源码包。\n\n'
            f'[在线图谱]({SITE}atlas.html) · [逐课说明](https://github.com/{REPO}/blob/{commit}/docs/linked-books.md)\n\n'
            '### SHA-256\n\n' + chr(96)*3 + '\n' + sums.decode() + chr(96)*3)


def fingerprint(info, public=False):
    payload = [REPO, ENV['GITHUB_RUN_ID'], None if public else ENV['SITE_BASE'],
               info['id'], info['target_commitish'], info['tag_name'],
               info['name'], info['body'], sorted(
                   (a['name'],a['id'],a['digest'],a['size'],a.get('label')) for a in info['assets']
                   if not public or a['name'] != WEB)]
    return digest(json.dumps(payload,sort_keys=True).encode())


def git_push(directory, branch, files, message):
    def git(*args):
        return command('git', '-C', str(directory), *args)
    git('add','--',*files)
    staged = set(git('diff','--cached','--name-only').splitlines())
    require(staged and staged <= set(files), 'Invalid commit contents')
    git('-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com',
        'commit','-m',message)
    git('-c','credential.helper=', '-c','credential.helper=!gh auth git-credential',
        'push','origin','HEAD:refs/heads/'+branch)


def staged():
    path = BUNDLES / WEB
    build = stage_web(Path('release'), path, version)
    check_archives(build)
    return build, path


def trial():
    build, path = staged()
    changed = overlay(path, PAGES)
    require(not overlay(path, PAGES), 'Overlay was not repeatable')
    require(json.loads((PAGES / 'review-progress.json').read_bytes())['build'] == build,
            'Pages build mismatch')
    print(f'Read-only rehearsal {tag} {commit} build {build} · 2 ZIPs · {len(changed)} site changes')
    print('No draft, release, deployment or upload requested.')


def create():
    current()
    require(not command('git','tag','-l',tag), 'Tag exists')
    existing=command('gh','api','--paginate',f'repos/{REPO}/releases?per_page=100','--jq','.[].tag_name').splitlines()
    require(tag not in existing, 'A release or draft already owns this version')
    build, path = staged()
    unused_tag()
    info = api('releases','POST',dict(**preview_fields(draft=True),
                                     name='观络 '+tag+' 预览版',body='等待成品核对'))
    ENV['DRAFT'] = str(info['id'])
    output('draft',info['id'])
    output('web',sha(path))
    output('build',build)
    files = [attach(BUNDLES/name) for name in [*names(version)[2:], WEB]]
    output('archives', uploaded(files))


def upload():
    target = ENV['PLATFORM']
    require(target in SUFFIX, 'Unsupported target')
    folder = Path('release/verified')
    info = json.loads((folder/(target+'.json')).read_bytes())
    name = 'GuanLuo-'+version+'-'+SUFFIX[target]
    require((info['target'],info['id'],info['version'],info['commit'],info['file'],info['sha256'],info['size']) ==
            (target,ENV['BUILD'],version,commit,name,sha(folder/name),(folder/name).stat().st_size),
            'Different desktop build')
    item = attach(folder/name)
    output({'win32-x64':'windows', 'darwin-arm64':'macos'}[target], uploaded([item]))


def seal():
    current()
    _, assets = draft()
    check_uploads(assets)
    require(assets[WEB]['digest']=='sha256:'+ENV['WEB'], 'Web bundle changed')
    sums = checksum(version,assets)
    path = Path(SUMS)
    path.write_bytes(sums)
    manifest = attach(path)
    unused_tag()
    api('releases/'+ENV['DRAFT'],'PATCH',dict(**preview_fields(draft=True),body=notes(sums)))
    info, assets = draft()
    unused_tag()
    check_uploads(assets)
    require(info['name']=='观络 '+tag+' 预览版' and uploaded([manifest])==uploaded([assets[SUMS]]),
            'Draft title or checksum file changed before review')
    require(set(assets)==set(names(version)+[WEB,SUMS]) and info['body']==notes(sums), 'Unexpected draft')
    for name,item in assets.items():
        pull(item,BUNDLES/name)
    check_archives(ENV['BUILD'])
    ENV['SITE_BASE'] = pages_tip()
    output('site', ENV['SITE_BASE'])
    seal_id = fingerprint(info)
    ENV['SEAL'] = seal_id
    validate(info, assets, False)
    output('seal',seal_id)
    with open(ENV['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as f:
        print(f'请在 [草稿]({info["html_url"]}) 核对实际成品、网页候选与说明，按 AGENTS.md 完成内部复查。'
              f'仓库负责人确认通过后，将下方 64 位摘要单独粘贴为审批评论。\n\n'
              f'[复查原站和历史资源](https://github.com/{REPO}/tree/{ENV["SITE_BASE"]})\n\n'
              f'版本 {tag} · 构建 {ENV["BUILD"]} · 提交 {commit}\n\n{seal_id}',file=f)


def validate(info, assets, public):
    sums = checksum(version,assets)
    require(len(info['assets']) == len(assets) and all(a['state']=='uploaded' and a['size'] > 0 for a in info['assets'])
            and assets[SUMS]['digest']=='sha256:'+digest(sums) and info['body']==notes(sums)
            and set(assets)==set(names(version)+[SUMS]+([] if public else [WEB])), 'Unverified release')
    if public:
        require(fingerprint(info,public=True)==ENV['RECEIPT'], 'Published files differ from reviewed files')
    else:
        require(fingerprint(info)==ENV['SEAL'] and assets[WEB]['digest']=='sha256:'+ENV['WEB'], 'Draft changed')
    return sums


def publish():
    current()
    history=api('actions/runs/'+ENV['GITHUB_RUN_ID']+'/approvals')
    require(reviewed(history,ENV['SEAL']), 'Missing review of the exact draft')
    info, assets = draft()
    validate(info,assets,False)
    ENV['RECEIPT']=fingerprint(info,public=True)
    unused_tag()
    path=BUNDLES/WEB
    pull(assets[WEB],path)
    require(command('git','-C',str(PAGES),'rev-parse','HEAD') == ENV['SITE_BASE'] == pages_tip(),
            'Site changed since review')
    changed=overlay(path,PAGES)
    if changed:
        git_push(PAGES,'gh-pages',changed,'发布观络网页 '+tag)
    site=command('git','-C',str(PAGES),'rev-parse','HEAD')
    api('pages/builds','POST')
    for i in range(48):
        if subprocess.run(['node','tools/check-receiver.mjs','--refresh'],capture_output=True).returncode==0:
            if json.loads(Path('data/public-receiver.json').read_bytes())['build']==ENV['BUILD']:
                break
        time.sleep(10)
    else:
        raise ValueError('Pages not ready')
    current()
    verify_site(site)
    info, assets = draft()
    validate(info,assets,False)
    unused_tag()
    # Remove only the review copy created for this draft. It is not a public download.
    api('releases/assets/'+str(assets[WEB]['id']),'DELETE')
    info,assets=draft()
    validate(info,assets,True)
    current()
    unused_tag()
    api('releases/'+ENV['DRAFT'],'PATCH',preview_fields(draft=False))
    info,assets=draft(True)
    validate(info,assets,True)
    require(api('git/ref/tags/'+tag)['object']['sha']==commit,'Wrong tag target')
    output('receipt',ENV['RECEIPT'])
    output('site',site)


def unused_tag():
    require(not any(t['ref']=='refs/tags/'+tag for t in api('git/matching-refs/tags/'+tag)), 'Tag already in use')


def verify_public(download_only):
    info, assets=draft(True)
    sums=validate(info,assets,True)
    require(api('git/ref/tags/'+tag)['object']['sha']==commit,'Wrong release tag')
    if download_only:
        target=ENV['PLATFORM']
        name='GuanLuo-'+version+'-'+SUFFIX[target]
        pull(assets[name],Path('release')/target/name,True)
        print('Verified public installer',name,assets[name]['digest'])
        return
    current()
    for name,asset in assets.items():
        pull(asset,BUNDLES/name,True)
    require((BUNDLES/SUMS).read_bytes()==sums, 'Invalid public manifest')
    rows=[dict(name=n,bytes=assets[n]['size'],sha256=assets[n]['digest'][7:],
               url=assets[n]['browser_download_url']) for n in names(version)]
    receipt=dict(version=version,tag=tag,build=ENV['BUILD'],commit=commit,preview=True,installers=rows)
    Path('docs/published-preview.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
    subprocess.run(['node','tools/check-receiver.mjs','--refresh'],check=True)
    subprocess.run(['node','tools/check-receiver.mjs','--live'],check=True)
    verify_site(ENV['DEPLOYED_SITE'])
    subprocess.run(['node','tools/downloads.mjs',str(BUNDLES),'--sync'],check=True)
    subprocess.run(['node','tools/downloads.mjs',str(BUNDLES)],check=True)
    current()
    verify_site(ENV['DEPLOYED_SITE'])
    git_push('.', 'main', ['README.md','docs/desktop.md','data/public-receiver.json','docs/published-preview.json'],
             '同步观络 '+tag+' 的下载和接收记录')


if __name__ == '__main__':
    require(ENV.get('GITHUB_ACTIONS')=='true' and ENV.get('GITHUB_REPOSITORY')==REPO and
            ENV.get('GITHUB_REF')=='refs/heads/main' and ENV.get('GITHUB_EVENT_NAME')=='push', 'Not main push')
    commit=command('git','rev-parse','HEAD')
    require(commit==ENV['GITHUB_SHA'] and re.fullmatch('[0-9a-f]{40}',commit),'Not the triggering commit')
    version=json.loads(Path('package.json').read_bytes())['version']
    tag='v'+version
    mode=sys.argv[1]
    if mode=='version':
        before=ENV['BEFORE']
        require(re.fullmatch('[0-9a-f]{40}',before),'Invalid parent')
        old=json.loads(command('git','show',before+':package.json'))['version']
        lock=json.loads(Path('package-lock.json').read_bytes())
        require(lock['version']==lock['packages']['']['version']==version, 'Version lock mismatch')
        changed=increased(old,version)
        paths=command('git','diff','--name-only',before,commit).splitlines()
        check=rehearse(version,changed,paths)
        output('changed',str(changed).lower())
        output('rehearse',str(check).lower())
        print(f'Preview {old} -> {version}. Prepare release: {changed}. Read-only rehearsal: {check}.')
    else:
        require(version_key(version),'Only preview versions are supported')
        {'rehearse':trial,'create':create,'upload':upload,'seal':seal,'publish':publish,
         'download':lambda:verify_public(True),'links':lambda:verify_public(False)}[mode]()
