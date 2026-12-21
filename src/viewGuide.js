import {makerText as say} from './creatorLanguages.js'
import {studyText} from './studyLanguages.js'
export function viewGuide({scene,part,phase}){
 if(!phase)return ''
 const action=phase.group==='heart'
   ?say('对照充盈、射血与等容三帧。观察瓣膜开合示意，'+phase.tip+'。','Compare filling, ejection and closure. Watch the valve animation.')
   :say(phase.id==='inhale'?'先看吸气末，再切到呼气末。':'先看呼气末，再切到吸气末。','Switch between the two ends of the breathing cycle.')+
   say('保持视角，比较高亮轮廓相对背景的位置。',' Keep the angle and compare the highlighted outline.')
 return studyText(part.label)+' · '+studyText(phase.label)+'。'+action+
   (scene.solo?say('可恢复背景查看参照。',' Restore context to compare.'):'')+
   say('仅作观察提示，动作幅度与位置待复核。',' Illustration only. Pending review.')
}
