// Keep one disposable browser profile, origin and service worker scope.
// Rebuild the actual intervening releases. Do not synthesize old storage.
import {chromium} from './chrome.mjs'
import {execFileSync} from 'node:child_process'
import {extractVersion} from './extractVersion.mjs'
import {once} from 'node:events'
import {mkdir,mkdtemp,readFile,writeFile,rm,symlink,copyFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {serve} from '../tools/pwa-server.mjs'
import {writeWorker} from '../tools/web-assets.mjs'
import {receivers} from './compatCatalog.mjs'
import {draftKey} from '../src/workArchive.js'
import {courseKey} from '../src/coursePlaces.js'
import {verseKey} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'
import pkg from '../package.json' with {type:'json'}

const output=resolve('.work/next/reading-upgrade')
await mkdir(output,{recursive:true})
const staging=await mkdtemp(resolve('.work','reading-upgrade-'))
const git=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim()
const summary={steps:[],errors:[],outside:[],method:'One temporary Chrome profile, local loopback, offline after each update. All records are synthetic.'}
let browser,server,port=0
async function build(version){
 const [,commit]=receivers.find(r=>r[0]===version)
 const cwd=join(staging,commit)
 await mkdir(cwd)
 await extractVersion(git,commit,cwd,['src','data','tools','docs','examples','desktop','package.json','THIRD_PARTY_NOTICES.md'])
 await symlink(resolve('node_modules'),join(cwd,'node_modules'),process.platform==='win32'?'junction':'dir')
 const opts={cwd,env:{...process.env,GUANLUO_MOCK_ONLY:'1'},stdio:'inherit'}
 execFileSync(process.execPath,['tools/build.mjs','--web'],opts)
 execFileSync(process.execPath,['tools/pwa.mjs'],opts)
 return {dir:join(cwd,'release/pwa'),version,commit}
}
async function start(dir){
 server=serve(pathToFileURL(dir+'/'),port)
 await once(server,'listening')
 port=server.address().port
}
async function stop(){
 if(!server)return
 const closed=once(server,'close')
 server.close()
 server.closeAllConnections()
 await closed
 server=null
}
const json=async path=>JSON.parse(await readFile(path,'utf8'))
try{
 const series=[]
 for(const v of ['4.12.0','4.12.1','4.13.0','4.14.0','4.14.1','4.15.0','4.16.0','4.16.1','4.17.0','4.18.0','4.18.1','4.19.0'])series.push(await build(v+'-preview.1'))
 const dir=resolve('release/pwa')
 series.push({dir,version:pkg.version})
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:390,height:735},hasTouch:true,isMobile:true,locale:'zh-CN'})
 const page=await context.newPage()
 const tap=s=>page.tap(s)
 const shot=n=>page.screenshot({path:join(output,n+'.png'),scale:'css'})
 const raw=k=>page.evaluate(key=>localStorage.getItem(key),k)
 const finish=async id=>{
   await page.waitForFunction(id=>document.querySelector('meta[name=guanluo-build]')?.content===id,id,{timeout:60000})
   await page.waitForSelector('#loading',{state:'hidden'})
   await page.waitForSelector('#openVerses',{state:'visible'})
 }
 const offline=async id=>{
   await context.setOffline(true)
   await stop()
   const response=await page.reload()
   assert(response.fromServiceWorker())
   await finish(id)
   assert.equal(await page.evaluate(()=>navigator.onLine),false)
 }
 const save=async title=>{
   await page.fill('#workTitle',title)
   await tap('#workSave')
   await page.waitForFunction(()=>document.getElementById('workStatus')?.innerText.includes('已保存'))
   const text=await raw(draftKey)
   assert.equal(JSON.parse(text).title,title)
   return text
 }
 let draft=null,places=null,course=null
 page.on('pageerror',e=>summary.errors.push(e.message))
 page.on('crash',()=>summary.errors.push('crash'))
 context.on('request',r=>{
   if(/^https?:/.test(r.url())&&new URL(r.url()).origin!=='http://127.0.0.1:'+port)summary.outside.push(new URL(r.url()).origin)
 })
 for(const [i,step] of series.entries()){
   const info=await json(join(step.dir,'review-progress.json'))
   assert.equal(info.version,step.version)
   const id=info.build
   await start(step.dir)
   if(!i){
     await page.goto('http://127.0.0.1:'+port+'/')
     await finish(id)
     await tap('#installAtlas')
     await page.waitForFunction(()=>document.getElementById('cacheState').textContent.includes('离线就绪'))
     await tap('#closeInstall')
   }else{
     await context.setOffline(false)
     await finish(id)
   }
   await page.waitForFunction(()=>!!document.getElementById('cacheState')?.dataset.readyAfter)
   await offline(id)
   assert.equal(await raw(draftKey),draft)
   assert.equal(await raw(verseKey),places)
   assert.equal(await raw(courseKey),course)
   await tap('#openCreator')
   if(!i)draft=await save('腕后旧稿')
   else{
     await tap('#workLoad')
     assert.equal(await page.inputValue('#workTitle'),JSON.parse(draft).title)
     if(i===1)draft=await save('腕后修订稿')
   }
   await tap('#close')
   if(i===2){
     await tap('#openVerses')
     for(const n of [1,0]){
       await page.selectOption('#verseSet',String(n))
       await tap('[data-verse-mode='+(n?'diagram':'source')+']')
       await tap('#verseMark')
     }
     places=await raw(verseKey)
     assert.deepEqual(JSON.parse(places).map(r=>[r.pair,r.mode]),[[pairIds[0],'source'],[pairIds[1],'diagram']])
     await shot('bookmarks')
     await tap('#close')
   }
   if(i>=3){
     await tap('#openVerses')
     assert.equal(await page.inputValue('#verseSet'),'0')
     assert.equal(await page.locator('#verseCards .witness[open]').count(),2)
     await tap('[data-bridge=R]')
     await page.waitForSelector('#courseRoom #atlas')
     await page.selectOption('#courseSelect','3')
     assert.equal(await page.innerText('#courseTime'),'表里关系')
     if(step.version.startsWith('4.15.')){
       await tap('#courseRefs summary')
       await tap('#courseKeep')
       await page.locator('#courseSaved').filter({hasText:/已保存/}).waitFor()
       course=await raw(courseKey)
       const [mark]=JSON.parse(course)
       assert.deepEqual([mark.side,mark.step,mark.refs,mark.anchor],['R',3,true,'graph/G31'])
     }
     await tap('#courseExit')
     assert.equal(await page.locator('#verseCards .witness[open]').count(),2)
     assert.equal(await page.innerText('#verseResult'),'')
     await shot('returned-'+i)
     await tap('#close')
   }
   assert.equal(await raw(draftKey),draft)
   assert.equal(await raw(verseKey),places)
   assert.equal(await raw(courseKey),course)
   if(i===series.length-1){
     assert(course)
     await tap('#resumeCourse')
     assert.equal(await page.inputValue('#courseSelect'),'3')
     assert.match(await page.innerText('.lessonTop small'),/右腕.*正读/)
     assert.match(await page.innerText('#courseRefs'),/G31/)
     await shot('resume-wrist')
     await tap('#courseExit')
   }
   summary.steps.push({version:info.version,commit:step.commit,build:id,draft:JSON.parse(draft).title,bookmarks:JSON.parse(places)?.length||0,lessons:JSON.parse(course)?.length||0,offline:true})
   console.log('重启离线页',info.version,id)
 }

 // Simulate only a cache revision of the current app. Keep its version
 // and all model files unchanged. Switch while a title is being edited.
 const next=join(staging,'cache')+'/'
 await mkdir(next)
 const files=['index.html','review-progress.json','app.webmanifest','icon-192.png','icon-512.png']
 for(const file of files)await copyFile(join(dir,file),next+file)
 await writeFile(next+'index.html',(await readFile(next+'index.html','utf8')).replace('</head>','<meta name="cache-test" content="new"></head>'))
 await writeWorker(next,files)
 const closedEditor=await context.newPage(),reader=await context.newPage()
 for(const other of [closedEditor,reader]){
   other.on('pageerror',e=>summary.errors.push(e.message))
   assert((await other.goto(page.url())).fromServiceWorker())
   await other.waitForSelector('#loading',{state:'hidden'})
   await other.waitForSelector('#openCreator')
   await other.tap('#openCreator')
   await other.tap('#workLoad')
   if(other===closedEditor)await other.fill('#workTitle','暂时收起的讲解')
   await other.tap('#close')
 }
 await tap('#openCreator')
 await tap('#workLoad')
 const unsaved='更新时正在修改的腕后稿'
 await page.fill('#workTitle',unsaved)
 await start(next)
 await context.setOffline(false)
 await page.waitForFunction(()=>document.getElementById('refreshStatus')?.textContent.includes('新版已就绪'))
 await page.locator('#workTitle').blur()
 await page.waitForFunction(()=>document.querySelector('meta[name=cache-test]')||document.getElementById('workUpdate')?.textContent)
 assert(!await page.locator('meta[name=cache-test]').count(),'更新时失焦导致本次编辑被刷新')
 assert.equal(await page.inputValue('#workTitle'),unsaved)
 await reader.waitForSelector('meta[name=cache-test]',{state:'attached'})
 await closedEditor.waitForFunction(()=>document.getElementById('refreshStatus')?.textContent.includes('先保存'))
 await closedEditor.tap('#openCreator')
 assert.equal(await closedEditor.inputValue('#workTitle'),'暂时收起的讲解')
 assert.match(await closedEditor.innerText('#workUpdate'),/请先保存/)
 await closedEditor.close()
 await reader.close()
 assert.equal(await raw(draftKey),draft)
 await shot('deferred')
 const notice=page.locator('#workUpdate')
 await notice.scrollIntoViewIfNeeded()
 assert.match(await notice.innerText(),/请先保存/)
 await shot('before-save')
 draft=await save(unsaved)
 await offline(summary.steps.at(-1).build)
 assert.equal(await page.getAttribute('meta[name=cache-test]','content'),'new')
 assert.equal(await raw(draftKey),draft)
 assert.equal(await raw(verseKey),places)
 assert.equal(await raw(courseKey),course)
 await tap('#openCreator')
 await tap('#workLoad')
 assert.equal(await page.inputValue('#workTitle'),unsaved)
 summary.deferred={cacheOnly:true,savedAfterBlur:true,reopened:true,closedEditorKept:true,cleanTabUpdated:true}
 assert.deepEqual(summary.errors,[])
 assert.deepEqual(summary.outside,[])
 summary.passed=true
 console.log('连续升级、断网续读与编辑中更新通过')
}finally{
 await browser?.close()
 await stop()
 await writeFile(join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n')
 await rm(staging,{recursive:true,force:true})
}
