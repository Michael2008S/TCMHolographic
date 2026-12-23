import {topicPassage} from './passageAnchor.js'
import {terms} from './solarTerms.js'
import {tours} from './seasonTours.js'
import {stages} from './lifeStages.js'
import {hours,moment} from './hours.js'
import {topicAt,topicKey} from './publicScene.js'

// All selectable stops are counted separately, including the second view
// of a life-stage page. No birth date, quiz result or note enters the index.
export const series={clock:'十二时辰',term:'二十四节气',season:'四季漫游',life:'人生阶段'}
export const topicBook=new Map()
for(const [index,{label,name,start}] of hours.entries()){
 topicBook.set('clock/'+index,{kind:'clock',index,label:label+' · '+name,minute:start})
}
function register(kind,index,step=0){
 const item=topicAt({kind,index,step})
 if(kind==='life')item.label+=' · '+(step?'对照':'主景')
 topicBook.set(topicKey(item),item)
}
terms.forEach((_,i)=>register('term',i))
tours.forEach((t,i)=>t.stops.forEach((_,j)=>register('season',i,j)))
stages.forEach((s,i)=>{register('life',i);if(s.other)register('life',i,1)})
export const seriesKeys=kind=>[...topicBook.keys()].filter(k=>k.startsWith(kind+'/'))
export const visitTopic=s=>s.kind==='clock'?'clock/'+moment(s.minute).index:s.kind==='anatomy'&&s.topic?topicKey(s.topic):null
export function checkedTopic(raw,anatomy){
 if(raw==null)return {}
 const t=topicAt(raw)
 if(!t||anatomy.plate||anatomy.selected.join('/')!==t.ids.join('/'))throw Error('专题与当前解剖图层不符')
 const topic={kind:t.kind,index:t.index,step:t.step}
 const p=topicPassage(raw)
 if(p){
   topic.passage=p
   if(raw.focused===true)topic.focused=true
   const peer=raw.pairSeason
   if(Number.isInteger(peer)&&peer>=0&&peer<4&&peer!==p.season&&(p.section==='shape'||peer===(p.peer??3-p.season)))topic.pairSeason=peer
 }
 return {topic}
}
