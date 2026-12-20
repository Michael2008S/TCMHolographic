import {traditionalText} from './chineseScript.js'

// Fixed, mutually exclusive groups. Never emit raw rows, roles, references,
// review files or arbitrary strings from an approval record.
export const progressGroups=[
 ['graph','图谱关系','Graph links'],
 ['shot','分镜讲稿','Shot scripts'],
 ['model','模型与动态','Models and motion'],
 ['language','译文与界面','Translations'],
 ['reading','原典与讲解','Texts and lessons'],
 ['theme','专题与体验','Topics and tours'],
 ['other','其他内容','Other content'],
 ['signoff','签核与摘要','Sign-offs and digest']
]
const natural=n=>{
 if(!Number.isSafeInteger(n)||n<0)throw Error('无效的复核计数')
 return n
}
export function publicProgress(summary,version,build){
 if(typeof summary?.digest!=='string'||typeof version!=='string'||typeof build!=='string'||typeof summary.matching!=='boolean'||!/^[a-f0-9]{64}$/.test(summary.digest)||!/^\d+\.\d+\.\d+(?:-preview\.\d+)?$/.test(version)||!/^[a-f0-9]{10}$/.test(build))throw Error('复核摘要未绑定有效构建')
 const matching=summary.matching===true
 const signed=natural(summary.signed)
 if(signed>3||!matching&&signed)throw Error('签核状态不一致')
 if(!Array.isArray(summary.groups)||summary.groups.length!==progressGroups.length)throw Error('复核类别不完整')
 const groups=progressGroups.map(([id])=>{
   const row=summary.groups.find(r=>r.id===id)
   const total=natural(row?.total),pending=natural(row?.pending)
   if(pending>total)throw Error('待核计数超过总数')
   return {id,total,pending}
 })
 const gates=groups.find(g=>g.id==='signoff')
 if(gates.total!==4||(matching?gates.pending!==3-signed:gates.pending<1))throw Error('签核与摘要计数不一致')
 const sum=key=>groups.reduce((n,g)=>n+g[key],0)
 const total=sum('total'),pending=sum('pending')
 if(total!==summary.total||pending!==summary.pending)throw Error('复核清单统计不一致')
 return {format:'guanluo-review-progress',schema:1,version,build,digest:summary.digest,total,pending,signed,matching,groups}
}
export function progressMarkup(data,lang='zh-CN'){
 const en=lang==='en'
 const say=(cn,text)=>en?text:lang==='zh-Hant'?traditionalText(cn):cn
 const {version,build,total,pending,matching,signed,digest,groups}=publicProgress(data,data.version,data.build)
 const lines=groups.map(({id,total,pending},i)=>{
   const [,cn,label]=progressGroups[i]
   return `<tr data-area="${id}"><th scope="row">${say(cn,label)}</th><td>${total}</td><td>${total-pending}</td><td>${pending}</td></tr>`
 }).join('')
 return `<section class="publicCounts">
  <p class="progressBuild">v${version} · ${say('构建','Build')} ${build}</p>
  <strong>${say('待核对','Pending')} ${pending} / ${total}</strong>
  <p>${say('本版署名与许可、医学和空间定位签核','Licensing, content and spatial sign-offs for this version')} <span style="white-space:nowrap">${signed} / 3</span> · ${matching?say('摘要匹配','Digest matched'):say('摘要尚未匹配','Digest unmatched')}</p>
  <table>
   <caption>${say('按复核清单统计，每项只计一次','Review checklist · Each entry counted once')}</caption>
   <thead><tr><th>${say('类别','Group')}</th><th>${say('共计','All')}</th><th>${say('满足条件','Met')}</th><th>${say('待核','Due')}</th></tr></thead>
   <tbody>${lines}</tbody>
  </table>
  <p>${say('“满足条件”指该条目在清单中的要求已满足。分镜按复核编号计数，多个侧别和视角可共用一个编号。待核数表示复核工作量。自动化测试不计入签核。','Met counts individual checklist conditions. Sides or views may share one script ID. Pending items describe work remaining. Automated tests do not count as sign-offs.')}</p>
  <p>${say('内容摘要','Content digest')} · SHA-256<br><code>${digest}</code></p>
 </section>`
}
