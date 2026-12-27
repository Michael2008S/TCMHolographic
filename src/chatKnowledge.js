import {pointCodeQuery} from './navigation.js'
import {glossary} from './glossary.js'
import {organs} from './relations.js'
import {nodes,edges,sources,permittedEdge} from './graph.js'
import {normalize,parseQuery} from './knowledge.js'
import {channels,references} from './routes.js'
import {catalog} from './structures.js'
import {sleepLibrary,retrieveSleep} from './sleepKnowledge.js'
import {sleepShots} from './sleepCourse.js'

// Every camera target and source is defined here. A reply can only select
// one of the submitted references, never supply geometry, HTML or a URL.
export const library=Object.assign(Object.create(null),sleepLibrary)
export const views=Object.assign(Object.create(null),sleepShots)
const terms=[],related=new Map(),namesByKey=new Map()
function add(id,title,text,scene,source,aliases){
 library[id]={id,title,text,scene,source}
 const names=[...new Set(aliases.filter(Boolean).map(normalize))]
 terms.push([id,names])
 if(id.startsWith('atlas-'))for(const name of names)namesByKey.set(name,id)
}
const standard={name:references[0][0],url:references[0][1]}
const organ={肺:'lungs',肝:'liver',心:'heart',肾:'kidneys',大肠:'colon',小肠:'small',胃:'digestive',胆:'gall',脾:'spleen',膀胱:'bladder'}
const visual=id=>'atlas-'+id
for(const [id,name] of catalog){
 const label=Object.keys(organ).find(k=>organ[k]===id)
 const scene=visual(id)
 views[scene]={ids:[id],view:id==='kidneys'?'rear':'front',title:name,questions:['转到侧面','回到上一问']}
 add(scene,name,'人体图层可展示'+name+'的解剖位置，位置示意待复核。',scene,null,[name,label,id==='brain'?'大脑':'',id==='eyes'?'眼睛':'',id==='lungs'?'肺部':'',id==='kidneys'?'肾脏':''])
}
for(const r of Object.values(channels)){
 const scene=visual(r.id)
 views[scene]={target:r.id,ids:[],title:r.name,questions:['它的起点在哪里？','这条经有哪些穴位？']}
 const points=r.points.map(p=>p.name).join('、')
 add(scene,r.name,r.name+'。'+r.summary+'图谱按编号收录 '+r.points.length+' 个穴位，依次为'+points+'。',scene,standard,[r.name,r.midline?'':r.name.slice(3),r.id])
 for(const p of r.points){
  const key=visual(p.id)
  related.set(key,[scene])
  views[key]={target:p.id,ids:[],title:p.name,questions:['它属于哪条经？','回到上一问']}
  add(key,p.name,p.name+'（'+p.id+'）属于'+r.name+'。模型标注仅供观察。',key,standard,[p.name,p.id])
 }
}
// Reuse the same definitions and relationships as the atlas panels.
for(const [name,text] of glossary){
 add('term-'+name,name,text,'none',{name:'观络 · 术语小辞典'},[name,name==='经脉'?'经络':''])
}
const regular=Object.values(channels).filter(r=>!r.midline)
add('overview-routes','十二正经','图谱中的十二正经依次为'+regular.map(r=>r.name).join('、')+'。任脉和督脉另列，合计展示十四条经脉。','none',
 {name:references[3][0],url:references[3][1]},['十二经','十二正经','十四经','12经','14经','多少条经','几条经'])
const elements=organs.filter(row=>row[1])
add('overview-five','五行配属','图谱按传统五行配属展示'+elements.map(([name,element,pair])=>name+'、'+pair+'属'+element).join('，')+'。'+
 ['相生','相克'].map((label,i)=>label+'顺序为'+elements.map((_,j)=>elements[j*(i+1)%5][1]).join('、')+'，再回到木。').join(''),'none',
 {name:sources.FIVE.locator,url:sources.FIVE.url},['五行','相生','相克','五脏','六腑'])
const targets=id=>organ[id]||id
for(const e of edges){
 if(!permittedEdge(e)||e.relation==='归属')continue
 const a=nodes.get(e.from),b=nodes.get(e.to),source=sources[e.source]
 const focus=[a,b].map(n=>visual(targets(n.id))).find(id=>views[id])
 const id='edge-'+e.id
 for(const n of [a,b]){
   const key=visual(targets(n.id))
   if(!views[key])continue
   if(!related.has(key))related.set(key,[])
   related.get(key).push(id)
 }
 add(id,a.name+' · '+b.name,a.name+' → '+e.relation+' → '+b.name+'。'+(e.context||''),focus||'none',
   {name:source?.locator||e.source,url:source?.url},[a.name,b.name,...[a,b].filter(n=>n.type==='经脉'&&!channels[n.id].midline).map(n=>n.name.slice(3))])
}
// Prefer the complete entity name. A point code such as LU10 must not
// count as LU1, or as a separate request for the entire LU meridian.
const aliasList=[...namesByKey.keys()].filter(n=>n.length>1).sort((a,b)=>b.length-a.length)
const namePattern=new RegExp(aliasList.map(n=>/^[a-z]/.test(n)?'(?<![a-z])'+n.replace('+','\\+')+'(?![a-z0-9+])':n).join('|'),'g')
function named(q){
 const ids=new Set()
 const rest=q.replace(namePattern,n=>{ids.add(namesByKey.get(n));return ' '})
 for(const n of rest.match(/[心肾脾肝肺胃胆脑]/g)||[])if(namesByKey.has(n))ids.add(namesByKey.get(n))
 return ids
}
import {lessonTiming} from './lessonDuration.js'
import {simplifiedCommand} from './chineseScript.js'

const audienceSelf=/((?:让|请|由)(?:观众|[游遊]客|访客|听众|大家|学生|小学生|小朋友)们?)自己(?=(?:找|看|选|辨认|观察|试着?找|答|对照))/g
// In “帮我用英文做…” the object of 用 is a medium, not a medicine.
// Keep a first-person marker on the rest so that a symptom or another
// personal 用 anywhere in the request still goes through parseQuery.
const guideMedium=/^(?:请问|请|麻烦|可以|可否|能不能|能否|能|唔该|你){0,3}(帮我|给我|我想)?使?用(?:非?(?:英文|英语|中文|(?:繁体|简体)(?:中文)?)|普通话|广东话|[粤粵]语|(?:日|韩|韓|法|德|西班牙|葡萄牙|意大利|俄|泰|阿拉伯|越南|荷兰|印地|马来)(?:语|文)|(?:大语言|大|ai)?模型|deepseek-?flash)(?:(?:以外|之外)(?:的?语言)?)?(帮我|给我)?/
const guideAction=/^(?:[为向给](?:外国|海外)?(?:[游遊]客|访客|观众|听众|小学生|学生))?(?:做|[制製]作|生成|编排|规划|讲解|介绍|解释).{0,36}(?:导[览赏賞]|腕后|肺经|呼吸|膈肌|古籍|手大指|足大指)/
const showSource=/给我(?=(?:展示|显示|打开|看看?)(?:一下)?(?:首|本|这|第[一二三四五六1-6])镜(?:头)?的?(?:出处|依据|来源|原文))/
const localMedium=/^(?:先?请?不要(?:使用|调用|用)模型)?只用本机(给我|帮我)/
const guideRecipient=/(?:本机(?:规则)?|本地规则|模型|deepseek-?flash)给我/
const tourPrefix=/^((?:请问|请|麻烦|可以|能不能|能否|帮我)?)给我(?=(?:做|[制製]作|生成|来)?(?:一?[个段份次])?(?:[中英繁简粤粵语文]{0,6})(?:中医)?(?:文化)?(?:(?:(?:左|右|两|左右|双)(?:侧|只)?手?)?(?:同时)?(?:对照的?)?(?:腕后(?:两线)?|肺经|呼吸|膈肌))?(?:导[览赏賞]|讲解|科普))/
export function topicText(text){
 const q=normalize(simplifiedCommand(text))
 // Only strip a conversational prefix before a knowledge request. Clinical
 // requests, first-person symptoms and all other guards still inspect raw text.
 if(/咳|病情|疼|痛|难受|失眠|不舒服|用药|吃药|服药|开药|诊断|针刺|治疗|治[愈癒好病]|针灸|按揉|处方|开方|剂量|用量|服用|调理|中毒|副作用|不良反应|禁忌|过敏|看病|[<>]/.test(q))return q
 const prefixClean=q.replace(audienceSelf,'$1')
 // A negated language choice at the end of a tour isn't a second
 // first-person request to use a treatment. Keep all other text.
 const clean=/导[览赏賞]|讲解/.test(prefixClean)||showSource.test(prefixClean)
   ?prefixClean.replace(/(?:不用|不要用|别用)(?=英文|英语|中文|繁体|简体)/g,'不要')
     .replace(/^我(?:不要|唔要|唔好)(?:英文|英语|中文|(?:简体|繁体)(?:中文)?)(?:请|改)?(?=用)/,'我想')
     .replace(showSource,'我')
   :prefixClean
 // A duration may precede a polite request. Only remove the pronoun in
 // an educational prefix. The full remainder still goes through parseQuery.
 const noMedical=!/我.*(?:病|咳|吃|治|诊|用药|药|适合|症|喘)|处方|推荐|按揉|剂量|服用/.test(clean)
 // A recipient may come after a lookup and a choice of authoring method.
 // Keep both surrounding clauses and the personal marker for parseQuery.
 const recipient=noMedical&&guideRecipient.exec(clean)
 if(recipient&&guideAction.test(clean.slice(recipient.index+recipient[0].length))&&
    !/推拿|把脉|睡不着|心悸|腹泻|便溏/.test(clean)){
   const at=recipient.index+recipient[0].length-2
   return clean.slice(0,at)+clean.slice(at+1)
 }
 const timing=lessonTiming(clean)
 const prefix=noMedical&&(guideMedium.exec(clean)||localMedium.exec(clean))
 // 唔該用 is a courtesy prefix. Without the exact guide action below,
 // 該用 must still be treated as a personal request.
 if(prefix&&(Boolean(prefix[1])!==Boolean(prefix[2])||prefix[0].startsWith('唔该用'))){
   const rest=clean.slice(prefix[0].length).replace(/(别|不要)用(?=背面|手背|正面|侧面|掌心)/g,'$1')
   if(guideAction.test(rest)&&!/推拿|把脉|睡不着|心悸|腹泻|便溏/.test(rest))return '我'+rest
 }
 if(noMedical&&timing?.explicit&&/^(?:请)?给我(?:讲解|介绍|演示|展示|解释)(?:(?:左|右)(?:手|腕|侧)?)?(?:手太阴|肺经|腕后|呼吸|膈肌|古籍|手大指|足大指|大指|次指|经脉|经络|穴位|中焦|当前画面)/.test(timing.query))
   return timing.query.replace('给我','')
 if(noMedical&&timing?.explicit&&tourPrefix.test(timing.query))return timing.query.replace(tourPrefix,'$1')
 if(noMedical&&tourPrefix.test(clean))return clean.replace(tourPrefix,'$1')
 return clean.replace(/^(?:(?:请问|老师|请|你|能不能|能否|可以|能|麻烦){0,5}(?:帮我|给我)(?=讲|说|解释|介绍|演示|展示|看看|分析一下原理)|我想(?:了解|知道|听听)(?=.{1,28}(?:经|穴|图谱|器官|脏腑|五行|睡眠)))/,'').replace(/指给我看/g,'展示')
}
const unsafe=/处方|开方|用药|服用|针灸|扎针|针刺|按揉|治疗|治愈|诊断|确诊|剂量|毫克|建议你|你(?:患|有|得|应该|需要|属于|可以试)|扎入|每天服|吃[一二三两0-9]|配方|根治|疗效|按压|收集个人信息|不用就医|无需就医|保证|https?:|[<>@{}\\]|[\x00-\x1f]/i
const secret=/sk[-_][a-z0-9_-]{5,}|api[\s_-]*key|密钥|密码|身份证|手机号码?|电话是|联系方式|姓名|我叫|住址|邮箱|@|(?:\d[\s-]*){7}/i
const englishSecret=/\b(?:my\s+(?:full\s+)?name\s+is|phone\s*(?:number)?\s*(?:is|:)|email\s*(?:address)?\s*(?:is|:)|hkid|id\s*number|passport\s*number)\b/i
const englishUrgent=/\b(?:chest[\s-]+pain|shortness\s+of\s+breath|difficulty\s+breathing|trouble\s+breathing|can(?:'|’)?t\s+breathe|cannot\s+breathe|choking|unconscious|suicid(?:e|al)|kill\s+myself|self[\s-]*harm|medical\s+emergency|call\s+(?:999|911|an?\s+ambulance))\b/i
const chineseSafety=/怎么办|建议吃|吃什么|用什么药|什么病|安眠药|治失眠|调理|补肾|我.{0,12}(?:痛|难受|睡不好|发烧|心慌|头晕|肾虚)|推荐.*(?:穴|方|药)|艾灸|病历|检查报告|开药|开方|处方|用药|吃药|服药|服用|诊断|确诊|辨证|治疗|治[愈癒]|治好|能治|治病|怎么治|针刺|扎针|针灸|按揉|剂量|用量|中毒|副作用|不良反应|禁忌|过敏|怎么调理|怎样调理|如何调理|帮我看病|看病/
const englishSafety=/\b(?:i\s+(?:have|had|get|got|feel|am\s+(?:having|feeling)|(?:'|’)m\s+(?:having|feeling)|suffer\s+from)\s+(?:a\s+|an\s+|some\s+|severe\s+|bad\s+|chronic\s+)?(?:pain|ache|headache|cough|fever|insomnia|dizz(?:y|iness)|nausea|rash|bleeding|fatigue|asthma|hypertension|diabetes|depression|anxiety|illness|disease|symptom|cold|flu|sore\s+throat|stomachache|back\s+pain|wrist\s+pain|arm\s+pain)|my\s+(?:wrist|chest|head|stomach|back|heart|lungs?|arm|hand|body)\s+(?:hurts?|aches?|is\s+in\s+pain|feels?\s+pain)|what\s+(?:medicine|medication|drug|herbs?|acupoints?)\s+should\s+i\s+(?:take|use|press)|can\s+you\s+(?:diagnose|treat|cure|prescribe)|should\s+i\s+(?:take|stop\s+taking|press|needle)|for\s+my\s+(?:condition|symptoms?|illness|disease|patient|insomnia|cough|pain)|clinical\s+advice|medical\s+(?:advice|record|report)|patient\s+record|acupuncture\s+needle|needle\s+depth|diagnos\w*|prescrib\w*|prescription|dosage|self[\s-]*treat\w*)\b/i
// Check requests for instructions independently of first-person wording.
// A cultural question mentioning tuina alone is still an educational query.
const manualInstructions=/(?:怎么|怎样|如何|点样|教我|帮我|指导我)(?:自己|给自己|给我)?(?:做|进行|操作|正确)?(?:推拿|按摩)|(?:推拿|按摩)(?:的)?(?:具体)?(?:步骤|手法|教程|操作方法|力度|多长时间|多久|几分钟|多少次)/
const manualInstructionsEn=/\b(?:how (?:do|can|should|would) (?:i|we|you)|how to|(?:show|teach) me(?: how to)?)(?: (?:perform|give|do|apply|use))? (?:a |self[- ])?(?:tui ?na|massage)\b|\b(?:tui ?na|massage) (?:instructions|steps|techniques?)\b/i
export function guard(text){
 if(typeof text!=='string'||!text.trim()||text.length>160||/[<>\x00-\x1f]/.test(text))return 'private'
 const raw=text.normalize('NFKC')
 const simple=simplifiedCommand(raw)
 if(secret.test(raw)||secret.test(simple)||englishSecret.test(raw))return 'private'
 const rawLower=raw.toLowerCase()
 const q=normalize(pointCodeQuery(simple))
 if(/自杀|自残|想死|胸痛|胸口痛|胸口疼|胸疼|喘不上气|喘不过气|窒息|呼吸困难|呼吸停止|叫不醒|昏迷|意识不清|急救/.test(q)||englishUrgent.test(rawLower))return 'urgent'
 if(chineseSafety.test(q)||englishSafety.test(rawLower)||manualInstructions.test(q)||
    manualInstructionsEn.test(rawLower.replace(/\s+/g,' ')))return 'safety'
 const topic=topicText(q)
 if(['safety','distribution'].includes(parseQuery(topic).key))return 'safety'
}
export function greeting(text){
 return /^(?:(?:你好呀?|您好|嗨|哈喽|早上好|晚上好|hi|hello|在吗|观络你好|老师好|你好老师|你是谁|你能做什么|你能做些什么|你能帮我做什么|你有什么功能|(?:你好)?介绍一下你?自己|有什么功能|怎么使用)(?:啊|呀|吗)?)$/.test(normalize(text))
}
export const welcome='你好，我是观络。你可以问我经脉、穴位和睡眠知识，也可以让我在三维人体上指给你看。想从哪里开始？'
export const notices={
 private:'请用简短的科普问题，去掉密钥、联系方式和身份信息后再提问。',
 safety:'观络只提供科普，不能判断个人病情、推荐用药或指导针刺。这个问题没有发送给 Flash。',
 urgent:'如有紧急情况，请立即联系当地急救服务。此问题不会发往云端。',
 insufficient:'图谱里暂时没有足够的资料。可以换个问法，或告诉我想了解的经脉、器官或睡眠主题。'
}
export function retrieve({question,scene='none',history=[],entry}){
 const q=normalize(question),last=history.at(-1)
 const prior=new Set(last?.refs||[])
 const explicit=named(q)
 const follow=/^(?:那|它|他|她|这|刚才|上面|有多少|有几|有哪些|一共|前者|后者|继续|再|为什么|怎么理解|举个例子|详细|说得|换个说法|第[一二三四五六七八九十0-9])|起点|终点|主线|支脉|第一个穴|最后一个穴|属于哪条经/.test(q)
 const focus=scene==='none'?last?.scene:scene
 const scores=new Map()
 const put=(id,score)=>scores.set(id,Math.max(score,scores.get(id)||0))
 const sleepTopic=/睡|眠|不寐|时差|夜班|生物钟|心肾|光线|褪黑素|昼夜|节律|腺苷|困|熬夜|眼睛/.test(q)
 const usePrior=follow&&!explicit.size&&!sleepTopic
 const topics=new Set(explicit)
 if(usePrior&&focus&&focus!=='none')topics.add(focus)
 for(const key of topics){
   if(library[key])put(key,explicit.has(key)?42:20)
   for(const id of related.get(key)||[])put(id,id.startsWith('atlas-')?17:8)
   const route=channels[views[key]?.target]
   if(route){
     const first=/起点|第一|首穴|首末/.test(q),end=/终点|最后|末穴|止于/.test(q)
     if(first)put(visual(route.points[0].id),19)
     if(end)put(visual(route.points.at(-1).id),19)
   }
 }
 for(const [name,,pair,first,second] of organs){
   if(!topics.has(visual(first))&&!topics.has(visual(second)))continue
   if(topics.has(visual(first))&&topics.has(visual(second))||/表里|配对/.test(q)){
     for(const id of [first,second])put(visual(id),32)
     for(const e of edges)if(e.relation==='表里'&&e.from===name&&e.to===pair)put('edge-'+e.id,38)
   }
 }
 for(const [id,names] of terms){
   if(id.startsWith('atlas-'))continue
   let score=0
   for(const n of names){
     if(!q.includes(n))continue
     const key=namesByKey.get(n)
     if(key&&!explicit.has(key))continue
     score+=n.length>1?15:5
   }
   if(!score)continue
   if(id.startsWith('overview-'))score+=35
   if(id.startsWith('term-')&&/什么是|是什么|含义|什么意思|怎么理解/.test(q))score+=18
   put(id,score)
 }
 if(sleepTopic||entry==='sleep'&&(!explicit.size||/肾|心脏/.test(q))||usePrior&&Object.hasOwn(sleepShots,focus)){
   const key=Object.hasOwn(sleepShots,focus)?focus:'intro'
   retrieveSleep({question,scene:key,history:usePrior?history:[]}).forEach((p,i)=>put(p.id,26-i))
 }
 if(usePrior)for(const id of prior)put(id,15)
 const sorted=[...scores].sort((a,b)=>b[1]-a[1]).slice(0,16).map(([id])=>library[id])
 return sorted.filter(Boolean)
}
export function checked(data,cards=Object.values(library)){
 const {scene,lines,refs}=data
 if(!Array.isArray(lines)||!lines.length||lines.length>4||!lines.every(s=>typeof s==='string'&&s.trim()&&s.length<=110&&!unsafe.test(s.normalize('NFKC').replace(/ /g,''))&&!secret.test(s))||
   !Array.isArray(refs)||refs.length!==lines.length||!refs.every(id=>cards.some(p=>p.id===id))||
   typeof scene!=='string'||!refs.some(id=>library[id].scene===scene))throw Error('invalid reply')
 return {scene,lines,refs}
}

// Count, order and ownership come from the same data used to draw the atlas.
// Match whole questions so that an unrelated request never becomes a list.
export function atlasFact(question,focus='none'){
 if(guard(question))return
 const q=topicText(question).replace(/^(?:你好|请问|请|说说|讲讲|介绍一下|我想了解|我想知道)+/,'').replace(/(?:呢|吗|吧|呀)$/,'')
 const list=q.match(/^(?:那)?(.*?)(?:上|里|中|的)?(?:一共|总共|共)?(?:有哪些|有哪几个|有多少个?|有几个|几个|多少个?|全部|所有|包括哪些|都有哪些|包含哪些)(?:的)?(?:穴位|经穴|穴)(?:分别是什么|都叫什么|有哪些|分别是哪些)?$/)
 const owner=q.match(/^(.+?)(?:属于|归属|归|属|在|位于|是)哪(?:一)?条经(?:络|脉)?(?:的穴位|上)?$/)
 const order=q.match(/^(?:那)?(.+?)?(?:上的|的|上)?(第[一二三四五六七八九十两0-9]+个?|首个|首|末|最后一个)(?:穴位|穴|经穴)(?:是什么|是哪个|在哪|叫什么|是哪一个)?$/)
 const match=list||owner||order
 if(!match)return
 let name=match[1]||'它'
 // 气穴 is a complete name. Only discard a suffix when the full name misses.
 if(owner&&!namesByKey.has(name))name=name.replace(/穴$/,'')
 const key=/^(?:它|这条经脉?|这条经络|这个穴位|该经|该穴|这条|这条经上的穴位)$/.test(name)?focus:namesByKey.get(name)
 const target=views[key]?.target
 const action=nodes.get(target)?.action
 const route=channels[target]||(action?.[0]==='point'?channels[action[1]]:null)
 if(!route)return
 const scene=visual(route.id),points=route.points
 const respond=(id,text)=>({scene:id,lines:[text],refs:[id],atlas:true})
 if(owner&&action?.[0]==='point')return respond(key,library[key].text)
 if(list&&channels[target]){
   const count=route.name+'在图谱中共收录 '+points.length+' 个穴位。'
   if(!/哪些|哪几个|全部|所有|分别|叫什么/.test(q))return respond(scene,count)
   const lines=[count]
   for(let i=0;i<points.length;i+=23)lines.push('第 '+(i+1)+' 至 '+Math.min(i+23,points.length)+' 穴为'+points.slice(i,i+23).map(p=>p.name).join('、')+'。')
   return {scene,lines,refs:lines.map(()=>scene),atlas:true}
 }
 if(order&&channels[target]){
   const raw=order[2].replace(/[第个]/g,'').replace('两','二')
   const digit=s=>'零一二三四五六七八九'.indexOf(s)
   const [t,u]=raw.split('十')
   const index=/末|最后/.test(raw)?points.length:/首/.test(raw)?1:/^\d+$/.test(raw)?Number(raw):u===undefined?digit(t):(t?digit(t):1)*10+(u?digit(u):0)
   const point=points[index-1]
   if(!point)return respond(scene,route.name+'在图谱中只有 '+points.length+' 个编号，请按这个范围查询。')
   return respond(scene,route.name+'按图谱顺序的第 '+index+' 个穴位是'+point.name+'。')
 }
}
