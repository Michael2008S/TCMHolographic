import {body,row,figure,path,line,text,compare} from './timeAtlasStudyKit.js'
import {reading,blue,mint,gold,ink} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const jobs=['运 · 转输','化 · 生成']
const lenses=[
 ['土地',['土有隙可渗','通行条件','从空隙可通借说转输。'],['土中有生长','化生之意','这里借土地生长万物说明生成。']],
 ['时序',['四时轮转','周转之意','借依次轮换的一面说明运。']],
 ['交会',['居中连上下','升降之枢','两头往来，读中间怎样衔接。']],
 ['形态',null,['形态的联想','另作比方','形态联想也是一种解释，未建立结构与职分的同一关系。']]
]
function premise(job,angle,form){
 const line=lenses[angle],choice=line[job+1]
 const missing=angle===3&&!form
 if(!choice||missing){
   return ask('本张能为所问提供什么？',job+angle,['本格缺据',missing?'形态卡已拿走。':'当前只列了另一项职分的解释。'],
     ['足证同一','比喻不能证明概念和器官相等。'],['同时解释两项','不能把运和化合在一起就共用同一条理由。'])
 }
 return ask('从这里主要借了哪一点？',job+angle,[choice[1],choice[2]],
   angle===0?['升降之枢','还没有给出上下两端的关系。']:['通行条件','题内没有采用土隙的特点。'],
   ['足证同一','能作解释不等于能证明两个对象相同。'])
}
function limit(k,form){
 if(!k)return ask('脾胰关联说放在哪一栏？',form,
   form?['形态假说','这是另作的关联解释，仍需独立的形态与功能依据。']:['已撤下','本题没有保留这条旁说。'],
   form?['已撤下','形态这张卡还在。']:['形态假说','它已经撤下，不按记忆补回。'],
   ['固定等号','传统脾的职分不能凭形态直接指定为某个解剖器官。'])
 return ask('能把燥湿例子推广到所有情形吗？',k,
   k===1?['限于个案','单个例子只能按它所给的条件理解。']:['须加限制','给出的过燥反例提醒我们还要限定程度。'],
   ['一律照推','没有给出这种适用范围。'],['按器官命名','这是条件问题，和形态命名分开。'])
}
function problem({job:j,angle:a,form:f,example:e}){
 const shown=a!==3||f
 const words=lenses[a],used=words[j+1]||words[1]||words[2]
 const rows=['F06.0 运与化']
 if(j||a===3)rows.push('F06.1 化的两种解释')
 if(!j&&a<2)rows.push('F06.2 转动与灌溉')
 if(a===2)rows.push('F06.3 中间的枢纽','Q13.0 脾胃相对')
 if(e)rows.push(e===1?'Q22.0 先后条件':'R35.2 偏向与过度')
 const extra=['脾与胰的关联只作历史形态说。','课堂只列一次燥湿相配的例子。','另有一例提出过燥，原来的程度改变。']
 return {focus:'脾 · '+jobs[j],subject:'运化',questions:[premise(j,a,f),limit(e,f)],scene:body(2),
   controls:row('固定职分','job',jobs,j,2)+row('形态旁说','form',['撤掉','保留'],f,2)+row('第二问','example',['脾与胰','一则个案','加反例'],e),
   diagram:done=>{
     const pins=[],ok=!!words[j+1]&&shown
     let art=tag(160,25,jobs[j],gold,118)
     for(const [i,[label]]of lenses.entries()){
       const x=41+79*i,visible=i!==3||f
       if(visible&&i===a&&(!done||ok))art+=line(160,42,x,88,gold,2,done?'':'stroke-dasharray="4 4"')
       pins.push([x,96,'angle',i,visible?label:'形已撤',i===a,71,visible?mint:blue])
     }
     if(a===2)art+=path('M129 134 L123 128 L117 134 M123 128 L123 173 M117 167 L123 173 L129 167',mint,2)+text(178,130,'上端',blue,13)+text(178,152,'中间交会',mint,13)+text(178,174,'下端',blue,13)
     else art+=text(160,146,shown?used[0]:'没有保留这张卡',shown?mint:ink)
     return figure('固定'+jobs[j]+'。当前'+(shown?used[0]:'已撤下形态说'),186,art,pins)+
       compare('另列 · 形态',f?extra[0]:'不采用这条旁说。','核查范围',e?extra[e]:'比较关联假说和固定等号。')
   },
   before:'点图中的四张卡，核对后只留下能够解释当前职分的线。切换第二问不改左侧的取义。',
   instruction:'运偏重转输，化偏重生成。图中借土地的通隙或长养、时序轮转和中间交会来说明不同侧面。',
   after:'保留运化的传统功能名。人体只指向现有脾位，不借形态说添加结构。燥湿例不作为日常建议。',
   witnesses:rows,sources:[a===2?['PBRC52UAS','BRZTP44B']:a===1?'PBRC52UAS':['PBRC52UAS','BREGR9SK'],...(f?[['PBRBNNH5R','BR7NWJU2'],['PBRBNNH5R','BR3J8RJR']]:[]),...(e?[e===1?['PBRB5PS58','BRGAS4CB']:['PBRB5PS58','BR9YP3YP']]:[])],
   links:[reading('以同一职分读散精',68,{tab:0,verb:1-j}),reading('纳运与燥润',97,{tab:1,ask:e?2:1}),reading('回看脾的职分',13,{organ:2,part:0,role:0})],
   quiz:['撤去形态旁说，土地的解释会一起消失吗？',['各自核对','一同删除','改画胰位'],0,'土地与形态是两条不同的取象来路。']}
}
export const earthReadings=evidenceLesson(159,{job:0,angle:0,form:1,example:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.job=1-s.job;s.angle=(s.angle+1)%4;s.example=(s.example+1)%3;return}
 if(k==='job'||k==='angle'){s[k]=n;return 'first'}
 if(k==='example'){s.example=n;return 'second'}
 if(k==='form'){
   s.form=n
   if(s.angle!==3)return s.example?false:'second'
   return s.example?'first':undefined
 }
 return false
},'脏腑合看',[
 '运与化沿用传统职分，形态讨论保留假说身份。',
 '形态、时序与方位提供不同角度的比方。',
 '先固定职分，再看这一特点与所问是否有关。',
 '缺少共同点便撤线，单一举例不推出通则。'
])
