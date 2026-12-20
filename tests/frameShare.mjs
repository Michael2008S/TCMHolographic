import {preview} from './preview.mjs'
import {frameGroups} from '../src/teachingFrames.js'
import {publicAtlas} from '../src/shareLink.js'
import assert from 'node:assert/strict'

for(const motion of ['reduce','no-preference'])await preview(async({p,tap,shot})=>{
 await p.emulateMedia({reducedMotion:motion})
 const peer=await p.context().browser().newPage({offline:true,reducedMotion:motion,viewport:{width:410,height:760}})
 const errors=[]
 peer.on('pageerror',e=>errors.push(e.message))
 peer.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected network')})
 const base=p.url().split('#')[0]
 const seen=new Set()
 try{
   for(const [group,path] of [['air','study/pulmonary/L/25/0'],['qi','image/qi'],...[4,5,6,7].map(i=>['heart','study/cardiac/L/'+i+'/1'])]){
     const root='#scene/1/'+path
     await p.evaluate(h=>location.hash=h,root)
     const phase={air:'#airPhase',heart:'#valvePhase',qi:'#symbolText'}[group]
     await p.waitForSelector(phase)
     if(group!=='qi'){
       const name=group==='air'?'左肺上叶':['二尖瓣','三尖瓣','主动脉瓣','肺动脉瓣'][+path.split('/')[3]-4]
       await p.waitForFunction(v=>document.querySelector('#studyLabel')?.innerText===v,name)
     }
     for(const [index,f] of frameGroups[group].entries()){
       if(group==='qi'){
         if(!await p.isVisible('[data-qi-index]'))await tap('#symbolKey')
         await tap('[data-qi-index="'+index+'"]')
       }else await tap(group==='air'?'[data-respire="'+f.time+'"]':'[data-valve-time="'+f.time+'"]')
       await p.waitForFunction(([port,v])=>document.querySelector(port).innerText.startsWith(v),[phase,f.label])
       await tap('#shareScene')
       const link=await p.inputValue('#sceneURL')
       assert.equal(link,publicAtlas+root+'~hold.'+f.id)
       assert((await p.innerText('#shareScope')).includes(f.label))
       seen.add(link)
       await p.selectOption('#shareReceiver','v38')
       assert.equal(await p.inputValue('#sceneURL'),publicAtlas+root)
       assert.match(await p.innerText('#shareScope'),/不保留定格/)
       await p.selectOption('#shareReceiver','exact')
       assert.equal(await p.inputValue('#sceneURL'),link)
       if(f.id==='inhale')await shot('share-endpoint-'+motion)
       await tap('#closeShare')
       const hash=new URL(link).hash
       if(seen.size===1)await peer.goto(base+hash,{timeout:85000})
       else await peer.evaluate(h=>location.hash=h,hash)
       await peer.waitForFunction(([port,v])=>document.querySelector(port)?.innerText?.startsWith(v),[phase,f.label],{timeout:12000})
       await peer.waitForTimeout(370)
       assert((await peer.innerText(phase)).startsWith(f.label),hash)
       if(group==='qi')assert.equal(await peer.innerText('#symbolPlay'),'播放')
       else{
         assert.equal(await peer.innerText('#studyLabel'),await p.innerText('#studyLabel'))
         assert.equal(await peer.getAttribute('#pulse','aria-pressed'),'false')
       }
       if(f.id==='eject'&&path.endsWith('/4/1')){
         await peer.waitForSelector('#toast',{state:'hidden'})
         await peer.screenshot({path:'.work/next/received-eject-'+motion+'.png'})
       }
     }
   }
   assert.equal(seen.size,18)
   assert.deepEqual(errors,[])
   console.log(motion,seen.size,'组定格与同版接收一致')
 }finally{await peer.context().close()}
},{phone:motion==='reduce'})
