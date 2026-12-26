// Build just the pinned pre-fix PWA. Never load a user profile or a live site.
import {chromium} from './chrome.mjs'
import {once} from 'node:events'
import {execFileSync} from 'node:child_process'
import {extractVersion} from './extractVersion.mjs'
import {readFile,writeFile,mkdir,readdir,copyFile,mkdtemp,symlink,rm} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {receivers} from './compatCatalog.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {worksKey,draftKey} from '../src/workArchive.js'
import {viewDeckKey} from '../src/viewDeck.js'
import pkg from '../package.json' with {type:'json'}

const version='4.10.0-preview.1'
const [,commit]=receivers.find(([v])=>v===version)
const dir=resolve('.work/next/work-upgrade')
await mkdir(dir,{recursive:true})
const old=await mkdtemp(resolve('.work','upgrade-'))
try{
 const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim()
 await extractVersion(root,commit,old,['src','data','tools','docs','examples','desktop/icon.png','package.json'])
 await symlink(resolve('node_modules'),join(old,'node_modules'),process.platform==='win32'?'junction':'dir')
 const options={cwd:old,env:{...process.env,GUANLUO_MOCK_ONLY:'1'},stdio:'inherit'}
 execFileSync(process.execPath,['tools/build.mjs','--web'],options)
 execFileSync(process.execPath,['tools/pwa.mjs'],options)
 await check()
}finally{
 await rm(old,{recursive:true,force:true})
}

async function check(){
 const start=resolve(old,'release/pwa'),end=resolve('release/pwa')
 const link=(...names)=>pathToFileURL(resolve(...names)).href
 const json=async file=>JSON.parse(await readFile(file))
 const digest=data=>createHash('sha256').update(data).digest('hex')
 const oldMeta=await json(start+'/review-progress.json'),current=await json(end+'/review-progress.json')
 assert.equal(oldMeta.version,version)
 assert.equal(current.version,pkg.version)
 assert.notEqual(current.build,oldMeta.build)
 const partial=await mkdtemp(resolve(old,'delayed-'))
 const oldFiles=await readdir(start),newFiles=await readdir(end)
 const missing=newFiles.find(f=>f.startsWith('mesh-field-'))
 const added=newFiles.filter(f=>!oldFiles.includes(f)&&f.startsWith('mesh-')).sort()
 assert(added.includes(missing))
 for(const f of newFiles)if(f!==missing)await copyFile(end+'/'+f,partial+'/'+f)
 const {candidates}=await import(link(old,'tools/field-candidates.mjs'))
 const {checkedDeck}=await import(link(old,'src/viewDeck.js'))
 const signs=[worksKey,draftKey,viewDeckKey,'guanluo.library.v1.visits']
 const result={commit,from:oldMeta.build,to:current.build,started:Date.now(),
  method:'Local 390 × 735 touch emulation. Real service worker and storage. Synthetic works only. No participants.',
  events:[],active:[],network:[],errors:[],wanted:added,unavailable:missing}
 let server,context,p,origin,expected
 async function stop(){
  if(!server)return
  const done=once(server,'close')
  server.close()
  server.closeAllConnections()
  await done
  server=null
 }
 async function local(root,label){
  server=serve(pathToFileURL(root+'/'),origin?Number(new URL(origin).port):0)
  await once(server,'listening')
  origin='http://127.0.0.1:'+server.address().port+'/'
  server.on('request',(r,res)=>{
    const f=r.url.slice(1).split('?')[0]
    if(f.startsWith('mesh-')||f==='sw.js')res.on('finish',()=>result.active.push({label,f,code:res.statusCode}))
  })
 }
 const blank={rows:[],draft:null,decks:[],library:null}
 const inventory=async()=>p.evaluate(keys=>{
  const [rows,draft,decks,library]=keys.map(k=>JSON.parse(localStorage.getItem(k)))
  return {rows:rows||[],draft,decks:decks||[],library}
 },signs)
 const state=async(label,what)=>{
  const got=await inventory()
  assert.deepEqual(got,what)
  const event={label,when:Date.now(),id:await build(),
    rows:got.rows.length,draft:Number(!!got.draft),decks:got.decks.length,saved:got.library?.saved.length||0,
    offline:await p.evaluate(()=>!navigator.onLine),sha:digest(JSON.stringify([got.rows,got.draft,got.decks]))}
  result.events.push(event)
  console.log(label,event.id,event.rows,event.draft,event.decks,event.saved,event.offline)
 }
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']})
 const open=async(offline=false)=>{
  if(context)await context.close()
  context=await browser.newContext({viewport:{width:390,height:735},locale:'zh-CN',isMobile:true,hasTouch:true,offline})
  context.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))result.network.push(new URL(r.url()).origin)})
  p=await context.newPage()
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>result.errors.push(e.message))
  p.on('crash',()=>result.errors.push('crash'))
 }
 const snap=slug=>p.screenshot({path:dir+'/'+slug+'.png',scale:'css'})
 const build=()=>p.getAttribute('meta[name=guanluo-build]','content')
 const tap=sel=>p.tap(sel)
 const finish=async(id)=>{
  await p.waitForFunction(id=>document.querySelector('meta[name=guanluo-build]')?.content===id,id,{timeout:60000})
  await p.waitForSelector('#loading',{state:'hidden'})
  await p.waitForSelector('#beginWalk',{state:'attached'})
  assert.equal(await build(),id)
 }
 const cached=async(id)=>{
  await context.setOffline(true)
  await stop()
  const response=await p.reload({timeout:55000})
  assert(response.fromServiceWorker())
  await finish(id)
 }
 const data=value=>({name:'example.json',mimeType:'application/json',buffer:Buffer.isBuffer(value)?value:Buffer.from(JSON.stringify(value))})
 const upload=async(value,ok=true)=>{
  const prompt=p.waitForEvent('dialog')
  const request=p.setInputFiles('#workShelf input[type=file]',data(value))
  const dialog=await prompt
  const message=dialog.message()
  if(ok)await dialog.accept()
  else await dialog.dismiss()
  await request
  if(ok)await p.waitForSelector('#workShelf button:has-text("撤回本次导入")')
  return message
 }
 async function shelf(){
  if(await p.isVisible('#openCreator'))await tap('#openCreator')
  else{await tap('#journeys');await tap('[data-journey=create]')}
  await tap('#workShelf summary')
 }
 const backup='#workShelf button:has-text("导出作品备份")'
 const status='#workShelf [role=status]'
 const read=async()=>{
  const download=p.waitForEvent('download')
  await tap(backup)
  const bytes=await readFile(await (await download).path())
  assert(bytes.length<=1048576)
  assert.deepEqual(JSON.parse(bytes),{format:'guanluo-library/2',rows:expected.rows,draft:expected.draft,decks:expected.decks})
  return bytes
 }
 const center=async()=>{await p.locator('#workShelf summary').evaluate(n=>n.scrollIntoView({block:'center'}));await p.waitForTimeout(280)}
 try{
  // Create the inventory only through the old user interface.
  await local(start,'original')
  await open()
  await p.goto(origin)
  await finish(result.from)
  await tap('#installAtlas')
  await p.waitForFunction(()=>document.getElementById('cacheState').textContent.includes('离线就绪'))
  await tap('#closeInstall')
  await p.evaluate(()=>location.hash='#scene/1/study/wrist/R/54/1')
  await p.waitForSelector('#studyLabel')
  assert.match(await p.innerText('#headline'),/右正中神经/)
  await tap('#saved');await tap('#saveVisit');await tap('#close')
  const library=(await inventory()).library
  assert.equal(library.saved.length,1)
  await p.goto(origin)
  await p.reload()
  await finish(result.from)
  if(await p.isVisible('#openCreator'))await tap('#openCreator')
  else{await tap('#journeys');await tap('[data-journey=create]')}
  await p.fill('#workTitle','V4.10 · 腕后读图测试稿')
  await tap('#workSave')
  const {draft}=await inventory()
  assert.equal(draft.title,'V4.10 · 腕后读图测试稿')
  const demo=(await json(old+'/data/addon-samples.json')).find(q=>q.kind==='story')
  const rows=Array.from({length:96},(_,i)=>({name:'旧版试用副本 '+(i+1),item:i%2?draft:demo}))
  await tap('#workShelf summary')
  assert.match(await upload({format:'guanluo-library/1',rows}),/96/)
  await tap(backup)
  assert.match(await p.innerText(status),/作品集最多 96/)
  await state('old-97',{rows,draft,library,decks:[]})
  await center()
  await snap('old-97')
  await tap('#openViews')
  const decks=[]
  for(let i=0;i<24;i++){
    const {hash,comparisons}=candidates.motion[Math.floor((i+.5)*candidates.motion.length/24)]
    const views=[hash,...comparisons.map(r=>r.hash)]
    if(i%2)views.reverse()
    const deck=checkedDeck({format:'guanluo-views/1',origin:hash,views})
    await p.setInputFiles('#deckFile',data(deck))
    await p.waitForFunction(()=>document.querySelector('#deckStatus').innerText.includes('已导入'))
    await tap('#deckSave')
    assert.match(await p.innerText('#deckStatus'),/已另存/)
    decks.unshift(deck)
  }
  assert.equal(new Set(decks.map(d=>d.origin)).size,24)
  expected={rows,draft,library,decks}
  await state('old-full',expected)
  await snap('old-decks')
  await tap('#close')
  await cached(result.from)
  await state('old-offline',expected)
  await shelf()
  await tap(backup)
  result.oldMessage=await p.innerText(status)
  assert.match(result.oldMessage,/作品集最多 96/)
  await center()
  await snap('old-121')
  await tap('#close')
  // Interrupt the upgrade. The old version must still work with the server stopped.
  await local(partial,'interrupted')
  await context.setOffline(false)
  await p.waitForFunction(()=>document.querySelector('#refreshStatus').textContent.includes('未完成'),null,{timeout:45000})
  result.fallback=await p.textContent('#refreshStatus')
  assert.equal(await build(),result.from)
  await state('incomplete-update',expected)
  await tap('#installAtlas')
  await snap('deferred')
  await tap('#closeInstall')
  await cached(result.from)
  await state('old-recovered',expected)
  // Allow the worker to apply the complete update, then export without a network.
  await local(end,'retry')
  await context.setOffline(false)
  await finish(result.to)
  await p.waitForFunction(()=>!!document.querySelector('#cacheState')?.dataset.readyAfter,null,{timeout:50000})
  await state('updated',expected)
  await cached(result.to)
  await state('new-offline',expected)
  await shelf()
  const file=await read()
  result.bytes=file.length
  result.exported=digest(file)
  await center()
  await snap('new-121')
  // The recipient must see the original works but never the sender's favourites.
  const restored={...expected,library:null}
  await open(true)
  await p.goto(link('dist/index.html'))
  await finish(result.to)
  await state('empty',blank)
  await shelf()
  const message=await upload(file,false)
  assert.match(message,/96.+24.+1.+96\/96/)
  result.preview=message
  await state('cancelled',blank)
  assert.equal(await upload(file),message)
  await state('restored',restored)
  await center()
  await snap('recovered')
  await tap('#workShelf button:has-text("撤回本次导入")')
  await p.locator('#workShelf [role=status]').filter({hasText:'已撤回导入'}).waitFor()
  await state('undo',blank)
  assert.equal(await upload(file),message)
  await p.reload()
  await finish(result.to)
  await state('reload',restored)
  await shelf()
  const twice=await read()
  assert(file.equals(twice))
  result.reexported=digest(twice)
  const firstDeck='#workShelf article:nth-of-type('+(rows.length+2)+')'
  await tap(firstDeck+' button:has-text("打开")')
  await tap('#deckPlay')
  result.sequence=[]
  for(const [i,h] of decks[0].views.entries()){
     if(i)await tap('#compareNext')
     await p.waitForSelector('#compareBack')
     await tap('#shareScene')
     const actual=new URL(await p.inputValue('#sceneURL')).hash
     assert.equal(actual,h)
     result.sequence.push(actual)
     await tap('#closeShare')
  }
  await snap('replay')
  await state('replay',restored)
  assert.deepEqual(result.errors,[])
  assert.deepEqual(result.network,[])
  // The fixture omits a file (ENOENT), not a server-side read failure.
  const interrupted=result.active.findIndex(x=>x.label==='interrupted'&&x.f===missing&&x.code===404)
  assert.notEqual(interrupted,-1,'the missing model must return 404')
  assert(result.active.slice(interrupted+1).some(x=>x.label==='retry'&&x.f===missing&&x.code===200),
    'the retry must fetch the same model after it becomes available')
  const fetched=result.active.filter(x=>x.f.startsWith('mesh-')&&x.label!=='original')
  assert.deepEqual([...new Set(fetched.filter(x=>x.code===200).map(x=>x.f))].sort(),added)
  result.ok=true
  result.ended=Date.now()
  console.log('跨版本升级、故障恢复、满容量分类备份、原序回读通过',result.sequence,result.bytes)
 } catch(e){
  if(p&&!p.isClosed())await snap('problem').catch(()=>{})
  console.log('最近的本机更新请求',result.active.slice(-5))
  throw e
 } finally{
  try{await writeFile(dir+'/summary.json',JSON.stringify(result,null,2)+'\n')}
  finally{await browser.close();await stop()}
 }
}
