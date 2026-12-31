// Each board keeps two separate checks. A null field means the record has
// not been supplied, even when its value could be recalled from another lesson.
export const needs=[
 ['脏腑分工','职分说明','先查所问职分由谁承担，别用位置代替分工。'],
 ['位置记录','所在范围','只核图上位置，不从作用猜位置。'],
 ['分类表头','归类记录','锁住对象，核对这一次用的表头和所在栏。'],
 ['观察条件','观察字段','看所列观察是否有同一对象、同一条件。'],
 ['材料状态','状态说明','核对两张签记录的阶段及对象。'],
 ['资料来路','来源说明','查清材料或记录从哪里来。复述不增加一份原件。'],
 ['先后次序','时点记录','记录发生先后要有时点，排版顺序不能代替。'],
 ['计数口径','单位说明','分开数参与者、事件、测次和附记。']
]
const entry=(kind,label,value,guess=value)=>({kind,label,value,guess,
 judgment:value==null?2:value===guess?0:1})
const cards=[
 [
  [entry(0,'心与血行','主推动'),entry(6,'两次观察','同刻登记','乙先登记')],
  [entry(0,'肺与血行','从旁协助','负责统摄'),entry(5,'乙签','另有原件')],
  [entry(0,'脾与血行',null,'统摄'),entry(7,'另页说明条数','三条','四条')],
  [entry(0,'肝与血','贮存调配'),entry(6,'两次记录',null,'甲先登记')]
 ],
 [
  [entry(1,'上焦位置','膈上'),entry(0,'另记上焦','宣散濡养','转输腐熟')],
  [entry(1,'中焦位置','膈脐之间','膈上'),entry(0,'另记中焦','腐熟转输')],
  [entry(1,'下焦位置',null,'脐下'),entry(0,'另记下焦','排出浊物')],
  [entry(1,'图示分界','膈与脐'),entry(5,'三条说明',null,'各有原件')]
 ],
 [
  [entry(2,'鱼际所在列','荥'),entry(1,'图上标记','手部','足部')],
  [entry(2,'商阳所在列','井','合'),entry(6,'书写时点',null,'乙签更早')],
  [entry(2,'太白所在列',null,'输'),entry(1,'图上标记','足部')],
  [entry(2,'尺泽所在列','合'),entry(5,'两次抄写','共用一份','另有原件')]
 ],
 [
  [entry(3,'乙的手别','左手'),entry(6,'乙的时点','与甲同时','早于甲')],
  [entry(3,'乙的部位','关','尺'),entry(6,'乙的时点','比甲晚')],
  [entry(3,'乙的层次',null,'中取'),entry(5,'乙签来源','转述甲','另有原件')],
  [entry(3,'甲的观察项目','快慢','宽窄'),entry(6,'甲的时点',null,'早于乙')]
 ],
 [
  [entry(4,'两签样品阶段','同为处理后'),entry(5,'样品批次来源','来自两批','来自同批')],
  [entry(4,'乙签样品阶段','处理前','处理后'),entry(6,'采集先后','甲先乙后')],
  [entry(4,'丙签样品阶段',null,'处理前'),entry(1,'记录地域','乙地','甲地')],
  [entry(4,'丁签样品阶段','处理后'),entry(5,'样品批次来源',null,'来自两批')]
 ],
 [
  [entry(5,'两张独立笔记','各有原件'),entry(7,'同件事两人记','一个事件','两个事件')],
  [entry(5,'乙的补记','转述甲','乙另有原件'),entry(6,'附记时点','晚于甲')],
  [entry(5,'丙的消息',null,'另有原件'),entry(7,'附栏标题数','两个标题')],
  [entry(5,'同学的复述','复用原件','新添原件'),entry(6,'乙的署时','晚于甲')]
 ]
]
const teaching=[
 [['PBRBBZWVC',['PBRC633AE','BR2NN8BU'],['PBRE6DEZP','BRV6V5WH'],['PBR2RF4RE','BRWCYHBQ']],['blood.0 心的推动','blood.3 肺助','blood.2 脾统','blood.1 肝藏']],
 [[['PBRKAK987','BRUZ5J83'],['PBRXRXDEF','BRHVZB87'],['PBRXYWBK9','BRVZUYFS'],['PBREJFLJ7','BRMHU29W']],['jiao.6 上焦','jiao.7 中焦','jiao.8 下焦','jiao.5 分区']],
 [['PBRDN85XR','PBRREVV5G'],['Q08.0 表头先后','Q08.3 荥列']],
 [['PBRF9AKHZ','PBRSG6DMH'],['Q11.4 切诊用词','Q11.5 补信息']],
 [['PBRXKZQ2X','PBR4BQQ66'],['Q12.0 取象','R32.3 材料范围']],
 [['PBRCXUXAP','PBRPJLYKX'],['Q11.0 信息来源','thinking.3 整理说明']]
]
const titles=['血行分工','三焦分区','五输归列','观察表格','材料字段','两签来路']
const lessons=[194,232,236,239,248,220]
function home(t,h){
 const j=h%3
 return [{job:[0,3,2,1][h]},
   {region:j,column:0,model:0},
   {channel:[0,1,3,0][h],shu:[1,0,2,4][h],field:1,join:1},
   {panel:0,aW:4,bW:[4,13,4,7][h],omit:Number(h===2)},
   {field:4,stage:[0,1,2,0][h]},
   {topic:2,copy:Number(h===1||h===3),mask:h===2?1:3}][t]
}
export function boardAt(topic,variant,again=0){
 const pair=cards[topic][variant],q=pair[again],other=pair[1-again]
 const [evidence,gap,hint]=needs[q.kind]
 const types=[q.kind,other.kind,needs.findIndex((_,k)=>k!==q.kind&&k!==other.kind)]
 const turn=(topic+variant*2+again)%3
 const choices=types.slice(turn).concat(types.slice(0,turn)).map(k=>needs[k][0])
 const edges=(variant+topic)%2?[...pair].reverse():pair
 const points=edges.indexOf(q)
 const missing=['无缺项','缺'+gap,'缺'+needs[other.kind][1]]
 const gapOrder=(variant+2*topic+again)%3
 const gaps=missing.slice(gapOrder).concat(missing.slice(0,gapOrder))
 const claim='试读 · '+q.label+'为“'+q.guess+'”。'
 const evidenceText=q.value==null?'本问缺少'+gap+'。不能拿另一条补齐。':q.label+'写作“'+q.value+'”。'+(q.judgment?'这一步与试读不同。':'和试读相符。')
 const answer=[choices.indexOf(evidence),q.value==null?2:points,q.judgment,gaps.indexOf(missing[Number(q.value==null)])]
 return {claim,choices,edges,gaps,hint,answer,evidenceText,points,
   title:titles[topic],version:lessons[topic],home:home(topic,variant),sources:teaching[topic][0],witnesses:teaching[topic][1]}
}
