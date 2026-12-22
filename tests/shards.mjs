import {select} from './test-plan.mjs'
import assert from 'node:assert/strict'

export function shardKeys(spec){
 const groups=[...select().keys()]
 if(!/^[1-9]\d?\/[1-9]\d?$/.test(spec))throw Error('分片格式 1/2')
 const [index,count]=spec.split('/').map(Number)
 if(index>count||count>groups.length)throw Error('无效分片')
 return groups.filter((_,i)=>i%count===index-1)
}

export function verifyShards(reports){
 const first=reports[0]
 assert(first?.revision&&first.results.length)
 const id=first.results[0].id
 assert(id)
 const groups=[]
 for(const r of reports){
   assert(r.success&&r.mode==='shard'&&r.revision===first.revision)
   for(const g of r.results){
     assert(g.id===id&&g.failed.length===0&&g.total===select([g.group]).get(g.group).length)
     groups.push(g.group)
   }
 }
 assert.deepEqual(groups.sort(),[...select().keys()].sort())
 return {id,revision:first.revision,groups:groups.length}
}
