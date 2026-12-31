import {figure,group,pick,row,compare,text,light} from './timeAtlasStudyKit.js'
import {waterEdges,waterNodes} from './timeAtlasStudyWater.js'
import {paths,outlets,waterSelection} from './timeAtlasStudyWaterLines.js'
import {arrow} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {question,caseLesson,options} from './timeAtlasSeminarCase.js'

// Intersect the routes by edge identity. Querying upstream changes the
// cursor's itinerary alone. It never reverses a water relationship.
function steps(outlet){
 const nodes=paths[outlets[outlet]]
 return nodes.slice(1).map((v,j)=>waterEdges.findIndex(([a,b])=>a===nodes[j]&&b===v))
}
const sweat=steps(0),urine=steps(3)
const common=sweat.filter(x=>urine.includes(x))
const lanes=[common,sweat.filter(x=>!common.includes(x)),urine.filter(x=>!common.includes(x))]
const visit=lanes.flat(),whole=waterEdges.length
const trail=s=>common.includes(s.edge)?s.branch?urine:sweat:urine.includes(s.edge)?urine:sweat
function following(s){
 const route=trail(s)
 return route[route.indexOf(s.edge)+(s.trace?-1:1)]
}
const name=i=>i===7?'汗':waterNodes[i][0]
const stream=e=>common.includes(e)?'两路共用':sweat.includes(e)?'汗支独用':'尿支独用'
const motions=['照常下行','仍降但弱','明写上行','仅记有变','无记录']
const decisions=['方向如常','减弱未反向','转为相反','方向未知','无从比较']
const why=['注明方向保持原样。','下行仍在，只改变了力度。','有了与原来相反的明确记录。','只知道发生变化，不清楚往哪一边。','没有记录，连有无变化也不能推定。']

// Each row has its own question, including the otherwise easily conflated
// meanings of a region, the water function, a pattern and a channel name.
const notes=[
 null,
 ['通行','给三焦参与水液布达的说明。','要查水道职分，哪类材料贴题？','功能说明','区域边界','经络名称','须读参与的作用，不能按分区名称补边。','R36.0 替换检验','PBRRE9E56'],
 ['燥湿','由脾所宜换问生物生长。','原来的偏好怎样处理？','换对象另问','照搬喜燥','直接倒转','脾胃相对的燥润与生长所需的温润各有所指。','R35.3 换对象','PBRWBNRPX'],
 ['部位','按所在区域整理肝胆。','该到哪一栏读？','中焦部位','下焦病证','三焦经名','这一栏按位置，另有按病证分说的场合。','R21.0 所在区域','PBRQEUAEX'],
 ['上焦','保留膈以上的区分，撤去雾的比方。','还能按这张签核什么？','区域','具体水路','病势','膈上是区分位置的约定，不能单凭它接一条水路。','jiao.6 位置与取象','PBRRE9E56'],
 ['下焦','只给下焦这一片范围。','可以直接补入哪个出口？','仍要查边','必到尿口','必到汗口','指定区域没有指定走向或去处。','jiao.8 下焦范围','PBRUN6Q69'],
 ['经名','把签换成手少阳三焦经。','区域边界还适用吗？','先换问题','沿用原界','等于水路','经名要回到经脉课，不能替换区域或水道。','jiao.12 三焦经名','PBRRE9E56'],
 ['病证','改用温病学分层讨论肝系病证。','在此语境要查哪一栏？','下焦病证','肝胆部位','水液分路','此处用的是辨证术语，不能据此移动肝的位置。','R21.1 病证语境','PBRQEUAEX'],
 ['肝脾','只写肝升、脾升，没有写相助。','两者同向还缺哪一步？','另查相助','已经互助','必定相反','同向可读，相助须有跨脏的职分说明。','R11.2 相助的另据','PARE3HVLU'],
 ['三对','将脾胃换成肝肺，保留原图。','原来的关系线怎么办？','核对两端','全线搬移','全部反转','成对比较要先看是哪一对，箭头不能借给新主语。','R27.0 重新分组','PARE3HVLU'],
 ['呼气','课堂分别记了向上与向外。','上与外可互换吗？','两轴分读','同一坐标','相反方向','一问高低，一问内外，不能把两个字并作一个刻度。','R39.0 升与出','PARSMFTCV'],
 ['吸气','课堂记录只保留向内一项。','能由入直接代答降吗？','缺上下轴','可以代答','必定向上','向内还没有说明高低变化。','R39.1 降与入','PARSMFTCV'],
 ['肝肺','单看肺的一升一降，再换成肝升与肺降。','多了哪项条件？','另一主语','只是加力','只是减力','比较脏间配合须另查肝，解释的侧重也不表示强弱。','R39.2 由一脏到两脏','PARE3HVLU'],
 ['纳运','把胃的受纳换成脾的转送。','在比什么？','分工不同','力度相反','方向相同','承接和转输是不同动作。','Q13.1 脾胃配合','PBRBAFZM9'],
 ['侧重','甲重脾升，乙重胃降，未列两次观察。','两说能算作力度变化吗？','解释侧重','升力减弱','降力增强','两种讲法各取一面，不是两次力度登记。','Q13.0 升降相因','PBREHNMLS']
]
const captions=['胃降',...notes.slice(1).map(a=>a[0])]
function board({edge,gap,trace}){
 const pins=[],desc=[]
 let svg=''
 lanes.forEach((edges,j)=>{
   const y=20+j*87,step=258/edges.length
   edges.forEach((e,k)=>{
     const [a,b,verb]=waterEdges[e],x=31+k*step,next=x+step,tone=e===edge?gold:mint,miss=e===gap
     if(!k)svg+=text(x,y,name(a),blue,13)
     const w=name(b).length===1?13:19
     svg+=text(next,y,name(b),blue,13)
     svg+=miss?text(x+step/2,y,'…',blue):arrow(x+(name(a).length===1?13:19),y,next-w,y,tone)
     pins.push([x+step/2,y+36,'edge',e,miss?'待核':verb.split(' · ')[0],e===edge,step>100?88:step-4,tone])
     desc.push(name(a)+(miss?'缺一段':verb)+name(b))
   })
 })
 return figure((trace?'反查':'顺查')+'。'+desc.join('。'),260,svg,pins)
}
function aside({angle:k,motion:m}){
 if(!k)return question('motion'+m,'胃这一项能读到什么？',m+1,
   [decisions[m],why[m]],[m===2?'减弱未反向':'转为相反',m===2?'已经写明转向。':'反转需要相反方向的证据。'],
   [m===0?'方向未知':'方向如常','看记录究竟说了方向、力度还是没有提供。'])
 const [, ,title,yes,no,other,whyHere]=notes[k]
 return question('note'+k,title,k,[yes,whyHere],[no,'请核对这次使用哪一栏的说法。'],[other,'先找提问对象和所给条件。'])
}
function problem(s){
 const {edge:e,gap,trace,angle:k,motion:m}=s
 const [a,b,verb]=waterEdges[e],miss=gap===e
 const ends=name(a)+'至'+name(b)
 const current=question(e+'-'+miss,'选中的这段可用在哪一侧？',e+Number(miss),
   [miss?'本段待核':stream(e),miss?'这一段的说明暂时撤下。':common.includes(e)?'从两端追查都要经过这段。':'分开后只看所属的那一支。'],
   [miss?'两路共用':'本段待核',miss?'即使记得旧图，也须标明这份材料缺项。':'此段的说明还在。'],
   [!miss&&stream(e)==='汗支独用'?'尿支独用':'汗支独用','要同时核对两路，先找到分开处。'])
 const slot=k?notes[k][1]:'胃的记录 · '+motions[m]
 const side=k?notes[k][6]:why[m]
 const route=trail(s),selected=route===urine,next=following(s)
 const labels=k===3?['jiao.7 中焦范围']:k===7?['R21.2 所问目的']:k===8?['Q13.1 中轴条件']:[]
 const lights=[a,b].map(i=>waterNodes[i][4]).map(x=>typeof x==='number'?light(x):x).filter(Boolean)
 return {focus:ends+' · '+captions[k],subject:'水液两路',scene:lights.length?{lights}:undefined,
   controls:options(s,['trace','查图方向',['看去向','找来处']],...(common.includes(e)?[['branch','在共用段跟哪一路',['汗支','尿支']]]:[]),['angle','换旁注，保持两路',captions,4])+
     (k?'':row('胃的另一则课堂记录','motion',motions,m,3)),
   diagram:done=>board(s)+
     group('沿'+(selected?'尿':'汗')+'支'+(trace?'反查':'顺查'),pick('walk',0,next==null?'已到端点':'查看相邻段',null,next==null?' disabled':'')+
       pick('gap',miss?whole:e,miss?'恢复本段':gap===whole?'暂撤本段':'移缺口到此',miss))+
     compare(trace?'从后往前问':'从前往后问',name(trace?b:a)+' · '+(miss?'待核':verb),captions[k],done?side:slot),
   questions:[current,aside(s)],
   instruction:'从上往下依次读转输、汗支和尿支，箭头只按原图方向。点一个动词选择路段，再单独判断旁注。可暂撤一段，移到另一段核对。',
   before:'查找顺序可反过来。暂撤表示资料缺项，不模拟身体阻塞。汗这一支仅看津液。',
   after:(gap===whole?'两条示意线都在。':stream(gap)+'的说明少了一段，其他段分别读。')+side,
   witnesses:['waterJiao.0 三焦和水液',k?notes[k][7]:'Q13.0 中焦升降',...labels,...(e===6?['Q25.2 肺主行水']:[])],
   sources:['PARUCHGP3',...(!miss&&[5,6,10].includes(e)?['PBRLX398B']:[]),...(!miss&&e===6?['PBRUN6Q69']:[]),
     ...(k?[notes[k][8]]:['PBRESR44M','PBRRMZU49','PBR253PUC']),...(k===2?['PBRET4XLZ']:[]),...(k===2?['PBR253PUC']:[])],
   links:[reading('两列回查本段',100,{tab:0,left:0,right:3,column:+!!selected,edge:route.length-1-route.indexOf(e)}),
     reading('补来处或去向',137,waterSelection(e,1-trace)),
     !k?reading('单看胃降的变化',97,{tab:0,motion:m}):k===7||k===3?reading('肝的两种归类',51,{tab:3}):
       k>=8&&k<=12?reading('回看成对分工',157,{pair:k>=10?1:2}):reading('另读三焦的分区',99,{tab:0,region:k===4?0:k===5?2:1})],
   quiz:['只换成从出口往回问，图上的关系会怎样？',['自动反转','方向保持','力度减半'],1,'走动的是查图标记，图的作用方向没有改。']
 }
}
export const sharedWater=caseLesson(192,{edge:5,gap:whole,branch:0,trace:1,angle:0,motion:0},problem,
 s=>({edge:visit[(visit.indexOf(s.edge)+1)%visit.length],angle:(s.angle+1)%notes.length,gap:whole,motion:0}),'脏腑辨线',
 ['既有水液图说传统功能。旁边另外放一条供辨析的讲解。','取两条旧路中相同的段，分支各有去向。',
 '只有同一对端点和同一个动作才算同一段。','记录不足保留缺口。反查既不倒转方向，也不替缺口作证。'],
 (s,k,n)=>{
   if(k==='angle')return {angle:n,motion:0}
   if(k==='walk')return {edge:following(s)??s.edge,branch:+(trail(s)===urine)}
   if(k==='edge'&&!common.includes(n))return {edge:n,branch:+urine.includes(n)}
 })

// Derived by edge identity, so reverse lookup never changes the model.
export {lanes as waterStudyBranches}
