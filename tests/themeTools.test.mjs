import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises'
import {draft,checkedCatalog,register} from '../tools/themes.mjs'
import {nodes} from '../src/graph.js'

test('按经穴生成草稿所用引用必须属于目标经脉',()=>{
 let count=0
 for(const [id,n] of nodes){
   if(n.action?.[0]!=='point')continue
   const t=draft(id,'point-'+count)
   assert.equal(t.scenes[0].key,'route:'+n.action[1])
   assert.equal(t.scenes[1].key,'point:'+id)
   count++
 }
 assert.equal(count,362)
 assert.throws(()=>draft('not-in-graph','example'))
 assert.throws(()=>draft('ST36','../out'))
})
test('预览与失败登记不改变目录，拒绝草稿自称通过审核',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-themes-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const list=join(dir,'themes.json'),file=join(dir,'one.json')
 const topic=draft('ST36','foot-route')
 await writeFile(list,'[]')
 await writeFile(file,JSON.stringify(topic))
 assert.equal((await checkedCatalog(file,list)).compiled[0].id,'foot-route')
 assert.equal(await readFile(list,'utf8'),'[]')
 await register(file,list)
 const saved=await readFile(list,'utf8')
 assert.deepEqual(JSON.parse(saved),[topic])
 await assert.rejects(register(file,list),/重复/)
 await writeFile(file,JSON.stringify({...topic,id:'new-topic',review:'approved'}))
 await assert.rejects(register(file,list),/pending/)
 assert.equal(await readFile(list,'utf8'),saved)
})
