import {shotKey,checkedPlan} from './shotOptions.js'
import {citationFor} from './lessonSources.js'
import {composeScript} from './guideScript.js'
import {evidenceIds,generateNarration} from './guideTools.js'

// A structural check never upgrades the editorial or professional review.
export function verifyGuide({task,rows,sources,relations,quiz,script}){
 const failures=[]
 const ids=new Set()
 if(!rows.length||rows.length>6)failures.push('镜头数不符合 1–6 镜限制')
 if(rows.reduce((n,r)=>n+r.seconds,0)!==task.seconds)failures.push('时长不符')
 for(const id of evidenceIds[task.topic]||[]){
   if(!sources.some(s=>s.id===id)||!rows.some(r=>r.citation===id))failures.push('缺少依据 '+id)
 }
 if(task.topic==='wrist'){
   for(const [id,to] of [['R03','thumb'],['R04','wrist'],['R05','index']]){
     if(!relations.some(e=>e.id===id&&e.from==='LU'&&e.to===to&&e.source))failures.push('缺少关系 '+id)
   }
 }
 for(const [index,r] of rows.entries()){
   const fail=text=>failures.push('第 '+(index+1)+' 镜 · '+text)
   if(!r.uid||ids.has(r.uid))fail('镜号重复')
   ids.add(r.uid)
   if(!r.cues?.length||r.cues.some((c,i)=>!c[1]||c[0]<0||c[0]>=1||(i?c[0]<=r.cues[i-1][0]:c[0]!==0)))fail('缺少有效讲稿')
   if(r.seconds!==r.step.seconds||shotKey(r.step)!==r.key)fail('画面或时长发生变化')
   if(task.topic==='wrist'&&r.step.side!==task.side)fail('腕侧不符')
   if(!Number.isInteger(r.seconds)||r.seconds<4||r.seconds>20)fail('单镜时长需为 4 至 20 秒整数')
   if(r.step.kind==='reading'){
     if(r.key!=='reading:'+r.citation)fail('对读编号无效')
   }else{
     try{
       const {view,axis,seconds}=r.step
       const [actual]=checkedPlan([r.key],[{index:0,seconds,view,axis}])
       if(view&&view!==actual.view||axis&&axis!==actual.axis)fail('不支持的机位')
     }catch{fail('无效镜头')}
     if(!r.proof.length)fail('缺少图示来源')
   }
   if(r.citation){
     const src=sources.find(s=>s.id===r.citation)
     const c=r.citationData
     if(!src||src.quote!==c?.quote||src.id!==c.id||src.revision!==c.revision||src.url!==c.url||
       citationFor(r,'zh-CN').relation.startsWith('作者联想'))fail('引文与镜头不符')
   }
 }
 if(quiz&&(!ids.has(quiz.target)||!quiz.choices[quiz.answer]))failures.push('测验缺少答案或回看目标')
 if(script){
   const base=generateNarration(task,rows,sources)
   const expected=composeScript({task,rows:base},script)
   if(rows.some((r,i)=>r.basis!==expected[i].basis||r.origin!==expected[i].origin||
     JSON.stringify(r.cues)!==JSON.stringify(expected[i].cues)))failures.push('动态讲稿与镜头依据不匹配')
 }else if(rows.some(r=>r.basis))failures.push('缺少动态讲稿编号')
 if(failures.length)throw Error(failures.join(' / '))
 return '时长、镜头与来源已匹配 · 内容待专业复核'
}
