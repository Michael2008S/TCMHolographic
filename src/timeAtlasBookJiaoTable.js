import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {compare,pick} from './timeAtlasStudyKit.js'
import {on,ledger,sources} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const grid=[['上焦','膈上','宣散濡养','如雾',['PBRKAK987','BRUZ5J83']],['中焦','膈与脐间','腐熟转输','如沤',['PBRXRXDEF','BRHVZB87']],['下焦','脐下','将浊排出','如渎',['PBRXYWBK9','BRVZUYFS']]]
const areas=['举心肺与头面为例。','从位置看脾胃和肝胆。','举肾和膀胱为例。']
const models=['空间说','假设有形','暂不谈形']
const meanings=[['位置范围','以膈或脐划分，问的是哪里。'],['过程作用','要看怎样布达、转化或排出。'],['比拟形象','借一种常见景象说明特点，并未确定形态。']]
function cells(r,k){
 return grid.map(([name,...values],i)=>'<div class="studyGroup" role="group" aria-label="'+name+'"><small>'+name+
  '</small><div class="studyRow">'+values.slice(0,3).map((v,j)=>pick('cell',3*i+j,v,i===r&&j===k,' aria-label="'+name+' · '+v+'"')).join('')+'</div></div>').join('')
}
function problem(s){
 const {region:r,column:k,model:p,mask:m,aspect:a}=s
 const word=grid[r][k+1],gas=on(m,0),water=on(m,1)
 const frame=['暂用空间解释容纳与通行。','假定有一具体形态，尚需逐项说明它的作用。','暂搁形态，仍能检查题面列出的职分。'][p]
 const whole=[['元气',gas?'问怎样到达各处。':'缺通达的说明。',null,gas],['水液',water?'问通行与气化的关系。':'缺水液的说明。',null,water]]
 const pair=p===0?sources('取象和解释各查一端',a,['空间提示','气液变化'],'aspect')+
   compare('所取的象',on(a,0)?'借中间留空来谈空间。':'未给取象。','所作解释',on(a,1)?'从气液的变化谈作用。':'未给解释。'):''
 return {focus:grid[r][0]+' · '+word,subject:'分区与合读的三焦',
  controls:options(s,['region','选一行',['上焦','中焦','下焦']],['column','取本行哪一签',['左签','中签','右签']],['model','另换形态解释',models]),
  diagram:done=>detail('点选一格。固定一列换行，比一比三个区域怎样表述。')+cells(r,k)+
   ledger([['所取',word,areas[r]]])+sources('合读 · 全局职分',m,['通行元气','运行水液'])+
   ledger(whole)+detail(frame)+pair+(done&&p===1?detail('若还要说明少阳怎样为枢，须另核气与水的转变。一个形态名称不能回答这些问题。'):''),
  questions:[decide('cell'+r+k,'只看“'+word+'”一签，回答什么？',k,meanings,r),
   decide('whole'+m,'按当前全局层，哪一项还有说明？',m===3?0:m?1:2,[
    ['两项各有','元气和水液分别有说明，是否足以确定形态要另外问。'],['只留一项',gas?'只给通行元气。说到雾也补不上整项水液职分。':'当前只能核水液，不能替元气补证。'],['两项都缺','形态和分区材料不能补全局职分。']],1)],
  before:'上中下可按部位和作用分读，合起来还可以问气化。比拟用来帮助理解其中一面。',
  instruction:'从部位换到过程，再把形态解释收起。看看原来两种职分各剩什么。',after:'雾、沤和渎描绘不同特点。用空间解释作用还需要单独的联系依据。课堂不据此确定人体结构。',
  sources:[['PBRBVQU2N','BRBXEHEX'],...grid.map(row=>row[4]),gas&&'PBR8Y5K6X',water&&['PBR363HML','BRABULSW'],['PBR8HKKHS','BRTDFSXX'],
   p!==2&&['PBREJFLJ7','BRMHU29W'],p!==2&&['PBRYTD5AY','BRMHU29W'],p===1&&['PBREJFLJ7','BRK2AX9V'],p===0&&on(a,0)&&['PBRGMLFRM','BRDLL36J'],p===0&&on(a,1)&&['PBRGMLFRM','BR6P6TN6']].filter(Boolean),
  witnesses:['jiao.0 功用','jiao.5 分合','jiao.'+(6+r)+' 本行',k===2&&'jiao.9 三喻并看',gas&&'jiao.1 元气',water&&'jiao.2 水液',
    p===0&&'jiao.4 空间与作用',p===1&&'R36.0 枢转另读',p===1&&'R36.2 换说法'].filter(Boolean),
  links:[reading('逐一看动作',99,{region:r,places:1}),reading('比较各说',51,{tab:1,job:m===2?1:0})],
  quiz:['有一则关于雾的比方，能否据它决定三焦的具体形态？',['能','不能','只能定上焦'],1,'比方取一种相似处，还缺确定形态的依据。']}
}
export const jiaoTable=caseLesson(232,{region:0,column:0,model:0,mask:3,aspect:3},problem,
 s=>({region:(s.region+1)%3,column:(s.column+2)%3,model:(s.model+1)%3,mask:(s.mask+3)%4}),
 '脏腑协作与形神',['按传统三焦理论分层，列出解释的假设。','每行可读三层，合读另给两类材料。','同一个三焦名称可指一片区域，也可以提出作用问题。','一种模型暂不采用时，仍保留已给出的职分说明。'],
 (s,key,n)=>key==='cell'?{region:Math.floor(n/3),column:n%3}:undefined)
