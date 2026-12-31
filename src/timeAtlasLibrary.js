import {sameRow} from './timeAtlasReadingRows.js'
import {promptWording} from './teacherWording.js'
import {seminarLinks} from './timeAtlasSeminarLinks.js'
import {shuRows} from './timeAtlasStudyRivers.js'
import {aside,edgeRows,notes,waterSelection} from './timeAtlasStudyWaterLines.js'
import {duties} from './timeAtlasStudyDuties.js'
// Only the catalogue is needed before the first request. A bare topic maps
// to a local lesson. A sentence containing the topic is never a command.
import catalogue from './timeAtlasLibraryData.json' with {type:'json'}
// Build row targets from the same axes as the lessons. An open teacher table
// can point at another column of the same channel, independent of its title.
function indexPractice(item){
 if(!item.practice)return item
 const teachers={...item.teachers},byRow={...item.byRow}
 const bind=(id,selection,each)=>{
   if(selection)teachers[id]=selection
   each.forEach((s,i)=>{if(s)byRow[id+'.'+i]=s})
 }
 // A bare abbreviation remains on the existing disambiguation screens.
 if(item.version===133)shuRows.forEach(({points},channel)=>points.forEach(({code,alias},shu)=>
   bind(code,!alias&&{channel,shu},points.map((_,j)=>({channel,shu:j})))))
 if(item.version===134){
   const organs=[0,1,2,3,4]
   bind('mutual',{organ:0,clue:0},organs.map(organ=>({organ,clue:organ})))
   for(const organ of organs){
     const others=organs.filter(i=>i!==organ),id='M'+(organ+1)
     const rows=[{organ,clue:9},...others.flatMap((clue,i)=>[{organ,clue},{organ,clue:5+i}])]
     bind(id,{organ,clue:organ},rows)
     others.forEach((clue,i)=>bind(id+'x'+(2*i+2),{organ,clue},rows))
   }
 }
 if(item.version===135){
   const axes=Array.from({length:16},(_,axis)=>({axis,target:axis===14?1:14}))
   bind('matrix',{},axes)
   axes.forEach((choice,i)=>bind('D'+(i+1),choice,Array.from({length:5},(_,organ)=>({...choice,organ}))))
 }
 if(item.version===136){
   const positions=duties.map(({organ,role})=>({organ,role}))
   bind('roles',{},positions)
   for(const organ of new Set(positions.map(t=>t.organ))){
     const rows=positions.filter(t=>t.organ===organ)
     bind('Z'+(organ+1),rows[0],rows)
   }
   duties.forEach(({id},i)=>bind(id,positions[i],[positions[i]]))
 }
 if(item.version===137){
   const rows=[]
   edgeRows.forEach((k,i)=>{rows[k]=waterSelection(i)})
   rows[7]=waterSelection(6,1,1)
   rows[21]=waterSelection(aside)
   notes.forEach((k,i)=>{
     if(notes.indexOf(k)===notes.lastIndexOf(k))rows[k]=waterSelection(i)
   })
   rows[26]=waterSelection(6,1,1)
   bind('water',{},rows)
 }
 if(item.version===139){
   const choices=[1,2,3,3].map((sourceNo,i)=>({sourceNo,extra:i+1}))
   const rows=Array(6).concat([{sourceNo:2,extra:0},{sourceNo:0,extra:0},{sourceNo:1,extra:0}],choices,{sourceNo:0,extra:9})
   bind('qi',{},rows)
   choices.forEach((s,i)=>bind('qix'+(10+i),s,rows))
 }
 return {...item,teachers,byRow,rows:[...new Set([...item.rows,...Object.keys(byRow)])]}
}
export const shelves=catalogue.map(indexPractice)
export const shelfNames=['联读','变化','辨析','候与用','辨异','时与证','药与方','津液与肺','外候与形神','易道辨法','经络与诊法','药象方论','升降与分工','肾与命门','藏象与形神','四诊与时序','经络与时位','药例与方义','跟图练习','条件练习','对照练习','医理辨据','脏腑合看','观察辨机','药方寻义','五行时位','图式查读','脏腑辨线','形神经脉','四诊辨机','条件取象','药方比较','教师复盘','查读与基本关系','脏腑协作与形神','经络与辨察','读图与比较','药象与方意','重讲与迁移']
export function topicBook(word,practiceOnly=false){
 word=promptWording(word)
 // Recognise complete older questions and their common variants. Keep
 // the displayed catalogue to concise class topics.
 if(/^肺[为是]气之主[，,、]?肾[为是]气之根$/.test(word))word='主气与气根'
 if(/^(?:凡)?(?:十一|11)[脏藏](?:皆|都)?取决于胆$/.test(word))word='胆与诸脏的两解'
 for(const {version,name,words,practice} of shelves){
   if(practiceOnly&&!practice)continue
   if(name===word)return {mode:7,version,selection:{}}
   if(Object.hasOwn(words,word))return {mode:7,version,selection:words[word]}
 }
}
function ownSeminars(id,index){
 return shelves.filter(s=>index==null?Object.hasOwn(s.teachers,id):s.rows?.includes(id+'.'+index)&&
   (Object.hasOwn(s.teachers,id)||Object.hasOwn(s.byRow||{},id+'.'+index)))
  .map(s=>({mode:7,name:s.name,version:s.version,selection:s.byRow?.[id+'.'+index]??s.teachers[id]}))
}
export function bookSeminars(id,index){
 const own=ownSeminars(id,index)
 const link=index==null?null:sameRow(id,index)
 if(!link)return own
 const [source,k]=link.base.split('.')
 const extra=ownSeminars(source,+k).filter(x=>
   link.lessons.includes(x.version)&&!own.some(y=>y.version===x.version))
 return own.concat(extra)
}
// 供离线校验与非浏览器调用。网页由研习面板按需取得同一函数。
export const goDeeper=(version,s)=>seminarLinks(shelves,version,s)
