import {inquiry} from './cultureLinks.js'
import {lessonRequest} from './lessonLanguage.js'
import {wristStory} from './wristStory.js'
import {pairedCitation} from './lessonSources.js'
import {bridgeLesson} from './bridgeLesson.js'
import {storySteps} from './extensionPacks.js'
import {word} from './timeWords.js'

export function bridgeSequence(item,lang){
 const {side,reverse,step,companion}=item
 const lesson=bridgeLesson(side,lang,reverse)
 if(item.id!=='wrist-bridge'||!lesson?.steps[step])throw Error('请核对课堂位置')
 const w=(a,b)=>word(a,b,lang)
 const keys=['fork:LU.hands','belongs:G78','chain:G29','relation:G31','chain:G30','belongs:G83']
 if(reverse)keys.reverse()
 const scenes=keys.map((key,i)=>({
   key:key+(key==='relation:G31'?'':':'+side),seconds:5,note:lesson.steps[i].part,
   ...(key==='fork:LU.hands'?{citation:'w0'}:key==='belongs:G83'?{citation:'w1'}:{}),
   ...(step===i?{start:true}:companion===i?{peer:true}:{})
 }))
 const source=w('《灵枢·经脉第十》两句与目录关系分列。G31 仅指传统配对，穴位参照为编者选取。','Lingshu, Jingmai 10. G31 is a traditional pair. Point references are editorial.')
 return {title:lesson.title,source,route:lesson.title,steps:storySteps({data:{scenes}}),scenes,
   ids:keys,label:w('从第 '+(step+1)+' 镜开始','Start at shot '+(step+1)),note:source}
}

export function pairSequence({entry,stage,selected,intent,sides={}},lang){
 if(!['G22','G25','G28','G31','G34','G37'].includes(entry.id))return
 const w=(a,b)=>word(a,b,lang)
 const [a,pair,b]=entry.paths[0].edges.map(e=>e.id)
 const names=entry.lines.map(l=>l.name).join(' · ')
 const title=(names.length>42?entry.lines.map(l=>l.channel).join(' · '):names)+' · '+pair
 const source=pair==='G37'?w('《灵枢·经脉第十》 · 心包三焦只对读概念与经脉，不绑定实体器官。','Lingshu · Jingmai 10. Compare concepts and channels only. No organ mapping.'):w('《灵枢·经脉第十》两段对读。归属与表里另查关系资料。','Lingshu, Jingmai 10. Check separate records for affiliation and pairing.')
 const line=entry.lines.findIndex(l=>l.channel===selected)
 if(selected&&line<0)throw Error('请重新选择本组原句')
 const start=intent==='pair'?4:intent==='affiliation'&&line>=0?line+2:line>=0?line:[0,1,2,4][stage]??0
 const scenes=['route:'+entry.lines[0].channel,'route:'+entry.lines[1].channel,'chain:'+a,'chain:'+b,(pair==='G37'?'chain:':'relation:')+pair].map((key,i)=>({
   key:key+(i<4&&['L','R'].includes(sides[entry.lines[i%2].channel])?':'+sides[entry.lines[i%2].channel]:''),seconds:6,...(i<2?{citation:pairedCitation(pair,entry.lines[i].channel,lang)}:{}),
   ...(i===start?{start:true}:{})
 }))
 return {route:title,title,source,note:entry.ask,ids:[a,b,pair],steps:storySteps({data:{scenes}}),scenes}
}

export function catalogueStory(raw,lang,context){
 const wrist=wristStory(raw,lang,context)
 if(wrist)return wrist
 const req=lessonRequest(raw)
 if(!req)return
 const match=/^(?:为什么|为何)?(肺|大肠|心|小肠|脾|胃|肝|胆|肾|膀胱|心包|三焦)(?:和|与)(肺|大肠|心|小肠|脾|胃|肝|胆|肾|膀胱|心包|三焦)(?:为什么|为何|怎么|如何)?(?:在中医里)?(?:的|有何|有|相|互为)?(?:表里关系|表里|关系|关联|联系|有关)$/.exec(req.subject)
 if(!match||match[1]===match[2])return
 const entry=inquiry(match[1],lang)
 if(!entry||inquiry(match[2],lang)?.id!==entry.id)return
 const lesson=pairSequence({entry,stage:0},lang)
 if(!lesson)return
 const refs=entry.lines.map(l=>({ref:l.name,quote:l.line,note:l.plain,url:l.source}))
 // A playable local shot may last 30 s. Revisit the selected channel
 // when five shots cannot hold the complete request.
 const list=lesson.scenes
 if(req.total>150)list.push({key:list[0].key,note:word('回到第一条经脉，试着说出两句的区别。','Return to the first channel and compare the passages.',lang)})
 const scenes=list.map((s,i)=>({...s,seconds:Math.floor(req.total*(i+1)/list.length)-Math.floor(req.total*i/list.length),
   ...(i<2?{note:'「'+refs[i].quote+'」 · '+refs[i].ref}:i===4?{note:lesson.source}:{})}))
 return {title:lesson.title,source:lesson.source,scenes,refs}
}
