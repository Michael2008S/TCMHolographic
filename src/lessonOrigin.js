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
