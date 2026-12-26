import test from 'node:test'
import {execFileSync} from 'node:child_process'

test('断网核对便携文档，开发链接固定在构建提交，断链和不安全路径使验证失败',()=>{
 execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
import io, zipfile
from pathlib import Path
from tools.portable import DOCS, add_guides, check_guides
def check(ref):
    with zipfile.ZipFile(io.BytesIO(), 'w') as archive:
        add_guides(archive, Path('.'), 'a' * 40)
        assert b'guide-trial.html' in archive.read('docs/competition-delivery.md')
        assert b'guanluo.anonymous-trial.v1' in archive.read('docs/guide-trial.html')
        for name in DOCS:
            assert archive.getinfo(name).orig_filename == name
            if name != 'docs/desktop.md':
                assert archive.read(name) == Path(name).read_bytes()
        page = archive.read('docs/desktop.md').decode()
        assert '/blob/' + 'a' * 40 + '/.github/workflows/desktop.yml' in page
        archive.writestr('docs/probe.md', '[check](' + ref + ')')
        check_guides(archive)
check('../LICENSE')
check('projection.md#deepseek')
for ref in ('missing.md', '../../LICENSE', '%2E%2E/%2E%2E/LICENSE', 'file:///LICENSE'):
    try:
        check(ref)
    except ValueError as error:
        assert 'Broken portable link' in str(error)
    else:
        raise AssertionError(ref)
`])
})

test('按本包元数据改写两个 ZIP 的说明，保留原回执和其余跟踪文件，过期说明被拦截',()=>{
 execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',String.raw`
import hashlib, json, shutil, tempfile, zipfile, subprocess
from pathlib import Path
from tools.portable import add_guides, check_guides, check_bundle, write_source, DOCS
root = Path.cwd()
with tempfile.TemporaryDirectory() as d:
    path = Path(d)
    version = json.loads((root/'package.json').read_bytes())['version']
    rev = 'f' * 40
    files = ['README.md','package.json','docs/published-preview.json','docs/desktop.md']
    for name in files:
        (path/name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root/name, path/name)
    page = path/'dist/index.html'
    page.parent.mkdir()
    page.write_text('<meta name="guanluo-version" content="'+version+'"><meta name="guanluo-build" content="0123456789">')
    args = ['node',str(root/'tools/archive-docs.mjs'),rev]
    updates = json.loads(subprocess.check_output(args,cwd=path))
    assert set(updates)==set(files)-{'package.json'}
    for file in files:
        assert (path/file).read_bytes()==(root/file).read_bytes()
    for name in ('README.md','docs/desktop.md'):
        assert 'releases/tag/v'+version in updates[name]
        assert '/download/v' not in updates[name]
    pristine, source = path/'pristine.zip', path/'source.zip'
    info = 'Git '+rev+' '+version
    with zipfile.ZipFile(pristine,'w') as z:
        for name in files:
            z.write(path/name,'guanluo/'+name)
    write_source(pristine, source, updates, page, info)
    def check(z, is_source):
        check_bundle(z,is_source,updates,version,rev,info,hashlib.sha256(page.read_bytes()).hexdigest())
    with zipfile.ZipFile(source) as z:
        check(z,True)
        assert z.read('guanluo/package.json')==(root/'package.json').read_bytes()
    for wrong in [True, False]:
        with zipfile.ZipFile(path/'portable.zip','w') as z:
            add_guides(z,root,rev,dict(updates,**{'docs/desktop.md':updates['docs/desktop.md'].replace('0123456789','bad-build')}) if wrong else updates)
            z.write(page, '打开观络.html')
            z.writestr('版本.txt',info)
        with zipfile.ZipFile(path/'portable.zip') as z:
            check_guides(z)
            if not wrong:
                check(z,False)
                continue
            try:
                check(z,False)
            except ValueError as error:
                assert 'Wrong portable guide' in str(error)
            else:
                raise AssertionError('stale guide')
    page.write_text('not an atlas')
    assert subprocess.run(args,cwd=path,capture_output=True).returncode!=0
`])
})

test('源码 ZIP 以说明所在目录解析链接，并限制在源码根目录内',()=>{
 execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',String.raw`
import io, zipfile
from pathlib import Path
from tools.portable import DOCS, check_guides
def check(ref):
    with zipfile.ZipFile(io.BytesIO(), 'w') as z:
        for path in DOCS + ('docs/portable.md','.github/workflows/desktop.yml'):
            z.writestr('guanluo/'+path, Path(path).read_bytes())
        z.writestr('outside.md','not part of the source tree')
        z.writestr('guanluo/docs/probe.md','[link]('+ref+')')
        check_guides(z,source=True)
check('projection.md#deepseek')
for ref in ('docs/projection.md','../../outside.md','%2E%2E/%2E%2E/outside.md'):
    try:
        check(ref)
    except ValueError as error:
        assert 'Broken source link' in str(error)
    else:
        raise AssertionError(ref)
`])
})
