import {readPrevious,compareChecklist,maxChecklist,changeNames,changeMatches} from './review-diff.mjs'
const $=id=>document.getElementById(id)
export function compareUI(rows,text,render){
 let diff
 const choice=$('diffKind'),input=$('oldList'),message=$('diffStatus')
 const update=next=>{
   diff=next
   choice.value=next?'changed':''
   choice.hidden=$('clearDiff').hidden=!next
   $('retired').replaceChildren()
   $('diffError').textContent=''
   message.textContent=''
   if(next){
     const {digest,removed,counts}=next
     message.textContent='上版 '+digest.slice(0,12)+'…　'+Object.entries(counts).map(([k,n])=>changeNames[k]+' '+n).join(' · ')+' · 移除 '+removed.length
     if(removed.length){
       const block=text($('retired'),'details','')
       text(block,'summary','查看已移除编号')
       for(const [id,name] of removed)text(block,'p',id+'　'+name)
     }
   }
   render()
 }
 function show(view,r){
   if(!diff)return
   const {kind,changes,refs}=diff.byKey.get(r.key)
   const box=text(view,'section','')
   box.className='diffDetail'
   text(box,'b',changeNames[kind]+(refs.length?' · 需重看引用 '+refs.join('、'):''))
   for(const [label,old,now] of changes){
     const item=text(box,'details','')
     text(item,'summary',label+'对照')
     text(item,'strong','上版')
     text(item,'p',old||'空')
     text(item,'strong','本版')
     text(item,'p',now||'空')
   }
 }
 choice.onchange=()=>render()
 $('clearDiff').onclick=()=>update(null)
 $('pickList').onclick=()=>input.click()
 input.onchange=async()=>{
   const file=input.files[0]
   if(!file)return
   input.value=''
   $('pickList').disabled=$('clearDiff').disabled=true
   try{
     if(file.size>maxChecklist)throw Error('文件超过 16 MB。')
     const old=readPrevious(await file.text())
     update(compareChecklist(rows,old))
     $('diffError').textContent=''
   }catch(e){
     $('diffError').textContent=e.message+' 原筛选与本机意见保留。'
   }finally{$('pickList').disabled=$('clearDiff').disabled=false}
 }
 return {
   show,
   match:r=>changeMatches(diff,r.key,choice.value),
   reset(){choice.value=''},
   columns(r){
     if(!diff)return ['','','']
     const {kind,changes,refs}=diff.byKey.get(r.key)
     return [diff.digest,changeNames[kind],changes.map(c=>c[0]).concat(refs).join('、')]
   }
 }
}
