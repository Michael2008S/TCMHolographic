import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {decode} from './endpointReceiver.mjs'
import {deckHash,parseDeck,allViews,deckTargets} from '../src/deckLink.js'
import {viewDeckKey} from '../src/viewDeck.js'
import {deckMode,publicDestination} from '../src/receiverPolicy.js'
import {publicAtlas} from '../src/shareLink.js'

const origin='#scene/1/study/cardiac/L/4/1~hold.eject'
const all=allViews(origin)
assert.equal(all.views.length,4)
const order={...all,views:[all.views[1],origin,all.views[3],all.views[2]]}
const hash=deckHash(order)
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const nav=async h=>p.evaluate(h=>location.hash=h,h)
 const share=async()=>{
   if(await p.isVisible('#shareScene'))await tap('#shareScene')
   else{await tap('#layerBtn');await tap('#shareLayer')}
 }
 const local=key=>p.evaluate(k=>localStorage.getItem(k),key)
 const fit=async()=>assert(await p.locator('#dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 const received=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))received.push(r.url())})
 await nav(origin)
 await p.waitForSelector('#studyLabel')
 await wait(380)
 await share();await tap('#compareStudy');await tap('#compareAll')
 const url=async()=>p.inputValue('#groupURL')
 const recommended=deckMode(publicDestination())
 assert.equal(await p.inputValue('#groupMode'),recommended)
 assert.equal(await url(),deckTargets(all,recommended)[0].url)
 assert.equal(await decode(p.locator('#groupQR')),await url())
 await tap('#groupCopy')
 assert.equal(await p.evaluate(()=>window.testCopy),await url())
 await tap('#groupSend')
 assert.equal(await p.evaluate(()=>window.testShare),await url())
 await p.selectOption('#groupMode','group')
 assert.deepEqual(parseDeck(new URL(await url()).hash),all)
 await tap('#groupEdit')
 assert.equal(await p.locator('#deckEdit article').count(),4)
 await tap('#deckEdit article:first-child button:has-text("下移")')
 await tap('#deckEdit article:nth-child(4) button:has-text("上移")')
 await tap('#deckShare')
 await fit()
 assert.equal(await url(),deckTargets(order,recommended)[0].url)
 await p.selectOption('#groupMode','group')
 assert.equal(await url(),publicAtlas+hash)
 assert.equal(await decode(p.locator('#groupQR')),await url())
 assert.match(await p.innerText('#groupScope'),/4.12/)
 assert.equal(await p.inputValue('#groupCode textarea'),hash)
 const download=p.waitForEvent('download')
 await tap('#groupFile')
 const file=await download
 assert.equal(file.suggestedFilename(),'guanluo-views.json')
 assert.deepEqual(JSON.parse(await readFile(await file.path(),'utf8')),order)
 await tap('#groupCopyCode')
 assert.equal(await p.evaluate(()=>window.testCopy),hash)
 assert.doesNotMatch(await p.innerText('#groupShare'),/PRIVATE/)
 await p.locator('#groupMode').scrollIntoViewIfNeeded()
 await shot('deck-qr-'+phone)
 for(const mode of ['exact','v38','legacy']){
   await p.selectOption('#groupMode',mode)
   const targets=deckTargets(order,mode)
   for(let i=0;i<4;i++){
     await tap('[data-link-view="'+i+'"]')
     assert.equal(await url(),targets[i].url)
     assert.equal(await decode(p.locator('#groupQR')),targets[i].url)
     if(i&&mode!=='exact')assert.match(await p.innerText('#groupScope'),/无定格/)
   }
 }
 await tap('#groupBack')
 await tap('#deckPlay')
 await tap('#compareNext')
 await share()
 assert.equal(await p.inputValue('#exactScene'),origin)
 await tap('#shareGroup')
 assert.equal(await url(),deckTargets(order,recommended)[0].url)
 await p.selectOption('#groupMode','group')
 assert.equal(await url(),publicAtlas+hash)
 await tap('#close')
 await share()
 await tap('#importScene summary')
 const paste=async s=>{await p.fill('#sceneText',s);await tap('#openScene button')}
 await paste(hash+',scope')
 assert.match(await p.innerText('#shareStatus'),/无效/)
 assert.equal(await local(viewDeckKey),null)
 await paste(publicAtlas+hash)
 assert.match(await p.innerText('#dialogTitle'),/收到/)
 assert.equal(await p.locator('#groupViews li').count(),4)
 const before=await local('guanluo.creator.v1')
 assert.equal(await local(viewDeckKey),null)
 await tap('#groupPlay')
 for(const [i,v] of order.views.entries()){
   assert.match(await p.innerText('#compareBack'),new RegExp('^'+(i+1)+' / 4'))
   await share()
   assert.equal(await p.inputValue('#exactScene'),v)
   await tap('#closeShare');await tap('#compareNext')
 }
 await tap('#compareBack')
 await tap('#groupSave');await tap('#groupSave')
 assert.match(await p.innerText('#groupStatus'),/相同对照/)
 assert.deepEqual(JSON.parse(await local(viewDeckKey)),[order])
 assert.equal(await local('guanluo.creator.v1'),before)
 await tap('#close')
 await nav(hash)
 await p.waitForSelector('#groupPlay')
 await shot('deck-receive-'+phone)
 await p.reload({timeout:90000})
 await p.waitForSelector('#groupPlay',{timeout:40000})
 assert.equal(await p.inputValue('#groupCode textarea'),hash)
 assert.deepEqual(received,[])
},{phone,...(phone?{viewport:{width:320,height:660}}:{}),init:()=>{
 localStorage.setItem('guanluo.creator.v1','PRIVATE')
 Object.defineProperty(navigator,'share',{value:async data=>{window.testShare=data.url}})
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.testCopy=s}}})
}})
