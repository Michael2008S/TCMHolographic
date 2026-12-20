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
