import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {parsePack} from '../src/extensionPacks.js'
import {creatorSequence} from '../src/pathSequence.js'
import {describeShare} from '../src/shareLink.js'

await preview(async({p,tap,shot,wait})=>{
 const find=async text=>{
   await tap('#findAtlas')
   await p.fill('#findInput',text)
   await tap('#findOption0')
 }
 const saved=()=>p.evaluate(()=>localStorage.getItem('guanluo.creator.v1'))
 await tap('#openCreator')
 await p.fill('#workTitle','旧作品')
 await p.fill('[data-order="0"] input','PRIVATE')
 await tap('#workSave')
 const old=await saved()
 await p.fill('#workTitle','还没保存的修改')
 await tap('#close')
 await find('右侧列缺与鱼际')
 assert(!await p.isVisible('#netCompose'));await tap('#netClose')
 for(const [i,[name,root,end,side]] of [
   ['右侧迎香和扶突','LI20','LI18','R'],['GV20 GV22','GV20','GV22','L'],
   ['右侧列缺和太渊','LU7','LU9','R'],['右侧口禾髎和迎香','LI19','LI20','R']
 ].entries()){
   await find(name)
   const lang=i===1?'en':'zh-CN'
   if(i===1){
     await tap('#netReading summary')
     await p.selectOption('#netReading select',lang)
     await tap('#shareNetwork')
     assert.match(await p.innerText('#shareCreator'),/Edit full lesson/)
     await tap('#shareCreator')
   }else await tap('#netCompose')
   const hash=describeShare({kind:'network',root,end,side,mode:'2d'}).hash
   const plan=creatorSequence(hash,lang)
   assert.equal(await p.inputValue('#workTitle'),'还没保存的修改')
   assert.equal(await p.inputValue('#workLanguage'),lang)
   assert.equal(await p.locator('#workSequenceShots>details').count(),plan.steps.length)
   assert((await p.innerText('#workSequence')).includes(plan.route))
   assert((await p.innerText('#workSequence p')).includes(plan.ids.join(' · ')))
   assert.equal(await saved(),old)
   if(!i){await wait(500);await shot('compose-whole-path')}
   await tap('#workSequenceStart')
   assert.equal(await p.inputValue('#workTitle'),plan.title)
   assert.equal(await p.inputValue('#workSource'),plan.source)
   assert.equal(await p.locator('.workShot').count(),plan.steps.length)
   await p.selectOption('[data-order="0"] [data-edit=seconds]','12')
   await tap('#workUndo')
   assert.equal(await p.inputValue('[data-order="0"] [data-edit=seconds]'),'10')
   await tap('#workUndo')
   assert.equal(await p.inputValue('#workTitle'),'还没保存的修改')
   assert.equal(await p.inputValue('[data-order="0"] input'),'PRIVATE')
   await tap('#workRedo')
   await p.check('#workConsent')
   const download=p.waitForEvent('download')
   await tap('#workPack')
   const raw=await readFile(await (await download).path(),'utf8')
   assert(!raw.includes('PRIVATE'))
   assert.deepEqual(parsePack(raw).data.scenes,plan.scenes)
   await tap('#workUndo')
   assert.equal(await saved(),old)
   await tap('#close')
 }
 await find('LU7 LU8')
 await tap('#netCompose');await tap('#workSequenceCancel')
 assert(!await p.isVisible('#workSequence'))
 assert.equal(await p.inputValue('#workTitle'),'还没保存的修改')
 await tap('#workLoad')
 assert.equal(await p.inputValue('#workTitle'),'旧作品')
},{viewport:{width:390,height:730}})
