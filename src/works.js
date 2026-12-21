import {downloadText} from './storySheet.js'
import {checkedDeck,readDecks} from './viewDeck.js'
import {validatePack} from './extensionPacks.js'
import {studyView} from './studyViews.js'
export const worksKey='guanluo.works.v1'
export function checkedWorks(list){
 if(!Array.isArray(list)||list.length>96)throw Error('作品集最多 96 份')
 return list.map(row=>{
   const {name,item}=row
   if(typeof name!=='string'||!name.trim()||name.length>100||Object.keys(row).length!==2)throw Error('作品名称无效')
   return {name,item:item.kind==='story'?validatePack(item):checkedDeck(item)}
 })
}
export function collection(store){
 return checkedWorks(JSON.parse(store.getItem(worksKey)||'[]'))
}
export function mergeWorks(current,backup){
 if(backup?.format!=='guanluo-library/1'||Object.keys(backup).length!==2)throw Error('请选择作品备份')
 const result=checkedWorks(current)
 const seen=new Set(result.map(r=>JSON.stringify(r)))
 for(const row of checkedWorks(backup.rows)){
   const key=JSON.stringify(row)
   if(!seen.has(key))result.push(row)
   seen.add(key)
 }
 return checkedWorks(result)
}
export function worksPanel(host,handlers){
 const add=(parent,tag,text='',click)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(click)el.onclick=()=>{try{click()}catch(e){status.textContent=e.message}}
   parent.append(el)
   return el
 }
 add(host,'summary','我的作品 · 讲解与对照')
 const input=add(host,'input')
 input.placeholder='按作品名查找'
 input.setAttribute('aria-label',input.placeholder)
 const status=add(host,'p')
 status.setAttribute('role','status')
 add(host,'small','作品备份包含已保存的草稿、对照和命名副本，含署名与作者文字。请私下保管。未保存的编辑和探索足迹不在其中。')
 const backup=add(host,'div')
 const list=add(host,'div')
 let previous,after
 function contents(rows){
   const items=rows.slice()
   const saved=JSON.parse(localStorage.getItem('guanluo.creator.v1')||'null')
   if(saved){
     if(validatePack(saved).kind!=='story')throw Error('本机草稿类型错误')
     items.push({name:'草稿 · '+saved.title,item:saved})
   }
   for(const item of readDecks(localStorage))items.push({name:item.views.map(h=>studyView(h).label).join(' → ').slice(0,100),item})
   return items
 }
 function controls(){
   backup.replaceChildren()
   add(backup,'button','导出作品备份',()=>{
     const rows=mergeWorks([],{format:'guanluo-library/1',rows:contents(collection(localStorage))})
     downloadText('观络-作品备份.json',JSON.stringify({format:'guanluo-library/1',rows}))
   })
   const file=add(backup,'input')
   file.type='file';file.hidden=true;file.accept='.json'
   add(backup,'button','导入作品备份',()=>file.click())
   file.onchange=async()=>{
     const f=file.files[0];file.value=''
     if(!f)return
     try{
       if(f.size>1024*1024)throw Error('文件过大')
       const data=JSON.parse(await f.text())
       if(!host.isConnected)return
       const before=collection(localStorage)
       const next=mergeWorks(before,data)
       const count=next.length-before.length
       if(!count){status.textContent='没有新增作品';return}
       if(!confirm('将加入 '+count+' 份命名副本，保留同名不同内容。原稿和对照不变。'))return
       write(next)
       previous=before;after=JSON.stringify(next);draw()
     }catch(e){status.textContent='未导入。'+e.message}
   }
   if(previous)add(backup,'button','撤回本次导入',()=>{
     if(JSON.stringify(collection(localStorage))!==after)throw Error('作品已有改动，已保留当前内容')
     write(previous);previous=null;draw()
   })
 }
 function write(rows){
   localStorage.setItem(worksKey,JSON.stringify(checkedWorks(rows)))
   draw()
 }
 function draw(){
   list.replaceChildren()
   try{
     const rows=collection(localStorage)
     status.textContent='本机命名副本 '+rows.length+' · 64 份后只可合并备份'
     const stamp=JSON.stringify(rows)
     function persist(next){
       if(JSON.stringify(collection(localStorage))!==stamp)throw Error('作品已更新，请重新展开作品列表。')
       write(next)
     }
     const save=(item,name,index)=>{
       const next=prompt('本机副本名称',name)?.trim()
       if(!next)return
       if(index==null){
         if(rows.length>=64)throw Error('已达 64 份命名副本上限，请先整理作品。')
         rows.unshift({name:next,item})
       }
       else rows[index].name=next
       persist(rows)
     }
     add(list,'button','另存当前讲解',()=>save(handlers.current(),handlers.current().title))
     const items=contents(rows)
     controls()
     for(const [i,{name,item}] of items.entries()){
       if(!name.toLowerCase().includes(input.value.trim().toLowerCase()))continue
       const row=add(list,'article')
       add(row,'p',(item.kind?'讲解 · ':'对照 · ')+name)
       add(row,'button','打开',()=>item.kind?handlers.story(structuredClone(item)):handlers.deck(item))
       add(row,'button',i<rows.length?'重命名':'命名副本',()=>save(item,name,i<rows.length?i:null))
       if(i<rows.length)add(row,'button','移除副本',()=>{
         if(confirm('移除这份命名副本？'))persist(rows.filter((_,j)=>j!==i))
       })
     }
   }catch(e){status.textContent='读取失败，原记录保留。'+e.message}
 }
 host.ontoggle=()=>{if(host.open)draw()}
 input.oninput=draw
 return ()=>{if(host.open)draw()}
}
