import {figure,compare,line,text} from './timeAtlasStudyKit.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {branches,usage,how,forms} from './timeAtlasBookQi.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const lens=['诸气来路','诸气职分','肾精气与卫外','内在气化','阴阳再分','称名范围']
const contexts=['医理分工','一处胃气用法','只留单字','另一种用字']
const shifts=['转化','升','降','出','入','未写明']
const reminders=[
 '先看语境。所谈的来源、分布和职分可分别成组。',
 '这里把谷气、元气等名称与胃气合看。换到来源分类仍要分开。',
 '只有一个气字，先把用词的语境留空。',
 '气和炁并见时，还须读上下文。不能靠字形多算一种气。'
]
const pair=i=>forms[i][0]+'化'+forms[i][1]

function classify({kind:i,lens:k,given,sense:r}){
 if(k<=1){
   const set=k?usage:how
   return question(k+'/'+i,branches[i]+'这次按'+(k?'职分':'来路')+'问，选哪一句？',i+2*k,
     [set[i],k?'在四气的功用一栏核对。':'看它以什么为本、又取资于什么。'],
     [(k?how:usage)[i],k?'这是在说来路。':'这一项说明功用。'],
     [set[i>=2?0:i+1],'留意元与宗所需的条件，营与卫可以有相同来路。'])
 }
 if(k===4)return question('axis','把肾精气另按阴阳特点分说，改了什么？',1,
   ['分类依据','同一份材料可以换一个观察角度。'],['新增两步','再分类不是前后生成。'],['必换来源','这次没有另给来源。'])
 if(k===5){
   const result=['先分用途','本段合称','多义待辨','先辨语境'][r]
   return question('context'+r,'按词义签，名称应如何处理？',r,
     [result,reminders[r]],[r===2?'一字一类':'全库合称','局部用法不自动推广到其他问题。'],['按字增一类','写法有别不必然多出一种气。'])
 }
 const role=k===2?'卫外':'体内气化'
 return question(k+'-'+given,'从现有两张签能读到'+role+'吗？',k+given,
   [given?'此项有据':'只知来路',given?'补签明说了'+role+'。另一种作用需另查。':'来源签没有讲到这项职分。'],
   [given?'只知来路':'凭来源可定',given?'再查单列的一张作用签。':'来路和职分是两问。'],
   ['两项都能','提到其中一面没有交代另一面。'])
}
function transition({form:i,endpoints:e,middle:j}){
 const [a,b]=forms[i]
 const step=e?'缺'+(e===1?'终':'起')+'点':j===5?'还缺关系':j?'只有方向':pair(i)
 const key=e?e+'/'+(e===1?a:b):i+'/'+j
 return question(key,'下图能否定下前后变化？',e||i+j,
   [step,e?'给出的那一端仍可读，另一端不得倒填。':j===5?'两端并列没有交代如何相连。':j?'这里只说'+shifts[j]+'，没有说发生何种转化。':'两端和转化说明都在，只核对这一次的理论分类。'],
   [e?'可补全两端':j?pair(i):'只有方向',e||j?'不能用题签预设的格子补缺少的证据。':'这里明说是转化。'],
   [e===1?'缺起点':e===2?'缺终点':'两端都缺','分别核对左边和右边是否有值。'])
}
function diagram({form:i,endpoints:e,middle:j}){
 const [a,b]=forms[i],left=e===2?'？':a,right=e===1?'？':b
 const join=!j&&!e?arrow(91,68,228,68,mint):line(92,68,228,68,ink,1.4,'stroke-dasharray="4 5"')
 const note=j>0&&j<5?'只写向'+['','上','下','外','内'][j]:'关系 · '+shifts[j]
 return figure('起点'+left+'，'+note+'，终点'+right,105,
   text(47,22,'起点',blue)+text(273,22,'终点',blue)+text(160,35,note,gold,13)+join+
   tag(47,68,left,mint,76)+tag(273,68,right,mint,76))
}
function problem(s){
 const {kind:i,lens:k,given,form,sense:r,middle}=s
 const who=k<=1?branches[i]:k===5?'用词':'肾中精气'
 const use=k===2?'参与卫外':'联系体内气化'
 const role=k<=1?'单查'+(k?'作用':'取得条件'):k===5?contexts[r]:k===4?'另按阴阳特性分说':given?use:'作用签收起'
 const reason=k===2||k===3?'来源签 · 先天所禀':'先读'+lens[k]
 const rowKey='qi.'+(9+i)+' '+branches[i]
 const proof=k<=1?[rowKey,k?'qi.2 职分分类':'substances.0 诸气分类',...(i===3&&k===1?['qi.13 元卫配合']:[])]:
   k===4?['jing.10 阴阳特性']:k===5?[]:['jing.2 先天之精','jing.7 卫外与内在气化']
 return {focus:who+' · '+lens[k],subject:'气的用法和变化',
   controls:options(s,['lens','先选所问',lens,2],...(k<=1?[['kind','按原课分组',branches,4]]:[]),
     ...(k===2||k===3?[['given','所问的一项作用',['收起','列出']]]:[]),
     ['form','换一份登记',forms.map((x,n)=>'第'+(n+1)+'份'),4],
     ['endpoints','保留哪一端',['两端','仅起点','仅终点']],['middle','中间怎样说',shifts],['sense','词义签',contexts,2]),
   diagram:done=>compare(reason,who, '本次所问',role)+diagram(s)+
     '<p class="studyWitness">读词提示 · '+reminders[r]+'</p>'+
     (done&&!s.endpoints&&!middle?compare('本例',pair(form),'另到旧课举例',forms[form][2]):''),
   questions:[classify(s),transition(s)],
   before:'上面核分类，下面核两端。形和气只作本题的类别，箭头不是测得的物质流。',
   instruction:'同样是气，可以问来源，也可以问作用。另一题要同时检查起点、终点和关系。只有方向时，先保留方向。',
   after:'肾中精气的两项作用须各看说明。字形与用词问题不增加类别。气机讨论运动，气化另查变化前后。',
   sources:['PARE8NQYP','PAR4LUKZL',...(middle&&middle!==5?['PAR5VN5UW']:['PARBTBG23']),
     ...(!k?['PAR6HCXGR','PARANS5LQ']:k===1?['PARPQVEN2','PARANS5LQ',...(i===3?['PBR3CHRM4']:[])]:k===4?['PBR24XT7S']:
       k===5?[['PAR4LUKZL','PBRZD6UJY','PAR49W9TV','PAR2SHJC6'][r]]:['PBRDYWZ3M',...(given&&k===2?['PBRVEZ4SD']:[])])],
   witnesses:[...proof,'qi.4 气化的两端',...(middle&&middle!==5?['qi.3 运动方向']:[]),
     ...(r===0?['qi.1 医理用词']:r===3?['qi.0 另看哲理']:[])],
   links:[reading('气化四格 · 看同一登记',28,{tab:1,form}),
     k<=1?reading('诸气对照',28,{tab:2,kind:i,ask:k?2:0}):k===5?reading('对读两个用字',153,{term:3,given:+(r!==2)}):
       reading('精气同一栏换问',78,{tab:0,axis:k===4?3:given?2:1}),
     r===1&&reading('胃气七义',71,{tab:0,meaning:3})],
   quiz:['一份记录只有向外，能否填写变化后的类别？',['能','终点另核','改成先天'],1,'方向不是类别，也不补写终点。']
 }
}
export const qiEndpoints=caseLesson(193,{kind:0,lens:0,given:1,form:0,endpoints:0,middle:0,sense:0},problem,
 s=>({form:(s.form+1)%4,lens:(s.lens+1)%lens.length,given:1,middle:0,endpoints:0}),'形神经脉',s=>[
 '上下分别是术语分类和传统变化形式，不能把几种组合连成个人经历。',reminders[s.sense],
 '分类取所问的那一栏，完成转化叙述要交代两个端点与关系。','撤下一个端点就保留另一端，撤去语境不从字形补义。'
],(s,k,n)=>k==='lens'?{lens:n,given:1}:undefined)
