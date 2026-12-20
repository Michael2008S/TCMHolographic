import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {issueEdition,prepareEdition,writeCandidate} from '../tools/edition-release.mjs'
import {sha256} from '../tools/edition-approval.mjs'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {exampleEdition} from './editionFixture.mjs'

test('读本成品只有离线文件和摘要，检测改写、残留文件且无跨页资料泄漏',async t=>{
 const {prepared,raw,registry}=await exampleEdition()
 const dir=await mkdtemp(join(tmpdir(),'edition-check-'))
 t.after(()=>rm(dir,{force:true,recursive:true}))
 const output=join(dir,'public')
 await assert.rejects(issueEdition(output,prepared,null,registry))
 assert.deepEqual(await readdir(dir),[])
 const dest=await issueEdition(output,prepared,raw,registry)
 assert.equal(await issueEdition(output,prepared,raw,registry),dest)
 assert.deepEqual((await readdir(dest)).sort(),['SHA256SUMS.txt','index.html'])
 const html=await readFile(join(dest,'index.html'),'utf8')
 assert.equal(await readFile(join(dest,'SHA256SUMS.txt'),'utf8'),sha256(html)+'  index.html\n')
 assert(!/待审样稿|excluded|do-not-copy|serviceWorker|localStorage|indexedDB|fetch\(|<img id=bad>|<script>throw/.test(html))
 assert.match(html,/虚构篇目 one/)
 assert.match(html,/connect-src 'none'/)
 await writeFile(join(dest,'unlisted'),'artifact')
 await assert.rejects(issueEdition(output,prepared,raw,registry),/未登记/)
 prepared.entries[0].text='changed'
 await assert.rejects(issueEdition(output,prepared,raw,registry),/改变/)
})
test('当前待审样稿独立标明状态，不读写既有凭据，当前项目的空登记不能发版',async t=>{
 const report=await reviewSnapshot()
 const prepared=await prepareEdition(report,['qi'],'test')
 const dir=await mkdtemp(join(tmpdir(),'edition-review-'))
 t.after(()=>rm(dir,{force:true,recursive:true}))
 await writeFile(join(dir,'decisions.json'),'do-not-change')
 await writeCandidate(dir,prepared)
 await writeCandidate(dir,prepared)
 assert.equal(await readFile(join(dir,'decisions.json'),'utf8'),'do-not-change')
 const html=await readFile(join(dir,'review.html'),'utf8')
 assert.match(html,/待审样稿/)
 assert.doesNotMatch(html,/do-not-change|午间困意|七天观察|graph\/R01|全屏漫游|\.bin\b/)
 const noKeys=spawnSync(process.execPath,['tools/edition.mjs','build'],{encoding:'utf8'})
 assert.equal(noKeys.status,1)
 assert.match(noKeys.stderr,/没有选择专题/)
 const rejected=spawnSync(process.execPath,['tools/edition.mjs','build','card/spread'],{encoding:'utf8'})
 assert.equal(rejected.status,1)
 assert.match(rejected.stderr,/源内容尚未通过|尚未提交|尚未登记/)
})
