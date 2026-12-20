import {nodes,adj,permittedEdge,opposite} from './graph.js'
import {channels} from './routes.js'
import {organs} from './relations.js'
import {catalog} from './structures.js'
import {regions} from './explore.js'
import {herbs} from './herbs.js'
import {formulas} from './study.js'

// @提及：把用户点选的身体部位解析为图谱节点，服务端再按节点类型注入结构化资料。
// 客户端只发送 {kind,id}；所有事实都由服务端从本地图谱重新读取，绝不信任客户端文本。
export const mentionKinds={channel:'经脉',point:'经穴',organ:'脏腑',anatomy:'解剖结构',region:'体表区域',herb:'中药材',formula:'古方'}
export const mentionGroups=['channel','organ','anatomy','region','point','herb','formula']
// 经脉显示名：去掉「手/足＋太阴/阳明…」前缀，任脉、督脉本身即短名。
export function channelShortName(r){return r.name.length>3?r.name.slice(3):r.name}

const anatomyLabel=Object.fromEntries(catalog.map(([id,label])=>[id,label]))
const anatomyChannel=Object.fromEntries(catalog.map(([id,,,link])=>[id,link]))
// 解剖模型与中医脏腑概念保持区分：这里只用于「位置对照」说明。
const modelToConcept={lungs:'肺',heart:'心',liver:'肝',spleen:'脾',kidneys:'肾',digestive:'胃',gall:'胆',colon:'大肠',small:'小肠',bladder:'膀胱'}
const synonyms={
 heart:'心脏 心',lungs:'肺 肺部 双肺 肺脏',liver:'肝脏 肝',spleen:'脾脏 脾',kidneys:'肾 肾脏 双肾',gall:'胆囊 胆',
 digestive:'胃 胃部 食管 食道',brain:'大脑 脑 脑子',airway:'气道 气管 支气管',colon:'大肠',small:'小肠',bladder:'膀胱',
 hands:'手骨 手掌 手',feet:'足骨 脚 脚骨',skull:'颅骨 头骨 头',spine:'脊柱 脊椎 颈胸椎',ribs:'胸廓 肋骨 胸腔',
 arms:'上肢 手臂 胳膊',legs:'下肢 腿',eyes:'眼睛 眼球',jaw:'下颌 下颌骨',pancreas:'胰腺',torso:'颈胸腹肌',upper:'肩臂肌 肩',lower:'髋腿肌'
}

// —— 目录：十四经、362 穴、脏腑、解剖结构、体表区域、方药汇成一个可搜索列表 ——
const items=[],byKey=new Map(),nameIndex=new Map()
const pendingAliases=[]
function add(kind,id,name,extra={}){
 const key=kind+':'+id
 if(byKey.has(key))throw Error('重复提及目录 '+key)
 const item={kind,id,name,...extra}
 items.push(item);byKey.set(key,item)
 // 第一遍只登记「名称」：名称比别名更具体，同名歧义时优先（见下方 finalizeMentionIndex）。
 if(name&&!nameIndex.has(name))nameIndex.set(name,item)
 for(const alias of new Set([id,...(extra.aliases||[])]))if(alias)pendingAliases.push([alias,item])
}
// 第二遍登记 id 与别名。别名若已被别的项当作「名称」占用则跳过，保证「名称」永远优先于别名：
// 「胸腔」是体表区域的名称，同时又是解剖结构「胸廓」的别名——先注册先得会让区域被改判成解剖结构。
// 别名与别名相撞（双方都不是名称）时保持先注册先得，不覆盖。
function finalizeMentionIndex(){
 for(const [alias,item] of pendingAliases){
  if(!nameIndex.has(alias))nameIndex.set(alias,item)
 }
 pendingAliases.length=0
}
for(const r of Object.values(channels)){
 add('channel',r.id,r.name,{code:r.id,aliases:[channelShortName(r)],short:channelShortName(r)})
 for(const p of r.points)add('point',p.id,p.name,{code:p.id,channel:r.id,aliases:[p.name+'穴',channelShortName(r)+p.name]})
}
for(const [name,element,pair,channel,pairChannel,model,pairModel] of organs){
 // 脏与腑都是独立的图谱节点，分别登记；表里关系由 describeMention 从配对表读取。
 add('organ',name,name,{element,channel,pair,aliases:[name+'脏']})
 add('organ',pair,pair,{element,pair:name,channel:pairChannel,aliases:[pair+'腑']})
 if(model)add('anatomy',model,anatomyLabel[model],{concept:name,aliases:(synonyms[model]||'').split(' ')})
 if(pairModel)add('anatomy',pairModel,anatomyLabel[pairModel],{concept:pair,aliases:(synonyms[pairModel]||'').split(' ')})
}
for(const [id,label] of catalog)if(!byKey.has('anatomy:'+id))add('anatomy',id,label,{aliases:(synonyms[id]||'').split(' ')})
for(const [id,name,sub,,,] of regions)add('region',id,name,{sub,aliases:({face:'头 头部 脸 面部',chest:'胸口 胸部',abdomen:'肚子 腹部 肚',hand:'手 手腕 手掌',foot:'脚 脚踝 足'})[id].split(' ')})
for(const [id,h] of Object.entries(herbs))add('herb',id,h.name,{aliases:[h.name+'归经']})
for(const id of Object.keys(formulas))if(nodes.has(id))add('formula',id,nodes.get(id).name)
finalizeMentionIndex()

export const mentionCatalog=items
const keyOf=item=>item.kind+':'+item.id
export function mentionByKey(kind,id){
 const item=byKey.get(String(kind)+':'+String(id))
 return item||null
}
const clean=s=>String(s??'').normalize('NFKC').trim().replace(/穴$/,'')

// 输入框候选：空查询给出常用项；否则按「完全相同 > 别名 > 前缀 > 包含」排序，
// 同一档内优先经脉、脏腑、区域，再是穴位与方药，避免「肺」被几十个肺经穴位淹没。
const kindOrder=['channel','organ','region','anatomy','point','herb','formula']
export function searchMentions(query,limit=10){
 const q=clean(query)
 if(!q)return [...items.filter(item=>['organ','region'].includes(item.kind)),...items.filter(item=>item.kind==='channel')].slice(0,limit)
 const rank=item=>{
  const aliases=[item.id,...(item.aliases||[])]
  if(item.name===q||item.id.toLowerCase()===q.toLowerCase())return 0
  if(aliases.includes(q))return 1
  if(item.name.startsWith(q))return item.kind==='point'?2.6:2
  if(aliases.some(a=>a.startsWith(q)))return item.kind==='channel'||item.kind==='organ'?2.2:2.5
  if(item.name.includes(q))return 3
  if(aliases.some(a=>a.includes(q)))return 3.5
  return -1
 }
 return items.map(item=>[rank(item),item]).filter(([r])=>r>=0)
  .sort((a,b)=>a[0]-b[0]||kindOrder.indexOf(a[1].kind)-kindOrder.indexOf(b[1].kind)||a[1].name.length-b[1].name.length)
  .slice(0,limit).map(([,item])=>item)
}
// 别名按长度降序，保证「手太阴肺经」先于「肺经」、「LU11」先于「LU1」。
const aliases=[...nameIndex.keys()].sort((a,b)=>b.length-a.length)
// 解析文本中的 @提及；无法识别的 @ 原样保留，识别到的 @ 去掉、名称保留。
export function parseMentions(text){
 const src=String(text||''),mentions=[],seen=new Set()
 let out='',i=0
 while(i<src.length){
  if(src[i]!=='@'){out+=src[i];i++;continue}
  const alias=aliases.find(a=>src.startsWith(a,i+1))
  if(!alias){out+='@';i++;continue}
  const item=nameIndex.get(alias)
  if(!seen.has(keyOf(item))){seen.add(keyOf(item));mentions.push({key:keyOf(item),kind:item.kind,id:item.id,name:item.name,alias})}
  out+=alias;i+=1+alias.length
 }
 return {text:out,mentions}
}
// 光标前正在输入的 @候选（@ 与光标之间不能有空白）。中文无需空格分隔，
// 仅排除邮箱之类的「字母数字@字母数字」写法。
export function activeMention(text,caret){
 const src=String(text||'')
 const before=src.slice(0,caret??src.length)
 const at=before.lastIndexOf('@')
 if(at<0||/[\s@]/.test(before.slice(at+1)))return undefined
 const prev=before[at-1]||''
 if(/[A-Za-z0-9@]/.test(prev))return undefined
 return {start:at+1,end:before.length,query:before.slice(at+1)}
}
export function insertMention(text,active,item){
 const src=String(text||'')
 const token='@'+item.name+' '
 return {text:src.slice(0,active.start-1)+token+src.slice(active.end),caret:active.start-1+token.length}
}
// 引用列表与文本的一致性规则（picked 是事实来源，文本是它的展示）：
// - 文本中新出现的 @名称 → 加入 picked（按 kind+id 去重）
// - 文本中已不存在的 @名称 → 从 picked 移除
// - 同名歧义（如「胸腔」既是体表区域又是解剖结构「胸廓」的别名）：picked 里已有的项优先保留，
//  不会被文本解析改判成另一类；用户点 chip 的 × 明确删除后才按文本重新识别。
// 用户手输半个名称（如「@肺」）时会被识别为一个引用；随后从候选中选中「肺轮廓」时，
// 文本里的「@肺」被替换成「@肺轮廓」，「肺」自然从 picked 中消失，不会留下幽灵 chip。
export function reconcileMentions(picked,text){
 const inText=parseMentions(text).mentions
 // 已选项只要在文本里还有「同一写法」的 @（无论文本解析把它判成哪一类）就保留其原有类别。
 // 「胸腔」既是体表区域名，又是解剖结构「胸廓」的别名：用户点的是区域热点，后续打字不应把它改判。
 const aliasesOf=item=>{const s=new Set([item.name]);for(const [alias,entry] of nameIndex)if(entry.kind===item.kind&&entry.id===item.id)s.add(alias);return s}
 const keep=(Array.isArray(picked)?picked:[]).filter(item=>{
  const names=aliasesOf(item)
  return inText.some(m=>names.has(m.alias))
 })
 const keptAliases=new Set(keep.flatMap(item=>[...aliasesOf(item)]))
 const added=inText.filter(m=>!keptAliases.has(m.alias)).map(m=>mentionByKey(m.kind,m.id)).filter(Boolean)
 return [...keep,...added].slice(0,6)
}
// 从文本中移除某个引用的全部 @名称 写法（用于点击 chip 的 ×）。返回新文本。
export function removeMention(text,item){
 const src=String(text||''),names=new Set([item.name])
 for(const [alias,entry] of nameIndex)if(entry.kind===item.kind&&entry.id===item.id)names.add(alias)
 let out='',i=0
 while(i<src.length){
  if(src[i]!=='@'){out+=src[i];i++;continue}
  const alias=aliases.find(a=>src.startsWith(a,i+1))
  if(alias&&names.has(alias)){i+=1+alias.length;continue}
  out+='@';i++
 }
 return out.replace(/[ \t]{2,}/g,' ').trimStart()
}
// 提及对应的图谱节点；没有节点的（如部分解剖结构）返回 null。
export function mentionNodeId(item){
 if(!item)return null
 if(['channel','point'].includes(item.kind))return item.id
 if(item.kind==='organ')return nodes.has(item.id)?item.id:null
 if(item.kind==='anatomy')return modelToConcept[item.id]&&nodes.has(modelToConcept[item.id])?modelToConcept[item.id]:null
 if(item.kind==='region')return item.id==='chest'&&nodes.has('chest')?'chest':null
 if(['herb','formula'].includes(item.kind))return nodes.has(item.id)?item.id:null
 return null
}
export function mentionPayload(mentions){
 return (Array.isArray(mentions)?mentions:[]).slice(0,6).map(m=>({kind:m.kind,id:m.id}))
}
const nodeName=id=>nodes.get(id)?.name||id
// 结构化资料：按类别输出 agent 可直接引用的事实，全部来自本地图谱与目录，不含推测。
export function describeMention(item){
 if(!item)return []
 const lines=[]
 if(item.kind==='channel'){
  const r=channels[item.id],n=r.points.length,first=r.points[0],last=r.points.at(-1)
  lines.push(r.name+'（'+r.id+'）：'+r.direction+'。'+r.summary)
  lines.push('图谱收录 '+n+' 穴，首穴 '+first.name+'（'+first.id+'），末穴 '+last.name+'（'+last.id+'）；按传统记载在'+r.junction+'与下一经交接。')
  for(const e of adj.get(r.id)||[])if(['属','表里','体内起于','体表始于','主线止于'].includes(e.relation)&&e.from===r.id)lines.push('图谱关系：'+nodeName(e.from)+' --'+e.relation+'--> '+nodeName(e.to))
  const hs=Object.values(herbs).filter(h=>h.codes.includes(r.id)).map(h=>h.name)
  if(hs.length)lines.push('传统归经资料中归入本经的药材：'+hs.join('、')+'（仅表示传统归经，不说明体内分布）。')
  if(r.organ&&anatomyLabel[r.organ])lines.push('解剖参照图层：'+anatomyLabel[r.organ]+'（仅作位置对照，与传统概念不同）。')
  return lines
 }
 if(item.kind==='point'){
  const r=channels[item.channel],i=r.points.findIndex(p=>p.id===item.id)
  if(i<0)return lines
  const prev=r.points[i-1],next=r.points[i+1]
  lines.push(r.name+'第 '+(i+1)+' 穴 '+item.name+'（'+item.id+'），全经共 '+r.points.length+' 穴。')
  lines.push('排列顺序：'+(prev?'上接 '+prev.name+'（'+prev.id+'），':'为本经首穴，')+(next?'下接 '+next.name+'（'+next.id+'）。':'为本经末穴。'))
  lines.push('图谱关系：'+item.name+' --归属--> '+r.name+'（来源 GB/T 12346—2021，核对名称与编号）。体表位置为模型示意，待复核，不能用于针刺定位。')
  return lines
 }
 if(item.kind==='organ'){
  const row=organs.find(o=>o[0]===item.id||o[2]===item.id)
  lines.push(item.name+'：传统脏腑概念'+(row?.[1]?'，五行属'+row[1]:'')+(row?'，与'+(row[0]===item.id?row[2]:row[0])+'互为表里':'')+'。')
  lines.push('图谱关系：'+(adj.get(item.id)||[]).filter(permittedEdge).slice(0,8).map(e=>nodeName(e.from)+' --'+e.relation+'--> '+nodeName(e.to)).join('；')+'。')
  const model=row?(row[0]===item.id?row[5]:row[6]):null
  if(model&&anatomyLabel[model])lines.push('解剖参照图层：'+anatomyLabel[model]+'（仅作位置对照）。')
  if(row)lines.push('相关经脉：'+channels[row[3]]?.name+'、'+channels[row[4]]?.name+'。')
  return lines
 }
 if(item.kind==='anatomy'){
  lines.push(anatomyLabel[item.id]+'：解剖图层，'+(anatomyChannel[item.id]?'课程中与'+channels[anatomyChannel[item.id]]?.name+'对照显示。':'用于位置对照。'))
  const concept=modelToConcept[item.id]
  if(concept)lines.push('同名中医脏腑概念「'+concept+'」在图谱中另有条目，二者含义不同，不可混用。')
  return lines
 }
 if(item.kind==='region'){
  const region=regions.find(r=>r[0]===item.id)
  lines.push(region?.[1]+'：体表区域，可对照图层：'+(region?.[2]||'')+'。区域只用于描述位置，不代表任何器官或经脉的具体位置。')
  return lines
 }
 if(['herb','formula'].includes(item.kind)){
  const node=nodes.get(item.id)
  lines.push(node.name+'：'+node.type+'。图谱关系：'+(adj.get(item.id)||[]).filter(permittedEdge).slice(0,8).map(e=>nodeName(e.from)+' --'+e.relation+'--> '+nodeName(e.to)).join('；')+'。')
  return lines
 }
 return lines
}
