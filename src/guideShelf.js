import {applyEdition,editorialRow} from './guideEdition.js'
import {quizCaptions} from './guideQuiz.js'
// Separate from creator works. Persist only locally verified catalogue codes,
// never raw tasks, answers, usage history, provider settings or generated HTML.
import {importGuide,prepareDelivery,deliveryPreview} from './guideDelivery.js'

import {searchClassics,generateNarration,createQuiz} from './guideTools.js'

// Editions keep locked catalogue references and the exact same scenes, even
// for an edited suffix. Never reuse AI wording after a language/age change.
export function editionCode(code,{language,audience,durations,edition}){
 const draft=importGuide(code)
 if(!['zh-CN','zh-Hant','en'].includes(language)||!['child','visitor'].includes(audience)||
    !Array.isArray(durations)||durations.length!==draft.rows.length||
    !durations.every(n=>Number.isInteger(n)&&n>=4&&n<=20))throw Error('invalid')
 const task={...draft.task,lang:language,audience,seconds:durations.reduce((a,b)=>a+b,0)}
 const sources=searchClassics(task)
 const shots=draft.rows.map(({key,citation,uid,step},index)=>{
   const seconds=durations[index]
   return {key,uid,citation,seconds,step:{...step,seconds}}
 })
 const rows=generateNarration(task,shots,sources,draft.relations)
 const focus=draft.rows.find(r=>r.uid===draft.quiz?.target)?.key.startsWith('point:')?'overview':'contrast'
 const quiz=createQuiz(task,rows,focus)
 const next={task,rows,sources,relations:draft.relations,quiz,mode:'local'}
 if(edition!==undefined){
   next.rows=applyEdition(next,edition)
   next.edition=edition
 }
 return prepareDelivery(next).code
}

export const guideShelfKey='guanluo.localGuides.v1'
const limit=30
function validTime(value){
 return Number.isSafeInteger(value)&&value>0&&value<8640000000000000
}
function read(storage){
 const raw=storage.getItem(guideShelfKey)
 if(raw===null)return []
 if(typeof raw!=='string'||raw.length>50000)throw Error('invalid')
 const items=JSON.parse(raw)
 if(!Array.isArray(items)||items.length>limit)throw Error('invalid')
 const ids=new Set()
 for(const item of items){
   if(!item||typeof item!=='object'||Object.keys(item).some(k=>!['id','code','parent','reviewed','reviewer'].includes(k))||
      !validTime(item.id)||ids.has(item.id)||!item.code?.startsWith?.('#guide/')||
      item.parent!=null&&(!validTime(item.parent)||item.parent>=item.id)||
      item.reviewed!=null&&!validTime(item.reviewed)||
      item.reviewer!=null&&(!item.reviewed||!['A','B','C','D','E'].includes(item.reviewer)))throw Error('invalid')
   ids.add(item.id)
   importGuide(item.code)
 }
 return items
}
export function guideShelf(storage,now=Date.now){
 const write=items=>storage.setItem(guideShelfKey,JSON.stringify(items))
 return {
   list:()=>read(storage),
   save(code,parent=null){
     if(!code?.startsWith('#guide/')||prepareDelivery(importGuide(code)).code!==code)throw Error('invalid')
     const items=read(storage)
     if(items.length>=limit)throw Error('full')
     if(parent!==null&&!items.some(r=>r.id===parent))throw Error('stale')
     const id=Math.max(now(),...items.map(r=>r.id+1))
     const item={id,code,parent,reviewed:null}
     write([item,...items])
     return item
   },
   update(item,action,reviewer='A'){
     const items=read(storage)
     const index=items.findIndex(r=>r.id===item.id&&r.code===item.code&&r.reviewed===item.reviewed&&r.reviewer===item.reviewer)
     if(index<0)throw Error('stale')
     if(action==='remove')items.splice(index,1)
     else if(action==='review'&&['A','B','C','D','E'].includes(reviewer)){
       items[index].reviewed=now()
       items[index].reviewer=reviewer
     }else if(action==='revoke'){
       items[index].reviewed=null
       delete items[index].reviewer
     }
     else throw Error('invalid')
     write(items)
   }
 }
}

const labels={
 'zh-CN':['导览作品','保存当前版','打开','删除','确认删除','本机保存，最多 30 版。只保存核验过的导览编号。','还没有作品。先生成一份导览。','本机存储不可用或内容无效。原记录已保留。','已达 30 版，请先移除不再需要的版本。','已打开作品，分享前仍需确认。','记录已变更，请重新打开作品列表。'],
 'zh-Hant':['導覽作品','儲存當前版','開啟','刪除','確認刪除','本機儲存，最多 30 版。只儲存核驗過的導覽編號。','暫無作品。請先生成一份導覽。','本機儲存不可用或內容無效。已保留原記錄。','已達 30 版，請先移除不再需要的版本。','已開啟作品，分享前仍需確認。','記錄已變更，請重新開啟作品列表。'],
 en:['My tours','Save current','Open','Remove','Confirm removal','Up to 30 versions on this device. Only verified tour codes are saved.','Create a tour to save it here.','Storage unavailable or data invalid. Original records preserved.','Remove an older tour before saving more than 30 versions.','Tour opened. Sharing still needs approval.','Record changed. Reopen your tour library.']
}
export const shelfTitle=lang=>labels[lang][0]
export function showShelf({host,lang,bus,el,opened}){
 const c=labels[lang]
 const output=el('div',{className:'agentShelf'})
 const alert=el('small',{role:'status'})
 host.replaceChildren(output)
 let shelf
 function inform(error){
   alert.textContent=c[error.message==='full'?8:error.message==='stale'?10:7]
   output.prepend(alert)
 }
 function action(parent,label,work){
   const button=el('button',{type:'button'},label)
   button.onclick=async()=>{try{await work(button)}catch(error){inform(error)}}
   parent.append(button)
   return button
 }
 const en=lang==='en',tw=lang==='zh-Hant'
 const say=(cn,hk,english)=>en?english:tw?hk:cn
 function edit(card,item,draft){
   const panel=el('details',{className:'guideEdition'})
   panel.append(el('summary',{},say('逐镜核对与另存新版','逐鏡核對與另存新版','Review shots and create a version')))
   const checks=[],lengths=[],readings=[]
   const initial=draft.edition||'x'.repeat(draft.rows.length)
   const editedText=()=>readings.map(v=>v.value).join('')
   const form=el('div',{className:'agentAuditActions'})
   function select(name,choices,value){
     const select=el('select',{'aria-label':name})
     for(const [key,label] of choices)select.add(new Option(label,key))
     select.value=value
     form.append(select)
     return select
   }
   const language=select(say('语言','語言','Language'),[['zh-CN','简体中文'],['zh-Hant','繁體中文'],['en','English']],draft.task.lang)
   const people=select(say('受众','觀眾','Audience'),[
     ['visitor',say('游客','遊客','Visitors')],['child',say('儿童','兒童','Children')]
   ],draft.task.audience)
   panel.append(el('small',{},say('核对仅记录在本机，不代表专业审核。改语言或受众会重置选句。新版需重新核对。','核對只記錄在本機，不代表專業審核。改語言或觀眾會重設選句。新版需重新核對。','Local editorial check only, not specialist approval. Changing language or audience resets selections. Check every new version.')))
   for(const [i,row] of draft.rows.entries()){
     const line=el('section',{})
     const check=el('input',{type:'checkbox'})
     const label=el('label')
     label.append(check,document.createTextNode(' '+(i+1)+' · '+row.title))
     checks.push(check)
     line.append(label,el('p',{},row.cues.map(c=>c[1]).join(draft.task.lang==='en'?' ':'')))
     const source=row.citationData
     if(source)line.append(el('blockquote',{},source.quote),el('small',{},[source.ref,source.revision].filter(Boolean).join(' · ')))
     if(row.proof?.length)line.append(el('small',{},row.proof.map(p=>p.label).join(' · ')))
     const timing=el('input',{type:'number',required:'',min:'4',max:'20',step:'1','aria-label':row.title+' (s)'})
     timing.value=row.seconds
     lengths.push(timing)
     const wording=el('select',{'aria-label':row.title+' · '+say('编者选句','編者選句','Editor selection'),className:'editionWording'})
     readings.push(wording)
     wording.add(new Option(say('内置编者稿','內置編者稿','Default editorial copy'),'x'))
     for(const pick of ['a','b']){
       try{
         const selected=editorialRow(draft,row,pick)
         wording.add(new Option(selected.cues.map(c=>c[1]).join(draft.task.lang==='en'?' ':''),pick))
       }catch{/* Only offer variants with a second evidence-backed phrasing. */}
     }
     wording.value=initial[i]
     if(wording.options.length>1)line.append(wording)
     line.append(timing,document.createTextNode(' s'))
     panel.append(line)
   }
   if(draft.quiz){
     const {prompt,choices,answer}=draft.quiz
     const caption=quizCaptions(draft.task,draft.quiz)[answer]
     panel.append(el('p',{},[prompt,caption,choices[answer]].filter(Boolean).join(' · ')))
   }
   panel.append(form)
   const total=el('small',{role:'status'})
   const tools=el('div',{className:'agentAuditActions'})
   const save=action(tools,say('另存新版','另存新版','Save new version'),()=>{
     const next=editionCode(item.code,{language:language.value,audience:people.value,durations:lengths.map(v=>v.valueAsNumber),
       edition:/[ab]/.test(editedText())?editedText():undefined})
     shelf.save(next,item.id)
     render()
   })
   const reviewed=item.reviewed!=null
   const checker=el('label',{},say('核对人代号（仅本机）','核對人代號（僅本機）','Checked by (local alias)'))
   const alias=el('select',{className:'localChecker'})
   for(const key of ['A','B','C','D','E'])alias.add(new Option(key,key))
   alias.value=item.reviewer||'A'
   checker.append(alias)
   if(!reviewed)panel.append(checker)
   const review=action(tools,reviewed?say('撤回核对','撤回核對','Revoke check'):say('记录逐镜核对','記錄逐鏡核對','Mark all checked'),()=>{
     shelf.update(item,reviewed?'revoke':'review',alias.value)
     render()
   })
   function update(){
     const valid=lengths.every(field=>field.validity.valid)
     const retarget=people.value!==draft.task.audience||language.value!==draft.task.lang
     for(const [i,field] of readings.entries()){
       if(retarget)field.value='x'
       else if(field.disabled)field.value=initial[i]
       field.disabled=retarget
       if(lengths[i].validity.valid){
         for(const opt of Array.from(field.options).slice(1)){
           const selected=editorialRow(draft,{...draft.rows[i],seconds:lengths[i].valueAsNumber},opt.value)
           opt.text=selected.cues.map(c=>c[1]).join(draft.task.lang==='en'?' ':'')
         }
       }
     }
     const edited=retarget||editedText()!==initial||lengths.some((v,i)=>v.valueAsNumber!==draft.rows[i].seconds)
     total.textContent=valid?lengths.reduce((n,v)=>n+v.valueAsNumber,0)+' s':say('每镜限 4–20 秒整数','每鏡限 4–20 秒整數','Use 4–20 whole seconds for each shot')
     save.disabled=!valid||!edited
     review.disabled=edited||!reviewed&&!checks.every(v=>v.checked)
   }
   panel.oninput=update
   panel.onchange=update
   panel.append(total,tools)
   update()
   card.append(panel)
 }
 function render(){
   const items=shelf.list()
   const current=bus.currentGuideCode()
   output.replaceChildren(el('small',{},c[5]))
   if(current)action(output,c[1],()=>{shelf.save(current);render()}).id='agentSaveGuide'
   if(!items.length)output.append(el('p',{},c[6]))
   for(const item of items){
     const draft=importGuide(item.code)
     const card=el('article',{className:'agentEvidenceItem'})
     const date=new Date(item.id).toLocaleString(lang)
     card.append(el('strong',{},deliveryPreview(draft,lang).summary),el('small',{},date))
     const actions=el('div',{className:'agentAuditActions'})
     action(actions,c[2],()=>{bus.openLocalGuide(item.code);opened(c[9])}).dataset.openTour=''
     action(actions,c[3],button=>{
       if(button.dataset.confirm!=='yes'){
         button.dataset.confirm='yes'
         button.textContent=c[4]
         return
       }
       shelf.update(item,'remove')
       render()
     })
     const reviewed=item.reviewed?say('本机已核对','本機已核對','Checked locally')+' · '+(item.reviewer?item.reviewer+' · ':'')+new Date(item.reviewed).toLocaleString(lang):say('待核对','待核對','Not checked')
     const origin=item.parent?say('源版本','來源版本','Based on')+' '+new Date(item.parent).toLocaleString(lang):''
     card.append(el('small',{},[reviewed,origin].filter(Boolean).join(' · ')),actions)
     edit(card,item,draft)
     output.append(card)
   }
 }
 try{shelf=guideShelf(globalThis.localStorage);render()}catch(error){inform(error)}
}
