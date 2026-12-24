
import test from 'node:test'
import assert from 'node:assert/strict'
import {validatePack,storySteps} from '../src/extensionPacks.js'
import {privateEdition,publicCopy} from '../src/lessonResume.js'
import {storySheet} from '../src/storySheet.js'
import {planRestore} from '../src/workArchive.js'
const pack=scenes=>({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}})
const langs=['zh-CN','zh-Hant','en']
test('混合课六种双向对照均可重排和迁移，公开副本不带对照',()=>{
 for(let start=0;start<3;start++)for(let peer=0;peer<3;peer++){
   const a=[{key:'reading:t1d0',citation:'t1d0',seconds:10},{key:'route:LU',seconds:10},{key:'route:LI',seconds:10}]
   a[start].start=true;a[peer].peer=true
   const p=pack(a)
   if(start===peer){assert.throws(()=>validatePack(p));continue}
   for(const order of [a,a.slice().reverse()]){
     const d=validatePack(pack(order))
     assert.equal(storySteps(d).length,3)
     assert.equal(storySheet(d,'zh-CN',true).split('<article').length,4)
     assert.deepEqual(planRestore({draft:null,rows:[],decks:[]},privateEdition(d)).next.draft,d)
     assert.ok(!publicCopy(d).data.scenes.some(s=>s.peer))
   }
   a[peer].start=true;assert.throws(()=>validatePack(p))
   delete a[peer].start;delete a[start].start;assert.throws(()=>validatePack(p))
   a[start].start=true;a[1].seconds=21;assert.throws(()=>validatePack(p))
 }
})
