import {fromStep,storySteps,validatePack} from './extensionPacks.js'
import {checkedLocalPlan,shotKey} from './shotOptions.js'
import {makerText as say,workName} from './creatorLanguages.js'
import {storySheet,downloadText} from './storySheet.js'
import {renderShots} from './shotEvidence.js'

export const secondsOf=list=>list.reduce((sum,s)=>sum+s.seconds,0)

// A local lecture allows 30 seconds per shot, while every v1 document
// requires 4–20 seconds. Split a long hold without losing the original ID,
// camera or side. Never divide one hold across two documents.
export function timedStory(list,original){
 const scene=(s,index,seconds)=>{
   const source=original?.[index]
   if(!source)return fromStep({...s,seconds})
   if(source.key!==shotKey(s))throw Error('请重新核对镜头与引文')
   return {...source,seconds}
 }
 const shorter=list.map((s,i)=>scene(s,i,Math.min(s.seconds??(s.kind==='route'?10:7),20)))
 const preview=storySteps({data:{scenes:shorter}})
 if(!list.some(s=>s.seconds>20))return {items:shorter}
 const steps=checkedLocalPlan(list.map(shotKey),list.map(({seconds,view,axis},index)=>({index,seconds,view,axis})))
 const parts=[[]]
 for(const [index,step] of steps.entries()){
   const n=step.seconds
   const group=n>20?[Math.ceil(n/2),Math.floor(n/2)]:[n]
   if(parts.at(-1).length+group.length>6)parts.push([])
   for(const [j,seconds] of group.entries()){
     const copy=scene(step,index,seconds)
     if(j)delete copy.start
     parts.at(-1).push(copy)
   }
 }
 return {steps,parts,shorter,total:secondsOf(steps),short:secondsOf(preview)}
}
export function seriesCopies(plan,base){
 return {format:'guanluo-library/1',rows:plan.parts.map((scenes,i)=>{
   const name=(i+1)+'/'+plan.parts.length+' · '+workName(plan.steps[0]).slice(0,42)
   const item=validatePack({...base,title:name,id:base.id.slice(0,44)+'-p'+(i+1),data:{scenes}})
   return {name,item}
 })}
}

export function offerDuration(host,plan,{base,keep,shorten,play,message,language}){
 const {total,short,steps,parts}=plan
 host.hidden=false
 const add=(parent,tag,text='')=>{
   const el=document.createElement(tag)
   el.textContent=text
   parent.append(el)
   return el
 }
 const button=(label,id,fn)=>{
   const b=add(host,'button',label)
   b.type='button';b.dataset.edit=id
   b.onclick=()=>{try{fn()}catch(e){message(e.message,true)}}
 }
 const copies=seriesCopies(plan,base)
 add(host,'small',say('原稿未动。完整讲解分 '+parts.length+' 段，超过 20 秒的镜头在旧格式中连续出现两次。导出后在“我的作品”导入分段文件。','Original unchanged. '+parts.length+' parts. Shots over 20 s repeat in the compatible copies. Import the collection in My works.'))
 const preview=add(host,'details')
 add(preview,'summary',say('核对原镜头、来源与待审说明','Review original shots, references and review status'))
 renderShots(add(preview,'div'),steps)
 button(say('预览完整讲解','Preview full tour'),'preview-long',()=>play(steps))
 button(say('保留当前稿','Keep current draft'),'keep',keep)
 button(say('改用 '+short+' 秒版','Use '+short+' s version'),'shorten',()=>shorten(plan.shorter))
 const consent=add(host,'label')
 consent.className='makerConfirm'
 const check=add(consent,'input')
 check.type='checkbox'
 add(consent,'span',say('确认沿用署名、编排许可与资料说明，分段未带入旧稿逐镜批注。','Confirm byline, licence and sources. Old shot notes are excluded.'))
 add(host,'small',[base.author,base.license,base.source].join(' · '))
 const publish=fn=>()=>{
   if(!check.checked)throw Error(say('请先确认分段的署名、许可和说明。','Confirm credits and licence first.'))
   fn()
   message(say('已导出。当前编辑和已存草稿均未改变。','Exported without changing your drafts.'))
 }
 button(say('下载完整分段作品','Download all parts'),'save-series',publish(()=>downloadText(base.id+'-series.json',JSON.stringify(copies))))
 button(say('下载完整讲义','Download full handout'),'sheet-series',publish(()=>downloadText(base.id+'-series.html',storySheet(copies.rows.map(r=>r.item),language()),'text/html')))
 for(const [i,{item}] of copies.rows.entries()){
   const n=secondsOf(item.data.scenes)
   button(say('单独下载第 '+(i+1)+' 段 · '+n+' 秒','Download part '+(i+1)+' · '+n+' s'),'part',publish(()=>downloadText(item.id+'.json',JSON.stringify(item))))
 }
 message(say('原讲解 '+total+' 秒，单份最多 '+short+' 秒。请选择保留完整时长或缩短。','Original '+total+' s, single draft '+short+' s. Keep the full duration or shorten it.'))
}
