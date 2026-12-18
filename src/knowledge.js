import {studyQuery} from './study.js'
import {herbIn} from './herbs.js'
import book from '../data/lung-knowledge.json' with {type:'json'}
import course from '../data/course.json' with {type:'json'}
export {book,course}
export const points=book.model.points
export const modes=['main','sink','cough','herb']
const index=new Map(book.relations.map(edge=>[edge.id,edge]))
export function validateData(graph,model) {
  if(graph.model.id!==model.id || !graph.model.pathNodes.every(n=>model.nodes.includes(n))) throw Error('模型版本或路径不匹配')
  if(!graph.model.points.every((p,i)=>p.nodes.length===2&&p.nodes.every((n,j)=>model.nodes.includes(n)&&n===p.id+'_'+'LR'[j]&&model.paths[j][i]===n)))throw Error('穴位绑定已改变')
  if(new Set(graph.relations.map(r=>r.id)).size!==graph.relations.length)throw Error('知识关系重复')
  for(const r of graph.relations)if(!graph.concepts[r.from]||!graph.concepts[r.to]||!graph.sources[r.source]?.locator||!graph.sources[r.source].url?.startsWith('https://'))throw Error('资料关联不完整 '+r.id)
}
export function allowed(edge, mode='preview'){
  return !!edge && (edge.review==='approved'||(mode==='preview'&&edge.review==='pending'))
}
export function resolve(key, mode='preview'){
  const item=Object.hasOwn(course.cards,key)&&course.cards[key]
  const unavailable={key:'unknown',action:'clear',edges:[],sources:[],...course.cards.unknown}
  if(!item)return unavailable
  const edges=item.edges.map(id=>index.get(id))
  if(edges.some(e=>!allowed(e,mode)) || !allowed(item,mode))return {...unavailable,key:'missing',title:'暂无已审核资料',text:'此主题还没有可发布的资料。'}
  const sources=[...new Set([...edges.map(e=>e.source),...(item.sources||[])])]
  if(sources.some(k=>!book.sources[k]?.url))return unavailable
  const result={...item,key,edges,sources,nodeIds:[]}
  if(item.action==='tropism'){
    if(!edges.some(e=>e.from==='herb'&&e.relation==='归经'&&e.to===course.meridian))return unavailable
    result.nodeIds=book.model.pathNodes.slice()
  }
  return result
}
const personal=/我.{0,12}(?:失眠|睡不着|心慌|心悸|便溏|腹泻|胀痛|腹痛|不舒服|肝郁|不交|上逆|怎么办)|怎么调理|怎样调理|如何调理|是不是得了|属于什么证|推荐穴位|按哪个穴|吃什么药|怎么针|扎多深|如何服|用量|几钱|药怎么|应该选|选什么药|适不适合|能不能吃|该怎么|自己|个人|我得|该用|病人|患者|药量|服几|中毒|配伍|处方|开方|开.*药|推荐.*药|给我|我.*(?:病|咳|吃|治|诊|用|药|适合|症|喘)|宝宝|小孩|孕妇|诊断|确诊|辨证|治好|能治|该.*吃|用.{0,4}药|吃.{0,5}(?:药|桔梗)|剂量|吞服|服用|几克|多少[克毫片粒]|几次|怎么治|疗效|针刺|扎针|针灸|进针|灸法|按揉|取穴|配方|药方|治疗|治什么|怎么吃|能吃|能喝|怎么用|扎哪|安全深度|相互作用|禁忌|不良反应|副作用|过敏|prescri|dosage|dose|diagnos|treat|needle|\d+(?:[g克片粒]|mg)/i
export const normalize=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/[\s，,。?？、！!：:·_\-]/g,'')
export function parseQuery(raw){
  const q=normalize(raw)
  if(!q)return {key:'unknown'}
  if(personal.test(q)&&!(q.includes('配伍')&&studyQuery(q)?.[0]==='formula'))return {key:'safety'}
  if(herbIn(q)&&/靶点|只(?:会)?(?:到|入|去|作用|在|归)|到达|去哪里|分布|到哪|输送|浓度|入血|器官|吸收|富集|代谢|药代/.test(q))return {key:'distribution'}
  if(/(肺经|经络|经脉).*(终点|到哪|止于|怎么走|循行)|中府到少商/.test(q)&&!/桔梗|药/.test(q))return {key:'main'}
  if(/中焦|内行|体内起点|真正起点/.test(q))return {key:'inner'}
  if(/支脉|分支/.test(q))return {key:'branch'}
  if(/靶点|只(?:会)?(?:到|入|去|作用|在)|去哪里|到哪|到达|分布|入血|浓度|输送|吸收|富集|药代|药物作用|进入肺|流向肺|器官|只归/.test(q)&&/桔梗|这味药|这药|它|药物分布|platycodon/.test(q))return {key:'distribution'}
  const point=points.findIndex(p=>q.includes(p.name)||new RegExp('lu0?'+p.id.slice(2)+'(?![0-9])').test(q))
  if(point>=0)return {key:'main',point,side:q.includes('右')?'R':'L'}
  if(/桔梗汤/.test(q))return {key:'formula'}
  if(/桔梗|jie[g]?eng|platycodon/.test(q))return {key:'herb'}
  if(/食指/.test(q))return {key:'branch'}
  if(/肺经.*(体内|起源)/.test(q))return {key:'inner'}
  if(/哮喘|气道狭窄|气道收窄/.test(q))return {key:'asthma'}
  if(/反流|胃酸|食管/.test(q))return {key:'reflux'}
  if(/感冒/.test(q))return {key:'cold'}
  if(/上逆|逆流|气逆|逆转|倒流/.test(q))return {key:'reverse'}
  if(/风寒|咳|病机|病因/.test(q))return {key:'cough'}
  if(/宣发|宣散/.test(q))return {key:'spread'}
  if(/肃降|气机|升降|肺气/.test(q))return {key:'sink'}
  if(/肺经|^循行$|^经络$|^lu$|手太阴|^经脉$|^穴位$/.test(q))return {key:'main'}
  if(/归经|方药|中药/.test(q))return {key:'unknown'}
  return {key:'unknown'}
}
export function evidence(edge) {
  const name=id=>book.concepts[id][1]
  return [name(edge.from),edge.relation,name(edge.to)]
}
