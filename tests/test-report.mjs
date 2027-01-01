import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {select} from './test-plan.mjs'
import assert from 'node:assert/strict'

// A manual replay accepts only individual cases. Never let a blank input
// reach select([]), which deliberately selects the entire suite.
export function replayKeys(input){
 const keys=(input||'').trim().split(/\s+/)
 if(keys.length>6||new Set(keys).size!==keys.length||keys.some(key=>!/^[\w-]+\/[\w-]+$/.test(key)))
   throw Error('请指定 1 至 6 个不重复的组名/用例名')
 try{select(keys)}catch{throw Error('复测清单含未知用例')}
 return keys
}

// One logical test still requires the two complete classroom journeys.
export function caseViews(group,name){
 return group==='time'&&name==='linkedBooks'?['desktop','phone']:['']
}

// Limit each child process independently of individual UI assertions.
export function caseLimit(group,name){
 if(group==='time'&&name==='linkedBooks')return 1500000
 // Both viewports run the full time atlas and all six-channel lessons in one process.
 if(group==='time'&&name==='clockComparison')return 2400000
 return name==='film'?2400000:480000
}

export function studyCount(view,log){
 const markers=Array.from(log.matchAll(/^联读目录回查完成 (desktop|phone) (\d+)$/gm))
 if(markers.length!==1||markers[0][1]!==view)return 0
 const n=Number(markers[0][2])
 return Number.isSafeInteger(n)&&n>=234?n:0
}

export function combineViews(group,name,rows){
 const wanted=caseViews(group,name)
 assert.deepEqual(rows.map(r=>r.view),wanted,'缺少视口或重复执行')
 if(!wanted[0])return rows[0]
 const failed=rows.find(r=>r.code!==0||!Number.isSafeInteger(r.count)||r.count<234||r.count!==rows[0].count)
 const item=failed||rows[0]
 return {name,code:failed&&item.code===0?1:item.code,signal:item.signal,log:item.log,
   ms:rows.reduce((sum,r)=>sum+r.ms,0),views:rows}
}

// Raw Playwright messages can contain page text, local paths or selections.
// Only fixed error classes, validated case names and numbers may reach CI.
export function failureSummary(group,item,log=''){
 const key=group+'/'+item.name
 replayKeys(key)
 const ms=Number.isSafeInteger(item.ms)?item.ms:0
 const frame=log.split('\n').find(line=>/^\s*at /.test(line)&&line.includes('/tests/'+item.name+'.mjs:'))
 const pos=frame?.match(/\.mjs:(\d{1,6}):(\d{1,5})\)?(?: \{)?\s*$/)
 const kind=item.signal==='SIGTERM'&&ms>=item.limit?'超时终止':item.signal?'进程中止':
   /AssertionError|ERR_ASSERTION/.test(log)?'断言失败':
   /TimeoutError|Timeout \d+ms exceeded/.test(log)?'浏览器等待超时':
   /Target page, context or browser has been closed/.test(log)?'浏览器已关闭':'执行失败'
 return [key,kind,ms+'ms',...(pos?['L'+pos[1]+'#'+pos[2]]:[])].join(' ')
}

export function verifyCases(groups,keys,{historical=false}={}){
 const actual=groups.flatMap(g=>g.tests.map(t=>g.group+'/'+t.name))
 const expected=[...select(keys)].flatMap(([g,names])=>names.map(n=>g+'/'+n))
 assert.deepEqual(actual.sort(),expected.sort(),'预览清单缺失、重复或越界')
 assert.equal(new Set(groups.map(g=>g.id)).size,1,'混用多个构建')
 assert(groups.every(g=>g.tests.every(t=>t.code===0)),'存在失败用例')
 for(const g of groups)for(const t of g.tests){
   if(!caseViews(g.group,t.name)[0]||historical&&!t.views)continue
   assert.equal(combineViews(g.group,t.name,t.views).code,0,'联读双端回查未通过')
 }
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
 for(const row of rows)if(row.views)lines.push('','## 联读目录分端回查','',
  ...row.views.map(v=>'- ['+v.view+']('+v.log+') '+(v.code===0&&v.count?v.count+' 课':'未通过')+' · '+(v.ms/1000).toFixed(1)+' 秒'))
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
   verifyCases(groups,undefined,{historical:true})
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
