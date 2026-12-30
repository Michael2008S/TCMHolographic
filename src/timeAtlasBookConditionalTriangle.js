import {figure,text,line} from './timeAtlasStudyKit.js'
import {sound} from './timeAtlasBookConditions.js'
import {tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const columns=[...'水木金土火']
const topics=['同列','附题设','只留甲','改问医理']
const settings=['水木火','金木火']
const extra=['仅给分类，不谈两项如何作用','另设甲可以带动乙，只在本题承认这个条件','乙签收起，甲签留在本栏','借分类提问，未附脏腑之间的作用记录']
const groups=['同列无向','另有方向','材料缺乙','医理待查']
const explain=['只能放进同一栏。不能由这一步推出甲使乙怎样。','方向来自另附的设定。抽走它，归组框还能保留。','先补比较项，不能自己从目录任选一项。','分类的比方到此为止，转到脏腑需要独立说明。']
const edges=['暂不接','用相生','用制约']
const first=[
 [
  ['足量润木',1,'给了水量适合与木可受养两项。'],
  ['洪水冲木',0,'水势压过了受者，不能继续用通常的滋养解释。'],
  ['木已腐朽',0,'同样的水，接受的一端条件不同。'],
  ['未附强弱',0,'只有两个名称，不能挑一个场景来填。']
 ],[
  ['木待修削',2,'题内另给锋利之金，能接触木，目标是修削。'],
  ['金沉水中',0,'介质把两者隔开，本例不能沿用修削的说明。'],
  ['金薄木强',0,'强弱悬殊，不能凭同属金就保留削木这一用。'],
  ['未说位置',0,'两者能否接触仍待核。']
 ]]
const fuel=[
 ['无续记',0,'其他边的记录不能延伸到这一边。'],
 ['另记助燃',1,'另一条材料说木可助火，才有这条边。'],
 ['木已湿透',0,'湿木不能直接沿用原先助火的条件。']
]
const side=[
 [
  ['未附关系',0,'水木、木火两项都不说明此处的水火关系。'],
  ['水盛火微',2,'本条单列水势足以制火，方向从水到火。'],
  ['只给水名',0,'只见水名，缺少强弱。'],
  ['水火相隔',0,'这条边没有给出接触条件。']
 ],[
  ['未说阶段',0,'没有交代工作进度，不能指认此刻仍需成器。'],
  ['火炼成器',2,'本题看成器这个目标，火对金的制约可以帮助成形。'],
  ['器已成形',0,'器物已经成形。撤去的是借火成器这一用，不能据此排除别的影响。'],
  ['隔水难及',0,'条件改变，火和金不能沿用原设定。']
 ]]
const entries=(m,l,f,p)=>[first[m][l],fuel[f],side[m][p]]
function grouping(i,k){
 const other=j=>[groups[j],'这需要另一种材料。核对有没有乙签，另给的方向是否针对本题。']
 return question('group'+i+k,'只看上面物象格，能保留什么？',i+k,[groups[k],explain[k]],other((k+1)%4),other((k+3)%4))
}
function relation(names,e,[label,result,why]){
 const opt=j=>[edges[j],j?'要有支持这个方向和目标的条件。':'题板已经给了适用的条件，仔细核对是哪一类关系。']
 return question(names[e]+label,'选中'+names[e]+'。按附签怎样接？',e+label.length+result,
   [edges[result],why],opt((result+1)%3),opt((result+2)%3))
}
function pair(k,i){
 const a=sound(0,i).name,b=sound(4,i).name,tone=k===2?ink:blue
 const box='<rect x="8" y="20" width="304" height="60" rx="9" stroke="'+tone+'" stroke-dasharray="5 3" fill="none"/>'
 return figure(columns[i]+'列，甲为'+a+(k===2?'，乙未列':'，乙为'+b)+'。'+extra[k],89,box+text(160,9,'物象格 · '+columns[i],blue,13)+tag(75,50,'甲 '+a,mint,116)+
   (k===2?text(245,50,'乙未列',blue):tag(245,50,'乙 '+b,mint,116))+(k===1?arrow(135,50,183,50,gold):''))+
    ledger([['附签',extra[k]]])
}
function board(model,names,all,e,done){
 const [a,b,c]=settings[model]
 const lines=[[86,55,138,120],[182,120,233,55],model?[217,30,102,30]:[102,30,217,30]]
 const points=[[55,88],[264,88],[160,14]]
 let art=''
 const notes=[]
 for(const [i,[x,y,X,Y]]of lines.entries()){
   const draw=done||i!==e,ok=all[i][1],tone=i===e?gold:mint
   art+=draw&&ok?arrow(x,y,X,Y,tone):line(x,y,X,Y,tone,1.5,'stroke-dasharray="4 5"')
   const visible=draw?edges[ok]:'待选'
   notes.push(names[i]+' · '+visible)
   art+=text(...points[i],visible,tone,12)
 }
 return figure('三条关系各看一张附签。当前为'+names[e]+'。'+notes.join('，')+'。',177,art+
   tag(60,30,a,mint,78)+tag(260,30,c,mint,78)+tag(160,143,b,mint,80))
}

function problem(s){
 const {col:i,probe:k,model:m,edge:e,limit:l,fuel:f,phase:p}=s
 const names=[m?'金木':'水木','木火',m?'火金':'水火'],all=entries(m,l,f,p)
 const titles=a=>a.map(x=>x[0])
 return {focus:columns[i]+'列 · '+names[e],subject:'先圈同类，再试连线',
   controls:options(s,['col','上方物象格',columns,5],['probe','另给什么',topics,2],
     ['model','下图换三项',settings],['edge','要核哪一边',names],
     ['limit','甲 · '+names[0],titles(first[m]),2],['fuel','乙 · 木火',titles(fuel)],['phase','丙 · '+names[2],titles(side[m]),2]),
   diagram:done=>pair(k,i)+board(m,names,all,e,done)+ledger(all.map(([title],j)=>[names[j],title,
     j===2&&m?'只问火能否用于成器':j===0&&m&&!l?'另有利刃可用':'各边分开给条件'])),
   questions:[grouping(i,k),relation(names,e,all[e])],
   before:'上题只问物象格。下图三边各有自己的设定，不是连续经历。虚线表示尚未接通，金色是待核的一边。',
   instruction:'先看能否归组或另有作用说明。再在下图选一边，核对这一边的条件。保留另外两签，试着替换一处。',
   after:'连线只在该签的条件下可用。制约也能有成全之意。某一条件不合，撤的是对应的一种用途。',
   witnesses:['R10.0 归属',...(k===1?['R10.1 相济另问']:k===2?['R40.2 缺项']:k===3?['R10.2 极端条件']:[]),
     ...(!m&&l<3?['R14.'+l+' 水木条件']:[]),...(f===2?['R14.3 湿木续问']:[])],
   sources:[['PAR93PZQC','ARL2AEAB'],'PAR9WA77T','PARN9GNDF','PARSTR8SP','PARQFLBFZ',...(k===3?['PARTNWSV9']:[]),
    ...(m?[['PARM4CA8R','ARRC3HKV'],['PARRY4E8B','ARCKXAZC'],...(l===1||p===3?[['PARKNQKS3','AR9HASA3']]:[]),...(l===2?['PARZY2Y54','PAR2JGYKY']:[])]:[['PARTNMUNQ','AR2JTX7U'],'PARJWQ568'])],
   links:[reading('回到两个物象格',175,{col:i,main:0,peer:4,mask:0}),
     m?reading('看金的阶段和位置',83,{tab:e===2?0:1,metal:p?p-1:0,water:Number(l===1)}):
       reading('换用水木火的另一组条件',83,{tab:2,chain:0,extra:l===3?0:l}),
     k===3?reading('另问脏腑作用',190,{ask:1,edge:3}):reading('同类和互补',123,{tab:0,caseNo:1})],
   quiz:['三项恰好围成一个圈，空着的那条边怎么办？',['照图闭合','另核该边条件','删掉其他两条'],1,'形状不增加关系材料。']
 }
}
export const conditionalTriangle=caseLesson(208,{col:0,probe:0,model:0,edge:0,limit:0,fuel:0,phase:0},problem,
 s=>({probe:(s.probe+1)%4,edge:(s.edge+1)%3,limit:(s.limit+1)%4}),'条件取象',[
 '五行关系按传统模型读，附签只服务题设。','物象按旧格归并，三角形的每一边另列材料。',
 '问作用要有具体对象、方向和适用条件。保留合适的另一例。','强弱、介质或阶段缺失时不替它补齐。分类不能替代医理判断。'
],(s,k,n)=>k==='model'?{model:n,phase:0,limit:0}:undefined)
