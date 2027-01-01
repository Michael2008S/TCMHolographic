import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

const python=process.platform==='win32'?'python':'python3'
function offline(code){
  execFileSync(python,['-B','-X','utf8','-c',String.raw`
from pathlib import Path
from tools import cloud_preview as c
import tempfile
from zipfile import ZipFile
def rejects(call):
    try:
        call()
    except (ValueError,KeyError):
        return
    raise AssertionError("should reject")
`+code],{stdio:'pipe'})
}

test('浏览器复测只读，参数通过环境交给用例清单，禁止上传日志和测试页面',()=>{
 const flow=readFileSync('.github/workflows/checks.yml','utf8')
 const replay=flow.split('\n  browser-replay:')[1].split('\n  release-regression:')[0]
 assert.match(replay,/github.event_name == 'workflow_dispatch' && !inputs.full_regression/)
 assert.match(replay,/contents: read/)
 assert.match(replay,/persist-credentials: false/)
 assert.match(replay,/PREVIEW_CASES: \$\{\{ inputs\.preview_cases \}\}/)
 assert.match(replay,/run: node tests\/preview-suite\.mjs --replay\n/)
 assert.doesNotMatch(replay,/run:.*inputs|write|GH_TOKEN|secrets\.|environment:|upload-artifact|test:full/)
})

test('仅主分支版本递增时准备预览，保留实际成品审批与两次原生验收',()=>{
 const base=readFileSync('.github/workflows/checks.yml','utf8')
 const cloud=readFileSync('.github/workflows/cloud-preview.yml','utf8')
 assert.match(base,/preview:\n    if: github.event_name == 'push' && github.ref == 'refs\/heads\/main'.*\n    needs: verify/)
 assert.match(cloud,/needs.version.outputs.changed == 'true'/)
 assert.match(cloud,/needs.version.outputs.rehearse == 'true'/)
 const trial=cloud.split('\n  rehearsal:')[1].split('\n  candidate:')[0]
 assert.match(trial,/contents: read/)
 assert.match(trial,/tools\/cloud_preview\.py rehearse/)
 assert.doesNotMatch(trial,/write|GH_TOKEN|environment:|upload-artifact/)
 assert.match(cloud,/environment: preview-release/)
 assert.match(cloud,/npm run test:full/)
 assert.equal(cloud.match(/vars\.GUANLUO_GA4_ID/g).length,3)
 assert.equal(cloud.match(/vars\.GUANLUO_DESKTOP_GA4_ID/g).length,1)
 assert.equal(cloud.match(/test-windows.ps1/g).length,2)
 assert.equal(cloud.match(/test-mac.sh arm64/g).length,2)
 assert.equal(cloud.match(/needs.publish.outputs.receipt/g).length,2)
 assert.doesNotMatch(cloud,/--clobber|--force|upload-artifact/)
 offline(`
a,b='5.99.0-preview.1','5.100.0-preview.1'
assert c.increased(a,b) and not c.increased(a,a) and not c.increased(b,'5.100.0')
rejects(lambda:c.increased(b,a))
assert not c.increased(a,'5.100.0-preview.1; bad')
for i in range(1,30):
    prev=f'5.{i}.0-preview.9'
    assert c.increased(prev,f'5.{i}.0-preview.10')
    assert c.increased(prev,f'5.{i+1}.0-preview.1')
    rejects(lambda:c.increased(prev,f'5.{i-1}.0-preview.99'))
    assert not c.increased(prev,prev)
assert c.rehearse('5.100.0-preview.1',False,['.github/workflows/cloud-preview.yml'])
assert not c.rehearse('5.100.0-preview.1',True,['tools/cloud_preview.py'])
assert not c.rehearse('5.100.0-preview.1',False,['docs/published-preview.json','README.md'])
`)
})

test('草稿与审批绑定，换附件、改说明、少校验或下载损坏均阻断',()=>{
 offline(`
from unittest.mock import patch
c.version='5.100.0-preview.1'
c.tag='v'+c.version
c.commit='a'*40
c.ENV={'BUILD':'b'*10,'WEB':c.digest(b'web'),'GITHUB_REPOSITORY_OWNER_ID':'7','GITHUB_RUN_ID':'111','SITE_BASE':'1'*40}
assets={}
def asset(name,data):
    assets[name]=dict(name=name,id=len(assets)+1,state='uploaded',size=len(data),digest='sha256:'+c.digest(data))
for name in c.names(c.version):
    asset(name,name.encode())
sums=c.checksum(c.version,assets)
asset(c.WEB,b'web')
asset(c.SUMS,sums)
d=dict(id=1,target_commitish=c.commit,tag_name=c.tag,name='preview',body=c.notes(sums),assets=list(assets.values()))
seal=c.ENV['SEAL']=c.fingerprint(d)
assert c.validate(d,assets,False)==sums
review=[dict(state='approved',comment=seal,user=dict(id=7),environments=[dict(name='preview-release')])]
assert c.reviewed(review,seal) and not c.reviewed([],seal) and not c.reviewed(review,'0'*64)
for change in [dict(state='rejected'),dict(user=dict(id=8)),dict(state='bypassed'),dict(comment=seal+'?'),dict(user={})]:
    wrong={**review[0],**change}
    assert not c.reviewed([wrong],seal) and not c.reviewed(review+[wrong],seal)
assert not c.reviewed([{**review[0],'environments':[dict(name='other')]}],seal)
assert not c.reviewed([{**review[0],'comment':'ok'}],'ok')
with patch.dict(c.ENV,GITHUB_RUN_ID='112'):
    rejects(lambda:c.validate(d,assets,False))
with patch.dict(c.ENV,SITE_BASE='0'*40):
    rejects(lambda:c.validate(d,assets,False))
rejects(lambda:c.validate({**d,'body':'changed'},assets,False))
rejects(lambda:c.validate({**d,'name':'other'},assets,False))
assets[c.WEB]['id']+=1
rejects(lambda:c.validate(d,assets,False))
assets[c.WEB]['id']-=1
c.ENV['RECEIPT']=c.fingerprint(d,public=True)
del assets[c.WEB]
d['assets']=list(assets.values())
assert c.validate(d,assets,True)==sums
name=c.names(c.version)[0]
assets[name]['id']+=1
rejects(lambda:c.validate(d,assets,True))
assets[name]['id']-=1
assets[c.SUMS]['state']='starter'
rejects(lambda:c.validate(d,assets,True))
assets[c.SUMS]['state']='uploaded'
with tempfile.TemporaryDirectory() as t:
    def invalid(*args,stdout,**kwargs):stdout.write(b'bad')
    with patch.object(c.subprocess,'run',invalid):
        rejects(lambda:c.pull(assets[name],Path(t)/name))
assets[name]['state']='starter'
rejects(lambda:c.checksum(c.version,assets))
del assets[c.SUMS]
rejects(lambda:c.validate(d,assets,True))
`)
})

test('站点只增量更新，历史接收页、音频和路径边界受保护',()=>{
 offline(`
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)/'site'
    for sub in ('guide-v2','guide-v2-plus','guide-v3'):
        (root/sub).mkdir(parents=True)
    old=['index.html','guide-v1.html','ga.html','guide-v2/index.html','tts-0000000000000000.mp3']
    for file in old:(root/file).write_bytes(b'old')
    web=Path(tmp)/'candidate.zip'
    def attempt(extra):
        with ZipFile(web,'w') as z:
            for key in ['atlas.html','sw.js','guide-v3/atlas.html','guide-v3/index.html','guide-v2-plus/index.html','review-progress.json',*extra]:
                z.writestr(key,b'new')
        return c.overlay(web,root)
    for x in [*old,'../outside','guide-v2/other','x/new','bad.js','foo.html','private.json','guide-v3/extra.txt','guide-v2-plus/atlas.html','/atlas.html','guide-v3//index.html']:
        rejects(lambda:attempt([x]))
    assert not (root/'atlas.html').exists()
    assert len(attempt([]))==6 and not attempt([])
    assert all((root/f).read_bytes()==b'old'for f in old)
`)
})

test('便携包、源码包和网页必须来自本次构建，旧回执或不同页面均不能进入草稿',()=>{
 offline(`
from unittest.mock import patch
c.version='5.100.0-preview.1'
c.commit='c'*40
build='1234567890'
page=f'<meta name="guanluo-build" content="{build}">'.encode()
with tempfile.TemporaryDirectory() as tmp, patch.object(c,'BUNDLES',Path(tmp)):
    def archive(source,data,revision):
        name=c.names(c.version)[3 if source else 2]
        info='观络 待审预览 '+c.version+'\\nGit '+revision+'\\nHTML SHA256 '+c.digest(data)+'\\n'
        with ZipFile(c.BUNDLES/name,'w') as z:
            z.writestr('guanluo/dist/index.html' if source else '打开观络.html',data)
            z.writestr('guanluo/BUILD.txt' if source else '版本.txt',info)
    for source in (True,False):
        archive(source,page,c.commit)
    c.check_archives(build)
    rejects(lambda:c.check_archives('0987654321'))
    for source in (True,False):
        archive(source,page,'a'*40)
        rejects(lambda:c.check_archives(build))
        archive(source,page+b'other',c.commit)
        rejects(lambda:c.check_archives(build))
        archive(source,page,c.commit)
    c.check_archives(build)
`)
})

test('预览说明更新时保留原标签与提交，回读到临时标签时不提交审批摘要',()=>{
 offline(`
from unittest.mock import patch
import copy
c.version='5.100.0-preview.1'
c.tag='v'+c.version
c.commit='a'*40
c.ENV={'BUILD':'b'*10,'DRAFT':'16','GITHUB_RUN_ID':'128'}
items=[dict(id=i,name=n,size=len(n),digest='sha256:'+c.digest(n.encode()),state='uploaded')
       for i,n in enumerate(c.names(c.version)+[c.WEB],1)]
sums=c.checksum(c.version,{a['name']:a for a in items})
items.append(dict(id=6,name=c.SUMS,size=len(sums),digest='sha256:'+c.digest(sums),state='uploaded'))
c.ENV.update(WINDOWS=c.uploaded(items[:1]),MACOS=c.uploaded(items[1:2]),ARCHIVES=c.uploaded(items[2:5]),
             WEB=items[4]['digest'][7:])
def run(fault):
    release=dict(id=16,target_commitish=c.commit,tag_name=c.tag,name='观络 '+c.tag+' 预览版',
                 body='等待成品核对',assets=items,draft=True,prerelease=True,html_url='https://example.org/draft')
    calls=[]
    def api(path,method='GET',body=None):
        if path=='git/ref/heads/main':return {'object':{'sha':c.commit}}
        if path=='git/ref/heads/gh-pages':return {'object':{'sha':'e'*40}}
        if path=='git/matching-refs/tags/'+c.tag:return []
        assert path=='releases/16'
        if method=='GET':return copy.deepcopy(release)
        assert method=='PATCH'
        calls.append(method)
        release.update(body)
        # Regression fixture for a draft whose tag is lost during a partial update.
        if fault=='tag' or 'tag_name' not in body:release['tag_name']='untagged-example'
        if fault=='commit':release['target_commitish']='f'*40
        if fault=='published':release['draft']=False
        if fault=='body':release['body']='changed'
        assert body==dict(tag_name=c.tag,target_commitish=c.commit,draft=True,prerelease=True,body=c.notes(sums))
        return copy.deepcopy(release)
    with tempfile.TemporaryDirectory() as tmp, patch.dict(c.ENV,GITHUB_STEP_SUMMARY=str(Path(tmp)/'step')), \\
         patch.object(c,'api',api), patch.object(c,'pull') as pull, patch.object(c,'check_archives'), \\
         patch.object(c.Path,'write_bytes'), patch.object(c,'attach',return_value=items[-1]), patch.object(c,'output') as out:
        if fault:
            rejects(c.seal)
            assert not out.called and not pull.called
        else:
            c.seal()
            assert pull.call_count==6
            out.assert_any_call('seal',c.fingerprint(release))
            assert release['draft'] and release['tag_name']==c.tag
        assert calls==['PATCH']
for fault in ('tag','commit','published','body',None):
    run(fault)
`)
})

test('审批与发布交接时重新核对主分支、标签和五个正式附件，只移除本次核查包',()=>{
 offline(`
from unittest.mock import patch
import copy, json
c.version='5.100.0-preview.1'
c.tag='v'+c.version
c.commit='a'*40
assets={}
def add(name,data):
    assets[name]=dict(name=name,id=len(assets)+1,state='uploaded',size=len(data),digest='sha256:'+c.digest(data))
for name in c.names(c.version):
    add(name,name.encode())
sums=c.checksum(c.version,assets)
add(c.SUMS,sums)
add(c.WEB,b'web')
c.ENV={'BUILD':'b'*10,'WEB':c.digest(b'web'),'DRAFT':'11','GITHUB_REPOSITORY_OWNER_ID':'7','GITHUB_RUN_ID':'123','SITE_BASE':'1'*40}
reviewed=dict(id=11,target_commitish=c.commit,tag_name=c.tag,name='preview',body=c.notes(sums),
              assets=list(assets.values()),draft=True,prerelease=True)
seal=c.ENV['SEAL']=c.fingerprint(reviewed)
def run(fault):
    release=copy.deepcopy(reviewed)
    calls=[]
    def api(path,method='GET',body=None):
        if path=='git/ref/heads/gh-pages':
            if fault=='oldsite' or (fault=='postsite' and 'site' in calls):return {'object':{'sha':'0'*40}}
            return {'object':{'sha':'2'*40 if 'push' in calls else '1'*40}}
        if path=='git/ref/heads/main':
            return {'object':{'sha':'0'*40 if fault=='moved' and 'site' in calls else c.commit}}
        if path=='actions/runs/123/approvals':
            if fault=='bypass':return []
            return [dict(state='approved',user=dict(id=7),comment=seal,environments=[dict(name='preview-release')])]
        if path=='releases/11' and method=='GET':return copy.deepcopy(release)
        if path.startswith('git/matching-refs/'):
            return [{'ref':'refs/tags/'+c.tag}] if fault=='tag' else []
        if path=='pages/builds' and method=='POST':
            calls.append('site')
            if fault=='afterpages':release['name']='changed'
            return
        if path=='releases/assets/6' and method=='DELETE':
            assert release['draft'] and release['assets'].pop()['name']==c.WEB
            calls.append('discard')
            if fault=='replace':release['assets'][0]['id']+=20
            return
        if path=='releases/11' and method=='PATCH':
            assert body==dict(tag_name=c.tag,target_commitish=c.commit,draft=False,prerelease=True)
            assert [a['name'] for a in release['assets']]==c.names(c.version)+[c.SUMS]
            calls.append('release')
            release.update(body)
            return
        if path=='git/ref/tags/'+c.tag:return {'object':{'sha':c.commit}}
        raise AssertionError(path)
    with patch.object(c,'api',api), patch.object(c,'pull'), patch.object(c,'overlay',return_value=['atlas.html']), \\
         patch.object(c,'command',side_effect=lambda *args:'2'*40 if 'push' in calls else '1'*40), \\
         patch.object(c,'git_push',side_effect=lambda *args:calls.append('push')), patch.object(c,'output') as receipt, \\
         patch.object(c.subprocess,'run') as receiver, patch.object(c.Path,'read_bytes',return_value=json.dumps({'version':c.version,'build':c.ENV['BUILD']}).encode()):
        receiver.return_value.returncode=0
        if fault:
            rejects(c.publish)
            assert release['draft'] and 'release' not in calls and not receipt.called
            if fault in ('bypass','tag','oldsite'):assert not calls
            if fault in ('moved','afterpages','postsite'):assert 'discard' not in calls
        else:
            c.publish()
            assert calls==['push','site','discard','release']
            receipt.assert_any_call('receipt',c.fingerprint(release,public=True))
            receipt.assert_any_call('site','2'*40)
for fault in ('bypass','tag','oldsite','postsite','moved','afterpages','replace',None):
    run(fault)
`)
})

test('同步入口会拒绝同版本不同构建，且必须与已部署的站点提交相符',()=>{
 offline(`
from unittest.mock import patch
import json
c.version='5.100.0-preview.1'
c.ENV={'BUILD':'b'*10,'DEPLOYED_SITE':'e'*40}
for version,build,site in [(c.version,'0'*10,'e'*40),('5.99.0-preview.1','b'*10,'e'*40),
                            (c.version,'b'*10,'1'*40),(c.version,'b'*10,'e'*40)]:
    data=json.dumps(dict(version=version,build=build)).encode()
    with patch.object(c.Path,'read_bytes',return_value=data),patch.object(c,'api',return_value={'object':{'sha':site}}):
        if (version,build,site)==(c.version,'b'*10,'e'*40):c.verify_site(site=c.ENV['DEPLOYED_SITE'])
        else:rejects(lambda:c.verify_site(site=c.ENV['DEPLOYED_SITE']))
`)
})

test('每个平台和归档向审批作业独立交接回执，送审前任一同名替换均被拒绝',()=>{
 const cloud=readFileSync('.github/workflows/cloud-preview.yml','utf8')
 for(const key of ['windows','macos']){
   assert.ok(cloud.includes('steps.upload.outputs.'+key))
   assert.ok(cloud.includes('needs.native.outputs.'+key))
 }
 assert.match(cloud,/needs\.candidate\.outputs\.archives/)
 offline(`
from unittest.mock import patch
import copy
c.version='5.100.0-preview.1'
c.tag='v'+c.version
c.commit='a'*40
c.ENV={'BUILD':'b'*10,'DRAFT':'16','GITHUB_RUN_ID':'128'}
files=c.names(c.version)+[c.WEB]
assets={name:dict(id=i+1,name=name,size=len(name),digest='sha256:'+c.digest(name.encode()),state='uploaded')
        for i,name in enumerate(files)}
win,mac,*archives=list(assets.values())
c.ENV.update(WINDOWS=c.uploaded([win]),MACOS=c.uploaded([mac]),ARCHIVES=c.uploaded(archives),WEB=assets[c.WEB]['digest'][7:])
c.check_uploads(assets)
for key in ('WINDOWS','MACOS','ARCHIVES','DRAFT','GITHUB_RUN_ID'):
    with patch.dict(c.ENV,{key:'0'}):rejects(lambda:c.check_uploads(assets))
for name in files:
    for change in [dict(id=101),dict(size=1),dict(digest='sha256:'+'0'*64),dict(label='other'),dict(state='starter')]:
        wrong=copy.deepcopy(assets)
        wrong[name].update(change)
        rejects(lambda:c.check_uploads(wrong))
        with patch.object(c,'current'), patch.object(c,'draft',return_value=({},wrong)), \\
             patch.object(c,'attach') as upload, patch.object(c,'api') as api, patch.object(c.Path,'write_bytes'):
            rejects(c.seal)
            assert not api.called and not upload.called
`)
})
