// Native test of the packaged ARM64 app. No personal profile or microphone.
import {_electron} from 'playwright'
import {resolve,join} from 'node:path'
import {mkdir,mkdtemp,cp,rm,readFile,writeFile,realpath} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const [exe,voice,wav,dir='.work/m1-evidence']=process.argv.slice(2)
assert(process.platform==='darwin'&&process.arch==='arm64'&&exe&&voice&&wav,
  'Run on Apple Silicon with <app executable> <Kokoro folder> <synthetic 16 kHz WAV> [output folder]')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('.work','m1-profile-'))
const origin='http://127.0.0.1:4177'
const errors=[]
const report={chip:execFileSync('sysctl',['-n','machdep.cpu.brand_string'],{encoding:'utf8'}).trim()}
const run=async(withVoice)=>{
 const started=Date.now()
 const app=await _electron.launch({executablePath:resolve(exe),args:['--user-data-dir='+profile,'--mute-audio'],timeout:120000})
 try{
   const info=await app.evaluate(({app})=>({arch:process.arch,translated:app.runningUnderARM64Translation,user:app.getPath('userData'),version:app.getVersion()}))
   assert.equal(info.arch,'arm64')
   assert(!info.translated)
   assert.equal(await realpath(info.user),await realpath(profile))
   report.version=info.version
   report.arch=info.arch
   const p=await app.firstWindow({timeout:90000})
   p.setDefaultTimeout(60000)
   p.on('pageerror',e=>errors.push(e.message.slice(0,150)))
   p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))errors.push('external request')})
   await p.waitForSelector('#pins button')
   await p.waitForSelector('#loading',{state:'hidden'})
   assert.equal(p.url(),origin+'/')
   assert.equal(await p.evaluate(()=>typeof require),'undefined')
   const click=s=>p.locator(s).click()
   if(!withVoice){
     report.firstReadyMs=Date.now()-started
     await p.waitForTimeout(850)
     await p.screenshot({path:join(dir,'身体探索.png')})
     for(const key of ['face','chest','hand','foot']){
       await click('#pins [data-region='+key+']')
       assert(await p.locator('.atlasTabs').isVisible())
       await click('#home')
       await p.waitForTimeout(630)
     }
     await p.fill('#query','失眠有哪些病机')
     await p.press('#query','Enter')
     await click('[data-lane="1"][data-level="2"]')
     await click('[data-edge=PATH2]')
     assert.match(await p.innerText('#detail'),/心脾两虚/)
     await click('#close')
     await p.locator('#dialog').waitFor({state:'hidden'})
     await click('[data-replay=heartSpleen]')
     await click('[data-stage="2"]')
     assert.match(await p.innerText('#headline'),/心脾两虚/)
     await click('#backStudy')
     assert.equal(await p.getAttribute('[data-lane="1"][data-level="2"]','aria-pressed'),'true')
     await click('#home')
     await click('#models')
     await p.waitForSelector('[data-op=pick]')
     assert.match(await p.innerText('#activeModel'),/离线图谱/)
     await p.waitForSelector('#speechAction[data-action=install]')
     await click('#close')
     report.speechInput=await p.getAttribute('body','data-dictation')
     if(report.speechInput==='mac'){
       const input=await readFile(wav)
       const index=input.indexOf('data')
       assert(index>0&&input.readUInt32LE(24)===16000&&input.readUInt16LE(22)===1)
       const payload=input.subarray(index+8,index+8+input.readUInt32LE(index+4)).toString('base64')
       report.transcript=await p.evaluate(async audio=>{
         const res=await fetch('/dictate',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:Uint8Array.from(atob(audio),ch=>ch.charCodeAt(0))})
         if(!res.ok)throw Error('Dictation HTTP '+res.status)
         return (await res.json()).text
       },payload)
       assert.match(report.transcript,/胃气上逆/)
     }
     console.log('Native desktop, four regions, evidence, stage replay, offline model state and dictation',report)
     return
   }
   await click('#teacherBtn')
   assert.equal(await p.locator('#speaker option[value^=guanluo-kokoro]').count(),4)
   await p.selectOption('#speaker','guanluo-kokoro-60')
   await p.evaluate(()=>{
     window.clips=[]
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){
       const samples=this.buffer.getChannelData(0)
       const row={time:performance.now(),duration:this.buffer.duration,rms:Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)}
       this.addEventListener('ended',()=>row.end=performance.now())
       window.clips.push(row)
       return start.apply(this,args)
     }
   })
   const sample=p.waitForResponse(r=>r.url()===origin+'/speech/speak'&&r.ok())
   await click('#voicePreview')
   const audio=await (await sample).body()
   assert.equal(audio.toString('ascii',0,4),'RIFF')
   await p.waitForFunction(()=>clips.length===2)
   await click('#voiceStop')
   await p.waitForFunction(()=>!!clips[1].end)
   report.preview=await p.evaluate(()=>clips)
   assert(report.preview.every(c=>c.duration>1&&c.rms>.008&&c.rms<.4))
   assert(report.preview[1].end-report.preview[1].time<report.preview[1].duration*1000)
   await writeFile(join(dir,'本机语音首句.wav'),audio)
   await p.selectOption('#lectureList','LU')
   await click('#lecturePlay')
   await p.waitForFunction(()=>clips.length===3)
   const bookmark=await p.innerText('#lectureText .current')
   await click('#interrupt')
   await p.waitForFunction(()=>!!clips[2].end)
   await p.fill('#query','继续讲课')
   await p.press('#query','Enter')
   await p.waitForFunction(()=>clips.length===4)
   assert.equal(await p.innerText('#lectureText .current'),bookmark)
   await click('#voiceStop')
   await p.reload()
   await click('#teacherBtn')
   assert.equal(await p.inputValue('#speaker'),'guanluo-kokoro-60')
   await click('#models')
   await p.waitForSelector('#speechAction[data-action=remove]')
   p.once('dialog',d=>d.accept())
   await click('#speechAction')
   await p.waitForSelector('#speechAction[data-action=install]')
   assert.equal(await p.locator('#speaker option[value^=guanluo-kokoro]').count(),0)
   console.log('Kokoro PCM, playback, interruption, resumption, persistence and removal passed')
 }finally{await app.close()}
}
try{
 await run(false)
 await cp(resolve(voice),join(profile,'models','kokoro-int8-multi-lang-v1_1'),{recursive:true})
 await run(true)
 assert.deepEqual(errors,[])
 await writeFile(join(dir,'arm64.json'),JSON.stringify(report,null,2))
}finally{await rm(profile,{recursive:true,force:true})}
