import assert from 'node:assert/strict'
import test from 'node:test'
import {channels,routeSide} from '../src/routes.js'
import {sceneWords} from '../src/sceneLanguages.js'
import {lecturePlan} from '../src/lecture.js'
import {readingPath,readingPlan} from '../src/relationPath.js'
import {partnerOf,pairedPath} from '../src/pairedPaths.js'
import {nodes,pathBetween} from '../src/graph.js'
import {courseText,comparisonNote,pathReading} from '../src/relationLanguage.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {creatorSequence} from '../src/pathSequence.js'
import {describeShare} from '../src/shareLink.js'
import {cardPath} from '../src/relationCard.js'
import {receiverFeatures} from '../src/receiverPreview.js'
import {shareTarget} from '../src/shareTarget.js'

const link=(root,end,side='R')=>describeShare({kind:'network',root,end,side,mode:'2d'}).hash

test('十二经 630 组跨结构路径，分别核对正反、两侧、每条依据和每种时长',()=>{
 const counts=[0,0,0]
 for(const route of Object.values(channels)){
   const pair=partnerOf(route.id)
   if(route.midline){assert(!pair);continue}
   const {owner,edge,peer}=pair
   assert.equal(owner.from,route.id)
   for(const marker of [...route.points,route]){
     const point=marker!==route
     for(const goal of [peer.to,...(point?[peer.from]:[])]){
       for(const [a,b] of [[marker.id,goal],[goal,marker.id]]){
         const path=readingPath(a,b)
         assert.equal(path.kind,'bridge')
         assert.deepEqual(path.edges,pathBetween(a,b))
         assert(path.edges.includes(edge)&&path.edges.includes(owner))
         assert.equal(path.edges.includes(peer),goal===peer.from)
         counts[path.edges.length-2]++
         for(const lang of ['zh-CN','zh-Hant','en']){
           assert(courseText(path,lang)&&comparisonNote(path,lang))
           for(const e of path.edges){
             const r=pathReading(path,e,'R',lang)
             assert(r.a&&r.b&&r.verb&&r.locator&&r.url.startsWith('https://')&&r.limit&&r.text)
           }
         }
         for(const side of ['L','R']){
           const name=(side==='L'?'左侧':'右侧')+marker.name
           const text=nodes.get(goal).name
           const question=a===goal?'从'+text+'到'+name+'的关系链':name+'与'+text+'的关系'
           const hash=link(a,b,side)
           assert.deepEqual(creatorSequence(hash).ids,path.edges.map(e=>e.id))
           assert.equal(cardPath(hash)?.kind,'bridge')
           for(const seconds of [20,25,180]){
             const steps=lecturePlan('用'+seconds+'秒讲解'+question),n=Math.min(6,seconds/5)
             assert.equal(steps.length,n,question)
             assert.equal(steps.reduce((sum,s)=>sum+s.seconds,0),seconds)
             assert.deepEqual(steps.map(shotKey),readingPlan(path,side,n).map(shotKey))
             assert.deepEqual(checkedLocalPlan(steps.map(shotKey),steps.map((s,index)=>({...s,index}))),steps)
             const ids=steps.filter(s=>['chain','relation','belongs'].includes(s.kind)).map(s=>s.id)
             assert.deepEqual(ids,path.edges.map(e=>e.id))
             assert.notEqual(steps[0].kind,'recap')
             const proof=steps.flatMap(shotEvidence)
             for(const e of path.edges)assert(proof.some(r=>r.key==='graph/'+e.id&&r.url))
             if(point)assert.equal(steps.find(s=>s.kind==='belongs').side,side)
             const origin=routeSide(route,side,point?route.points.indexOf(marker):null)
             assert.equal(steps.find(s=>s.id===owner.id).side,origin)
             if(!route.organ)assert(!steps.some(s=>['organ','relation'].includes(s.kind)))
           }
         }
       }
     }
   }
 }
 assert.deepEqual(counts,[24,618,618])
})

test('关系网络保留侧别，不能靠伪造箭头或跨经两点扩展讲解，旧版只提供原图',()=>{
 const path=readingPath('LI20','LU')
 assert(!pairedPath({...path,edges:path.edges.map(e=>({...e}))}))
 assert(!pairedPath({...path,edges:path.edges.slice().reverse()}))
 for(const [a,b] of [['LU7','LI4'],['LU7','LU10'],['GV1','肺'],['LU1','心'],['肺','herb'],['LU7','cough']])assert(!readingPath(a,b))
 for(const text of ['右侧列缺和左侧大肠经的关系','右侧迎香和肺经的相克关系','合谷和肺的关系怎么治疗','列缺和桔梗的关系'])assert.deepEqual(lecturePlan('讲解'+text),[])
 const target=shareTarget(link('LU7','大肠'))
 assert.equal(receiverFeatures(target,'4.10.1').level,'graph')
 assert.equal(receiverFeatures(target,'4.11.0-preview.1').level,'course')
 const plan=readingPlan(readingPath('LU','LI'),'R')
 assert(plan.every(s=>s.id==='G31'?!s.side:s.side==='R'))
 for(const [q,first,last] of [['Explain the relationship between right LU7 and large intestine','LU7','colon'],['講解右側列缺和大腸經的關係','LU7','LI']]){
   const steps=lecturePlan(sceneWords(q)?.cn||q)
   assert.equal(steps[0]?.id,first,q)
   assert.equal(steps.at(-1)?.id,last,q)
 }
})
