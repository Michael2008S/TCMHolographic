import {readerRoute,readingFocus,resolveReading,bookLessons,bookView,cleanBook,bookPlan,bookRequest,isBookRequest} from './teacherBooks.js'
import {readPacket,verifyVolume,readPairs,pairMatches} from './teacherReadingIndex.js'
import {bookSeminars,shelves} from './timeAtlasLibrary.js'
import {relatedStudy,studyPages} from './teacherStudy.js'
import {edition,columns} from './teacherReadingData.js'
import {accepted,reading} from './teacher.js'
import {waterDrawing} from './teacherWater.js'
import styles from './teacherReading.css'

function el(tag,text,cls=''){
 const x=document.createElement(tag)
 if(text!=null)x.textContent=text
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
const link=(href,text)=>{
 const x=el('a',text)
 x.href=href;x.rel='noopener noreferrer';x.target='_blank'
 return x
}
const vol=v=>v==='A'?'第一册':'第二册'
const refName=b=>vol(b[0])+' PDF '+Number(b.split('.')[0].slice(1))+' · '+b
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

export function createReadingDesk({teach,show,interrupt,toast,openStudy}){
 const panel=el('dialog')
 panel.id='readingDesk'
 panel.setAttribute('aria-labelledby','readingDeskTitle')
 const head=el('div',null,'readingHead'),kicker=el('span','原书研读 · 本机'),heading=el('h2')
 heading.id='readingDeskTitle'
 const back=button('‹  返回',()=>{const action=stack.pop();if(action)navigate(action,true)})
 const exit=button('关闭',()=>panel.close())
 head.append(back,kicker,exit)
 const body=el('section',null,'readingBody')
 const style=el('style',styles)
 document.head.append(style);panel.append(head,body);document.body.append(panel)
 panel.addEventListener('keydown',e=>e.stopPropagation())
 let last=null,line=null,privateIndex=null,isLocal=false,current=null,stack=[],generation=0,assets={},label=''
 let pairs=[]
 const get=id=>bookLessons.get(id)||privateIndex?.get(id)
 const marker=document.getElementById('guanluoReadingPacket')
 const ready=marker&&location.protocol==='file:'?readPacket(marker.textContent).then(index=>{
   privateIndex=index;isLocal=true
   pairs=readPairs(document.getElementById('guanluoPairLinks')?.textContent)
 }).catch(e=>{label=e.message}):Promise.resolve()
 function revoke(){
   for(const url of Object.values(assets))URL.revokeObjectURL(url)
   assets={}
 }
 function clear(unload=false){
   last=null;line=null;current=null;stack=[];generation++
   if(panel.open)panel.close()
   if(unload){
    revoke()
    if(!isLocal)privateIndex=null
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
   return button(text||s.title,()=>{panel.close();teach(s)})
 }
 function related(out,filter){
   const items=pairMatches(pairs,filter)
   if(!items.length)return false
   out.append(el('h3','经典对读 · '+items.length),sliceBy(items,5,p=>
     link('../本地检索.html#x='+encodeURIComponent(p.id),p.title+' ↗')))
   return true
 }
 function searchDesk(query=''){
   let saved=query
   const build=()=>{
     heading.textContent='寻回中医失落的元神'
     const intro=el('p','潘毅著 · 广东科技出版社 · 2013 年版。按书里的问题查找讲解、对读图和 PDF 页序。','byline')
     const form=el('form'),input=el('input'),results=el('div')
     input.type='search';input.maxLength=120;input.autocomplete='off'
     input.placeholder='试试 肺主行水、五神、鱼际、肝与四时'
     input.setAttribute('aria-label','书课检索')
     input.value=saved
     const submit=el('button','查书');submit.type='submit'
     form.append(input,submit)
     form.onsubmit=e=>{e.preventDefault();paint()}
     function paint(){
       results.replaceChildren()
       saved=input.value
       const raw=input.value.trim(),q=cleanBook(raw)
       if(q){
         const match=resolveReading(raw,{force:true,privateIndex})
         if(match?.notice){results.append(el('p',match.notice));return}
         if(match?.targets){
           for(const target of match.targets){
             const lesson=shelves.find(t=>t.version===target.version)
             if(openStudy&&lesson)results.append(button('联读 · '+lesson.name,()=>{panel.close();openStudy(target)}))
           }
           if(match.card){
             const card=privateIndex?.get(match.card),peer=get(match.peer)
             results.append(card?jump(card,card.id+' · '+card.title):button('回查 '+match.card.slice(1)+' · 研读卡需本机包',()=>proof({title:match.query,bids:[match.card.slice(1)]})))
             results.append(jump(peer,'另读 · '+peer.title))
           }
           if(!match.plates)return
         }
         if(match?.plates){
           results.append(el('h3',match.plates.length===2?'两册各有一幅图 50，请按册选择':'按册回查图 50'))
           for(const p of match.plates){
             const entry=privateIndex?.get(p.id)
             const name=p.title+' · PDF '+p.bids[0].split('.')[0].slice(1)
             results.append(entry?jump(entry,name):button(name+' · 查原页',()=>proof(p)))
             if(p.id==='B图50')results.append(jump(get('water'),'第二册 · 分步讲水液图'))
           }
           return
         }
         if(/经典对读|文献对读|^对读|^cx\d+$/.test(q)){
           if(!related(results,{q:raw}))results.append(el('p',isLocal?'对读目录未命中。请用书名、关键词或编号。':'请在个人课堂或本地研读库中使用经典对读。'))
           return
         }
         const first=match?.item
         if(first)results.append(el('h3','可直接讲解'),jump(first))
         const found=[...bookLessons.values()].filter(t=>t.id!==first?.id&&
           [t.id,t.title,...t.tags,t.answer,...t.bids].some(n=>cleanBook(n).includes(q)))
         if(found.length)results.append(el('h3','相关书课 · '+found.length),sliceBy(found,6,t=>jump(t)))
         const paired=related(results,{q:raw})
         const hits=privateIndex?.find(raw,100).filter(t=>t.id!==first?.id)||[]
         if(hits.length)results.append(el('h3','本机研读包 · 最多列 100 条'),sliceBy(hits,10,t=>jump(t,t.id+'　'+t.title)))
         const suggestions=match?.suggestions||[]
         if(suggestions.length){
           results.append(el('h3','从问题找材料'),el('p','按相同字词或篇名找到的候选。选一项查看原段与解释范围。','byline'),
             sliceBy(suggestions,6,({item:t,hits})=>jump(t,t.id+'　'+t.title+'　·　'+hits.join('、'))))
         }
         if(!suggestions.length&&!paired&&!first&&!found.length&&!hits.length)results.append(el('p',privateIndex?'本版本未定位到足够依据。请改用更短的术语或准确编号。':'内置书课未命中。可在下方载入本机研读包，或改用其他关键词。'))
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
        const paths=el('details')
        paths.append(el('summary','跨章选读 · '+privateIndex.paths.length),sliceBy(privateIndex.paths,12,c=>jump(c,c.id+'　'+c.title)))
        results.append(paths)
        const list=privateIndex.findChapters(),d=el('details')
        d.append(el('summary','按篇目读 · '+list.length),sliceBy(list,16,c=>jump(c,c.answer)))
        results.append(d)
       }
     }
     input.oninput=e=>{if(!e.isComposing)paint()}
     input.oncompositionend=paint
     body.append(intro,form,results)
     paint()
     manage()
     if(saved)input.focus({preventScroll:true})
   }
   navigate(build)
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
     }catch(error){if(valid())status.textContent=error.message||'无法核对。原有资料未变动。'}
     finally{pick.disabled=false}
   }
   return root
 }
 function manage(){
   body.append(el('h3','本机资料'))
   if(privateIndex){
    if(!isLocal)body.append(button('移除研读包',()=>{privateIndex=null;line=null;last=null;generation++;stack=[];navigate(current,true)}))
    body.append(el('p',privateIndex.cards+' 张卡 · '+privateIndex.chapters+' 个篇目 · '+privateIndex.figures+' 份读图 · '+privateIndex.paths.length+' 条选读 · '+privateIndex.terms+' 个术语。'+(isLocal?'已关联本机页影和检索页。':'仅用于当前页面，刷新后需重选。'),'byline'))
   }else{
    body.append(el('p',label||'可选择当前版本的「观络研读包.json」，扩展到逐章卡、术语和图表。文件只在此页读取，不上传、不写入聊天记忆。','byline'))
    body.append(choose('载入研读包','.json,application/json',async(file,valid)=>{
      const index=await readPacket(file)
      if(valid())privateIndex=index
    }))
   }
   if(isLocal)body.append(link('../本地检索.html','打开完整研读库与经典对读 ↗'))
   if(Object.keys(assets).length)body.append(button('解除 PDF 关联',()=>{revoke();navigate(current,true)}))
   body.append(el('p','本书观点、转引及编者说明均待专业复核。只作文化与教学研读，不用于诊疗判断。','byline'))
 }
 function studySource(title,refs,record){
   if(record?.bids){proof({title,...record});return}
   if(record){
     const item=bookLessons.get(record.id)
     if(!item)return
     line=null
     if(item.rows.length)diagram(item,record.index)
     else proof(item)
     return
   }
   const bids=studyPages(refs)
   if(bids.length)proof({title,bids})
   else toast('此处没有按册标出的两册页序。')
 }
 function proof(t,bids=t.bids){
   let anchor=bids[0]
   function build(){
     heading.textContent=t.title
     const v=anchor[0],pid=anchor.split('.')[0],page=Number(pid.slice(1)),[isbn,name]=edition[v]
     body.append(el('p','《寻回中医失落的元神》'+vol(v)+' · '+name+'　潘毅著 · 广东科技出版社 · 2013 · ISBN '+isbn,'byline'))
     const refs=el('div',null,'readingChips')
     for(const b of bids)refs.append(button(b,()=>{anchor=b;navigate(build,true)},anchor===b))
     body.append(refs,el('h3',refName(anchor)),el('p',anchor.includes('.')?'PDF 从封面算第 1 页。小数点后是本版文字稿的段号，含图题。引用前请核对整页。':'按研习课明标的册号与 PDF 页序列出相关页。此处没有标到段。图表编号与参读资料另见课内说明。','byline'))
     if(t.cards?.length){
       const extra=t.cards.map(id=>privateIndex?.get(id)).filter(Boolean)
       if(extra.length){
         body.append(el('h3','本机扩读 · 本课相关'))
         for(const entry of extra)body.append(button(entry.id+' · '+entry.title,()=>diagram(entry,0)))
       }else body.append(el('p','扩读卡仅在本机载入对应研读包后可用。','byline'))
     }
     if(isLocal){
        body.append(link('../本地检索.html#p='+encodeURIComponent(anchor),anchor.includes('.')?'在研读库查对应段 ↗':'在研读库查本页 ↗'))
        if(anchor.includes('.'))related(body,{bids:[anchor]})
        const scan=el('img')
        scan.alt=refName(anchor)+' 扫描页'
        scan.onerror=()=>scan.replaceWith(el('p','未找到该页影，可在下方选择原始 PDF。'))
        const zoom=link('页影/'+pid+'.jpg','')
        zoom.append(scan);body.append(zoom)
        scan.src=zoom.href
     }
     if(assets[v])body.append(link(assets[v]+'#page='+page,'打开已核对的 PDF 第 '+page+' 页 ↗'))
     else body.append(choose('关联'+vol(v)+'原始 PDF','.pdf,application/pdf',async(file,valid)=>{
       const pdf=await verifyVolume(file,v)
       if(valid()){
         if(assets[v])URL.revokeObjectURL(assets[v])
         assets[v]=URL.createObjectURL(pdf)
       }
     }))
     if(!isLocal)body.append(el('p','仅在当前页面核对这一本地版本，文件不会上传。若阅读器没有自动跳转，请输入 PDF 页序。','byline'))
   }
   navigate(build)
 }

 function diagram(t,focusIndex){
   const extension=privateIndex?.trials[t.id]
   const conditions=extension?.cases||[]
   const rows=t.rows.map((r,i)=>({...r,note:r.note||conditions[i]?.why||'',
     link:r.link||(privateIndex&&t.cards?.[i])}))
   for(const x of extension?.steps||[])rows.push({group:'观察与比类',from:x.label,verb:'',to:x.why,kind:x.voice,bids:x.bids})
   const groups=[...new Set(rows.map(r=>r.group))]
   let selected=rows[focusIndex??(line?.topic===t?line.index:t.index??0)],vertical=false
   function select(r,focus=false){
    if(!r)return
    selected=r
    line={topic:t,index:rows.indexOf(r),bids:r.bids,organs:readingFocus(t,t.rows[rows.indexOf(r)])}
    navigate(build,true,true)
    if(focus)body.querySelector('.readingEdge')?.scrollIntoView({block:'nearest'})
   }
   function build(){
     heading.textContent=t.title
     body.append(el('p',t.answer,'byline'))
     if(!selected){body.append(el('p',t.limit),button('回查原书',()=>proof(t)));return}
     const {group,from,verb,to,bids,kind,note}=selected
     if(groups.length>1){
       const tabs=el('div',null,'readingChips')
       for(const g of groups)tabs.append(button(g,()=>select(rows.find(r=>r.group===g)),group===g))
       body.append(tabs)
     }
     const all=rows.filter(r=>r.group===group)
     if(t.id==='water'&&group==='图50原线'){
       const fig=el('div',null,'readingWater')
       // 此图仅含固定几何和本地核过的编号，不读入任何用户文字。
       fig.innerHTML=waterDrawing(rows.indexOf(selected)+1,'book')
       fig.onclick=e=>{const n=e.target.closest('[data-water]')?.dataset.water;if(n)select(rows[Number(n)-1])}
       body.append(fig,el('p','图50重绘 · 可点线或下方名称。汗、呼气共用一条线。心阳只在正文补充中。','byline'))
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
     if(selected.link)choices.append(jump(get(selected.link),'讲这一条'))
     node.append(choices);body.append(node)
     if(/^D\d/.test(t.id)){
       const i=rows.indexOf(selected)+1
       body.append(button(vertical?'回到横读':'纵读'+columns[0][i]+'列',()=>{vertical=!vertical;navigate(build,true,true)}))
       if(vertical)body.append(sliceBy(columns.slice(1),16,(r,j)=>jump(get('D'+(j+1)),r[0]+' · '+r[i])))
     }
     if(!vertical){
       const items=sliceBy(all,24,(r,i)=>button((i+1)+'　'+r.from+'　'+r.verb+(r.to.length<16?'　'+r.to:''),()=>select(r,true),selected===r))
       body.append(items)
     }
     body.append(el('p',t.limit,'readingCaution'))
     if(isLocal)body.append(link('../本地检索.html#'+readerRoute(t,rows.indexOf(selected)),'打开本机完整图解与校读 ↗'))
     if(isLocal)related(body,{item:t})
     const more=[...new Set([...t.next,...(privateIndex?.expanded[t.id]||[])])].map(get).filter(Boolean)
     if(more.length)body.append(el('h3','换个角度'),sliceBy(more,6,c=>jump(c)))
   }
   navigate(build)
 }
 function locate(item,chosen){
   const view=bookView(item,chosen)
   if(!view)return toast('本题只作概念图解，没有对应的三维实体。')
   if(panel.open)panel.close()
   interrupt()
   show(view)
   if(matchMedia('(max-width:820px)').matches)document.getElementById('viewer')?.scrollIntoView({block:'start'})
 }
 function render(box,t,mode){
   const buttons=el('div',null,'bookActions')
   box.dataset.book=t.id
   const call=(text,fn)=>button(text,()=>{if(last!==t)line=null;last=t;fn()})
   if(t.rows.length)buttons.append(call('切换图解',()=>diagram(t)))
   if(bookView(t))buttons.append(call('看三维',()=>act(t,'model')))
   buttons.append(call('回查原书',()=>act(t,'proof')))
   const target=relatedStudy(t)
   if(openStudy&&target)buttons.append(call('研习图 · '+target.name,()=>openStudy(target)))
   if(openStudy)for(const next of bookSeminars(t.id))buttons.append(call('继续读 · '+next.name,()=>openStudy(next)))
   const cite=el('small',refName(t.bids[0])+(t.bids.length>1?' 等 '+t.bids.length+' 段':'')+'　·　'+(t.tag||'据书整理'))
   box.append(cite,buttons)
   if(bookView(t))box.append(el('small',t.target?'经穴位置只供对照。':'三维仅作形体参照，图解另读传统关系。'))
   if(pairMatches(pairs,{item:t}).length)buttons.append(call('经典对读',()=>navigate(()=>{
     heading.textContent=t.title
     related(body,{item:t})
     body.append(el('p','打开本机研读库，选择原文、转引、注文或作者阐释。在两栏中分别查证。','byline'))
   })))
   const follow=el('div')
   for(const key of t.next.slice(0,3))if(get(key))follow.append(jump(get(key)))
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
   return resolveReading(q,{last,privateIndex})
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
