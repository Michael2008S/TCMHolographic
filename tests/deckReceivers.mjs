import assert from 'node:assert/strict'
import {allViews,deckHash,deckTargets} from '../src/deckLink.js'
import {deckFile} from '../src/viewDeck.js'
import {components} from '../src/detailProgress.js'
import {sceneHash,phases,studyView} from '../src/studyViews.js'
import {publicDestination,deckMode} from '../src/receiverPolicy.js'
import {publicAtlas,parseScene} from '../src/shareLink.js'
import {supports} from './compatCatalog.mjs'

const groups=[],targets=new Map()
for(const {scene} of components.values())for(const solo of [false,true])for(const f of [null,...phases({...scene,solo})]){
 const origin=sceneHash({...scene,solo,frame:f?.id}),deck=allViews(origin)
 groups.push({...deck,views:deck.views.slice().reverse()})
}
const order=groups.find(g=>g.origin==='#scene/1/study/cardiac/L/4/1~hold.eject')
const modeOf=version=>supports(version,'4.0')?'exact':supports(version,'3.9')||version.startsWith('3.8.1-')?'holds':supports(version,'3.8')?'v38':'legacy'
const signature=s=>[s.kind,s.id,s.side,s.focus,s.solo,s.frame,s.ids,s.closeup]
export function deckCatalogue(version,parse,importFile){
 const mode=modeOf(version)
 const recommended=deckMode(publicDestination(publicAtlas,version))
 assert.equal(recommended,supports(version,'4.12')?'group':mode,version)
 if(!targets.has(mode))targets.set(mode,groups.map(g=>deckTargets(g,mode).find(t=>t.original===g.origin)))
 let reduced=0
 for(const target of targets.get(mode)){
   const hash=new URL(target.url).hash
   const dest=parse(hash)
   assert(dest,version+' '+hash)
   assert.deepEqual(signature(dest),signature(parseScene(hash)),version+' '+hash)
   if(target.reduced)reduced++
 }
 if(importFile)for(const d of groups)assert.deepEqual(importFile(JSON.parse(deckFile(d))),d)
 assert.equal(groups.length,949)
 return {mode,checked:groups.length,reduced,imports:importFile?groups.length:0}
}

// Render selected links with the historical application, and open the
// original comparison format through each recipient's actual file control.
export async function checkDeckReceiver(browser,url,version){
 const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:710}})
 const errors=[],opened=[]
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const code=deckHash(order)
 const via=supports(version,'4.12')?'group':supports(version,'4.8')?'file':'single'
 try{
   await p.goto(url+(via==='group'?code:''),{timeout:95000})
   await p.waitForSelector('#loading[hidden]',{state:'attached'})
   assert.equal(await p.getAttribute('[name=guanluo-version]','content'),version)
   if(via==='file'){
     if(await p.isVisible('#openCreator'))await p.tap('#openCreator')
     else{await p.tap('#journeys');await p.tap('[data-journey=create]')}
     await p.tap('#openViews')
     await p.setInputFiles('#deckFile',{name:'guanluo-views.json',mimeType:'application/json',buffer:Buffer.from(deckFile(order))})
     await p.waitForSelector('#deckPlay')
     assert.equal(await p.locator('#deckEdit article').count(),order.views.length)
     await p.tap('#deckPlay')
   }
   if(via==='group')await p.tap('#groupPlay')
   for(const [i,t] of deckTargets(order,modeOf(version)).entries()){
     const hash=new URL(t.url).hash
     const scene=parseScene(hash)
     if(via==='single'){
       if(opened.at(-1)!==hash)await p.evaluate(h=>new Promise(resolve=>{
         window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=h
       }),hash)
     }else{
       if(i)await p.tap('#compareNext')
       const label=studyView(hash).label
       assert((await p.innerText('#compareBack')).includes(label),version+' '+label)
     }
     await p.waitForSelector('#studyLabel')
     assert.match(await p.innerText('#studyLabel'),/二尖瓣/)
     assert.equal(await p.getAttribute('#studySolo','aria-pressed'),String(scene.solo),version+' '+hash)
     if(scene.frame){
       const phase=studyView(hash).phase.label
       await p.waitForFunction(label=>document.querySelector('#valvePhase')?.innerText.startsWith(label),phase)
     }
     opened.push(hash)
   }
   assert.deepEqual(errors,[])
   return {version,via,opened}
 }finally{await p.close()}
}
