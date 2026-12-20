import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {reviewSnapshot,contentDigest} from './review-snapshot.mjs'
import {auditRecord,authorize} from './edition-approval.mjs'
import {prepareEdition,writeCandidate,issueEdition} from './edition-release.mjs'
import {modelChoices} from './edition-models.mjs'
import {choices} from './edition-content.mjs'
import pkg from '../package.json' with {type:'json'}

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
async function run(mode,...selection){
 if(!['review','check','build'].includes(mode))throw Error('请选择 review、check 或 build')
 if(!selection.length){
   if(mode!=='review')throw Error('没有选择专题，不生成空读本')
   console.log('可选专题',[...choices.keys(),...modelChoices.keys()].join(' · '),'\n用法 npm run review:edition -- qi')
   return
 }
 const report=await reviewSnapshot()
 const prepared=await prepareEdition(report,selection,pkg.version)
 const {plan}=prepared
 const dir=join('.work','editions',plan.edition)
 if(await contentDigest()!==plan.digest)throw Error('构建期间内容发生变化，请重试')
 console.log('读本摘要',plan.edition)
 console.log('选入',plan.keys.length,'页，逐项复核共',plan.subjects.length,'项，含依赖')
 if(mode==='review'){
   await writeCandidate(dir,prepared)
   console.log('内部复核样稿',join(dir,'review.html'))
   console.log('逐项核对 scope.json。按实际复核结果将 blank.json 另存为 decisions.json。')
   for(const s of plan.subjects)if(!s.contentReady)console.log('源内容尚未通过',s.key)
   return
 }
 let raw
 try{raw=await readFile(join(dir,'decisions.json'),'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 const {recordHash,issues}=auditRecord(plan,raw)
 if(issues.length)throw Error(issues.join('。'))
 console.log('凭据文件摘要',recordHash)
 const registry=JSON.parse(await readFile('docs/edition-approvals.json','utf8'))
 if(mode==='check'){
   authorize(plan,raw,registry)
   console.log('登记与文件核对通过。没有生成发行文件。')
   return
 }
 const out=await issueEdition('release/editions',prepared,raw,registry)
 console.log('离线读本',join(out,'index.html'))
}
try{await run(...process.argv.slice(2))}
catch(e){
 console.error('未生成独立发行版。'+(e instanceof SyntaxError?'请检查登记表的 JSON 格式。':e.message))
 process.exitCode=1
}
