import {studyPieces} from './detailAtlas.js'
import {word} from './timeWords.js'

// Public identifiers only. Tests compare these groups with the mesh audit,
// keeping the large face tables out of the classroom bundle.
export function courseSpace(lesson,step){
 const w=(cn,en)=>word(cn,en,lesson.lang)
 if(lesson.id==='pulmonary')return {
   title:w('左肺上叶 · 9 段待核','Left upper lobe · 9 segments pending review'),
   intro:w('可看分支走向。叶壳有开放边缘，以下分支只与外形并列看，不能据此判断是否在叶内。','Follow the branches. The lobe shell has open edges. Compare these branches alongside it without inferring containment.'),
   groups:[
     [w('三轴范围超出，待核静脉归属与叶界','Outside axial bounds. Check vein assignment and lobe boundaries.'),['FJ2943','FJ2942','FJ2941','FJ2939']],
     [w('仅斜向投影超出，待核静脉分段','Oblique projection only. Check vein segments.'),['FJ2940','FJ2934','FJ2935']],
     [w('仅斜向投影超出，待核动脉起点和气道归属','Oblique projection only. Check artery origin and airway assignment.'),['FJ2897','FJ2475']]
   ]}
 if(lesson.id!=='wrist-bridge'||!step?.quote||!['L','R'].includes(lesson.side))return
 const prefix='wrist-'+lesson.side+'-'
 return {
   title:lesson.side==='L'?w('左腕 · 视角待核','Left wrist · Views pending review'):w('右腕 · 视角待核','Right wrist · Views pending review'),
   intro:w('另查正中神经与月骨的固定视线。它们不能证明古文里的路线，也不能从投影判断接触。','Separate fixed views of the median nerve and lunate. Projections establish neither the route in the text nor tissue contact.'),
   groups:[
     [w('正面、背面各有共同命中点，仅该视线可比较前后','Front and back each have a shared hit. Compare depth only along that ray.'),[prefix+0,prefix+1]],
     [w('同侧外方、后上斜位没有共同命中点，只能并列看，前后待核','Lateral and upper rear oblique views lack a shared hit. Compare side by side. Depth remains unresolved.'),[prefix+2,prefix+3]]
   ]}
}

// Keep the room lightweight. IDs are checked against the actual fixed
// camera audit in tests, without shipping the full ray triangle tables.
export function observationRows(lesson,step){
 const space=courseSpace(lesson,step)
 if(!space)return []
 const w=(a,b)=>word(a,b,lesson.lang)
 if(lesson.id==='pulmonary'){
   const parts=studyPieces('pulmonary')
   return space.groups.flatMap(([limit,ids])=>ids.map(id=>{
     const part=parts.find(p=>p.items?.some(item=>item.source===id))
     const item=part?.items.find(item=>item.source===id)
     if(!item)throw Error('分支编号需复核 '+id)
     return {id,label:lesson.lang==='en'?item.name:w(part.label,item.name),
       detail:[item.name,item.fma,w('参照叶壳','Lobe reference')+' FMA7370',limit].join(' · ')}
   }))
 }
 const ids=lesson.side==='L'?['498796664','545245167']:['874085510','351627303']
 const names=[w('正面','Front'),w('背面','Back'),w('同侧外方','Lateral'),w('后上斜位','Upper rear oblique')]
 const parts=[w('正中神经','Median nerve'),w('月骨','Lunate')]
 return names.map((label,n)=>({id:'wrist-'+lesson.side+'-'+n,label,detail:[
   ...parts.map((part,i)=>part+' ZA-'+ids[i]),
   n<2?w('有共同命中。仅此固定视线可比前后，不能判断接触。','Shared hit. Compare depth on this ray only. Contact is unresolved.'):
   w('无共同命中。只看方向，不能判断前后。','No shared hit. Compare direction only. Depth is unresolved.')
 ].join(' · ')}))
}
function observationEntry(value){
 if(typeof value==='string')return {state:['checked','reserve'].includes(value)?value:'pending'}
 const {state,reason='',evidence='',capture}=value||{}
 const documented=reason.trim()&&evidence.trim()&&capture
 return {state:documented&&['checked','reserve'].includes(state)?state:'pending',reason,evidence,capture}
}
export function observationReport(lesson,step,records,build){
 return {format:'guanluo-spatial-notes/1',build,lesson:lesson.id,approved:false,
   rows:observationRows(lesson,step).map(({id,detail})=>({id,detail,...observationEntry(records.get(id))}))}
}
export function showObservationRows(host,lesson,step,selected,records,capture){
 const collect=records&&lesson.id==='pulmonary'
 const w=(a,b)=>word(a,b,lesson.lang)
 for(const {id,label,detail} of observationRows(lesson,step)){
   const row=document.createElement('details'),name=document.createElement('summary'),p=document.createElement('p')
   name.textContent=id+' · '+label;p.textContent=detail
   row.append(name,p)
   if(collect){
     const select=document.createElement('select')
     select.setAttribute('aria-label',id)
     for(const [key,text] of [['pending',w('待核','Pending')],['checked',w('已逐项查看','Inspected')],['reserve',w('保留意见','Reservation')]])select.add(new Option(text,key))
     const old=records.get(id)||{}
     select.value=old.state||'pending'
     const input=(placeholder,initial)=>{
       const el=document.createElement('input')
       el.placeholder=placeholder;el.setAttribute('aria-label',id+' · '+placeholder)
       el.maxLength=160;el.value=initial||''
       return el
     }
     const reason=input(w('观察理由，不填个人信息','Reason, no personal data'),old.reason)
     const evidence=input(w('证据编号','Evidence ID'),old.evidence)
     const save=document.createElement('button'),hint=document.createElement('small')
     save.textContent=w('记录当前观察角与阶段','Capture angle and phase')
     const update=(frame=records.get(id)?.capture)=>{
       const record={state:select.value,reason:reason.value,evidence:evidence.value,capture:frame}
       records.set(id,record)
       hint.textContent=observationEntry(record).state==='pending'?w('未齐或待核，按待核导出','Pending until documented'):w('已记录，未签核','Recorded, no approval')
     }
     select.onchange=reason.oninput=evidence.oninput=()=>update()
     save.onclick=()=>{const frame=capture?.();if(frame)update(frame);else hint.textContent=w('等待模型就绪','Wait for the model')}
     row.append(select,reason,evidence,save,hint)
     update()
   }
   row.open=id===selected;host.append(row)
 }
 if(collect){
   const file=document.createElement('button')
   file.textContent=w('导出本次九段观察 · 不作签核','Export nine observations · No approval')
   file.onclick=()=>{
     const build=document.querySelector('meta[name=guanluo-build]').content
     const a=document.createElement('a')
     a.download='pulmonary-'+build+'.json'
     a.href=URL.createObjectURL(new Blob([JSON.stringify(observationReport(lesson,step,records,build),null,2)],{type:'application/json'}))
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
   host.append(file)
 }
}
