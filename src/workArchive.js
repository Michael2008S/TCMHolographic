import {checkedDeck,readDecks,viewDeckKey,viewDeckLimit} from './viewDeck.js'
import {validatePack} from './extensionPacks.js'
import {studyView} from './studyViews.js'
import {makerText as say} from './creatorLanguages.js'

export const worksKey='guanluo.works.v1'
export const draftKey='guanluo.creator.v1'
export const archiveLimit=1024*1024
const keys=[worksKey,draftKey,viewDeckKey]
const flat='guanluo-library/1',separate='guanluo-library/2'
function check(ok){
 if(!ok)throw Error(say('请检查作品备份的格式和内容。','Check the file format and contents.'))
}
function story(item){
 check(validatePack(item).kind==='story')
 return item
}
export function checkedWorks(list){
 check(Array.isArray(list))
 if(list.length>96)throw Error(say('合并后超过 96 份命名副本。请先备份并整理副本。','More than 96 named copies. Back up and organise copies first.'))
 return list.map(row=>{
   check(row&&typeof row.name==='string'&&row.name.trim()&&row.name.length<=100&&Object.keys(row).length===2)
   const {name,item}=row
   return {name,item:item?.kind==='story'?story(item):checkedDeck(item)}
 })
}
export function collection(store){
 return checkedWorks(JSON.parse(store.getItem(worksKey)||'[]'))
}
export function inventory(store){
 const saved=store.getItem(draftKey)
 return {rows:collection(store),draft:saved==null?null:story(JSON.parse(saved)),decks:readDecks(store)}
}
export function displayedWorks({rows,draft,decks}){
 const items=rows.slice()
 if(draft)items.push({name:say('草稿','Draft')+' · '+draft.title,item:draft})
 for(const item of decks)items.push({name:item.views.map(h=>studyView(h).label).join(' → ').slice(0,100),item})
 return items
}
// The order of fields in a JSON object has no meaning. The order of shots does.
const key=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
 ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
function unique(items,initial=[]){
 const seen=new Set(initial.map(key)),added=[]
 for(const item of items){
   const id=key(item)
   if(!seen.has(id))added.push(item)
   seen.add(id)
 }
 return added
}
function validate(data){
 check(data&&[flat,separate].includes(data.format))
 const rows=checkedWorks(data.rows)
 if(data.format===flat){
   check(Object.keys(data).length===2)
   return {rows,draft:null,decks:[]}
 }
 check(Object.keys(data).length===4&&Array.isArray(data.decks)&&data.decks.length<=viewDeckLimit)
 const decks=data.decks.map(checkedDeck)
 check(JSON.stringify(decks).length<=65536)
 return {rows,draft:data.draft===null?null:story(data.draft),decks}
}
export function exportWorks(store,exact=false){
 const state=inventory(store)
 // Always validate each collection first. Flatten only if the old format
 // can hold it. A full set is 96 named copies + one draft + 24 comparisons.
 const rows=unique(displayedWorks(state))
 const backup=exact||rows.length>96?{format:separate,...state}:{format:flat,rows}
 const text=JSON.stringify(backup)
 check(new TextEncoder().encode(text).length<=archiveLimit)
 return {text,exact:backup.format===separate,count:backup.format===flat?rows.length:state.rows.length+state.decks.length+Number(!!state.draft)}
}
export function restoreDifferences(before,plan){
 const changes=[]
 const compare=(name,a,b)=>{
   const shots=item=>item?.data?.scenes||[]
   const diff=[]
   for(const k of ['title','author','source','license','version'])if(a[k]!==b[k])diff.push([k,a[k],b[k]])
   const local=shots(a),incoming=shots(b)
   for(let i=0;i<Math.max(local.length,incoming.length);i++){
     for(const k of ['key','seconds','citation','paraphrase','note','own','start','pauseAt','peer','view','axis','origin','uid']){
       const x=local[i]?.[k],y=incoming[i]?.[k]
       if(JSON.stringify(x)!==JSON.stringify(y))diff.push([(i+1)+'.'+k,x,y])
     }
   }
   changes.push({name,diff})
 }
 if(plan.saveConflict)compare(before.draft.title,before.draft,plan.importedDraft)
 const seen=before.rows.slice()
 for(const row of plan.next.rows.slice(before.rows.length)){
   const match=seen.find(r=>r.name===row.name)
   if(match)compare(row.name,match.item,row.item)
   seen.push(row)
 }
 return changes
}
export function restoreChoices(backup){
 const {rows,draft,decks}=validate(backup)
 return [...rows.map(r=>({type:'rows',...r})),...(draft?[{type:'draft',name:draft.title,item:draft}]:[]),
   ...decks.map(item=>({type:'decks',name:item.origin,item}))]
}
export function selectedBackup(choices){
 const data={format:separate,rows:[],decks:[],draft:null}
 for(const {type,name,item} of choices){
   if(type==='rows')data.rows.push({name,item})
   else if(type==='draft')data.draft=item
   else if(type==='decks')data.decks.push(item)
   else check(false)
 }
 validate(data)
 return data
}
export function planRestore(before,backup){
 const data=validate(backup)
 const draft=before.draft||data.draft
 const addDraft=!!data.draft&&!before.draft
 const saveConflict=!!(data.draft&&before.draft&&key(before.draft)!==key(data.draft))
 const incoming=displayedWorks({rows:data.rows,draft:saveConflict?data.draft:null,decks:[]})
 const added=unique(incoming,before.rows)
 const names=new Set(before.rows.map(r=>r.name))
 let conflicts=0
 for(const row of added){
   if(names.has(row.name))conflicts++
   names.add(row.name)
 }
 const decks=unique(data.decks,before.decks)
 const next=validate({format:separate,rows:[...before.rows,...added],draft,decks:[...before.decks,...decks]})
 return {next,addDraft,saveConflict,importedDraft:data.draft,conflicts,added:added.length,views:decks.length,
   skipped:incoming.length-added.length+data.decks.length-decks.length+Number(!!data.draft&&!saveConflict&&!addDraft)}
}
export function mergeWorks(rows,backup){
 check(backup?.format===flat)
 return planRestore({rows:checkedWorks(rows),draft:null,decks:[]},backup).next.rows
}
export function applyRestore(store,before,next){
 const old=keys.map(k=>store.getItem(k))
 if(JSON.stringify(inventory(store))!==JSON.stringify(before))throw Error(say('作品已有改动，已保留当前内容。','Works changed. Your latest edits were kept.'))
 const checked=validate({format:separate,...next})
 const changed=[]
 try{
   for(const [i,field] of ['rows','draft','decks'].entries()){
     if(JSON.stringify(before[field])===JSON.stringify(checked[field]))continue
     if(checked[field]===null)store.removeItem(keys[i])
     else store.setItem(keys[i],JSON.stringify(checked[field]))
     changed.push(i)
   }
 }catch(error){
   for(const i of changed.reverse()){
     if(old[i]===null)store.removeItem(keys[i])
     else store.setItem(keys[i],old[i])
   }
   throw error
 }
}
