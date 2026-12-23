import test from 'node:test'
import assert from 'node:assert/strict'
import {creatorIndex,creatorChoices,workName} from '../src/creatorLanguages.js'
import {fromStep,validatePack} from '../src/extensionPacks.js'
import samples from '../data/addon-samples.json' with {type:'json'}
test('中英目录检索命中同一镜头，长标题和镜头绑定可以存回扩展包',()=>{
 const template=samples.find(p=>p.kind==='story')
 assert.equal(creatorIndex().length,3294)
 for(const row of creatorIndex()){
   const step=row.step
   for(const lang of ['en','zh-Hant','zh-CN']){
     const name=workName(step,lang==='en'?' · My tour':' · 我的导览',lang)
     assert(name.length<=50)
     assert(row.caption(lang).length)
     validatePack({...template,title:name,data:{scenes:[fromStep(step)]}})
   }
 }
 for(const [words,key] of [['mitral EJECTION','frame:cardiac.4.eject'],['右正中神經','detail:wrist.54:R'],['Right talus','detail:ankle.0:R'],['右正中神经','detail:wrist.54:R'],['chain:G31','chain:G31']]){
   assert(creatorChoices(words).some(row=>row.key===key),words)
 }
 assert.deepEqual(creatorChoices('<script>'),[])
})
