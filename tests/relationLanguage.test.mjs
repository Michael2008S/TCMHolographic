import assert from 'node:assert/strict'
import test from 'node:test'
import {sceneWords} from '../src/sceneLanguages.js'
import {lecturePlan} from '../src/lecture.js'
import {nodes,edges,sources} from '../src/graph.js'
import {channelName} from '../src/atlasNames.js'
import {pointLessons} from '../src/pointLessons.js'
import {edgeReading,nodeText,readingLanguages} from '../src/relationLanguage.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {traditionalText} from '../src/chineseScript.js'

test('393 条科普关系逐条登记三种讲稿，共用原始方向、原文定位和待复核状态',()=>{
 const review=new Map(reviewCatalog({},'test').rows.map(r=>[r.key,r]))
 let n=0
 for(const e of edges){
   const supported=['归属','属','表里','相生','相克'].includes(e.relation)||['R03','R04','R05'].includes(e.id)
   const row=review.get('graph/'+e.id)
   if(supported)n++
   for(const [lang] of readingLanguages){
     const r=edgeReading(e,lang)
     if(!supported){assert(!r);continue}
     assert.equal(r.a,nodeText(e.from,lang))
     assert.equal(r.b,nodeText(e.to,lang))
     assert(r.a&&r.b&&r.verb&&r.text&&r.limit)
     assert.equal(r.url,sources[e.source].url)
     assert.equal(r.locator,sources[e.source].locator)
     assert(!row.ready&&row.details.some(([title,text])=>title.startsWith(lang+' · ')&&text.includes(r.text)&&text.includes(r.limit)))
     const words=[r.a,r.b,r.verb,r.text,r.limit].join(' ')
     assert.doesNotMatch(words,/undefined|null|\[object Object\]/)
     if(lang==='en')assert.doesNotMatch(words,/\p{Script=Han}/u)
     if(lang==='zh-Hant')assert.equal(r.text,traditionalText(edgeReading(e,'zh-CN').text))
   }
   assert(!edgeReading({...e,from:'私有备注'},'en'))
 }
 assert.equal(n,393)
})
const plan=q=>lecturePlan(sceneWords(q)?.cn)
test('经穴编号和经脉英文名可双向开讲，繁体有相同的编号，明确拒绝失配与私人文本',()=>{
 for(const {from,to,id} of pointLessons.values()){
   const name=channelName(to,'en')
   for(const q of ['Which channel does '+from+' belong to?','Explain the link between '+from+' and the '+name+' in 30 seconds',traditionalText('讲解'+nodes.get(from).name+'的归属')]){
     assert.equal(plan(q).at(-1)?.id,id,q)
   }
   assert.equal(plan('Explain the link between the '+name+' and '+from)[0]?.id,to)
 }
 for(const [q,key] of [
   ['Explain the pairing between the Large intestine channel and the Lung channel','LI'],
   ['Explain the link between right LU7 and the Lung','LU7'],
   ['Explain the generating relationship between Liver and Heart','liver'],
   ['Explain the restraining relationship between Lung and Heart','lungs'],
   ['講解從右側列缺到肺的關係鏈','LU7']
 ])assert.equal(plan(q)[0]?.id,key,q)
 for(const q of ['Which channel does right GV24+ belong to?','Which channel does LU999 belong to?', 'Explain the link between LU7 and the Heart','Explain the link between my pain and the Lung','Explain the generating relationship between Heart and Lung','Explain the pairing between LU7 and Lung','Explain the link between LU7 and the Lung <script>','Explain which channel LU7 belongs to and how to treat me'])assert(!plan(q).length,q)
})
