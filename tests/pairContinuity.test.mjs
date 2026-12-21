import test from 'node:test'
import assert from 'node:assert/strict'
import {channels} from '../src/routes.js'
import {readingPath} from '../src/relationPath.js'
import {resolveLesson} from '../src/lecture.js'
import {confirmedPair,editQuery} from '../src/lessonEdits.js'
const ends=steps=>steps.filter(s=>s.kind==='point').map(s=>[s.id,s.side])

test('704 个方向从实际镜头续读，交换两端与过中线侧别，保留计划时长',()=>{
 let n=0
 for(const r of Object.values(channels))for(const a of r.points)for(const b of r.points){
   if(!readingPath(a.id,b.id)?.pair)continue
   const q='用25秒讲解'+(r.midline?'':'右侧')+a.name+'和'+b.name+'的关系'
   const {steps}=resolveLesson(q)
   const last=confirmedPair(steps)
   assert.ok(last,q)
   const reversed=resolveLesson(editQuery('倒过来讲',last).query).steps
   assert.deepEqual(ends(reversed),ends(steps).reverse(),q)
   assert.equal(reversed.reduce((n,s)=>n+s.seconds,0),25,q)
   if(r.midline)assert.match(editQuery('换到左边',last).issue,/正中/)
   else {
     const edit=editQuery('换到左边，再倒过来讲，改成30秒',last)
     const result=resolveLesson(edit.query).steps
     assert.deepEqual(ends(result),ends(steps).reverse().map(([id,s])=>[id,s==='R'?'L':'R']),q)
     assert.equal(result.reduce((n,s)=>n+s.seconds,0),30)
   }
   n++
 }
 assert.equal(n,704)
})
test('混合未知、矛盾或越界动作时不执行部分修改',()=>{
 for(const q of ['改成12秒','换到左边，再换到右边','不要换到左边','换到右边，然后给我治疗','反过来讲并上传','换到左边，改成200秒','倒过来讲，然后倒过来讲','倒过来讲<'])
   assert.equal(editQuery(q,'讲解右侧列缺和太渊的关系'),undefined,q)
})
