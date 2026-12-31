import {figure,text,compare} from './timeAtlasStudyKit.js'
import {tag,ledger,on} from './timeAtlasSeminarInquiry.js'
import {blue,mint,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const layers=['正经','经别','别络','经筋','皮部']
const files=['只留经名','甲点','乙点','两点','只留自述','甲与自述','乙与自述','两点与自述','只列工具名']
const theories=['先点后线','先线后点','点线相参','内观记述']
const questions=['搜集一些局部记录，再讨论路向。','已有一条走向，再辨其中的位置。','点和线的说明彼此补充。','从本人描述的体会说起。']
const limits=['不能证明线路是沿两点发现的。','不能据此断定名称一定晚于线路。','相互参看并没有交代谁先出现。','这样的叙述不提供解剖结构的证据。']
const topics=['先有局部','先谈走向','两边参看','本人体验']

function pointRecord(s,c){
 const {channel:i,side,file:f}=s
 const points=c.shuRows[i].points
 const slots=[1,4].map((j,k)=>on(f,k)?c.markedPoint(points[j].code,side,'题板'+'甲乙'[k]):null)
 return {slots,scene:pointPairScene(slots)}
}

// The peer is optional. Neither marker creates a route between two points.
export function pointPairScene(slots){
 const [first,peer]=slots.filter(Boolean)
 const scene=first&&{...first,excerpt:'point',mark:{...first.mark,peer:peer?.mark},
   legend:peer?'只标两处，不认中间':'单点参照，未给连线'}
 return scene
}
const pointView=(point,legend)=>({...point,excerpt:'point',legend})
function bounds(s,c,pts){
 const {channel:i,layer:j,side,atlas}=s
 const label=c.short[i],caption=['只读文字','现有点位','既有表线']
 const result=(line,n,why,scene)=>({line,n,why,scene,title:caption[n]})
 if(!j){
   if(atlas)return result(label+' · 另备本经表线',2,'有独立的体表线路资料。这一层只显示本经线。',{lights:[],routes:[i],legend:'本经体表参照 · 非发现记录'})
   if(pts.scene)return result(label+' · 暂无线路资料',1,pts.scene.mark.peer?'有两处登记，仍没有经过中段的材料。':'只能标出在册的一处，感受不补点。',pts.scene)
   return result(label+' · 未给点线',0,'工具名、自述或经名都没有提供坐标。')
 }
 if(j>=5){
   const [name,,places,,id]=c.vessels[j-5]
   return id&&atlas?result(name+' · 有独立表线',2,'用本脉自己的体表参照。',c.vesselScene(j-5)):
     result(name+' · '+places.slice(0,2).join('、'),0,atlas?'这一脉只有区域提示，不能借用任督的线。':'图谱收起，只看题签。')
 }
 const net=c.network
 if(j===2){
   const point=c.markedPoint(net.collaterals[i],side,'络穴')
   return atlas?result('络穴登记 · '+point.mark.name,1,'只可标络穴，正经线不是别络的路线。',pointView(point,'只读在册络穴')):
     result('只列络穴名 · '+point.mark.name,0,'已撤图谱，名称仍可读。')
 }
 const cue=j===1?net.divergences[i]:j===3?net.sinews[i]:[net.skinHint[i]]
 return result(layers[j]+' · '+cue.slice(0,2).join('、'),0,
   ['','经别的分合记载没有给出深度。','','经筋的部位说明不能直接标成附着点。','皮部方位不能拿来围出精确边界。'][j])
}
function marks(s,pts){
 const spot=k=>pts.slots[k]?.mark.name||'未列'
 const signs=pts.slots.map((p,i)=>tag(68+184*i,32,'甲乙'[i]+' · '+spot(i),p?mint:blue,120)).join('')
 const memo=on(s.file,2)?'有人说局部有感受':s.file===8?'登记栏只写了工具名':'未附加说明'
 return figure('甲点'+spot(0)+'，乙点'+spot(1)+'。位置仅排版，不能补线。',71,signs+text(160,32,'…',gold))+
   compare('另附记录',memo,'整线资料',s.atlas?'另有登记':'已收起')
}
function problem(s,c){
 const {channel:i,layer:j,file:f,atlas,side,account:k}=s
 const groups=[...layers,...c.vessels.map(v=>v[0])]
 const outer=j>=5,pts=pointRecord(s,c),range=bounds(s,c,pts)
 const target=outer?groups[j]:c.short[i]+' · '+layers[j]
 const distractors=['只读文字','现有点位','既有表线'].map((word,n)=>[word,n===0?'检查有没有独立的登记。':n===1?'请分清点位、提示词和整条线。':'这条线不能跨图层借用，也不能用两端补足。'])
 const mask=(f&3)+4+(on(f,2)?8:0)
 const parent=outer?reading('查这条奇经',18,{tab:1,vessel:j-5,segment:0}):
   reading('换层核对',143,{layer:j,channel:i,section:0,atlas,side})
 return {focus:target+' · 查图范围',subject:'文字、点位与表线',
   controls:options(s,['layer','先查哪一层',groups,4],
     ...(outer?[]:[['channel','选择一经',c.short,4],['side','题板侧别',['左','右']]]),
     ...(!j?[['file','正经题板 · 可逐项加材料',files,3]]:[]),
     ['atlas','本层图谱',['收起','按现有范围']],['account','另换一种说法',theories,2]),
   diagram:done=>(j?'':marks(s,pts))+ledger([['本层',range.line,j?'正经题板另存，本层独立查证':'正经题板仅列两处'],
     ['另读',questions[k],'不能代替结构材料'],done&&['参照',range.title,range.why]]),
   questions:[
     question('map'+target+(j?'':f)+atlas,'核对后最多能显示什么？',(outer?0:i)+j+range.n,
       [range.title,range.why],distractors[(range.n+1)%3],distractors[(range.n+2)%3]),
     question('origin'+k,'只读另一种讲法，能认出哪一层意思？',k+2,
       [topics[k],limits[k]],[topics[(k+2)%4],'再核对题签从哪里说起。'],['发现史已定','推测的先后仍须另找证据。'])
   ],
   before:'先判可见范围，再看参照。两个标签按题位排放，间距与身体无关。',
   instruction:'可以给一个点附加感受记录，再补第二点，最后另开图谱。两问各自核对。',
   after:'正经的图层、别络的标记与奇经的资料彼此独立。换讲法不改记录。只列工具，不能确认观察结果。',
   scene:range.scene,
   sources:['PBRMDPZKP','PBRUBMGPV',['PBRM4W59G','PBRNRPCCZ','PBRDFJGFD','PBRR8WJ9Z'][k],
     ...(!j?[...(on(f,2)?['PBRRPCL9Z']:[]),...(f&3?['PBRMKT7VV']:[]),...(f===8?['PBR74BJWW']:[])]:['PBRE8GMNV','PBR6UFUV7'])],
   witnesses:['R38.1 结构另核',...(k===1?['R38.0 次序另核']:[]),...(!j&&f===8?['R33.2 停止外推']:[])],
   links:[parent,!j&&reading('两点题板 · 保留登记',121,{tab:0,channel:i,side,mask,section:1,sketch:0}),
     reading('讨论这一起源说',121,{tab:2,account:k,claim:1})],
   quiz:['补上完整的体表示意之后，能确定最初先见点还是线吗？',['先点','先线','仍须另核'],2,'图谱记录当前画法。先后问题需要另外的材料。']
 }
}
export const pointAndLine=caseLesson(197,{channel:0,side:0,file:1,atlas:0,layer:0,account:0},problem,
 s=>({channel:(s.channel+2)%12,layer:0,file:s.file===1?5:s.file===5?7:1,atlas:0,account:(s.account+1)%4}),'形神经脉',[
 '图中比较课堂材料和发现假说，不判断某种结构已经证实。','登记点位、感受自述、整线图谱和文字提示各有用途。',
 '左右用于选点，已有线只按图谱展示。某层已有的线不能挪到别层。','没有位置资料只留文字。不能因提到工具或自身体验添加新点线。'
])
