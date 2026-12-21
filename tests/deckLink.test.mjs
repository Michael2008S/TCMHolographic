import assert from 'node:assert/strict'
import test from 'node:test'
import {allViews,deckHash,parseDeck,readPublicInput,deckTargets,receivesDeck} from '../src/deckLink.js'
import {studies} from '../src/detailAtlas.js'
import {components} from '../src/detailProgress.js'
import {sceneHash,phases} from '../src/studyViews.js'
import {checkedDeck,newDeck} from '../src/viewDeck.js'
import {publicAtlas,parseScene} from '../src/shareLink.js'
import {publicReceiver} from '../src/shareTarget.js'

function* orders(full,list=[]){
 if(list.length>=2&&list.includes(full.origin))yield {...full,views:list}
 for(const v of full.views)if(!list.includes(v))yield* orders(full,[...list,v])
}
test('全部结构和定格共 949 个原画面，任意有效子集和顺序的分享可无损恢复',()=>{
 const seen=new Set()
 let origins=0,all=0
 for(const {scene} of components.values())for(const side of studies[scene.id].bilateral?[scene.side]:['L','R'])for(const solo of [true,false])for(const f of [null,...phases({...scene,side,solo})]){
   const d=allViews(sceneHash({...scene,side,solo,frame:f?.id}))
   if(side===scene.side)origins++
   // Unpaired studies can inherit either camera side from a previous visit.
   // Keep it for old files, but never offer it as an opposite anatomical side.
   if(!studies[scene.id].bilateral)assert(!deckHash(d).split('/').at(-1).includes('side'))
   all++
   for(const next of orders(d)){
     const hash=deckHash(next)
     assert(!seen.has(hash));seen.add(hash)
     assert.match(hash,/^#scene\/1\/deck\/1\//)
     assert(hash.length<100)
     assert.deepEqual(parseDeck(hash),next)
     assert.deepEqual(readPublicInput(publicAtlas+hash),{kind:'deck',deck:next})
     assert.equal(parseScene(hash),null)
   }
 }
 assert.equal(origins,949)
 assert.equal(all,1442)
 assert.equal(seen.size,13044)
})
const d=newDeck('#scene/1/study/cage/L/0/0~hold.inhale')
const hash=deckHash(d)
test('拒收未知版本、次序缺项、替换左右、伪造阶段、过长地址和附加字段',()=>{
 assert.equal(hash,'#scene/1/deck/1/cage/L/0/0~hold.inhale/original,exhale')
 for(const s of ['original','original,side','original,fill','original,exhale,exhale','scope,exhale','constructor,original','original,exhale,','original,__proto__'])assert(!parseDeck(hash.replace('original,exhale',s)),s)
 for(const s of [null,{},[],hash.replace('deck/1','deck/2'),hash.replace('cage','name'),hash.replace('/0/','/00/'),hash+'?private',hash+'/extra',hash+'#other',hash+'%0a',hash+' '.repeat(900),'javascript:'+hash,'https://user:pw@example.org/'+hash,'https://example.org/?key=1'+hash,'http://example.org/'+hash,hash.replace('/L/','/M/')])assert(!readPublicInput(s),String(s))
 for(const x of [{note:'PRIVATE'},{origin:'file:///abc'},{views:[d.origin,,d.views[1]]},{views:[d.origin,d.origin]},{views:[d.origin,d.views[1]+'?x=1']}])assert.throws(()=>deckHash({...d,...x}))
 const decoded=parseDeck(hash)
 decoded.views.reverse()
 assert.deepEqual(checkedDeck(parseDeck(hash)),d)
 assert.deepEqual(readPublicInput(d.origin),parseScene(d.origin))
})
test('相同版本用完整编号。旧站只给逐幅链接并说明简化，不回传当前地址、私人内容或未知站点',()=>{
 const href='https://example.org/atlas.html?signature=PRIVATE#abc'
 assert.deepEqual(deckTargets(d,'group',href),[{url:publicAtlas+hash,group:true,minimum:'4.12'}])
 assert.equal(deckTargets(d,'here',href)[0].url,'https://example.org/atlas.html'+hash)
 assert.equal(deckTargets(d,'here','file:///private/test.html')[0].url,publicAtlas+hash)
 assert.throws(()=>deckTargets(d,'foo'))
 assert.equal(receivesDeck(publicReceiver(publicAtlas,'4.11.0')),false)
 assert.equal(receivesDeck(publicReceiver(publicAtlas,'4.12.0-preview.1')),true)
 assert(!receivesDeck(null))
 assert.deepEqual(deckTargets(d,'holds').map(t=>new URL(t.url).hash),d.views)
 assert(deckTargets(newDeck('#scene/1/study/ankle/R/1/1'),'holds').every(t=>t.reduced))
 for(const mode of ['exact','v38','legacy']){
   const list=deckTargets(d,mode)
   assert.deepEqual(list.map(t=>t.original),d.views)
   for(const t of list){
     assert(t.url.startsWith(publicAtlas))
     assert.equal(t.reduced,mode!=='exact')
     const s=parseScene(new URL(t.url).hash)
     assert.equal(!!s.frame,mode==='exact')
   }
 }
})
