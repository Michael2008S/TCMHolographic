import test from 'node:test'
import assert from 'node:assert/strict'
import {budgetPlan,reportBytes} from '../tools/web-budget.mjs'

const models=['body','chest','foot'].map(k=>'mesh-'+k+'-0123456789abcdef.bin')
const html='atlas.html'
const page=Buffer.from('<meta charset="UTF-8">简繁英三语 · 腕後'+[...models,models[0]].join(' '))
const worker=(names,files=[html,'index.html'])=>'const files='+JSON.stringify(files)+', meshes='+JSON.stringify(Object.fromEntries(names.map(n=>[n,'0'.repeat(64)])))+', revision="'+'1'.repeat(64)+'"\n'
test('首屏与离线按实际清单分别计字节，入口重复引用只计一次，拒绝丢件和非法字符',()=>{
 const plan=budgetPlan(html,page,worker(models))
 const sizes=new Map([[html,page.length],['index.html',13],['sw.js',20],...[10,30,70].map((n,i)=>[models[i],n])])
 const r=reportBytes(html,plan,sizes)
 assert.equal(r.first,page.length+40)
 assert.equal(r.offline,page.length+13+20+110)
 assert.equal(r.remainingMB,5000000-r.first)
 assert.equal(r.remainingMiB,5242880-r.first)
 sizes.delete(models[2])
 assert.throws(()=>reportBytes(html,plan,sizes),/资源无效/)
 for(const source of [worker(models.slice(1)),worker(models,['other.html']),worker(models,[html,'../secret']),worker(models,[html,html]),'throw Error()'])assert.throws(()=>budgetPlan(html,page,source))
 for(const invalid of [Buffer.concat([Buffer.of(255),page]),Buffer.from(models.join(' '))])assert.throws(()=>budgetPlan(html,invalid,worker(models)))
})
