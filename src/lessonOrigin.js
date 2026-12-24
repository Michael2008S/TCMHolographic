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
 if(!['G25','G28','G31'].includes(entry.id))return
 const w=(a,b)=>word(a,b,lang)
 const [a,pair,b]=entry.paths[0].edges.map(e=>e.id)
 const title=entry.lines.map(l=>l.name).join(' · ')+' · '+pair
 const source=w('《灵枢·经脉第十》两段对读。归属与表里另查关系资料。','Lingshu, Jingmai 10. Check separate records for affiliation and pairing.')
 const line=entry.lines.findIndex(l=>l.channel===selected)
 if(selected&&line<0)throw Error('请重新选择本组原句')
 const start=intent==='pair'?4:intent==='affiliation'&&line>=0?line+2:line>=0?line:[0,1,2,4][stage]??0
 const scenes=['route:'+entry.lines[0].channel,'route:'+entry.lines[1].channel,'chain:'+a,'chain:'+b,'relation:'+pair].map((key,i)=>({
   key:key+(i<4&&['L','R'].includes(sides[entry.lines[i%2].channel])?':'+sides[entry.lines[i%2].channel]:''),seconds:6,...(i<2?{citation:pairedCitation(pair,entry.lines[i].channel,lang)}:{}),
   ...(i===start?{start:true}:{})
 }))
 return {route:title,title,source,note:entry.ask,ids:[a,b,pair],steps:storySteps({data:{scenes}}),scenes}
}
