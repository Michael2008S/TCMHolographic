import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
await preview(async({p,tap,shot})=>{
 const generate=async q=>{await p.fill('#workPrompt',q);await tap('#workGenerate')}
 const download=async action=>{
   const task=p.waitForEvent('download')
   await tap('#workOptions [data-edit='+action+']')
   return readFile(await (await task).path(),'utf8')
 }
 await tap('#openCreator')
 await generate('用25秒讲解左侧太渊和列缺的关系')
 const before=await p.inputValue('#workTitle')
 const q='用三分钟讲解右侧列缺和太渊的关系'
 await generate(q)
 assert.match(await p.innerText('#workStatus'),/180 秒.*120 秒/)
 await tap('[data-edit=keep]')
 assert.equal(await p.inputValue('#workTitle'),before)
 assert.match(await p.innerText('#workCount'),/25 秒/)
 await generate(q)
 await tap('[data-edit=save-series]')
 assert.match(await p.innerText('#workStatus'),/确认/)
 await p.check('#workOptions input[type=checkbox]')
 await shot('full-series')
 const file=JSON.parse(await download('save-series'))
 const list=file.rows.flatMap(r=>r.item.data.scenes)
 assert.equal(list.reduce((a,s)=>a+s.seconds,0),180)
 assert.deepEqual(list.filter(s=>s.key.startsWith('point:')).map(s=>s.key),['point:LU7:R','point:LU7:R','point:LU9:R','point:LU9:R'])
 const page=await download('sheet-series')
 assert.match(page,/计划总时长 180 秒/)
 assert.match(page,/G78/)
 assert.match(page,/G80/)
 assert.equal(await p.inputValue('#workTitle'),before)
 await tap('[data-edit=shorten]')
 assert.match(await p.innerText('#workCount'),/120 秒/)
 await tap('#workUndo')
 assert.match(await p.innerText('#workCount'),/25 秒/)
 await generate('用120秒讲解二尖瓣的开合')
 assert(!await p.isVisible('#workOptions'))
 assert.match(await p.innerText('#workCount'),/120 秒/)
})
