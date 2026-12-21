import {valveSpecs} from './valveCycle.js'
import {traditionalText} from './chineseScript.js'

// Explain what changes in this rendering. Never infer flow or pressure
// from the held mesh or map a breathing phase to a traditional concept.
export function motionCue(part,phase,lang){
 const say=(zh,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(zh):zh
 if(!part||phase==='原形')return ''
 if(['充盈','射血','等容'].includes(phase)){
   const valve=valveSpecs[part.label]
   if(!valve)return say('对照金色部件和周围瓣膜。全组共用一次缩放和转动。','Compare the gold part with the valves. The assembly scales and turns together.')
   if(phase==='等容')return say('看两组瓣叶的朝向。模型缝隙不能表示密闭程度。','Compare both sets of leaflets. Gaps in this model do not indicate sealing.')
   return (phase==='充盈')===(valve.side==='inlet')
     ?say('留意金色瓣叶的活动边向外展开。','Watch the free edge of the gold leaflets swing open.')
     :say('留意金色瓣叶合拢，和另一组的方向对照。','Watch the gold leaflets close. Compare the other set.')
 }
 const up=phase.startsWith('吸')
 switch(part.id){
   case 'diaphragm':return up?say('看膈顶向下，模型下缘保持原位。','Watch the dome descend. The lower band stays fixed in this model.'):say('看膈顶回升，对照下缘。','Watch the dome rise relative to the lower band.')
   case 'ribs':return up?say('从侧面看胸廓前端抬起。','From the side, watch the front of the cage lift.'):say('从侧面看胸廓前端回落。','From the side, watch the front of the cage return.')
   case 'spine':return say('金色脊柱固定，观察肋骨相对它的位置。','Use the fixed gold spine to track the ribs.')
   case 'lungLobes':case 'lungs':return up?say('对照肺尖，留意下缘向下、向外展开。','Compare with the apex. Watch the lower edge expand down and out.'):say('看下缘回收，和吸气末对照。','Watch the lower edge return. Compare with end inhalation.')
   case 'heart':return say('观察呼吸带来的位置变化。心形开关可单独控制搏动。','Watch the shift with breathing. The heart control toggles beating independently.')
   default:return say('看分支随肺一起移动，亮带仅提示节律。','Track the branches as they move with the lungs. The light band is a timing cue.')
 }
}
