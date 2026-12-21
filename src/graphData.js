import {formulas,pathways,studySources} from './study.js'
import {herbs,herbSources} from './herbs.js'
import {book} from './knowledge.js'
import {channels,references} from './routes.js'
import {organs} from './relations.js'
import {citations,lessons} from './cases.js'

export const sources={...studySources,...herbSources,...book.sources,...Object.fromEntries(Object.entries(citations).map(([id,[locator,url]])=>[id,{locator,url}])),
 STD:{url:references[0][1],locator:'GB/T 12346—2021 · 经穴名称与定位，按经脉和穴号查找'},
 PAIR:{url:'https://jxjyxb.bucm.edu.cn/BZYAttachs/courseware/zhenjiuxue/a1/a1_4.htm',locator:'北京中医药大学 · 十二经脉的表里关系与属络'},
 FIVE:{url:'https://xyw.njucm.edu.cn/_t168/2022/0302/c2352a96201/page.htm',locator:'南京中医药大学 · 五行生克顺序'}}
export const nodes=new Map(),edges=[],adj=new Map()
function node(id,type,name,action){
 if(nodes.has(id))throw Error('重复节点 '+id)
 nodes.set(id,{id,type,name,action});adj.set(id,[])
}
function connect(from,relation,to,source,context='',domain='tcm',id='G'+(edges.length+1)){
 if(!nodes.has(from)||!nodes.has(to)||!sources[source])throw Error([from,to,source].join(' / '))
 const e={id,from,relation,to,source,context,domain,review:'pending'}
 edges.push(e)
 adj.get(from).push(e);adj.get(to).push(e)
}
const selectedEdges=book.relations.filter(e=>['medicine','tcm'].includes(e.domain))
const links={cough:'cough',jgt:'formula',herb:'herb',windCold:'cough',asthma:'asthma',cold:'cold',reflux:'reflux',sink:'sink',shed:'spread',middle:'inner',wrist:'branch',index:'branch'}
for(const e of selectedEdges)for(const id of [e.from,e.to]){
 if(id==='LU'||nodes.has(id))continue
 node(id,...book.concepts[id],links[id]?['go',links[id]]:null)
}
for(const l of Object.values(channels))node(l.id,'经脉',l.name,['channel',l.id])
for(const e of selectedEdges)connect(e.from,e.relation,e.to,e.source,e.context,e.domain,e.id)
for(const [z,,f,a,b] of organs){
 node(z,'脏腑',z,['channel',a]);node(f,'脏腑',f,['channel',b])
 connect(a,'属',z,'PAIR');connect(b,'属',f,'PAIR');connect(z,'表里',f,'PAIR')
}
for(let i=0;i<5;i++)for(const step of [1,2]){
 connect(organs[i][0],step===1?'相生':'相克',organs[(i+step)%5][0],'FIVE','五行配属下的理论关系')
}
for(const [id,l] of Object.entries(lessons)){
 if(nodes.has(id))nodes.get(id).action=['case',id]
 else node(id,'证候',l.title,['case',id])
}
for(const [id,type,name] of [
 ['pain','症状','腹痛'],['loose','症状','腹泻'],['sleepless','症状','失眠'],['palpitation','症状','心悸'],
 ['liverStasis','病机','肝失疏泄'],['transport','病机','脾失健运'],['yinLoss','病机','肾水不足'],['dysreg','病机','宣肃失常'],
 ['xys','古方','逍遥散'],['deficit','证候','肝郁脾弱血虚证']
])node(id,type,name)
for(const row of [
 ['liverCase','涉及','肝','liver'],['liverCase','涉及','脾','liver'],['liverCase','病机举例','liverStasis','liver'],['liverCase','病机举例','transport','liver'],
 ['liverCase','可见','pain','liver'],['liverCase','可见','loose','liver','五更泻资料中的一个例子'],
 ['heartCase','涉及','心','heart'],['heartCase','涉及','肾','heart'],['heartCase','病机举例','yinLoss','kidney','更年期科普中的一个例子'],
 ['heartCase','可见','sleepless','heart'],['heartCase','可见','palpitation','kidney','更年期科普中的一个例子'],
 ['reverse','涉及','肺','lung'],['dysreg','可伴','reverse','lung'],['lungQi','关联','肺','qi'],
 ['xys','文献所列证候','deficit','spleen','只作原文索引，留意血虚这一限定。'],['deficit','涉及','肝','spleen'],['deficit','涉及','脾','spleen']
])connect(...row)
for(const id of ['柴胡','茯苓','白术','当归','芍药','gc','薄荷']){
 if(!nodes.has(id))node(id,'中药材',id)
 connect('xys','组成含',id,'spleen','按该来源组成栏摘录。用法栏另记生姜。')
}
for(const r of Object.values(channels))for(const [i,p] of r.points.entries()){
 node(p.id,'经穴',p.name,['point',r.id,i,r.midline?'M':'L'])
 connect(p.id,'归属',r.id,'STD',p.id+' · 核对名称与编号，模型位置待审。')
}
// Extend after the original catalogue to preserve all v0.4 relationship ids.
for(const [id,h] of Object.entries(herbs)){
 if(!nodes.has(id))node(id,'中药材',h.name)
 nodes.get(id).action=['herb',id]
 if(id!=='herb')for(const code of h.codes)connect(id,'归经',code,h.source,'仅表示传统归经，不能推断药物分布。','tcm',h.source+'-'+code)
}
for(const [id,name] of [['belching','嗳气'],['coldPain','脘腹冷痛']])node(id,'症状',name)
node('gastricDown','病机','胃失和降')
node('heatLoss','病机','温煦不足')
for(const [i,row] of [
 ['stomachCase','涉及','胃','stomach'],['gastricDown','可伴','stomachCase','stomach'],['stomachCase','可见','belching','belch'],
 ['yangCase','涉及','脾','warming'],['yangCase','涉及','肾','warming'],['yangCase','病机举例','heatLoss','warming'],['yangCase','可见','coldPain','warming'],
 ['fireCase','涉及','肝','fire'],['fireCase','涉及','肺','fire'],['fireCase','可伴','reverse','fire'],['fireCase','可见','cough','fire']
].entries())connect(...row,'仅说明资料中的一种理论解释。','tcm','CASE'+(i+1))
// Keep existing edge identifiers stable for sources and review notes.
node('sjzt','古方',formulas.sjzt.name)
node('人参','中药材','人参')
for(const id of Object.keys(formulas.sjzt.roles))connect('sjzt','组成含',id,'SJ','按厦大组方栏摘录。','tcm','SJ-'+id)
for(const id of Object.keys(formulas))nodes.get(id).action=['formula',id]
for(const id of Object.keys(pathways))nodes.get(id).action=['pathways',id]
node('underfed','病机','营失濡养')
for(const [i,row] of [
 ['yangCase','可见','loose','warming','五更泻资料举例'],
 ['heartSpleen','可见','sleepless'],['heartSpleen','病机举例','underfed'],
 ['heartSpleen','涉及','心'],['heartSpleen','涉及','脾']
].entries())connect(row[0],row[1],row[2],row[3]||'sleepBoth',row[4]||'失眠资料中的虚证举例','tcm','PATH'+(i+1))
export const opposite=(e,id)=>e.from===id?e.to:e.from
// Traverse either way for discovery. Every result retains the cited edge direction.
// Symptom-to-drug routes and cross-domain shortcuts are not interpreted as advice.
export const remedy=t=>['中药材','古方'].includes(t)
export const condition=t=>['症状','疾病','证候','病机'].includes(t)
export function permittedEdge(e){
 const a=nodes.get(e.from).type,b=nodes.get(e.to).type
 return !(remedy(a)&&condition(b)||condition(a)&&remedy(b))
}
export function pathBetween(start,end){
 if(!nodes.has(start)||!nodes.has(end)||start===end)return []
 const pair=[start,end].map(k=>nodes.get(k).type)
 const hasRemedy=pair.some(remedy)
 if(hasRemedy&&pair.some(condition))return []
 const queue=[[start,[]]],seen=new Set([start])
 for(const [current,path] of queue){
   if(path.length===5)continue
   for(const e of adj.get(current)){
     const next=opposite(e,current)
     // A disallowed pair cannot reappear as one step of a longer path.
     // Its original citation remains available in the source catalogue.
     if(seen.has(next)||!permittedEdge(e))continue
     if(next===end)return [...path,e]
     const type=nodes.get(next).type
     if(type==='症状'||(hasRemedy?condition(type):remedy(type)))continue
     seen.add(next);queue.push([next,[...path,e]])
   }
 }
 return []
}
