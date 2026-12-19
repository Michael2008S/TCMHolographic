import {seasons,terms} from './solarTerms.js'

// The seasons are a visual index into guided observations, not a claim about
// how the seasons affect physiology. Each stop works with the existing atlas.
const chapters=[
 ['花信','手臂的舒展','从肩头一直看到指尖','bud',[
   ['肩部','肩臂肌','upper arms','先找上臂长骨，再从背面观察覆盖肩部的肌肉。转回正面，看看哪些边缘显露出来。'],
   ['前臂','前臂与肘','arms forearm','从肘部沿前臂向手腕观察。旋转人体，看看两根长骨与周围肌肉在不同角度如何重叠。'],
   ['掌心','手骨与手内肌','hands palm','转向掌心。试着从腕部走到拇指尖，再沿小指外侧回到腕部，比较两条路径。']
 ]],
 ['荷风','血管的分支','循着心脏看两类血管','leaf',[
   ['心脏','心脏外形','heart','看心脏轮廓随示意节律起伏。暂停画面上的节律，再从左右两侧观察心脏朝下的一端。'],
   ['动脉','心脏与动脉','heart arteries armFlow legFlow','找一条向手臂延伸的动脉，再找通向下肢的分支。转到背面，对照两条路线。'],
   ['静脉','心脏与静脉','heart veins','看心脏上下的静脉主干。对照上一站，比较当前模型中两类血管的走向。图中只画出部分血管。']
 ]],
 ['丹枫','呼吸的起伏','从气道分叉到膈肌','grain',[
   ['气道','气道分支','airway','先找到气管，再沿分叉向两侧观察。转动视角，分辨在正面投影中重叠的分支。'],
   ['双肺','气道与双肺','airway lungs','观察两侧气道与肺轮廓怎样重叠，换到背面再看一遍。半透明的肺轮廓为估算示意。'],
   ['膈肌','胸廓与膈肌','ribs lungs diaphragm','在肺下方找出膈肌的弧面。播放或暂停节律，从侧面看弧面与胸廓的位置。肺轮廓为估算示意。']
 ]],
 ['雪松','骨架的支撑','从颅面、脊柱到骨盆','snow',[
   ['颅面','颅面与下颌','skull jaw','从侧面看颅骨下方的下颌骨。绕到正面，比较两侧眼眶与下颌的轮廓。'],
   ['脊柱','颈胸椎与肋骨','spine ribs','换到背面，沿正中一节一节向下看。再从侧面观察椎骨排列的弧度。'],
   ['骨盆','骨盆与下肢','pelvis legs','从下肢长骨向上找到髋部。对照左右两边，再从上方观察骨盆围成的空间。']
 ]]
]
export const tours=chapters.map(([poem,name,lead,motif,rows],season)=>({
 season,label:seasons[season],name,lead,poem,motif,
 terms:terms.filter(t=>t.season===season),
 stops:rows.map(([label,title,list,prompt],i)=>({
   label,title,prompt,ids:list.split(' '),season,motif,index:season*6+i
 }))
}))
