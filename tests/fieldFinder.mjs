import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,shot,wait})=>{
 for(const [q,name] of [['右邊的肱二頭肌長頭','右肱二头肌长头'],['ZA-290927627','右肱二头肌长头'],['右侧坐骨神经','右坐骨神经'],['ZA-472420027','左坐骨神经'],['右正中神经','右正中神经'],['Left tibia','左胫骨']]){
   await tap('#findAtlas')
   await p.fill('#findInput',q)
   const choice=p.locator('#findList [data-kind="field"]').filter({hasText:name}).first()
   assert.match(await choice.innerText(),/全身分层.*ZA-\d+/)
   if(name==='右正中神经'){
     assert(await p.locator('#findList [data-kind="study"]').count())
     await wait(300);await shot('field-finder')
   }
   const source=(await choice.innerText()).match(/ZA-\d+/)[0]
   await choice.tap()
   await p.waitForSelector('#fieldCanvas')
   assert.equal(await p.innerText('#fieldName'),name)
   assert((await p.textContent('#fieldMeta')).includes(source))
   await tap('#close')
 }
},{viewport:{width:360,height:700}})
