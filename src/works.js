import {checkedDeck,readDecks} from './viewDeck.js'
import {validatePack} from './extensionPacks.js'
import {studyView} from './studyViews.js'
export const worksKey='guanluo.works.v1'
export function checkedWorks(list){
 if(!Array.isArray(list)||list.length>64)throw Error('作品集最多 64 份')
 return list.map(row=>{
   const {name,item}=row
   if(typeof name!=='string'||!name.trim()||name.length>100||Object.keys(row).length!==2)throw Error('作品名称无效')
   return {name,item:item.kind==='story'?validatePack(item):checkedDeck(item)}
 })
}
export function collection(store){
 return checkedWorks(JSON.parse(store.getItem(worksKey)||'[]'))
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
 const list=add(host,'div')
 function write(rows){
   localStorage.setItem(worksKey,JSON.stringify(checkedWorks(rows)))
   draw()
 }
 function draw(){
   list.replaceChildren()
   try{
     const rows=collection(localStorage)
     status.textContent='本机命名副本 '+rows.length+' / 64'
     const save=(item,name,index)=>{
       const next=prompt('本机副本名称',name)?.trim()
       if(!next)return
       if(index==null)rows.unshift({name:next,item})
       else rows[index].name=next
       write(rows)
     }
     add(list,'button','另存当前讲解',()=>save(handlers.current(),handlers.current().title))
     const items=rows.slice()
     const saved=JSON.parse(localStorage.getItem('guanluo.creator.v1')||'null')
     if(saved)items.push({name:'草稿 · '+saved.title,item:validatePack(saved)})
     for(const item of readDecks(localStorage))items.push({name:item.views.map(h=>studyView(h).label).join(' → '),item})
     for(const [i,{name,item}] of items.entries()){
       if(!name.toLowerCase().includes(input.value.trim().toLowerCase()))continue
       const row=add(list,'article')
       add(row,'p',(item.kind?'讲解 · ':'对照 · ')+name)
       add(row,'button','打开',()=>item.kind?handlers.story(structuredClone(item)):handlers.deck(item))
       add(row,'button',i<rows.length?'重命名':'命名副本',()=>save(item,name,i<rows.length?i:null))
       if(i<rows.length)add(row,'button','移除副本',()=>{
         if(confirm('移除这份命名副本？'))write(rows.filter((_,j)=>j!==i))
       })
     }
   }catch(e){status.textContent='读取失败，原记录保留。'+e.message}
 }
 host.ontoggle=()=>{if(host.open)draw()}
 input.oninput=draw
}
