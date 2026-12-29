import {promptWording} from './teacherWording.js'
import {seminarLinks} from './timeAtlasSeminarLinks.js'
// Only the catalogue is needed before the first request. A bare topic maps
// to a local lesson. A sentence containing the topic is never a command.
import shelves from './timeAtlasLibraryData.json' with {type:'json'}
export {shelves}
export const shelfNames=['联读','变化','辨析','候与用','辨异','时与证','药与方','津液与肺','外候与形神','易道辨法','经络与诊法','药象方论','升降与分工','肾与命门','藏象与形神','四诊与时序','经络与时位','药例与方义']
export function topicBook(word){
 word=promptWording(word)
 // Recognise complete older questions and their common variants. Keep
 // the displayed catalogue to concise class topics.
 if(/^肺[为是]气之主[，,、]?肾[为是]气之根$/.test(word))word='主气与气根'
 if(/^(?:凡)?(?:十一|11)[脏藏](?:皆|都)?取决于胆$/.test(word))word='胆与诸脏的两解'
 for(const {version,name,words} of shelves){
   if(name===word)return {mode:7,version,selection:{}}
   if(Object.hasOwn(words,word))return {mode:7,version,selection:words[word]}
 }
}
export function bookSeminars(id,index){
 return shelves.filter(s=>Object.hasOwn(s.teachers,id)&&(index==null||s.rows?.includes(id+'.'+index)))
  .map(s=>({mode:7,name:s.name,version:s.version,selection:s.byRow?.[id+'.'+index]??s.teachers[id]}))
}
// 供离线校验与非浏览器调用。网页由研习面板按需取得同一函数。
export const goDeeper=(version,s)=>seminarLinks(shelves,version,s)
