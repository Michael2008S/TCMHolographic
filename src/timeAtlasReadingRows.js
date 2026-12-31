// A teacher row is an address, not a search string. Share a rule only
// across copies of the same relation. Remember the clicked row separately.
const routes=new Map()
function register(ids,kind,note,version,selection){
 const target=version?{mode:7,version,selection}:null
 const address={kind,note,target}
 for(const id of ids.split(' '))routes.set(id,address)
}
const position=(ids,version,selection,note)=>register(ids,'same',note,version,selection)
const compare=(ids,version,selection,note)=>register(ids,'other',note,version,selection)
const explain=(ids,note)=>register(ids,'explain',note)
const repeat=(family,n)=>family.split(' ').map(id=>id+'.'+n).join(' ')
const qi='qi qix4 qix5 qix10 qix11 qix12 qix13',jing='jing jingx3 jingx4'

position('F04.3',47,{tab:1},'回到心、血与脉的三个条件，可逐项收起。')
position('F07.2',47,{tab:0,job:4},'按来源查脾化这项，不借助行来说明。')
position('F08.3',34,{tab:1,firstIssue:2,otherIssue:3},'先看思的两种用法。')
position('F09.1',48,{tab:0,breath:0},'从吸清开始，可以在呼吸栏换回呼浊。')
position('F13.1',54,{tab:1,role:1},'本行问“治”的意思，保留这一层。')
position('F13.2',54,{tab:1,role:2},'本行问相傅的比拟，先查中间所借。')
position('F14.3',34,{tab:1,firstIssue:3},'并读魂与魄时先看各自侧重。')
explain('F15.1','此处区分“精”的宽窄含义，分支图不直接回答这两个范围。')
position('F15.3',35,{tab:2,branch:0,nodeNo:2},'回到水谷所养这一端。')
compare('F16.1 Q25.3',48,{tab:1,route:2,at:2},'原行问生成到排出。这里改问一条去向，不包含全部环节。')
position('F17.3',48,{tab:0,breath:3,root:2},'从摄纳转到具体所指。')
position('water.17',29,{tab:0,route:0,at:4,notes:1},'在原图肺节点对读宣与降。')
compare('fluids.0',45,{tab:1,object:1},'这里核津的特点。另一题只给动作，需反查所指。')
position('fluids.2',28,{tab:3,pair:2,readingNo:0},'回到津入脉这一向。')
position(repeat(qi,2),28,{tab:0,term:2},'按狭义的气核对功能。')
position(repeat(qi,5),28,{tab:0,term:5},'查分布与所至命名。')
position('blood.1',28,{tab:3,pair:3,readingNo:1},'藏血问贮调，留在肝的分工。')
position('blood.3',47,{tab:0,job:3},'肺的助行与心的推动分两格。')
position('blood.5',28,{tab:1,form:0},'从气到血，问化生。')
position('blood.6',28,{tab:3,pair:1,readingNo:3},'从血到气，核对所养。')
compare('blood.7',45,{tab:1,object:0},'气行与血行是本行的问题。另看不畅一词是否已经交代对象。')
position('blood.8',28,{tab:3,pair:1,readingNo:2},'这里问固摄，按脾统查。')
position('blood.9',47,{tab:0,job:4},'回到营气和津液的来源栏。')
position(repeat(jing,2),35,{tab:2,branch:0,nodeNo:0},'回看先天所禀的一端。')
position(repeat(jing,3),35,{tab:2,branch:0,nodeNo:2},'另核后天之精的来路。')
position(repeat(jing,6),28,{tab:3,pair:3,readingNo:0},'精血之间按经髓一说复核。')
position('jiao.10 R21.0',51,{tab:3,context:0},'先核肝胆部位的划分。')
position('jiao.11',51,{tab:3,context:1},'肝系病证另按分期问题查。')
position('jiao.12',51,{tab:2,passage:1,gate:2},'换到手少阳与枢的解释。')


position('lungs.1',29,{tab:1,object:0,direction:0},'定住呼吸，读向外的一支。')
position('lungs.2',29,{tab:1,object:1,direction:0},'定住精微和津液，读宣发。')
position('lungs.5 R39.1',29,{tab:1,object:0,direction:1},'读吸气的降与入，保持呼吸这个对象。')
position('lungs.6',29,{tab:1,object:1,direction:1},'同是肃降，这一行说精微与津液。')
position('lungs.7',29,{tab:1,object:2,direction:1},'清肃的对象与呼吸、水液分开。')
position('stomach.1',29,{tab:2,meaning:1},'只核胃气的方向义。')
position('stomach.3',29,{tab:2,meaning:3},'合称多种气的用法另在一格。')
explain('variants.0','此行列五脏。换成五味的异配，列与所问都变了。')
position('R08.2',44,{tab:1,medium:0,mountain:2},'这里问同一景物能引出哪些感受。')
position('R08.3',44,{tab:1,medium:0,mountain:3},'另看借形说明手的说法。')
compare('R09.0',44,{tab:0,material:0,question:0},'枝条的方向可重看。新问题只给一株，未给日出的对照。')
position('R10.2',31,{tab:2,choice:2},'检查过度这一例，重看燥湿的条件。')
compare('R11.2',46,{tab:1,mode:2},'本行谈肝如何助脾。中间这对改问脾和胃的方向。')
position('R12.0',27,{tab:0},'只带脏名这一项来读，其他条件另查。')
position('R24.0',51,{tab:0},'只核原图节点。图外的说明不能添成图内一处。')
position('R24.2',29,{tab:0,route:4,at:1},'回升一路停到肺。')
position('R25.0',39,{tab:4,waterMode:1},'回到壶口的观察，先不作比。')
position('R27.1',29,{tab:4,mode:1},'把同一方向的三项放成一组。')
position('R27.2',29,{tab:4,mode:2},'固定中央再分升降。')
position('R29.2',34,{tab:1,firstIssue:5},'志的两用并排，另查立志。')
position('R31.0',49,{tab:1,period:0},'只保留干这一列。')
position('R31.1',49,{tab:1,period:1},'只读支这条线索。')
position('R31.2',37,{tab:1,channel:10,shu:1,readRing:0},'在胆经对照栏核两种次序的首位，水名单列。')
position('R35.1',46,{tab:2,first:1},'按湿在前这一种起点重读。')
position('R36.0',51,{tab:2,passage:1,gate:2},'展开三项作用，从枢转另查。')
explain('Q22.1','本行合看多种助力。只给一对升降不足以一项项核完。')
position('Q25.1',48,{tab:0,breath:3},'在呼吸的摄纳一项查所指。')
position('Q26.5',51,{tab:1,candidate:0,job:0},'看间隙所作的比方，不作实体定位。')
position('substances.1',28,{tab:3,pair:1},'在气血栏看生、行与约束的区别。')
position('substances.2',28,{tab:3,pair:0},'从精气所指再分说两者。')
compare('substances.3',28,{tab:3,pair:2},'本行分津与液。另题换成津与血，不能替本行分类。')
position('waterRoles.0',48,{tab:1,route:3,at:4},'停在布散一路的肺节点。')
position('waterRoles.1',48,{tab:1,route:2,at:5},'停在分清一路的肾节点。')
position('methods.0',44,{tab:1,medium:0,mountain:0},'回到由山的形象取止的例子。')
position('methods.3',26,{tab:1},'在同一个肺字下对看两种归类。')
compare('methods.5',44,{tab:0,material:2},'改用另一种材料试推，原来的取舍还要回原例。')
compare('methods.6',53,{tab:2},'另查一份材料与问题是否相配，不直接回答同构。')

// Both the desk and the on-demand course supply their own row index.
const rivers=new WeakMap()
function fromRiver(table,id){
 if(!rivers.has(table)){
   const lookup=new Map()
   for(const [channel,row]of table.entries())for(const [shu,p]of row.points.entries()){
     lookup.set(p.code,{kind:'same',note:'外合按本经查。返回'+p.name+'时保留原来的'+p.role+'列。',
       target:{mode:7,version:37,selection:{tab:1,channel,shu,readRing:1}}})
   }
   rivers.set(table,lookup)
 }
 return rivers.get(table).get(id)
}
export function rowAddress(id,index,table){
 return (index===5&&table?fromRiver(table,id):undefined)??routes.get(id+'.'+index)
}
export function routeKind(id,index,version){
 if(id==='matrix'&&index===2&&version===135)return '换题对照'
 if(id==='Q08'&&index===0)return version===86?'回看水喻':'换题对照'
 if(id==='Q08'&&(index===1||index===2)&&version===133)return '换题对照'
 if(version===218)return '按问题找课'
 if(version===254)return '回放准备'
 if(version===219)return '辨认去向'
 return '从此行读'
}

// Only these copies have the same two ends, verb, note and evidence.
// Limit reuse to the lessons inspected with this row. New questions do
// not inherit it automatically. Navigation retains the original row.
const copies=new Map()
function repeatAt(keys,base,lessons){
 for(const k of keys)copies.set(k,{base,lessons})
}
const qiRows=(i,all=false)=>['qix4','qix5',...(all?['qix10','qix11','qix12','qix13']:[])].map(id=>id+'.'+i)
const jingRows=i=>['jingx3.'+i,'jingx4.'+i]
repeatAt(['waterJiao.3'],'water.9',[137])
repeatAt(['waterJiao.4'],'water.10',[137])
repeatAt(['waterJiao.1'],'water.18',[137])
repeatAt(['waterJiao.2'],'water.22',[137])
repeatAt(qiRows(0,true),'qi.0',[153,193])
repeatAt(qiRows(1,true),'qi.1',[153,193])
repeatAt(qiRows(3,true),'qi.3',[153,186,193,218])
repeatAt(qiRows(4,true),'qi.4',[153,193])
repeatAt(qiRows(6),'qi.6',[102,139])
repeatAt(qiRows(7),'qi.7',[102,139,153])
repeatAt(qiRows(8),'qi.8',[102,139])
repeatAt(qiRows(9),'qi.9',[102,139,193])
repeatAt(qiRows(10),'qi.10',[102,139,193])
repeatAt(qiRows(11),'qi.11',[102,139,193])
repeatAt(qiRows(12),'qi.12',[102,132,139,193])
repeatAt(qiRows(13),'qi.13',[69,102,132,139,193])
repeatAt(jingRows(0),'jing.0',[78])
repeatAt(jingRows(1),'jing.1',[78,107])
repeatAt(jingRows(4),'jing.4',[108])
repeatAt(jingRows(5),'jing.5',[85,107,108])
repeatAt(jingRows(7),'jing.7',[78,193])
repeatAt(jingRows(8),'jing.8',[78])
repeatAt(jingRows(9),'jing.9',[78,95,103,161])
repeatAt(jingRows(10),'jing.10',[78,95,103,193])
export function sameRow(id,index){
 return copies.get(id+'.'+index)
}
