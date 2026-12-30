import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {waterStudyBranches as lanes} from './timeAtlasBookSharedWater.js'
import {waterNodes,waterEdges} from './timeAtlasStudyWater.js'
import {waterSelection} from './timeAtlasStudyWaterLines.js'
import {light,figure,text} from './timeAtlasStudyKit.js'
import {on,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const all=lanes.flat()
const paths=lanes.slice(1).map(end=>[...lanes[0],...end])
const name=i=>i===7?'汗':waterNodes[i][0]
const label=i=>name(waterEdges[i][0])+'至'+name(waterEdges[i][1])
const notes=[
 ['只核原图','先保留图中已有的节点。'],
 ['再读补充','心阳的帮助来自另一层说明，不在原有路线中加一站。'],
 ['另看回布','再分清浊后，清的一面另循三焦上归于肺。'],
 ['取一种比方','看壶盖的通闭与下方出水如何联系。比方不能替图中缺项补证。'],
 ['反过来提问','另问下方变化如何关联上方，需要新的材料，不能把线上箭头掉头。']
]
function mapOf(s,focus,done){
 const pins=[]
 let svg=''
 for(const [j,lane]of lanes.entries()){
   const y=44+91*j,tone=j&&j!==1+s.branch?'#9db5b2':'#8ae5ce',span=276/lane.length
   svg+=text(161,y-29,['两路共用','汗支','尿支'][j],tone,13)
   for(const [k,e]of lane.entries()){
     const x=22+k*span,[a,b]=waterEdges[e],miss=on(s.mask,all.indexOf(e))
     const ink=done&&e===focus&&miss?'#ffd68b':tone
     if(!k)svg+=text(x,y,name(a),tone,13)
     svg+=arrow(x+18,y,x+span-19,y,ink)+text(x+span,y,name(b),tone,13)
     pins.push([x+span/2,y+28,'mask',s.mask^(1<<all.indexOf(e)),miss?'待补':'有据',!miss,Math.min(83,span-6),miss?'#ffd68b':tone])
   }
 }
 return figure('水液转输示意。箭头保持原来的方向，点各段下的按钮切换材料。',276,svg,pins)
}
function problem(s){
 const {branch:b,fromEnd:d,mask:m,note:n}=s
 const missing=e=>on(m,all.indexOf(e)),path=paths[b],order=d?[...path].reverse():path
 const gaps=order.filter(missing),target=gaps[0],focus=target??order[0]
 const complete=paths.map(path=>!path.some(missing))
 const count=complete.filter(Boolean).length
 const candidates=[target,...new Set([...gaps.slice(1),undefined,...order].filter(e=>e!==target))].slice(0,3)
 const choices=candidates.map(e=>e===undefined?['全程有据','沿所选路线逐段核完才可以这样说。']:
   [label(e),e===target?'从所选起点读到这里，第一次缺少说明。':missing(e)?'这一处也缺，但更早还有缺项。':'这段的说明已列出。'])
 const nodes=waterEdges[focus].slice(0,2).map(k=>waterNodes[k][4]).filter(x=>x!=null)
 const side=b?'尿支':'汗支'
 const stage=order.map(e=>String(all.indexOf(e))+(missing(e)?'x':'o')).join('')
 return {focus:side+' · '+(d?'回查':'顺查'),subject:'查读次序与水液支路',
  controls:options(s,['branch','锁定去向',['汗支','尿支']],['fromEnd','从哪头查',['水谷一端','所选出口']],['surface','体表提示',['收起','分开看','试接一线']],['note','另读图上的关系',notes.map(z=>z[0]),2]),
  diagram:done=>mapOf(s,focus,done)+detail('点有据或待补来切换。'+(d?'从'+side+'末端往回找，最后查共用段。':'先查共用段，再查'+side+'。'))+
    ledger([s.surface&&['体表','开合是状态，汗支核出汗。呼吸有另一组问题。'],s.surface===2&&['试接','只凭开合能合并两种过程吗？','缺联系依据，保留两栏，不添连线。'],[notes[n][0],notes[n][1]],done&&['核对次序',order.map(e=>label(e)+(missing(e)?'（缺）':'')).join('、')]]),
  questions:[decide('order'+stage,'查'+side+'，最早在哪里缺说明？',0,choices,order.indexOf(focus)+b+d),
    decide('paths'+complete.join(''),'合看两路，有几条能从头核到尾？',count,[
     ['两路都缺','共用段留缺，或两支各自缺一段，都不能全程核完。'],['只有一条',(complete[0]?'汗支':'尿支')+'各段都有。另一支仍有空缺。'],['两路齐全','共段与分岔以后的各段均已给出。']],2)],
  before:'这里只检查课堂材料。收起说明不表示身体发生堵塞。',
  instruction:'先撤尿支一段，再换到汗支。试着把缺口移到共段，换起点回查。',
  after:'反查不改作用方向。此处只读出汗，皮表开合和呼吸各有自己的问题。三维只指所查一段的相关脏腑。',
  scene:nodes.length?{lights:nodes.map(x=>typeof x==='number'?light(x):x),legend:'仅认位置 · 出汗与呼吸分别讨论'}:undefined,
  sources:['PBRL53LV9',['PBRCWQ358','BRLQRANP'],...[[],['PBRRVJMTN',['PBRCWQ358','BRRVJMTN']],['PBR8T252S',['PBREJFLJ7','BRFTK7TK']],[['PBRW8SLDM','BR4CQN6J'],['PBR5PSVLH','BRNJ3WML']],[['PBRCHPND7','BRPG4KUL'],'PBRET4XLZ']][n]],
  witnesses:['R24.0 先查图',...[[],['R24.1 另读心阳'],['R24.2 清者回布','water.22 肾再分清浊'],['R25.0 细看比方','R25.1 转问上与下'],['R25.2 反向另问']][n]],
  links:[reading('补读相邻一段',137,waterSelection(focus,1-d)),reading('分支的共同段',192,{branch:b,trace:d,edge:focus,gap:target??waterEdges.length})],
  quiz:['从出口反查，图上的箭头怎么办？',['反转','保留','抹掉'],1,'改变的是阅读次序。']}
}
export const waterBreaks=caseLesson(233,{branch:1,fromEnd:0,mask:64,note:0,surface:0},problem,
 s=>({branch:1-s.branch,fromEnd:1-s.fromEnd,mask:(s.mask*5+1)%256}),'脏腑协作与形神',[
 '沿用水液图的传统功能关系，主图与图外补述分开。','两条去向沿用同一组共用段。','先定去哪一支、从哪头查，再找第一个缺项。','只有相关的路段受影响，不能据此判断身体运行。'])
