// Test a packaged application, keeping real user data out of the test.
import {_electron} from 'playwright'
import assert from 'node:assert/strict'
import {resolve,join} from 'node:path'
import {mkdir,mkdtemp,stat,readFile,writeFile,realpath} from 'node:fs/promises'
import {createServer} from 'node:net'
import {setTimeout as delay} from 'node:timers/promises'

const [exe,operation='roundtrip']=process.argv.slice(2)
assert(exe&&['roundtrip','before','after'].includes(operation),
 'Usage: node desktop/test-profile.mjs <application executable> [before|after|roundtrip]')
await mkdir('.work',{recursive:true})
const marker=resolve('.work','profile-'+process.platform+'-'+process.arch+'.txt')
const gguf=process.env.GUANLUO_TEST_GGUF
const port=4188,origin='http://127.0.0.1:'+port
const profile=operation==='after'?(await readFile(marker,'utf8')).trim():await mkdtemp(resolve('.work','test-user-'))
assert(profile.startsWith(resolve('.work','test-user-')))
assert.match(profile.slice(-6),/^[a-z0-9]{6}$/i)
const expectPath=await realpath(profile)
async function portFree(){
 for(let i=0;i<50;i++){
   const held=await new Promise((ok,reject)=>{
     const server=createServer()
     server.once('error',e=>e.code==='EADDRINUSE'?ok(true):reject(e))
     server.listen(port,'127.0.0.1',()=>server.close(()=>ok(false)))
   })
   if(!held)return
   await delay(100)
 }
 throw Error('Port 4188 already in use or a service was left behind')
}
// Exercise the real packaged menu in the test profile. Model the native
// dialog responses here so a run never opens a file chooser or a release URL.
async function checkMaintenance(app,version,build){
 const dest=join(await mkdtemp(join(profile,'diagnostic-')),'test.json')
 const outcome=await app.evaluate(async({Menu,dialog,shell},dest)=>{
   const saved={message:dialog.showMessageBox,save:dialog.showSaveDialog,external:shell.openExternal,fetch:globalThis.fetch}
   const item=id=>Menu.getApplicationMenu().getMenuItemById('guanluo-'+id)
   const previews=[]
   let writes=0,requests=0,opens=0,canceled=false,asked=false
   const tick=async condition=>{
     for(let i=0;i<200;i++){
       await new Promise(resolve=>setTimeout(resolve,10))
       if(condition())return
     }
     throw Error('Packaged menu callback did not complete')
   }
   try{
     globalThis.fetch=async()=>{requests++;throw Error('Unexpected request')}
     shell.openExternal=async()=>{opens++}
     dialog.showSaveDialog=async()=>{writes++;return {canceled:false,filePath:dest}}
     dialog.showMessageBox=async options=>{
       if(options.title==='观络 · 诊断预览'){
         previews.push(options.detail)
         return {response:previews.length===1?0:1}
       }
       if(options.message==='联网检查桌面更新？')canceled=true
       if(options.message==='允许启动时联网检查更新？'){asked=true;return {response:1}}
       return {response:0}
     }
     item('diagnostics').click()
     await tick(()=>previews.length===1)
     if(writes)throw Error('Unexpected file chooser after cancel')
     item('diagnostics').click()
     await tick(()=>writes===1)
     item('update').click()
     await tick(()=>canceled)
     item('auto').click()
     await tick(()=>asked&&item('auto').checked)
     item('auto').click()
     await tick(()=>!item('auto').checked)
     return {previews,writes,requests,opens}
   }finally{
     dialog.showMessageBox=saved.message
     dialog.showSaveDialog=saved.save
     shell.openExternal=saved.external
     globalThis.fetch=saved.fetch
   }
 },dest)
 assert.deepEqual([outcome.writes,outcome.requests,outcome.opens],[1,0,0])
 const exported=await readFile(dest,'utf8')
 assert.equal(exported,outcome.previews[1])
 const report=JSON.parse(exported)
 assert.deepEqual([report.version,report.build,report.service,report.lastError],[version,build,'ready','none'])
 assert(!exported.includes(profile))
 assert.deepEqual(JSON.parse(await readFile(join(profile,'guanluo-updates-v1.json'),'utf8')),{enabled:false,last:0})
 console.log('Packaged menu checked with simulated dialogs, no network or external navigation',build)
}
// Only seed apps that already have the observation feature. Older retained
// 3.0 test profiles can still be used to exercise the original upgrade path.
async function checkObservations(page,before){
 const flag=join(profile,'test-observations.txt')
 if(before){
   if(!await page.locator('#openWeek').count())return
 }else if(!await stat(flag).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e}))return
 const root=page.locator('#observation')
 const click=s=>root.locator(s).click()
 const note='虚构记录 · 升级验证'
 await page.click('#openWeek')
 if(before){
   await click('[data-do=start]')
   await click('[data-do=rate1]')
   await click('[data-do=map]')
   await root.locator('#tabs button').nth(3).click()
   await click('[data-follow="1"]')
   await click('#mine')
   await click('#add')
   await root.locator('#feeling').selectOption('紧绷')
   await root.locator('#note').fill(note)
   await click('[data-level="2"]')
   await click('[value=archive]')
   await root.locator('.log summary').waitFor()
   await writeFile(flag,'test fixture created')
 }else{
   assert.match(await root.locator('.days').innerText(),/有点困/)
   await click('[data-do=map]')
   await click('.log summary')
   assert((await root.locator('.log').innerText()).includes(note))
   if(await root.locator('#manageRings').count()){
     await click('#manageRings')
     assert.match(await root.locator('#counts').innerText(),/1 条自述、1 个关注、1 期七天观察/)
     assert.equal(await root.locator('#includeNotes').isChecked(),false)
     await click('#done')
   }
   console.log('Observation, local note, follow and check-in restored')
 }
 await page.reload()
 await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:90000})
 await page.waitForSelector('#pins button')
}
async function check(before){
 await portFree()
 const args=['--stage-check','--mute-audio','--user-data-dir='+profile]
 // Only the disposable VMs need an explicit renderer. Never modify an
 // installed application's defaults or turn off its renderer sandbox.
 if(process.env.GITHUB_ACTIONS==='true'&&process.platform==='linux'){
   args.push('--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader')
 }
 const env={...process.env}
 for(const key of Object.keys(env))if(/^(DEEPSEEK_|GUANLUO_)/.test(key))delete env[key]
 const app=await _electron.launch({executablePath:resolve(exe),args,env,timeout:120000})
 try{
   // Keep logs limited to diagnostics emitted by the disposable test instance.
   app.process().stderr?.on('data',chunk=>{
     for(const line of chunk.toString().split('\n')){
       if(/本机生成暂不可用|node-llama-cpp|ggml_|llama_|Metal device|^Error:/.test(line))console.log(line.slice(0,240))
     }
   })
   const actual=await app.evaluate(({app})=>app.getPath('userData'))
   assert.equal(await realpath(actual),expectPath,'Refusing to write outside test profile')
   // Intel Electron on an ARM Mac can need over 100s to compile the first
   // WebGL scene. Only allow extra startup time for that translated process.
   const translated=process.platform==='darwin'&&process.arch==='arm64'&&
     await app.evaluate(()=>process.arch==='x64')
   const startup=translated?300000:60000
   const started=Date.now()
   const page=await app.firstWindow({timeout:translated?startup:90000})
   page.setDefaultTimeout(60000)
   await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:startup})
   await page.waitForSelector('#pins button')
   console.log('Scene ready',translated?'Rosetta':'native',Date.now()-started,'ms')
   assert.equal(page.url(),origin+'/')
   assert.equal(await page.evaluate(()=>typeof require),'undefined')
   const outside=await fetch(origin+'/',{signal:AbortSignal.timeout(3000)})
   assert.equal(outside.status,403)
   const click=s=>page.locator(s).click()
   await click('#models')
   if(await page.getAttribute('body','data-ai')==='deepseek'){
     assert(!gguf,'A GGUF activation test requires the mixed provider build')
     await page.waitForSelector('#dsKey')
     assert.equal(await page.inputValue('#dsKey'),'')
     assert.equal(await page.getAttribute('#dsKey','type'),'password')
     await page.waitForFunction(()=>document.querySelector('#dsState').textContent.includes('未配置'))
     assert.equal(await page.isVisible('#dsClear'),false)
     assert.equal(await page.getAttribute('#autoRead','aria-pressed'),'false')
     const version=await app.evaluate(({app})=>app.getVersion())
     if(!/^3\.[0-5]\./.test(version)){
       const controls=await app.evaluate(({Menu})=>{
         const menu=Menu.getApplicationMenu(),item=id=>menu?.getMenuItemById(id)
         return [!!item('guanluo-diagnostics'),!!item('guanluo-update'),item('guanluo-auto')?.checked]
       })
       assert.deepEqual(controls,[true,true,false])
       const build=await page.locator('meta[name=guanluo-build]').getAttribute('content')
       await checkMaintenance(app,version,build)
     }
     console.log('Desktop settings empty in isolated profile',version)
   }else{
     await page.waitForSelector(gguf&&!before?'[data-op=offline]':'[data-op=pick]')
     assert.equal(await realpath(resolve(await page.locator('#weightPath').innerText(),'../..')),expectPath)
     if(gguf&&before){
       await page.setInputFiles('#modelFile',resolve(gguf))
       await page.waitForSelector('[data-op=qwen]',{timeout:180000})
       assert.match(await page.innerText('#modelStatus'),/校验通过/)
       await click('[data-op=qwen]')
       await page.waitForFunction(()=>document.body.dataset.teacher==='qwen'||document.querySelector('#modelStatus')?.textContent.includes('无法'))
       if((await page.getAttribute('body','data-teacher'))!=='qwen')throw Error(await page.innerText('#modelStatus'))
       await page.waitForSelector('body[data-teacher=qwen] #loading[hidden]',{state:'attached',timeout:startup})
       await click('#models')
       await page.waitForSelector('[data-op=offline]')
       console.log('Verified local import and model activation in the installed app')
     }
     assert.match(await page.innerText('#activeModel'),gguf?/Qwen3/:/离线图谱/)
     if(gguf&&!before){
       // A first cold request may hit the normal generation deadline. Check its
       // fallback against the exact graph reading and require real generation
       // for the identical follow-up without changing the production timeout.
       const q='甘草归哪些经'
       const {reading,prepareLesson}=await import('../src/teacher.js')
       const expected=reading(prepareLesson(q,[]))
       let reply
       for(let attempt=1;attempt<=2;attempt++){
         const start=Date.now()
         reply=await page.evaluate(async q=>{
           const res=await fetch('/teach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,previous:[]})})
           if(!res.ok)throw Error('Teacher returned HTTP '+res.status)
           return res.json()
         },q)
         console.log('Inference attempt',attempt,reply.mode,Date.now()-start,'ms')
         assert.deepEqual(reply.ids,expected.ids)
         assert.deepEqual(reply.refs,expected.refs)
         assert(reply.refs.length>0)
         if(reply.mode==='generated')break
         assert.deepEqual(reply,expected)
       }
       assert.equal(reply.mode,'generated')
       console.log('Generation with references passed after reinstall')
       const camera=await page.evaluate(async()=>{
         const r=await fetch('/direct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:'看看心脏'})})
         return r.json()
       })
       assert.equal(camera.mode,'generated')
       assert([0,1].includes(camera.index))
       console.log('Qwen3 selected a validated heart camera',camera.index)
       await click('[data-op=offline]')
       await page.waitForSelector('body[data-teacher=offline] #loading[hidden]',{state:'attached',timeout:startup})
       await click('#models')
       page.once('dialog',d=>d.accept())
       await click('[data-op=delete]')
       await page.waitForFunction(()=>document.querySelector('#modelStatus')?.innerText.includes('尚未安装'))
       await assert.rejects(stat(join(profile,'models','teacher.gguf')),{code:'ENOENT'})
       console.log('Model unloaded and removed')
     }
   }
   await click('#close')
   await checkObservations(page,before)
   if(before){
     await click('#stories [data-story=lu]')
     await click('#star')
     assert.equal(await page.getAttribute('#star','aria-pressed'),'true')
     await click('#saved')
     await click('#saveVisit')
     assert.match(await page.innerText('#trailStatus'),/已保存/)
     await click('#close')
     await click('#teacherBtn')
     await click('#openLearning')
     await click('[data-tab=settings]')
     await page.selectOption('#pref-delay','8')
     await click('#closeLearning')
     await page.check('#silent')
     await page.selectOption('#lectureList','LU')
     await click('#lecturePlay')
     await page.waitForSelector('#lectureText')
     await click('#lectureNext')
     await page.waitForFunction(()=>JSON.parse(localStorage.getItem('guanluo.learning.v1'))?.courses.LU.index===1)
     await click('#saved')
     await page.waitForTimeout(500)
   }else{
     await click('#saved')
     assert.match(await page.innerText('#savedList'),/收藏的问题 · 1/)
     assert.match(await page.innerText('#savedList'),/肺经一路经过哪里/)
     assert.equal(await page.locator('[data-visit=saved]').count(),1)
     const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.learning.v1')))
     assert.equal(saved.courses.LU.index,1)
     assert.equal(saved.prefs.delay,'8')
   }
   console.log(before?'Desktop records written':'Desktop favorite, bookmark and preference restored')
 }finally{await app.close()}
 await portFree()
}
if(operation!=='after'){
 await check(true)
 if(operation==='before')await writeFile(marker,profile)
}
if(operation!=='before')await check(false)
console.log('Desktop session isolated and child service stopped')
