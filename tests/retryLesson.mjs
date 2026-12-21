import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,ask,shot})=>{
 const generate=async text=>{await p.fill('#workPrompt',text);await tap('#workGenerate')}
 for(const author of [false,true]){
   await tap(author?'#openCreator':'#startAsk')
   const send=async q=>{
     await (author?generate:ask)(q)
     return author?(await p.innerText('#workStatus'))+' '+(await p.innerText('#workScenes'))+' '+(await p.innerText('#workCount')):p.innerText('#pocketAnswer')
   }
   await send('用25秒讲解左肺的吸气末')
   assert.match(await send('第二个，换到右侧，换成呼气末，改成一分钟'),/右肺下叶.*呼气末.*60 秒/s)
   assert.match(await send('把它换到那边，时间缩短到半分钟'),/保留/)
   assert.match(await send('改成三十秒'),/右肺下叶.*呼气末.*30 秒/s)
   assert.match(await send('把它换到左边，时间缩短到半分钟'),/左肺下叶.*呼气末.*30 秒/s)
   assert.match(await send('换侧，再把时间延长到200秒'),/20 到 180/)
   assert.match(await send('改成四十秒'),/左肺下叶.*呼气末.*40 秒/s)
   await shot('retry-lesson-'+author)
   await send('请讲解另一个未收录的主题')
   const last=await send('改为一分钟')
   assert.doesNotMatch(last,/左肺下叶.*60 秒/s)
   await tap(author?'#close':'#pocketClose')
 }
})
