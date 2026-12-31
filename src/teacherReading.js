import {uses,relatedUses,activeUse} from './timeAtlasReadingUses.js'
import {studyWording} from './teacherWording.js'
import {readingFocus,resolveReading,bookLessons,bookView,cleanBook,bookPlan,bookRequest,isBookRequest} from './teacherBooks.js'
import {readPacket,readPairs,pairMatches} from './teacherReadingIndex.js'
import {shuRows} from './timeAtlasStudyRivers.js'
import {marginAt,marginFor,sourceKind} from './timeAtlasReadingEvidence.js'
import {rowAddress,routeKind} from './timeAtlasReadingRows.js'
import {bookSeminars,shelves} from './timeAtlasLibrary.js'
import {relatedStudy,studyPages,exactStudy} from './teacherStudy.js'
import {columns} from './teacherReadingData.js'
import {accepted,reading} from './teacher.js'
import {waterDrawing} from './teacherWater.js'
import {readingPaths,deskChoices,deskPractice,readingKinds,deskTerm,studyIntent} from './timeAtlasReadingPaths.js'
import {cardPractices,comparePractices} from './timeAtlasCardPractices.js'
import {earlierTopic,companionCards} from './timeAtlasCardTopics.js'
import styles from './teacherReading.css'

function el(tag,text,cls=''){
 const x=document.createElement(tag)
 if(text!=null)x.textContent=studyWording(text)
 if(cls)x.className=cls
 return x
}
function button(text,action,on){
 const b=el('button',text)
 b.type='button'
 if(on!=null)b.setAttribute('aria-pressed',String(on))
 b.onclick=action
 return b
}
const vol=v=>v==='A'?'第一册':'第二册'
const refName=b=>vol(b[0])+' · 研读编号 '+b
const fix=s=>/[！？]$/.test(s)?s:s.replace(/。+$/,'')+'。'
const sliceBy=(list,n,cb)=>{
 let shown=0
 const box=el('div',null,'readingList')
 function more(){
   const end=Math.min(shown+n,list.length)
   for(;shown<end;shown++)box.append(cb(list[shown],shown))
   if(shown<list.length)box.append(button('再看 '+Math.min(n,list.length-shown)+' 条',e=>{e.currentTarget.remove();more()}))
 }
 more()
 return box
}

export function createReadingDesk({teach,show,interrupt,toast,openStudy,onUnload=()=>{}}){
 const panel=el('dialog')
 panel.id='readingDesk'
 panel.setAttribute('aria-labelledby','readingDeskTitle')
 const head=el('div',null,'readingHead'),kicker=el('span','两册研读 · 本机'),heading=el('h2')
 heading.id='readingDeskTitle'
 const back=button('‹  返回',()=>{const action=stack.pop();if(action)navigate(action,true)})
 const exit=button('关闭',()=>panel.close())
 head.append(back,kicker,exit)
 const body=el('section',null,'readingBody')
 const style=el('style',styles)
 document.head.append(style);panel.append(head,body);document.body.append(panel)
 panel.addEventListener('keydown',e=>e.stopPropagation())
 let last=null,line=null,privateIndex=null,isLocal=false,current=null,stack=[],generation=0,label=''
 let pairs=[]
 const get=id=>bookLessons.get(id)||privateIndex?.get(id)
 const marker=document.getElementById('guanluoReadingPacket')
 const ready=marker&&location.protocol==='file:'?readPacket(marker.textContent).then(index=>{
   privateIndex=index;isLocal=true
   pairs=readPairs(document.getElementById('guanluoPairLinks')?.textContent)
 }).catch(e=>{label=e.message}):Promise.resolve()
 function clear(unload=false){
   last=null;line=null;current=null;stack=[];generation++
   if(panel.open)panel.close()
   if(unload){
    if(!isLocal)privateIndex=null
    onUnload()
    body.replaceChildren()
   }
 }
 window.addEventListener('pagehide',()=>clear(true))
 function navigate(build,replace=false,stay=false){
   if(!panel.open){stack=[];interrupt();panel.showModal()}
   else if(!replace&&current){stack.push(current);if(stack.length>25)stack.shift()}
   current=build
   const y=body.scrollTop
   body.replaceChildren(heading)
   back.hidden=!stack.length
   build()
   body.scrollTop=stay?y:0
   if(!stay)exit.focus({preventScroll:true})
 }
 function jump(s,text){
   return button(text||s.title,()=>{
     if(s.private&&privateIndex?.get(s.id)!==s)return
     panel.close();teach(s)
   })
 }
 function related(out,filter){
   const items=pairMatches(pairs,filter)
   if(!items.length)return false
   out.append(el('h3','经典对读 · '+items.length),sliceBy(items,5,p=>
     el('p',p.title)))
   return true
 }
 // Store only an editorial term and the chosen button. A course can be
 // revisited after the local index has been replaced or removed.
 function returnToTerm(label,step){
   const resume=()=>searchDesk(label,step)
   resume.desk=true
   return resume
 }
 function directions(out,at,step){
   if(at==null||!openStudy)return
   const {base:term,label:word,subject,items}=deskChoices(at)
   const grid=el('div',null,'readingRoutes')
   const unit=deskPractice.indexOf(term)
   function go(place,title,version,selection){
     const b=button(title,()=>{
       panel.close()
       stack=[];current=null;body.replaceChildren()
       openStudy({mode:7,version,selection,returnRow:returnToTerm(word,place)})
     })
     b.dataset.intent=String(place)
     return b
   }
   if(items){
     const targeted=el('div',null,'readingFocus')
     items.forEach(([purpose,prompt,,version,selection],i)=>{
       const b=go(6+i,purpose+' · '+prompt,version,selection)
       b.dataset.subject=String(subject)
       targeted.append(b)
     })
     targeted.append(go(10,'练习 · 换一个问题找图',253,{term:subject,ask:step>=6&&step<6+items.length?step-6:0}))
     out.append(el('h3',word+' · 这次想问什么？'),targeted)
     if(step>=6&&step<6+items.length)out.append(el('p','刚才问的是“'+items[step-6][1]+'”。','byline'))
     if(term==null)return
   }
   readingKinds.forEach((kind,i)=>{
     const {version,selection,label}=studyIntent(term,i)
     grid.append(go(i,kind+' · '+label,version,selection))
   })
   if(term<readingPaths.length)grid.append(go(4,'练习 · 同一个词怎么选课',186,{term}))
   out.append(el('h3','先选想查的内容'),el('p','内置课堂 · 按所问打开。相同的词可以从不同问题读。','byline'),grid)
   if(unit>=0){
     const more=go(5,'练习 · 从这个词回到问题',218,{term:unit})
     if(term<readingPaths.length)out.append(more)
     else grid.append(more)
   }
   if(step!=null&&step<4){
     const {prompt}=studyIntent(term,step)
     out.append(el('p','刚才问的是“'+prompt+'”。其他问题仍可另选。','byline'))
   }
 }
 function searchDesk(query='',resume){
   let saved=studyWording(query)
   const restored=resume==null?'':saved
   const build=()=>{
     heading.textContent='两册研读目录'
     const intro=el('p','按问题找到观络讲解、对读图和课程材料。研读编号用于对照同一段材料。','byline')
     const form=el('form'),input=el('input'),results=el('div')
     input.type='search';input.maxLength=120;input.autocomplete='off'
     input.placeholder='试试 气、神、水、肺主行水、五神、鱼际'
     input.setAttribute('aria-label','书课检索')
     input.value=saved
     const submit=el('button','查书');submit.type='submit'
     form.append(input,submit)
     form.onsubmit=e=>{e.preventDefault();paint()}
     function paint(){
       results.replaceChildren()
       saved=studyWording(input.value)
       if(input.value!==saved)input.value=saved
       const raw=saved.trim(),q=cleanBook(raw)
       if(q){
         const match=resolveReading(raw,{force:true,privateIndex})
         if(match?.notice){results.append(el('p',match.notice));return}
         const key=q.replace(/^(?:查书|两册研读)/,'')
         const term=deskTerm(key)
         directions(results,term,key===restored?resume:null)
         // Add exact local subjects only after the ordinary guard. Keep
         // the original figure, teaching and course results available.
         const same=privateIndex?.sameSubject(term==null?q:key)||[]
         if(same.length){
           const choices=sliceBy(same,5,t=>button(t.id+' · '+t.title,()=>diagram(t,0)))
           choices.classList.add('readingSubjects')
           results.append(el('h3','本机选读 · 同一主语'),
             el('p','这些候选在已载入的卡片中谈到同一个对象。题目可能不同，请按所问选择。','byline'),choices)
         }
         if(match?.targets){
           for(const target of match.targets){
             const lesson=shelves.find(t=>t.version===target.version)
             if(openStudy&&lesson)results.append(button('联读 · '+lesson.name,()=>{panel.close();openStudy(target)}))
           }
           if(match.parallel){
             for(const [bid,why] of match.parallel){
               const card=privateIndex?.get('P'+bid)
               results.append(button(why+' · '+(card?.id||bid),()=>proof({title:why,bids:[bid],cards:['P'+bid]})))
             }
             results.append(jump(get(match.peer),'教师 · '+get(match.peer).title))
           }
           if(match.card){
             const card=privateIndex?.get(match.card),peer=get(match.peer)
             results.append(card?jump(card,card.id+' · '+card.title):button('回查 '+match.card.slice(1)+' · 研读卡需本机包',()=>proof({title:match.query,bids:[match.card.slice(1)]})))
             results.append(jump(peer,'另读 · '+peer.title))
           }
           if(!match.plates)return
         }
         if(match?.plates){
           results.append(el('h3',match.plates.length===2?'两册各有一幅图 338，请按册选择':'按册回查图 338'))
           for(const p of match.plates){
             const entry=privateIndex?.get(p.id)
             const name=p.title+' · '+p.bids[0]
             results.append(entry?jump(entry,name):button(name+' · 查材料',()=>proof(p)))
             if(p.id==='B图338')results.append(jump(get('water'),'第二册 · 分步讲水液图'))
           }
           return
         }
         if(/经典对读|文献对读|^对读|^cx\d+$/.test(q)){
           if(!related(results,{q:raw}))results.append(el('p',isLocal?'对读目录未命中。请用关键词或编号。':'请在个人课堂或本地研读库中使用经典对读。'))
           return
         }
         const exact=openStudy&&exactStudy(raw)
         if(exact)results.append(button('研习 · '+exact.name,()=>{panel.close();openStudy(exact)}))
         const first=match?.item
         if(match?.teacher)results.append(el('h3','讲解与选读'),
           jump(match.teacher,'教师 · '+match.teacher.title),jump(first,'选读 · '+first.title))
         else if(first)results.append(el('h3','可直接讲解'),jump(first))
         const found=[...bookLessons.values()].filter(t=>t.id!==first?.id&&t.id!==match?.teacher?.id&&
           [t.id,t.title,...t.tags,t.answer,...t.bids].some(n=>cleanBook(n).includes(q)))
         if(found.length)results.append(el('h3','相关书课 · '+found.length),sliceBy(found,6,t=>jump(t)))
         const paired=related(results,{q:raw})
         const hits=privateIndex?.find(raw,100).filter(t=>t.id!==first?.id)||[]
         if(hits.length)results.append(el('h3','本机研读包 · 最多列 100 条'),sliceBy(hits,10,t=>jump(t,t.id+'　'+t.title)))
         const suggestions=match?.suggestions||[]
         if(suggestions.length){
           results.append(el('h3','从问题找材料'),el('p','按相同字词或主题找到的候选。选一项查看观络讲解和适用范围。','byline'),
             sliceBy(suggestions,6,({item:t,hits})=>jump(t,t.id+'　'+t.title+'　·　'+hits.join('、'))))
         }
         if((!openStudy||term==null)&&!same.length&&!exact&&!suggestions.length&&!paired&&!first&&!found.length&&!hits.length)results.append(el('p',privateIndex?'本版本未定位到足够依据。请改用更短的术语或准确编号。':'内置书课未命中。可在下方载入本机研读包，或改用其他关键词。'))
         return
       }
       const chips=el('div',null,'readingChips')
       for(const id of ['roles','matrix','substances','water','methods','R24','R19','R26','R12'])chips.append(jump(get(id)))
       if(pairs.length)chips.append(button('经典对读',()=>{input.value='经典对读';paint()}))
       results.append(chips)
       const all=[...bookLessons.values()].filter(t=>!t.parent)
       for(const [name,include] of [['五脏主职',t=>/^F\d\d$/.test(t.id)],['专题与互藏',t=>/^[a-z]|^M\d$/.test(t.id)&&t.id!=='roles'],
           ['跨章问答',t=>/^Q/.test(t.id)],['思维推演',t=>/^R\d\d$/.test(t.id)],['五行分类',t=>/^D\d/.test(t.id)],['井荥输经合',t=>/^[A-Z]{2}\d/.test(t.id)]]){
        const list=all.filter(include),d=el('details')
        d.append(el('summary',name+' · '+list.length),sliceBy(list,12,c=>jump(c)))
        results.append(d)
       }
       if(privateIndex){
        const background=el('details')
        background.append(el('summary','主动查读 · 背景 '+privateIndex.background.length+' 张'),
          el('p','用于比较读法。只在本机查读，不加入答题依据。','byline'),
          sliceBy(privateIndex.background,6,c=>jump(c,c.title)))
        results.append(background)
        const paths=el('details')
        paths.append(el('summary','跨章选读 · '+privateIndex.paths.length),sliceBy(privateIndex.paths,12,c=>jump(c,c.id+'　'+c.title)))
        results.append(paths)
        const list=privateIndex.findChapters(),d=el('details')
        d.append(el('summary','按篇目读 · '+list.length),sliceBy(list,16,c=>jump(c,c.answer)))
        results.append(d)
       }
     }
     input.oninput=e=>{if(!e.isComposing){resume=undefined;paint()}}
     input.addEventListener('compositionend',()=>{resume=undefined;paint()})
     body.append(intro,form,results)
     paint()
     manage()
     if(saved)input.focus({preventScroll:true})
   }
   navigate(build)
   if(resume!=null)body.querySelector('[data-intent="'+resume+'"]')?.focus()
 }
 function choose(text,accept,receive){
   const input=el('input')
   input.type='file';input.accept=accept;input.hidden=true
   const status=el('p',null,'byline');status.setAttribute('role','status')
   const pick=button(text,()=>input.click())
   const root=el('div')
   root.append(pick,input,status)
   input.onchange=async()=>{
     const file=input.files[0]
     if(!file)return
     input.value='';pick.disabled=true;status.textContent='正在本机核对版本…'
     const token=generation,valid=()=>generation===token&&panel.open&&root.isConnected
     try{
       await receive(file,valid)
       if(valid())navigate(current,true,true)
     }catch(error){if(valid())status.textContent='研读包与当前应用版本不匹配，原有资料未变动。'}
     finally{pick.disabled=false}
   }
   return root
 }
 function manage(){
   const roles=el('details')
   roles.append(el('summary','材料用途 · 课堂、对照与旁读'),
     el('p','本题依据随当前问题列出。换题对照会改变问题。背景旁读由你主动打开，不朗读、不计分。未核定的材料留在教学目录外。','byline'))
   if(openStudy)roles.append(button('试辨材料的用途',()=>{panel.close();openStudy({mode:7,version:223,selection:{}})}))
   body.append(roles,el('h3','本机资料'))
   if(privateIndex){
    if(!isLocal)body.append(button('移除研读包',()=>{
      privateIndex=null;line=null;last=null;generation++;stack=[]
      onUnload()
      // Drop the old search text and every closure that referenced the pack.
      current=null;searchDesk()
    }))
    body.append(el('p',privateIndex.cards+' 张卡（含 '+privateIndex.background.length+' 张背景） · '+privateIndex.chapters+' 个篇目 · '+privateIndex.figures+' 份读图 · '+privateIndex.paths.length+' 条选读 · '+privateIndex.terms+' 个术语。'+(isLocal?'已在本页关联研读索引。':'仅用于当前页面，刷新后需重选。'),'byline'))
   }else{
    body.append(el('p',label||'可选择当前版本的配套研读包，扩展到逐章卡、术语和图表。文件只在此页读取，不上传、不写入聊天记忆。','byline'))
    body.append(choose('载入研读包','.json,application/json',async(file,valid)=>{
      const index=await readPacket(file)
      if(valid())privateIndex=index
    }))
   }
   body.append(el('p','本书观点、转引及编者说明均待专业复核。只作文化与教学研读，不用于诊疗判断。','byline'))
 }
 function studySource(title,refs,record){
   if(record?.bids){proof({title,...record});return}
   if(record){
     const item=bookLessons.get(record.id)
     if(!item)return
     line=null
     if(item.rows.length)diagram(item,record.index,record.follow)
     else proof(item)
     return
   }
   const bids=studyPages(refs)
   if(bids.length)proof({title,bids})
   else toast('此处尚未关联研读材料。')
 }
 function proof(t,bids=t.bids){
   let anchor=bids.includes(t.locator?.record)?t.locator.record:bids[0]
   const inventory=relatedUses(t)
   let active=inventory.find(r=>r.id===t.resume?.id)
   if(bids.includes(t.resume?.anchor))anchor=t.resume.anchor
   function listUses(){
     if(!inventory.length)return
     const group=el('div',null,'readingChips')
     body.append(el('h3','这些卡能说明哪一项？'),group)
     for(const r of inventory)group.append(button(r.edge,()=>{
       active=r
       navigate(build,true,true)
       groupFocus()
     },active===r))
     if(!active)return
     const {target,kind,note,edge}=active
     const box=el('div',null,'readingEdge')
     box.append(el('small',uses[kind]+' · '+edge),el('p',note))
     if(target){
       const {record,id,index,version,selection}=target
       box.append(el('p','另问所用 · '+record+'。不计入当前问题。','byline'))
       const cursor=()=>({id:active.id,anchor,top:body.scrollTop})
       if(id)box.append(button('核对教师行 · '+edge,()=>{
         const row=bookLessons.get(id)
         if(row?.rows[index]?.bids.includes(record)){
           const pos=cursor()
           diagram(row,index,t.follow?item=>t.follow(item,pos):undefined)
         }
       }))
       else if(t.follow)box.append(button('另问核对 · '+edge,()=>{
         const pos=cursor()
         panel.close()
         t.follow({version,selection,label:'另问 · '+edge},pos)
       }))
     }
     body.append(box)
   }
   function groupFocus(){
     const current=Array.from(body.querySelectorAll('button[aria-pressed=true]')).find(b=>b.textContent===active?.edge)
     current?.focus({preventScroll:true})
   }
   function build(){
     heading.textContent=t.title
     body.append(el('p','观络 · 两册研读。本页列出课程材料，编号相同表示复用了同一份依据。','byline'))
     const refs=el('div',null,'readingChips')
     for(const b of bids)refs.append(button(b,()=>{anchor=b;active=null;navigate(build,true)},anchor===b))
     body.append(refs,el('h3',refName(anchor)),el('p','材料编号只用于课程对读。区别观点、举例和课堂推演。','byline'))
     if(t.version){
       if(t.locator)body.append(el('p',t.locator.label+' · '+t.locator.detail,'byline'))
       body.append(el('h3',sourceKind(t,anchor)))
       if(t.locator||t.basis?.length)body.append(el('small','当前编号 · '+uses[activeUse(t,anchor)]))
       listUses()
       for(const item of marginAt(t.version,anchor,t.cards||[])){
         if(inventory.some(r=>r.id===item.id))continue
         body.append(el('p',(item.shared?'同一材料另读':'同主题扩读')+' · '+item.label,'byline'),
           el('p','可以用来'+item.use+'。'+item.limit))
       }
     }
     if(t.compare?.length===2){
       const [a,b]=t.compare
       const pair=el('div',null,'readingCompare')
       for(const id of [a,b]){
         const entry=privateIndex?.get('P'+id)||t.cards?.map(k=>privateIndex?.get(k)).find(x=>x?.bids.includes(id))
         const box=el('section')
         box.append(button('对读 '+id,()=>{anchor=id;navigate(build,true)},id===anchor))
         if(t.version)box.append(el('small',sourceKind(t,id)))
         if(entry)box.append(el('small','研读卡摘要 · '+entry.id),el('p',entry.answer),button('读此卡',()=>diagram(entry,0)))
         else box.append(el('p',refName(id)+' · 返回练习核对理由'))
         pair.append(box)
       }
       body.append(pair)
     }
     if(t.cards?.length){
       const named=t.cards.map(id=>privateIndex?.get(id)).filter(Boolean)
       const extra=named.filter(e=>!e.background&&!inventory.some(r=>r.id===e.id))
       for(const r of inventory){
         const card=named.find(e=>e.id===r.id)
         if(card)body.append(button(uses[r.kind]+' · '+card.title,()=>diagram(card,0,t.follow)))
       }
       if(extra.length){
         const direct=extra.filter(e=>e.bids.includes(anchor))
         for(const [label,items] of [['本段关联卡',direct],['本机扩读 · 本课相关',extra.filter(e=>!direct.includes(e))]]){
           if(!items.length)continue
           body.append(el('h3',label))
           for(const entry of items)body.append(button(entry.id+' · '+entry.title,()=>diagram(entry,0)))
         }
       }else if(!named.length)body.append(el('p','扩读卡仅在本机载入对应研读包后可用。','byline'))
     }
     const alternate=t.comparisons?.filter(x=>privateIndex?.get(x.id))||[]
     if(alternate.length){
       body.append(el('h3','换题对照 · 不作本题依据'))
       for(const {id,prompt} of alternate){
         const hint=marginFor(id)
         if(hint)body.append(el('p',hint.use+'。'+hint.limit,'byline'))
         body.append(button(prompt,()=>diagram(privateIndex.get(id),0)))
       }
     }
     const matches=[...bookLessons.values()].filter(item=>item.bids.includes(anchor)||item.rows.some(r=>r.bids.includes(anchor)))
     if(matches.length){
       body.append(el('h3','相关讲解'),sliceBy(matches,5,item=>{
         const pos=item.rows.findIndex(r=>r.bids.includes(anchor))
         return pos<0?jump(item):button(item.title,()=>diagram(item,pos))
       }))
     }else if(!t.cards?.length)body.append(el('p','当前材料仅供本课对照，相关讲解请返回研习图阅读。'))
     if(isLocal)related(body,{bids:[anchor]})
   }
   navigate(build)
   if(active){body.scrollTop=t.resume.top;groupFocus()}
 }

 // Carry no packet object or answer into the study trail. Resolve the
 // selected row again at the moment of return, after any pack change.
 function returnToRow(id,index,localCard,resume){
   return follow=>{
     const t=localCard?privateIndex?.get(id):bookLessons.get(id)
     if(!t||index>=t.rows.length+(privateIndex?.trials[id]?.steps?.length||0)){
       toast('本机选读已移除。请从目录重新选择。')
       return
     }
     line=null
     diagram(t,index,follow,resume)
   }
 }
 function diagram(t,focusIndex,fromClassroom,resume){
   const extension=privateIndex?.trials[t.id]
   const conditions=extension?.cases||[]
   const rows=t.rows.map((r,i)=>({...r,note:r.note||conditions[i]?.why||'',
     link:r.link||(privateIndex&&t.cards?.[i])}))
   for(const x of extension?.steps||[])rows.push({group:'观察与比类',from:x.label,verb:'',to:x.why,kind:x.voice,bids:x.bids})
   const groups=[...new Set(rows.map(r=>r.group))]
   let selected=rows[focusIndex??(line?.topic===t?line.index:t.index??0)]
   let vertical=resume?.vertical??false,origin
   function remember(r){
     const index=rows.indexOf(r)
     line={topic:t,index,bids:r.bids,organs:readingFocus(t,t.rows[index])}
   }
   if(selected&&focusIndex!=null)remember(selected)
   function select(r,focus=false){
    if(!r)return
    selected=r
    remember(r)
    navigate(build,true,true)
    if(focus)body.querySelector('.readingEdge')?.scrollIntoView({block:'nearest'})
   }
   function build(){
     heading.textContent=t.title
     body.append(el('p',t.answer,'byline'))
     if(t.background)body.append(el('p','背景旁读 · 这张卡仅供比较读法，不增加本题的依据。','readingCaution'))
     if(!selected){body.append(el('p',t.limit),button('回查材料',()=>proof(t)));return}
     const {group,from,verb,to,bids,kind,note}=selected
     if(groups.length>1){
       const tabs=el('div',null,'readingChips')
       for(const g of groups)tabs.append(button(g,()=>select(rows.find(r=>r.group===g)),group===g))
       body.append(tabs)
     }
     const all=rows.filter(r=>r.group===group)
     // 只有完整水液课用总图代替行按钮。三焦等专题仅摘选几条关系。
     const hasMap=t.id==='water'&&group==='水液分路'
     if(hasMap){
       const fig=el('div',null,'readingWater')
       // 图中的文字取自内置的水液课，不插入输入框或外部文件中的文字。
       fig.innerHTML=waterDrawing(rows.indexOf(selected)+1,selected)
       fig.onclick=e=>{const n=e.target.closest('[data-water]')?.dataset.water;if(n)select(rows[Number(n)-1])}
       body.append(fig,el('p','任选一对来读。汗和呼气分别看，心阳另见正文补充。','byline'))
     }
     const node=el('div',null,'readingEdge')
     const short=el('div',null,'readingRelation')
     short.append(el('b',from),el('span',verb||'读为'),el('b',to))
     node.append(el('small',kind+'　/　'+group),short)
     if(note)node.append(el('p',note))
     const choices=el('div',null,'readingChips')
     choices.append(button('查 '+bids[0]+(bids.length>1?' 等 '+bids.length+' 段':''),()=>proof(t,bids)))
     const organs=readingFocus(t,t.rows[rows.indexOf(selected)])
     if(organs.length)choices.append(button('定位 '+organs.join('、'),()=>locate(t,organs)))
     else if(bookView(t))choices.append(button('看三维参照',()=>locate(t)))
     if(selected.link&&get(selected.link))choices.append(jump(get(selected.link),'讲这一条'))
     if(openStudy){
       const i=rows.indexOf(selected)
       const addRoute=(kind,text,next)=>{
         const {mode,version,selection,name}=next
         // A row can offer several starts. Remember which one without
         // carrying its element, label or packet into the classroom.
         const key=kind+'.'+mode+'.'+version
         const start=button(text,()=>{
           const position={key,top:body.scrollTop,vertical}
           panel.close()
           const follow=mode===7&&fromClassroom?fromClassroom:openStudy
           follow({mode,version,selection,name:name||'V5.'+version,
             returnRow:returnToRow(t.id,i,!!t.private,position)})
         })
         if(key===resume?.key)origin=start
         choices.append(start)
       }
       const address=!t.private&&rowAddress(t.id,i,shuRows)
       if(address){
         const {kind,note,target}=address
         const intro=kind==='same'?'原位回看':kind==='other'?'换题对照':'留在讲解'
         node.append(el('p',intro+' · '+note,'byline'))
         if(target){
           const title=shelves.find(item=>item.version===target.version).name
           addRoute('anchor',intro+' · '+title,{...target,name:title})
         }
       }
       if(t.id==='matrix'&&i===2)node.append(el('p','从五味的排列换到两列间的比较。共用材料，问法不同，返回后仍按原来次序读。','byline'))
       if(t.id==='Q08'&&i===0)node.append(el('p','读序只管表头。转到某一列会换问题，不能用这一行替该题作答。','byline'))
       for(const next of bookSeminars(t.id,i)){
         addRoute('row',routeKind(t.id,i,next.version)+' · '+next.name,next)
       }
       // A chapter or a multi-row reading can stand on a specific card.
       const card=selected.link?privateIndex?.get(selected.link):t.private?t:null
       if(card&&!card.background){
         const scope=marginFor(card.id)
         if(scope)node.append(el('p','另读范围 · '+scope.use+'。'+scope.limit,'byline'))
         const topic=earlierTopic(card.id)
         if(topic)addRoute('prior','回看旧课 · '+topic.name,topic)
         const side=companionCards(card.id).map(id=>privateIndex.get(id)).filter(x=>x&&!x.background)
         if(side.length){
           node.append(el('h3','同题对读 · 不另计一份依据'),
             sliceBy(side,4,t=>button(t.id+' · '+t.title,()=>diagram(t,0,fromClassroom))))
         }
         for(const next of cardPractices(card.id)){
           addRoute('card','从本卡练 · V5.'+next.version,next)
         }
         for(const next of comparePractices(card.id)){
           node.append(el('p',next.prompt+'　换题对照，不作本题依据。','byline'))
           addRoute('compare','换题比较 · V5.'+next.version,next)
         }
       }
     }
     node.append(choices);body.append(node)
     if(/^D\d/.test(t.id)){
       const i=rows.indexOf(selected)+1
       body.append(button(vertical?'回到横读':'纵读'+columns[0][i]+'列',()=>{vertical=!vertical;navigate(build,true,true)}))
       if(vertical)body.append(sliceBy(columns.slice(1),16,(r,j)=>jump(get('D'+(j+1)),r[0]+' · '+r[i])))
     }
     if(!vertical&&!hasMap){
       const items=sliceBy(all,24,(r,i)=>button((i+1)+'　'+r.from+'　'+r.verb+(r.to.length<16?'　'+r.to:''),()=>select(r,true),selected===r))
       body.append(items)
     }
     body.append(el('p',t.limit,'readingCaution'))
     if(isLocal)related(body,{item:t})
     const more=[...new Set([...t.next,...(privateIndex?.expanded[t.id]||[])])].map(get).filter(Boolean)
     if(more.length)body.append(el('h3','换个角度'),sliceBy(more,6,c=>jump(c)))
   }
   navigate(build)
   if(origin){
     body.scrollTop=resume.top
     origin.focus({preventScroll:true})
     origin.scrollIntoView({block:'nearest',inline:'nearest'})
     origin=null
   }
 }
 function locate(item,chosen){
   const view=bookView(item,chosen)
   if(!view)return toast('本题只作概念图解，没有对应的三维实体。')
   if(panel.open)panel.close()
   interrupt()
   show(view)
   if(matchMedia('(max-width:820px)').matches)document.getElementById('viewer')?.scrollIntoView({block:'start'})
 }
 function render(box,t,mode,teacher,term){
   const buttons=el('div',null,'bookActions')
   box.dataset.book=t.id
   const call=(text,fn)=>button(text,()=>{if(last!==t)line=null;last=t;fn()})
   if(openStudy&&term!=null){
     const word=deskChoices(term).label
     buttons.append(call('按提问选课 · '+word,()=>searchDesk(word)))
   }
   if(t.private)box.append(el('small',t.background?'背景旁读 · 本机查看，不朗读，不作答题依据。':'仅在本机查阅，不朗读。'))
   if(t.rows.length)buttons.append(call('切换图解',()=>diagram(t)))
   if(bookView(t))buttons.append(call('看三维',()=>act(t,'model')))
   buttons.append(call('回查材料',()=>act(t,'proof')))
   const target=relatedStudy(t)
   if(openStudy&&target)buttons.append(call('研习图 · '+target.name,()=>openStudy(target)))
   if(openStudy)for(const next of bookSeminars(t.id))buttons.append(call('继续读 · '+next.name,()=>openStudy(next)))
   const cite=el('small',refName(t.bids[0])+(t.bids.length>1?' 等 '+t.bids.length+' 段':'')+'　·　'+(t.tag||'据书整理'))
   box.append(cite,buttons)
   if(bookView(t))box.append(el('small',t.target?'经穴位置只供对照。':'三维仅作形体参照，图解另读传统关系。'))
   if(pairMatches(pairs,{item:t}).length)buttons.append(call('经典对读',()=>navigate(()=>{
     heading.textContent=t.title
     related(body,{item:t})
     body.append(el('p','先区分经典观点、注解和后来的阐释，再对照这条讲解的适用范围。','byline'))
   })))
   const follow=el('div')
   if(teacher)follow.append(jump(teacher,'教师 · '+teacher.title))
   for(const key of t.next.slice(0,3)){
     const item=get(key)
     if(item&&key!==teacher?.id&&(t.private||!item.private))follow.append(jump(item))
   }
   if(follow.children.length)box.append(follow)
   act(t,mode,true)
 }
 function act(t,mode,initial=false){
   const selected=line?.topic===t?line:null
   if(mode==='proof')proof(t,selected?.bids||t.bids)
   else if(mode==='diagram')diagram(t)
   else if(mode==='model')locate(t,selected?.organs?.length?selected.organs:undefined)
   else if(initial&&bookView(t))show(bookView(t))
 }
 async function resolve(q){
   await ready
   const result=resolveReading(q,{last,privateIndex})
   if(!result?.item)return result
   const term=deskTerm(cleanBook(q).replace(/^(?:查书|两册研读)/,''))
   return term==null?result:{...result,term}
 }
 async function answer(t,generate,signal){
   last=t;line=null
   if(t.private)return {ids:[],refs:[],mode:'reading',text:t.title+'。'+fix(t.answer)+t.limit}
   const plan=bookPlan(t.id)
   const result=reading(plan)
   if(!generate)return result
   try{
     const data=await generate(bookRequest(t.id),signal)
     if(data?.mode==='generated'&&data.readingId===t.id&&data.bids?.join('|')===t.bids.join('|')&&
        accepted(plan,data.text))return {...result,mode:'generated',text:data.text}
   }catch{}
   return result
 }
 function fromPage(){
   if(!marker||location.protocol!=='file:')return
   const id=new URLSearchParams(location.hash.slice(1)).get('lesson')
   return ready.then(()=>isLocal&&id?get(id):null)
 }
 return {fromPage,studySource,get last(){return last},get open(){return panel.open},forget(){last=null;line=null},clear,
   render,resolve,answer,ready,searchDesk,act,explicit:isBookRequest}
}
