import {canonical,digest,choices} from './packReview.js'
import {lessonEdition} from './lessonEdition.js'
import {word} from './timeWords.js'

const currentBuild=()=>globalThis.document?.querySelector('meta[name=guanluo-build]')?.content
const validBuild=id=>typeof id==='string'&&/^[a-f0-9]{10}$/.test(id)
const today=()=>{
 const now=new Date()
 return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const scopes=['text','space','relation','translation','rights']
export function scopedReview(file,scope){
 if(!scopes.includes(scope))throw Error('请核对专项范围')
 const {statement,...base}=file
 return {...base,scope,rows:file.rows.map(row=>({...row,status:'pending',feedback:''}))}
}
export function applicableShots(file,scope){
 return file.rows.filter(r=>scope==='space'?!r.key.startsWith('reading:')&&!(file.scope&&/^chain:G3[567](:|$)/.test(r.key)):
   scope==='relation'?/^(chain|relation|belongs|recap):/.test(r.key):true).map(r=>r.number)
}
export async function reviewCopy(pack,lang,origin=currentBuild()){
 const snapshot=structuredClone(pack)
 const edition=lessonEdition(snapshot,lang,true)
 if(origin!==null&&origin!==undefined&&!validBuild(origin))throw Error('原稿构建号无效')
 return {format:'guanluo-line-review-1',lang,pack:snapshot,...(origin?{origin}:{}),hash:await digest(origin?{origin,snapshot}:snapshot),
   rows:edition.rows.map(r=>({number:r.number,key:r.key,quote:r.quote||'',source:r.ref,
     reading:r.plain,comment:r.note||'',status:'pending',feedback:''}))}
}

export function reviewStatement(file,{reviewer,date,scope,evidence,build}){
 const valid=s=>typeof s==='string'&&s.trim()&&s.length<=120&&!/[<>\u0000-\u001f]/.test(s)
 if(file.scope&&file.scope!==scope)throw Error('意见仅适用于原专项')
 const targets=applicableShots(file,scope)
 const rows=file.rows.filter(r=>targets.includes(r.number))
 if(!targets.length)throw Error('没有适用于此复核范围的镜头')
 if(![reviewer,date,evidence,build].every(valid)||!validBuild(build)||date>today()||!['text','space','rights','translation','relation'].includes(scope)||
   !/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||
   rows.some(r=>!['issue','checked'].includes(r.status)||r.status==='issue'&&!r.feedback.trim()))throw Error('请逐镜核对，并填写复核人、实际日期、范围与凭据编号')
 return {reviewer,date,scope,evidence,build,...(file.origin?{origin:file.origin,targets}:{}),hash:file.hash,lang:file.lang,
   conclusion:rows.some(r=>r.status==='issue')?'revise':'checked'}
}

export async function compareReview(current,file){
 const invalid=()=>{throw Error('请核对复核文件、原稿与逐镜意见')}
 if(!['en','zh-CN','zh-Hant'].includes(file?.lang)||!file.pack?.id)invalid()
 let expected=await reviewCopy(file.pack,file.lang,file.origin??null)
 if(Object.hasOwn(file,'scope'))expected=scopedReview(expected,file.scope)
 const allowed=applicableShots(expected,expected.scope)
 if(!Array.isArray(file.rows)||file.rows.length!==expected.rows.length)invalid()
 for(const [i,row] of file.rows.entries()){
   if(!Object.hasOwn(choices,row?.status)||typeof row.status!=='string'||typeof row.feedback!=='string'||
      row.feedback.length>300||row.status==='issue'&&!row.feedback.trim())invalid()
   if(file.scope&&!allowed.includes(i+1)&&(row.status!=='pending'||row.feedback))invalid()
   Object.assign(expected.rows[i],{status:row.status,feedback:row.feedback})
 }
 if(file.statement)expected.statement=reviewStatement(expected,file.statement)
 // A pre-4.32.1 summary displayed the first walking reference on G37.
 // Accept only that exact historical rendering, never an arbitrary source.
 const updates=new Map()
 if(canonical(expected)!==canonical(file)){
   if(file.origin!=null||file.scope)invalid()
   const edition=lessonEdition(expected.pack,file.lang)
   for(const [i,r] of expected.rows.entries()){
     if(r.source===file.rows[i].source)continue
     const old=edition.rows[i].refs[0]
     if(r.key!=='chain:G37'||old?.key!=='graph/G35'||old.label!==file.rows[i].source||r.quote)invalid()
     updates.set(i,r.source)
     r.source=old.label
   }
   if(!updates.size||canonical(expected)!==canonical(file))invalid()
 }
 const now=await reviewCopy(current,file.lang,file.origin??null)
 const original=expected.pack.data.scenes,items=current.data.scenes
 const matched=new Set()
 const rows=expected.rows.map((r,i)=>{
   const before=original[i]
   const index=before.uid?items.findIndex(s=>s.uid===before.uid):items.findIndex((s,j)=>!matched.has(j)&&canonical(before)===canonical(s))
   if(index>=0)matched.add(index)
   return {...r,numberNow:index+1,removed:index<0,moved:index>=0&&index!==i,
     ...(updates.has(i)?{currentSource:updates.get(i)}:{}),
     revised:updates.has(i)||index<0||canonical(before)!==canonical(items[index])}
 })
 if(file.pack.id!==current.id&&!original.some(s=>s.uid&&items.some(t=>s.uid===t.uid)))invalid()
 return {same:!updates.size&&expected.hash===now.hash,historical:updates.size>0,rows,statement:expected.statement,
   added:items.flatMap((s,i)=>matched.has(i)?[]:[i+1])}
}

export function mountReview(host,get,lang,save,guarded){
 const w=(a,b)=>word(a,b,lang())
 const out=document.createElement('div'),input=document.createElement('input')
 input.type='file';input.accept='.json'
 const button=(title,fn)=>{
   const b=document.createElement('button')
   b.textContent=title;b.onclick=guarded(fn);host.append(b)
 }
 let report,epoch=0,external=false,imported
 const drafts=new Map()
 const fields=document.createElement('details'),label=document.createElement('summary')
 label.textContent=w('登记专项复核 · 需另行核实身份与凭据','Record scoped review · verify identity and evidence separately')
 fields.append(label)
 const scope=document.createElement('select')
 for(const [key,title] of Object.entries({text:w('原文','Text'),space:w('空间','Space'),relation:w('关系依据','Relations'),rights:w('授权','Rights'),translation:w('翻译','Translation')}))scope.add(new Option(title,key))
 const who=document.createElement('input'),date=document.createElement('input'),evidence=document.createElement('input')
 who.placeholder=w('复核人或授权代号','Reviewer ID');date.type='date';date.max=today();evidence.placeholder=w('凭据编号，请勿填私人联系方式','Evidence ID, no contact details')
 fields.append(scope,who,date,evidence)
 const build=currentBuild()
 const applies=document.createElement('p')
 fields.append(applies)
 function refreshScope(){
   const targets=report&&applicableShots(report,scope.value)
   for(const field of out.querySelectorAll('[data-scope-shot]'))field.disabled=!targets?.includes(+field.dataset.scopeShot)
   applies.textContent=!targets?'':targets.length?w('专项适用镜次 · ','Applicable shots · ')+targets.join(', '):w('不适用 · 无对应镜头','Not applicable to these shots')
 }
 scope.onchange=()=>{
   if(!report)return
   drafts.set(report.scope,{report,who:who.value,date:date.value,evidence:evidence.value})
   const saved=drafts.get(scope.value)
   report=saved?.report??scopedReview(report,scope.value)
   who.value=saved?.who||'';date.value=saved?.date||'';evidence.value=saved?.evidence||''
   show({same:true,rows:report.rows,title:report.pack.title,statement:report.statement})
 }
 const standalone=document.createElement('input')
 standalone.type='checkbox'
 const independent=document.createElement('label')
 independent.append(standalone,w('作为外部复核者打开原稿，不覆盖编辑区','Open a review copy independently'))
 standalone.onchange=()=>clear()
 function clear(){imported?.remove();imported=null;drafts.clear();out.replaceChildren();input.value='';epoch++;report=null;refreshScope();external=false;who.value=date.value=evidence.value=''}
 function show(result){
   refreshScope()
   out.replaceChildren()
   out.append(result.imported?w('原始意见，独立留存。','Original comments, kept separately.'):result.same?w('同稿 · 仅为外部意见，未签认','Same draft · unsigned comments'):
     w('稿件已变，旧意见仅供对照，请重新送审。','Changed draft. Request a fresh review.'))
   if(result.historical)out.append(w(' · 历史出处已校订，原意见只读，请重新核对标记镜头。',' · Historical sources changed. Read only. Review the marked shots again.'))
   if(external)out.append(w(' · 外部稿件 · ',' · External draft · ')+result.title)
   if(result.statement){
     const s=result.statement
     out.append(' · '+[s.scope,s.reviewer,s.date,s.evidence,s.build,s.conclusion].join(' · '))
     if(s.origin)out.append(w(' · 原稿构建 ',' · Draft build ')+s.origin+w(' · 适用镜次 ',' · Shots ')+s.targets.join(', '))
     if(!result.same||s.build!==build||s.origin!==build)out.append(w(' · 超出复核版本，仅供参考',' · Different revision, historical only'))
   }
   if(result.added?.length)out.append(w(' · 新镜 ',' · Added ')+result.added.join(', '))
   for(const r of result.rows){
     const p=document.createElement('p')
     p.textContent=[r.number,r.key,r.quote,r.source,r.currentSource?' → '+r.currentSource:'',r.reading,r.comment,r.removed?w('已删除','Removed'):r.moved?' → '+r.numberNow:'',r.revised?w('此镜已修改','Changed'):'',r.status,r.feedback].filter(Boolean).join(' · ')
     out.append(p)
     if(!result.same)continue
     const select=document.createElement('select'),text=document.createElement('textarea')
     for(const [key,label] of Object.entries(choices))select.add(new Option(lang()==='en'?key:label,key))
     select.value=r.status;text.value=r.feedback;text.maxLength=300;text.placeholder=w('退修时请说明原因','Explain requested revisions')
     select.onchange=()=>{report.rows[r.number-1].status=select.value}
     text.oninput=()=>{report.rows[r.number-1].feedback=text.value}
     select.dataset.scopeShot=text.dataset.scopeShot=r.number
     out.append(select,text)
   }
   refreshScope()
 }
 button(w('逐镜核对','Review shots'),async()=>{
   clear()
   const ticket=epoch,file=await reviewCopy(get(true),lang())
   if(ticket===epoch){report=scopedReview(file,scope.value);show({same:true,rows:report.rows})}
 })
 fields.append(w('每个专项单独导出。切换暂存于本页，改稿或离开前请分别下载。','Download each scope before editing or leaving.'))
 button(w('导出当前专项与原稿','Export this scope and draft'),async()=>{
   const file=structuredClone(report)
   if(!file||!document.getElementById('workConsent').checked)throw Error(w('请先逐镜核对并确认分发许可','Review the draft and confirm rights first'))
   const ticket=epoch
   delete file.statement
   if(who.value||date.value||evidence.value)file.statement=reviewStatement(file,{reviewer:who.value,date:date.value,scope:scope.value,evidence:evidence.value,build})
   if((await compareReview(external?file.pack:get(),file)).same&&ticket===epoch)save(file.pack.id+'-'+file.scope+'-review.json',JSON.stringify(file,null,2),'application/json')
 })
 input.onchange=guarded(async()=>{
   const file=input.files[0]
   if(!file)return
   clear()
   if(file.size>262144)throw Error('文件过大')
   const ticket=epoch,data=JSON.parse(await file.text()),result=await compareReview(standalone.checked?data.pack:get(),data)
   if(ticket!==epoch)return
   external=standalone.checked
   // Imported opinions are evidence, never a pre-checked new assessment.
   report=result.same?scopedReview(data,data.scope||data.statement?.scope||scope.value):null
   if(report)scope.value=report.scope
   const history=document.createElement('details')
   const summary=document.createElement('summary')
   summary.textContent=w('查看导入的原始意见 · 只读','Imported opinions · read only')
   history.append(summary)
   show({...result,imported:result.same,same:false,title:data.pack.title})
   if(report){
     history.append(...out.childNodes)
     show({same:true,rows:report.rows,title:data.pack.title})
     out.before(history);imported=history;history.open=true
   }
 })
 host.append(independent,input,out,fields)
 return clear
}
