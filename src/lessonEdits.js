import {nodes,namedPair,relationTokens} from './graph.js'
import {anchorOf,sideAt} from './graphSide.js'
import {blockedDemo,sidedTarget} from './navigation.js'
import {simplifiedCommand} from './chineseScript.js'
import {lessonRequest} from './lessonLanguage.js'
import {lessonSeconds} from './lessonDuration.js'
import {shortPair} from './finderPair.js'
import {readingPath} from './relationPath.js'
import {word} from './timeWords.js'

// Keep actual endpoints across a crossing. A cultural organ concept never
// acquires a left/right prefix just because its paired channel has one.
function pairPrompt(items,seconds){
 const names=items.map(({id,side})=>{
   const node=nodes.get(id)
   return (side==='M'||node.type==='脏腑'?'':side==='R'?'右侧':'左侧')+node.name
 })
 const pair=namedPair(names)
 if(pair?.id===items[0].id&&pair.end===items[1].id)return '用'+seconds+'秒讲解'+names.join('和')+'的关系'
}
function bridgePair(request){
 if(!request||request.specific)return
 const via=request.subject.match(/^从(.+?)到(.+?)(?:的)?(?:关系链|关联路径|两步对读)$/)
 const terms=via?via.slice(1):request.linked?relationTokens(request.text):[]
 const pair=namedPair(terms)
 if(pair&&readingPath(pair.id,pair.end)?.kind==='bridge')return pair
}
function pairItems(pair,side){
 const root={id:anchorOf(pair.id,pair.end),side}
 return [pair.id,pair.end].map(id=>({id,side:sideAt(root,id)}))
}
export function confirmedPair(steps,query){
 const total=steps.reduce((n,s)=>n+s.seconds,0)
 const points=steps.filter(s=>s.kind==='point')
 if(points.length===2&&steps.filter(s=>s.kind==='belongs').length===2)
   return pairPrompt(points,total)
 if(!steps.some(s=>s.kind==='chain'))return
 const pair=bridgePair(lessonRequest(query))
 if(!pair)return
 const id=anchorOf(pair.id,pair.end)
 // A 20 s cross-channel reading may omit the close-up. The membership
 // shot still records the exact point side even at a channel crossing.
 const anchor=nodes.get(id).type==='经穴'?steps.find(s=>s.kind==='belongs'):
   steps.find(s=>s.kind==='route'&&s.id===id)
 if(anchor)return pairPrompt(pairItems(pair,anchor.side),total)
}

const durationEdit=/^(?:把)?(?:讲解)?(?:时长|时间)?(?:改成|改为|改到|调整为|调整到|缩短到|延长到|讲解?|用)(.+)$/
export function editSeconds(text){
 return lessonSeconds(durationEdit.exec(text)?.[1])
}

function choiceFor(q,choices){
 const n=/^(?:选|选择)?第([一二三四五六1-6])个?$/.exec(q)?.[1]
 if(n)return choices[Number(n)-1]||choices['一二三四五六'.indexOf(n)]
 if(/^(上叶|下叶|中叶|[左右]肺[上中下]叶|吸气末|呼气末)$/.test(q)){
   const rows=choices.filter(c=>simplifiedCommand(c.label||'').includes(q)||c.query?.includes(q))
   if(rows.length===1)return rows[0]
 }
}
function parseClause(text){
 const duration=editSeconds(text)
 if(duration)return ['time',duration]
 const change=/^(?:换到|换成|切换到|改到|改为)(左|右)(?:边|侧)$/.exec(text)
 if(change)return ['side',change[1]]
 if(/^(?:换侧|换个侧别|换(?:到|成)?另一(?:侧|边))$/.test(text))return ['side','opposite']
 const next=/^(?:换成|换到|改为|改成|切换到)([吸呼]气末|充盈|射血|等容)期?$/.exec(text)
 if(next)return ['phase',next[1]]
 if(/^(倒过来讲|反过来讲|反向讲解|反读)$/.test(text))return ['order']
 if(/^(讲解它们的关系|把这两个都讲一下)$/.test(text))return ['repeat']
}
const sideName=(value,old)=>value==='opposite'?(old==='左'?'右':'左'):value

function revisePair(clauses,pair,total){
 const items=pairItems(pair,pair.side||'L')
 for(const [kind,value] of clauses){
   if(kind==='side'){
     const id=anchorOf(items[0].id,items[1].id),anchor=items.find(t=>t.id===id)
     if(anchor.side==='M')return {issue:word('正中位置无需换侧。','This point is on the midline.')}
     anchor.side=sideName(value,anchor.side==='L'?'左':'右')==='左'?'L':'R'
     for(const t of items)if(t!==anchor)t.side=sideAt(anchor,t.id)
   }else if(kind==='time')total=value
   else if(kind==='order')items.reverse()
   else if(kind!=='repeat')return
 }
 const query=pairPrompt(items,total)
 if(query)return {query}
}

function reviseSubject(clauses,last,request){
 let subject=request?.subject||last,total=request?.total
 const stages=/[吸呼]气末|充盈|射血|等容/g
 let missingLobe=false
 for(const [kind,value] of clauses){
   if(kind==='time'){
     if(!request&&!stages.test(subject))return
     total=value
   }else if(kind==='order'){
     const pair=/^(肺|大肠|心|小肠|脾|胃|肝|胆|肾|膀胱|心包|三焦)[和与](肺|大肠|心|小肠|脾|胃|肝|胆|肾|膀胱|心包|三焦)(.*)$/.exec(subject)
     if(!pair)return
     subject=pair[2]+'与'+pair[1]+pair[3]
   }else if(kind==='phase'){
     const found=subject.match(stages)
     if(found?.length!==1)return
     if(found[0].endsWith('气末')!==value.endsWith('气末'))
       return {issue:word('呼吸和心动使用不同的阶段，已保留原画面。','Breathing and heart motion use different phases. The current view is unchanged.')}
     subject=subject.replace(stages,value)
   }else if(kind==='side'){
     // Resolved frame titles include the group ("心肺 · …") and possibly
     // "单看". Preserve both when moving to the matching side.
     const lobe=subject.match(/([左右])肺([上中下])叶/)
     const wrist=subject.match(/^([左右])手?腕/)
     const target=sidedTarget(request?.text)
     if(lobe){
       const side=sideName(value,lobe[1])
       missingLobe=side==='左'&&lobe[2]==='中'
       subject=subject.replace(lobe[0],side+'肺'+lobe[2]+'叶')
     }else if(wrist)subject=sideName(value,wrist[1])+subject.slice(1)
     else if(target)subject=sideName(value,target.side==='L'?'左':'右')+'侧'+target.name
     else return
   }else return
 }
 if(missingLobe){
   const phase=subject.match(stages)?.[0]
   if(!phase)return
   subject='左肺的'+phase+(/单看|只看/.test(subject)?'单看':'')
 }
 return {query:(total?'用'+total+'秒讲解':'')+subject}
}

// Parse the entire utterance before invoking any selection callbacks. The
// previous query refers to a catalogue result, never free-form dialogue.
function splitClauses(text){
 if(typeof text!=='string'||text.length>120||/[<>\x00-\x1f]/.test(text)||blockedDemo(text))return
 const q=simplifiedCommand(text.trim().normalize('NFKC')).replace(/^(?:请|帮我|先)+/,'').replace(/[.。]$/,'')
 return q.split(/(?:[,、;]|然后|并且|并|再)+/).map(c=>c.trim()
   .replace(/^(?:把|将)(?:它|这个|这一段|这一镜|刚才那段)(?:的)?(?=换|切换|改|调|缩短|延长|时长|时间|倒过来|反过来)/,'')
   .replace(/^(?:把|将)(?:讲解)?(?=时间|时长)/,''))
}
export function editQuery(text,last,choices=[]){
 const words=splitClauses(/^reverse (?:the )?order[.!]?$/i.test(text)?'反过来讲':text)
 if(!words)return
 const choice=choices.length?choiceFor(words[0],choices):null
 if(choice){
   if(words.length===1)return choice
   if(!choice.query)return
   last=choice.query
   words.shift()
 }
 if(!last||words.length>4)return
 const clauses=words.map(parseClause)
 if(clauses.some(c=>!c)||new Set(clauses.map(c=>c[0])).size!==clauses.length)return
 const request=lessonRequest(last)
 const short=shortPair(request?.text||last)
 const pair=short?namedPair(relationTokens(short)):bridgePair(request)
 const result=pair?revisePair(clauses,pair,request?.total||60):reviseSubject(clauses,last,request)
 if(result?.query&&choice?.choose)return {...result,choose:choice.choose}
 return result
}

// A failed multi-part edit should neither consume the previous selection
// nor fall through to a shorter, unrelated action in the general planner.
export function followupEdit(text,last,choices=[]){
 const edit=editQuery(text,last,choices)
 if(edit||!last)return edit
 const words=splitClauses(text)
 if(!words)return
 const limit=c=>/^[\d零〇一二三四五六七八九十百两半分秒钟\s]+$/.test(durationEdit.exec(c)?.[1])&&/[分秒]/.test(c)
 if(words.some(c=>limit(c)&&!editSeconds(c)))return {issue:word('请把时长设在 20 到 180 秒之间。上一次选择已保留。','Use a duration of 20 to 180 seconds. The previous selection was kept.')}
 const first=words[0]
 const retry=/^(?:(?:选|选择)?第[一二三四五六七八九十0-9]+个|(?:时间|时长)?(?:调整|缩短|延长|改成|改为|改到).*|(?:换到|切换到|换成)(?:[左右另一]|那边|这边|[吸呼]气|充盈|射血|等容).*|(?:把|将)(?:它|这个|这一段|这一镜).*)$/.test(first)
 if(retry||words.length>1&&(choiceFor(first,choices)||parseClause(first)))return {issue:word('这组修改不能一起完成，已保留上一次选择。请检查侧别、阶段和时长是否可用或重复。','Could not apply all changes. Your previous choice was kept. Check for conflicting or unsupported sides, phases or durations.')}
}

// Anchored commands only. Preserve every field on the original occurrence.
export function focusedEdit(input,rows){
 const q=simplifiedCommand(input.trim()).toLowerCase().replace(/[。.!！]$/,'')
 const move=/^(?:只)?(?:把|将)?第([一二三四五六1-6])(?:句|镜)(?:移|放)到开头(?:[，,]?其他不动)?$|^move (?:only )?(?:the )?(first|second|third|fourth|fifth|sixth|[1-6]) (?:line|shot) (?:to the (?:start|front)|first)(?:,? keep (?:everything else|the rest) unchanged)?$/.exec(q)
 const time=/^(?:只)?(?:把|将)?第([一二三四五六1-6])(?:句|镜)(?:时长)?改[成为](\d+)秒(?:[，,]?其他不动)?$|^(?:make|set) (?:only )?(?:the )?(first|second|third|fourth|fifth|sixth|[1-6]) (?:shot|line) (?:to )?(\d+) seconds?$/.exec(q)
 if(!move&&!time)return
 const n=move?.[1]||move?.[2]||time?.[1]||time?.[3]
 const at=Number(n)-1||0
 const i=/^\d$/.test(n)?at:Math.max('一二三四五六'.indexOf(n),'first second third fourth fifth sixth'.split(' ').indexOf(n))
 const seconds=time&&Number(time[2]||time[4])
 if(!rows[i]||time&&(seconds<4||seconds>20))return {issue:true}
 const next=rows.slice()
 if(move)next.unshift(next.splice(i,1)[0])
 else next[i]={...next[i],seconds}
 return {rows:next,at:move?0:i}
}
