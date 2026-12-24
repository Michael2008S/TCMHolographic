import {catalogueStory} from './lessonOrigin.js'
import {checkedLocalPlan} from './shotOptions.js'
import {word} from './timeWords.js'
import {cultureTalk} from './cultureTalk.js'
import {viewRequest} from './accessibleViews.js'
import {resolveLesson} from './lecture.js'
import {focusedEdit,confirmedPair} from './lessonEdits.js'
import {wristLines,spoken} from './navigation.js'
import {bodyAlias} from './bodyAlias.js'
import {lessonRequest} from './lessonLanguage.js'

// Browser catalogue resolution is separate from the lightweight planner.
// Keep the user's most recent confirmed catalogue query in memory only.
export function localLesson(text,state,lang){
 const story=catalogueStory(text,lang,state?.wrist)
 if(story){
   const w=(a,b)=>word(a,b,lang)
   if(story.chooseSide)return {story,steps:[],clarification:{
     text:w('请选择腕侧，原文没有指定。','Choose a wrist. The text does not specify a side.'),
     choices:['左','右'].map((v,i)=>({label:w(v+'腕',i?'Right wrist':'Left wrist'),query:'用'+story.total+'秒讲解'+v+'腕后两线'}))
   }}
   return {story,steps:checkedLocalPlan(story.scenes.map(s=>s.key),story.scenes.map(({seconds},index)=>({index,seconds})))}
 }
 const culture=cultureTalk(text,lang,state?.topic)
 if(culture)return culture
 const view=viewRequest(text,lang)
 if(view&&!view.narrated)return view
 const result=resolveLesson(view?.narrated||text,state,lang)
 if(view)result.query=view.query
 return result
}
export function lessonContext(result,query){
 if(result.reading||result.readingParent)return {reading:result.readingParent||result,query}
 const wrist=wristLines(spoken(query))
 if(!result.steps.length&&!result.still&&!result.clarification?.choices?.length&&!wrist)return
 const basis=result.query||result.reference||bodyAlias(query)
 let next=confirmedPair(result.steps,basis)||basis
 if(wrist&&!lessonRequest(next))next='用20秒讲解'+(wrist.side==='R'?'右':wrist.side==='L'?'左':'')+'腕后两条线'
 return {query:next,choices:result.clarification?.choices}
}

import {simplifiedCommand} from './chineseScript.js'
import {lessonSeconds} from './lessonDuration.js'
import {hours} from './hours.js'
import {textStory} from './cultureTalk.js'

// Keep only the resolved catalogue rows in this session. The current article
// follows manual navigation and the auto-reader. No user prose enters a shot.
export function continueReading(input,context){
 const plan=context?.reading
 if(!plan||typeof input!=='string')return
 const q=simplifiedCommand(input.trim()).replace(/[。？?.]$/,'').toLowerCase()
 let at=plan.at??0,total=plan.total
 const steps=plan.steps.slice()
 const t=/^(?:改成|改为|延长到|缩短到|make it )(.+)$/.exec(q)
 const side=/^(?:看|看看|换到|换成)(左|右)(?:边|侧|手|脚)?$|^show (left|right)(?: side)?$/.exec(q)
 const w=(c,e)=>word(c,e,plan.lang)
 const clarify=(cn,en)=>({steps:[],clarification:{text:w(cn,en),choices:[]},readingParent:plan})
 if(/^(?:这段和上一句是什么关系|这句和上一句有什么关系|how (?:does this (?:line|passage) relate to|is this (?:line|passage) related to) the previous (?:line|one))$/.test(q)){
   if(!at)return clarify('当前是首句，请先选择下一句。','This is the first line. Select another line.')
   const [a,b]=steps.slice(at-1,at+1)
   const boundary=a.item?.gloss&&b.item?.gloss?w('按段名分辨手足，指名相似不能证明两经相接。','Check hand and foot in the headings. Similar names do not establish a physical link.'):
     w('这是编者并读，先看各段出处。','An editorial comparison. Check each source.')
   return {steps:[],readingParent:plan,clarification:{text:[a.ref,a.quote,b.ref,b.quote,boundary].join(' · '),choices:[]}}
 }
 const focused=focusedEdit(q,steps)
 if(focused){
   if(focused.issue)return clarify('请核对镜号，每镜 4 至 20 秒。','Check shot number and duration (4–20 seconds).')
   return {...plan,steps:focused.rows,at:focused.at,total:focused.rows.reduce((n,r)=>n+r.seconds,0)}
 }
 const line=/^(?:读第([123])句|read line ([123]))$/.exec(q)
 if(line){
   at=Number(line[1]||line[2])-1
   if(!steps[at])return clarify('没有这一句。','Line unavailable.')
 }else if(/^(?:刚才那个大指指什么|大指指什么|what (?:did|does) 大指 mean)$/.test(q)){
   const matches=steps.flatMap(({item,ref,quote},i)=>['sp-toe','lu-thumb'].includes(item?.gloss)?[{label:ref+' · '+quote,query:'读第'+(i+1)+'句',i}]:[])
   if(!matches.some(m=>m.i===at)){
     const result=matches.length?clarify('当前句没有“大指”。请选择原句。','This line does not mention 大指. Choose a passage.'):
       clarify('这节课没有对应句。要切换到两个大指吗？','Switch to the two readings of 大指?')
     result.clarification.choices=matches.length?matches:[{label:w('两个大指','Two readings of 大指'),query:'用30秒讲解两个大指'}]
     return result
   }
 }else if(t){
   total=lessonSeconds(t[1].replace(/ seconds?$/,'秒'))
   if(!total)return clarify('请输入 20 至 180 秒。','Choose 20 to 180 seconds.')
 }else if(/^(反过来讲|倒过来讲|反读|reverse (the )?order)$/.test(q)){
   steps.reverse();at=0
 }else if(/^(换到另一句|另一句|换另一条|下一句|the other line|next line)$/.test(q))at=(at+1)%steps.length
 else if(/^(上一句(是什么意思)?|previous line)$/.test(q))at=(at+steps.length-1)%steps.length
 else if(/^(把这句放到开头|把它放到开头|start here)$/.test(q)){steps.unshift(steps.splice(at,1)[0]);at=0}
 else if(side){
   const row=steps[at],gloss=row.item?.gloss
   const channel=hours[row.item?.hour]?.id||({'sp-toe':'SP','lu-thumb':'LU','si-little':'SI'})[gloss]
   if(!channel)return clarify('这段没有可切侧的经脉，请回到原文。','This passage has no sided channel. Return to the passage.')
   const direction=side[1]==='右'||side[2]==='right'?'R':'L'
   const scene={key:'route:'+channel+':'+direction,seconds:15,citation:row.item.hour!=null?'h'+row.item.hour:textStory({...plan,steps:[{...row,seconds:15}]}).scenes[0].citation}
   const story={title:plan.title,source:row.ref,refs:[row],scenes:[scene]}
   return {readingParent:{...plan,steps:steps.map((r,i)=>i===at?{...r,model:scene}:r)},story,steps:checkedLocalPlan([scene.key],[{index:0,seconds:15}])}
 }else if(!/^(回到(刚才那句|原文)|这句是什么意思|back to the text|explain this line)$/.test(q))return
 if(!t)return {...plan,at,total,steps}
 return {...plan,at,total,steps:steps.map((s,i)=>({...s,seconds:Math.round(total*(i+1)/steps.length)-Math.round(total*i/steps.length)}))}
}
