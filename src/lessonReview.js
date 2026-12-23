import {canonical,digest,choices} from './packReview.js'
import {lessonEdition} from './lessonEdition.js'
import {word} from './timeWords.js'

export async function reviewCopy(pack,lang){
 const snapshot=structuredClone(pack)
 const edition=lessonEdition(snapshot,lang)
 return {format:'guanluo-line-review-1',lang,pack:snapshot,hash:await digest(snapshot),
   rows:edition.rows.map(r=>({number:r.number,key:r.key,quote:r.quote||'',source:r.ref,
     reading:r.plain,comment:r.note||'',status:'pending',feedback:''}))}
}

export async function compareReview(current,file){
 const invalid=()=>{throw Error('请核对复核文件、原稿与逐镜意见')}
 if(!['en','zh-CN','zh-Hant'].includes(file?.lang)||file.pack?.id!==current.id)invalid()
 const expected=await reviewCopy(file.pack,file.lang)
 if(!Array.isArray(file.rows)||file.rows.length!==expected.rows.length)invalid()
 for(const [i,row] of file.rows.entries()){
   if(!Object.hasOwn(choices,row?.status)||typeof row.status!=='string'||typeof row.feedback!=='string'||
      row.feedback.length>300||row.status==='issue'&&!row.feedback.trim())invalid()
   Object.assign(expected.rows[i],{status:row.status,feedback:row.feedback})
 }
 if(canonical(expected)!==canonical(file))invalid()
 const now=await reviewCopy(current,file.lang)
 return {same:expected.hash===now.hash,rows:expected.rows.map((r,i)=>({...r,
   revised:canonical(file.pack.data.scenes[i])!==canonical(current.data.scenes[i]??null)}))}
}

export function mountReview(host,get,lang,save,guarded){
 const w=(a,b)=>word(a,b,lang())
 const out=document.createElement('div'),input=document.createElement('input')
 input.type='file';input.accept='.json'
 const button=(title,fn)=>{
   const b=document.createElement('button')
   b.textContent=title;b.onclick=guarded(fn);host.append(b)
 }
 let report,epoch=0
 function clear(){out.replaceChildren();input.value='';epoch++;report=null}
 function show(result){
   out.replaceChildren()
   out.append(result.same?w('同稿 · 仅为外部意见，未签认','Same draft · unsigned comments'):
     w('稿件已变，旧意见仅供对照，请重新送审。','Changed draft. Request a fresh review.'))
   for(const r of result.rows){
     const p=document.createElement('p')
     p.textContent=[r.number,r.key,r.quote,r.source,r.reading,r.comment,r.revised?w('此镜已修改','Changed'):'',r.status,r.feedback].filter(Boolean).join(' · ')
     out.append(p)
     if(!result.same)continue
     const select=document.createElement('select'),text=document.createElement('textarea')
     for(const [key,label] of Object.entries(choices))select.add(new Option(lang()==='en'?key:label,key))
     select.value=r.status;text.value=r.feedback;text.maxLength=300;text.placeholder=w('退修时请说明原因','Explain requested revisions')
     select.onchange=()=>{report.rows[r.number-1].status=select.value}
     text.oninput=()=>{report.rows[r.number-1].feedback=text.value}
     out.append(select,text)
   }
 }
 button(w('逐镜核对','Review shots'),async()=>{
   const ticket=epoch,file=await reviewCopy(get(),lang())
   if(ticket===epoch){report=file;show({same:true,rows:file.rows})}
 })
 button(w('导出原稿与意见','Export draft and comments'),async()=>{
   const file=structuredClone(report)
   if(!file||!document.getElementById('workConsent').checked)throw Error(w('请先逐镜核对并确认分发许可','Review the draft and confirm rights first'))
   const ticket=epoch
   if((await compareReview(get(),file)).same&&ticket===epoch)save(file.pack.id+'-review.json',JSON.stringify(file,null,2),'application/json')
 })
 input.onchange=guarded(async()=>{
   const file=input.files[0]
   if(!file)return
   clear()
   if(file.size>262144)throw Error('文件过大')
   const ticket=epoch,data=JSON.parse(await file.text()),result=await compareReview(get(),data)
   if(ticket===epoch){report=result.same?data:null;show(result)}
 })
 host.append(input,out)
 return clear
}
