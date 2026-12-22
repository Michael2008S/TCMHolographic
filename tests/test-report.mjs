import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {select} from './test-plan.mjs'
import assert from 'node:assert/strict'

export function verifyCases(groups,keys){
 const actual=groups.flatMap(g=>g.tests.map(t=>g.group+'/'+t.name))
 const expected=[...select(keys)].flatMap(([g,names])=>names.map(n=>g+'/'+n))
 assert.deepEqual(actual.sort(),expected.sort(),'预览清单缺失、重复或越界')
 assert.equal(new Set(groups.map(g=>g.id)).size,1,'混用多个构建')
 assert(groups.every(g=>g.tests.every(t=>t.code===0)),'存在失败用例')
}

export function unitNames(text){
 const section=text.split(/^ℹ tests /m)
 const count=parseInt(section[1],10)
 const names=[...section[0].matchAll(/^✔ (.*) \([\d.]+ms\)$/gm)].map(m=>m[1])
 assert.equal(names.length,count,'缺少可核对的单测明细，需使用 Node spec 报告')
 return names
}

export async function markdown(cwd,report,checks){
 const rows=checks.flatMap(group=>group.tests.map(t=>({...t,key:group.group+'/'+t.name})))
 const failed=rows.filter(r=>r.code!==0)
 const lines=['# 观络自动化检查','',report.mode+' · '+(report.success?'通过':'失败')+' · '+(report.ms/1000).toFixed(1)+' 秒',
  '',report.jobs.length+' 个任务，'+checks.length+' 个预览组，'+rows.length+' 个预览用例。','',
  '| 任务 | 状态 | 秒 |','| --- | --- | ---: |',
  ...report.jobs.map(j=>'| ['+j.name+']('+j.log+') | '+(j.status===0?'通过':j.signal||'失败')+' | '+(j.ms/1000).toFixed(1)+' |')]
 if(report.unmapped?.length)lines.push('','## 需核对覆盖的改动','','以下文件补测了首页、搜索和画面上下文，尚无专门映射。','',...report.unmapped.map(file=>'- '+JSON.stringify(file)))
 if(failed.length)lines.push('','## 失败定位','',...failed.map(r=>'- ['+r.key+']('+r.log+')'))
 if(rows.length)lines.push('','## 最慢的预览用例','',...rows.sort((a,b)=>b.ms-a.ms).slice(0,8).map(r=>'- ['+r.key+']('+r.log+') '+(r.ms/1000).toFixed(1)+' 秒'))
 await writeFile(join(cwd,'report.md'),lines.join('\n')+'\n')
}

const json=async file=>JSON.parse(await readFile(file,'utf8'))
export async function compare(before,after){
 const baseline=await json(join(before,'results.json')),current=await json(join(after,'results.json'))
 assert(baseline.success&&current.success&&current.mode==='full','仅允许比较通过的完整回归')
 assert.deepEqual(current.jobs.map(t=>t.name).sort(),baseline.jobs.map(t=>t.name).sort())
 const next=join(after,'.work','next')
 for(const [data,path] of [[baseline,before],[current,next]]){
   const groups=await Promise.all(data.results.map(g=>json(join(path,'check-'+g.group+'.json'))))
   verifyCases(groups)
 }
 const old=unitNames(await readFile(join(before,'full.log'),'utf8'))
 const names=unitNames(await readFile(join(after,'logs/unit.log'),'utf8'))
 const extras=[...names]
 for(const name of old){
   const i=extras.indexOf(name)
   assert(i>=0,'缺少单测 '+name)
   extras.splice(i,1)
 }
 const first=await json(join(before,'compatibility.json')),second=await json(join(next,'compatibility.json'))
 // The sender imports package.json (including npm scripts). Compare everything
 // except its page fingerprint, which is reported separately below.
 const ids=[first.sender.id,second.sender.id]
 for(const key of Object.keys(first)){
   if(key==='sender')assert.equal(first.sender.version,second.sender.version)
   else assert.deepEqual(second[key],first[key],'接收矩阵有差异 '+key)
 }
 const ms=baseline.ms??baseline.jobs.reduce((n,j)=>n+j.ms,0)
 const result={ids,baselineMs:ms,currentMs:current.ms,savedMs:ms-current.ms,
   savedPercent:+(100*(1-current.ms/ms)).toFixed(2),jobs:current.jobs.length,groups:current.results.length,
   cases:current.results.reduce((n,r)=>n+r.total,0),priorUnits:old.length,currentUnits:names.length,
   extraUnits:extras,receivers:second.receivers.length,examples:second.examples.length,
   passages:second.verses.reduce((n,r)=>n+r.passages.length,0),pairs:second.verses.reduce((n,r)=>n+r.pairs.length,0),
   decks:second.decks.reduce((n,r)=>n+r.opened.length,0),levels:second.levels.length,
   endpoints:second.endpoints.length,trialEndpoints:second.trialEndpoints.length}
 return result
}
