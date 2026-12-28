// Only the pinned project versions below are executed. No code from a
// remote destination, operator directory, named branch or user link is run.
import {execFileSync} from 'node:child_process'
import {extractVersion} from './extractVersion.mjs'
import {mkdir,mkdtemp,readFile,rm,symlink,writeFile} from 'node:fs/promises'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {chromium} from './chrome.mjs'
import {verseTarget,verseHash} from '../src/verseLink.js'
import {pairCount,versePair} from '../src/verseCatalog.js'
import {deckCatalogue,checkDeckReceiver} from './deckReceivers.mjs'
import {checkVerseReceiver} from './verseReceivers.mjs'
import {checkEndpoints} from './endpointReceiver.mjs'
import {checkTrialReceivers} from './trialReceivers.mjs'
import {buildInfo} from '../tools/build-info.mjs'
import {checkLevels} from './receiverLevels.mjs'
import {supports,catalogRows,examples,receivers as versions} from './compatCatalog.mjs'
import * as shots from '../src/shotOptions.js'
import * as links from '../src/shareLink.js'
import {shareTarget,receiverPolicy,recommendedChoice,publicReceiver} from '../src/shareTarget.js'
import {topics} from '../src/observationTopics.js'
import pkg from '../package.json' with {type:'json'}

import {pipeline,cacheKey,cachedPage,sampleVersions} from './receiver-cache.mjs'
import published from '../docs/published-preview.json' with {type:'json'}
const sample=process.argv[2]==='--sample'
if(process.argv.length>(sample?3:2))throw Error('仅支持 --sample')
const lock=await readFile('package-lock.json')
import {checkpoint,shared} from './resources.mjs'
const cacheDir=join(shared(),'receiver-cache')
const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim()
const output=resolve('.work/next')
await mkdir(output,{recursive:true})
const staging=await mkdtemp(resolve('.work','compat-'))
const file=(dir,path)=>pathToFileURL(join(dir,path)).href
const added=['study/wrist/R/54/1','study/wrist/R/34/2','study/pulmonary/L/25/0','image/qi'].map(key=>'#scene/1/'+key)
const frozen=['study/pulmonary/L/25/0~hold.inhale','study/cardiac/L/4/1~hold.eject','image/qi~hold.out'].map(key=>'#scene/1/'+key)
const motions=['qi.out','pulmonary.25.inhale','cardiac.4.eject'].map(id=>'#scene/1/shot/frame/'+id+'/auto/500')
const feet=['study/ankle/R/1/1','shot/detail/ankle.0/R/500'].map(key=>'#scene/1/'+key)
const chains=['#scene/1/shot/chain/G31/auto/500']
const isolated=['#scene/1/shot/frame/cardiac.4.eject.solo/auto/500','#scene/1/shot/frame/pulmonary.25.inhale.solo/auto/500']
const wrists=['auto','R'].map(side=>'#scene/1/shot/fork/LU.hands/'+side+'/840')
const memberships=['G78/R','G429/M'].map(part=>'#scene/1/shot/belongs/'+part+'/500')
const checks=[...examples,...added,...frozen,...motions,...feet,...chains,...isolated,...wrists,...memberships]
const report={sender:buildInfo(await readFile('dist/index.html','utf8'),pkg.version),receivers:[],examples:[]}
const samples=catalogRows(shots,links)
const compatible=hash=>new URL(shareTarget(hash,receiverPolicy('','legacy')).url).hash
const exact=hash=>new URL(shareTarget(hash,receiverPolicy('','exact')).url).hash
// Use the closest option actually offered by the sender. Both scripts run
// against the historical receiver's parser and browser, never an emulation.
function receive(hash,version,exactAvailable){
 if(supports(version,'4.0')){
   // Use the same automatic choice as the share dialog, without consulting
   // the historical catalog to decide if a fallback is required.
   const choice=recommendedChoice([shareTarget(hash)],publicReceiver(links.publicAtlas,version))
   return new URL(shareTarget(hash,receiverPolicy('',choice)).url).hash
 }
 if(version.startsWith('3.3'))return compatible(hash)
 if(exactAvailable)return exact(hash)
 const atLeast=min=>supports(version,min)
 const hasHolds=atLeast('3.9')||version.startsWith('3.8.1')
 const full=shareTarget(hash)
 const choice=hasHolds&&full.hasV40?'v40':atLeast('3.8')&&full.frame?'v38':'legacy'
 return new URL(shareTarget(hash,receiverPolicy('',choice)).url).hash
}
async function rebuild([version,commit,count]){
 const dir=join(staging,version)
 await mkdir(dir)
 await extractVersion(root,commit,dir,['src','data','tools','docs','examples','package.json','THIRD_PARTY_NOTICES.md'])
 await symlink(resolve('node_modules'),join(dir,'node_modules'),process.platform==='win32'?'junction':'dir')
 const oldLinks=await import(file(dir,'src/shareLink.js')),oldShots=await import(file(dir,'src/shotOptions.js'))
 const old=catalogRows(oldShots,oldLinks)
 const reader=supports(version,'4.13')?await import(file(dir,'src/deckLink.js')):null
 let passages=0
 for(let index=0;index<pairCount;index++){
   if(reader)assert.equal(reader.readPublicInput(verseHash(index))?.index,index)
   for(const [n,mode] of ['first','second'].entries()){
     const token=new URL(verseTarget(index,mode)).hash
     const reading=oldLinks.parseScene(token)?.reading
     assert.equal(reading?.key,versePair(index,'zh-CN').lines[n].reading.key,version+' '+token)
     passages++
   }
 }
 const importer=supports(version,'4.8')?await import(file(dir,'src/viewDeck.js')):null
 const decks=deckCatalogue(version,oldLinks.parseScene,importer?.checkedDeck)
 assert.equal(old.length,count)
 const payload=new Set(old.map(s=>s.hash))
 for(const {hash,key} of old){
   const decoded=links.parseScene(hash)
   assert.equal(decoded?.kind,'shot',hash)
   assert.equal(shots.shotKey(decoded.steps[0]),key)
 }
 const counts={oldToNew:old.length,newToOld:0,complete:0,fallback:0}
 for(const {hash,entry} of samples){
   const token=receive(hash,version,payload.has(hash))
   if(supports(version,'4.0'))assert.equal(token===hash,payload.has(hash),version+' '+hash)
   const parsed=oldLinks.parseScene(token)
   assert(parsed&&parsed.kind!=='home',hash+' → '+token)
   if(entry.side)assert.equal(parsed.steps?.[parsed.index]?.side??parsed.side??(parsed.kind==='show'?'L':undefined),entry.side,hash)
   if(token===hash)counts.complete++
   else counts.fallback++
   counts.newToOld++
 }
 assert.equal(counts.complete,count)
 for(const token of ['#scene/1/route/LU/LU7/R','#scene/1/show/lung-two-fingers/2/840/hands',
   ...topics.map(t=>'#scene/1/observe/'+t.id)]){
   assert(oldLinks.parseScene(version.startsWith('3.3')?compatible(token):exact(token)),token)
 }
 await mkdir(join(dir,'dist'),{recursive:true})
 const hit=await cachedPage({
   dir:cacheDir,key:cacheKey(commit,lock),version,
   target:join(dir,'dist/index.html'),disabled:!!process.env.CI||process.env.TEST_NO_CACHE==='1',
   rebuild:()=>execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,env:{...process.env,GUANLUO_MOCK_ONLY:'1'},stdio:'inherit'})
 })
 console.log(version,hit?'历史页面命中':'历史页面重建')
 const build=buildInfo(await readFile(join(dir,'dist/index.html'),'utf8'),version)
 report.receivers.push({...build,commit,...counts,decks,passages,verseGroups:reader?pairCount:0})
 console.log(version,counts)
 return {dir,build,parse:oldLinks.parseScene}
}

let browser
const errors=[]
async function check(receiver,hash,index,page){
 await checkpoint()
 const {dir,build,parse}=receiver
 const atLeast=min=>supports(build.version,min)
 const hasHolds=atLeast('3.9')||build.version.startsWith('3.8.1')
 const allowed=memberships.includes(hash)?atLeast('4.2'):isolated.includes(hash)||wrists.includes(hash)?atLeast('4.1'):feet.includes(hash)||chains.includes(hash)?atLeast('4.0'):
   motions.includes(hash)?atLeast('3.9'):frozen.includes(hash)?hasHolds:added.includes(hash)?atLeast('3.8'):true
 const target=receive(hash,build.version,allowed)
 const scene=parse(target)
 assert(scene&&scene.kind!=='home',hash+' → '+target)

 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('外部请求 '+new URL(r.url()).origin)})
 try{
   await page.goto(file(dir,'dist/index.html')+target,{timeout:95000})
   await page.waitForSelector('#loading[hidden]',{state:'attached'})
   assert.equal(await page.getAttribute('[name=guanluo-build]','content'),build.id)
   if(scene.kind==='shot'){
     await page.waitForSelector('#projectSeek')
     assert((await page.innerText('#projectTitle')).includes(scene.label.replace(/^单镜 · /,'')))
     assert.equal(await page.inputValue('#projectSeek'),hash.split('/').at(-1))
     assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'false')
     assert.equal(await page.innerText('#projectPause'),'继续')
   }else if(scene.kind==='show'){
     assert(wrists.includes(hash)&&scene.extra.includes('hands'))
     await page.waitForSelector('#projectSeek')
     assert.match(await page.innerText('#projectTitle'),/腕后/)
     assert.equal(await page.inputValue('#projectSeek'),'840')
   }else if(scene.kind==='route'){
     await page.waitForSelector('#content .heroRow')
     assert.match(await page.textContent('#content .heroRow'),scene.side==='M'?/印堂/:/列缺/)
     if(scene.side!=='M')assert.match(await page.textContent('#content'),/右侧/)
   }else if(scene.kind==='parts'){
     assert.equal(scene.side,'R')
     assert.match(await page.innerText('#headline'),feet.includes(hash)?/足骨/:/手骨/)
     assert.match(await page.textContent('#changeSide'),/右侧/)
   }else if(scene.kind==='study'){
     const text=scene.id==='ankle'?'右跟骨':scene.id==='cardiac'?'二尖瓣':scene.id==='pulmonary'?scene.focus===25?'左肺上叶':'左肺估算轮廓':scene.focus===54?'右正中神经':'右拇短展肌'
     await page.waitForFunction(title=>document.querySelector('#headline')?.textContent===title,text)
     if(scene.family)assert.equal(await page.locator('[data-detail]').count(),3)
     assert.equal(await page.getAttribute('#studySolo','aria-pressed'),String(scene.solo))
   }else if(scene.kind==='lesson'){
     assert.equal(scene.id,'spread')
     assert.match(await page.textContent('#content'),/宣发/)
   }else if(scene.kind==='image'){
     await page.waitForSelector('#symbolBar')
     assert.match(await page.innerText('#symbolText'),/升|降|出|入/)
   }else{
     assert.equal(scene.kind,'net')
     await page.waitForSelector('#netSurface')
     if(chains.includes(hash))assert(await page.locator('[data-relation=G31]').count())
     else assert.match(await page.textContent('#netDetail'),/G31/)
   }
   if(hasHolds&&(frozen.includes(hash)||isolated.includes(hash)&&scene.kind==='study')){
     if(isolated.includes(hash))assert(scene.solo)
     assert(scene.frame)
     const [selector,word]=({inhale:['#airPhase','吸气末'],eject:['#valvePhase','射血'],out:['#symbolText','出 ·']})[scene.frame]
     await page.waitForFunction(([sel,value])=>document.querySelector(sel).innerText.startsWith(value),[selector,word])
   }
   assert(!/链接无效|版本不兼容/.test(await page.textContent('#toast')))
   if([0,4,8,10,11].includes(index))await page.screenshot({path:join(output,'receiver-'+build.id+'-'+index+'.png')})
   report.examples.push({version:build.version,hash,target,kind:scene.kind,label:scene.label})
 }catch(error){console.error(build,target,error.message);throw error}

}
try{
 // Finish a complete receiver before extracting the next checkout. Only
 // the 4.0 baseline and current sender are needed for the endpoint pairs.
 const specs=sample?sampleVersions(versions,published.version):versions
 const total=specs.length+1
 let v40
 report.verses=[]
 report.decks=[]
 report.levels=[]
 for(let i=0;i<total;i++){
   await checkpoint()
   const historical=i<specs.length
   const receiver=historical?await rebuild(specs[i]):{dir:resolve('.'),parse:links.parseScene,build:report.sender}
   const {dir,build}=receiver
   const url=file(dir,'dist/index.html')
   // A version now runs all four suites in the same browser. Rotate every
   // two receivers to keep the WebGL workload per process bounded.
   if(i%2===0){
     await browser?.close()
     browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio','--disable-background-networking']})
   }
   await pipeline(checks,()=>browser.newPage({offline:true,viewport:{width:390,height:664},hasTouch:true,isMobile:true}),(page,hash,index)=>check(receiver,hash,index,page))
   console.log(build.version,'浏览器离线重开',checks.length,'/',checks.length)
   await checkpoint()
   const verse=await checkVerseReceiver(browser,url,build.version)
   report.verses.push(verse)
   console.log('原典接收',verse.version,verse.via,verse.passages.length,verse.pairs.length)
   await checkpoint()
   const deck=await checkDeckReceiver(browser,url,build.version)
   report.decks.push(deck)
   console.log('对照接收',deck.version,deck.via,deck.opened.length)
   await checkpoint()
   if(supports(build.version,'4.0')){
     const rows=await checkLevels(browser,url,build.version)
     report.levels.push(...rows)
     console.log('接收版本能力',build.version,rows.length)
   }
   if(build.version==='4.0.0-preview.1')v40=receiver
   else if(historical){
     // Only the scratch directory created for this pinned version.
     assert.equal(dirname(dir),staging)
     await rm(dir,{recursive:true,force:true})
   }
 }
 assert(v40,'缺少旧端点对照版本')
 assert.deepEqual(report.receivers.map(r=>r.version),specs.map(r=>r[0]))
 const expected=[...specs.map(r=>r[0]),report.sender.version]
 for(const rows of [report.verses,report.decks])assert.deepEqual(rows.map(row=>row.version),expected)
 for(const version of expected.filter(v=>supports(v,'4.0')))assert(report.levels.some(row=>row.version===version),version)
 assert(report.levels.some(row=>row.version===report.sender.version),'本版接收能力未实际核对')
 report.endpoints=await checkEndpoints(browser,file(resolve('.'),'dist/index.html'),file(v40.dir,'dist/index.html'))
 assert.equal(report.endpoints.length,32)
 report.trialEndpoints=await checkTrialReceivers(browser,file(resolve('.'),'dist/index.html'),file(v40.dir,'dist/index.html'))
 assert.equal(report.trialEndpoints.length,40)
 assert.deepEqual(errors,[])
 assert.equal(report.examples.length,total*checks.length)
 await writeFile(join(output,sample?'compatibility-sample.json':'compatibility.json'),JSON.stringify(report,null,2)+'\n')
}finally{
 await browser?.close()
 await rm(staging,{recursive:true,force:true})
}
