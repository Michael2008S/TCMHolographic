import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {reading} from './timeAtlasSeminarKit.js'
import {lineOfWork} from './timeAtlasBookBloodVerbs.js'
import {figure,body,pick} from './timeAtlasStudyKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {on,ledger} from './timeAtlasSeminarInquiry.js'

const lanes=['生成','推动','约束','濡养']
const records=['PARHQKZBV','PARP6MWLH',['PBR5EKXYP','BRJKEQ3P'],'PBRBBZWVC',['X04','BR2NN8BU'],['X03','BRV6V5WH'],['PARAA4UVS','ARLHPN3W'],'PARAA4UVS']
const rows=[
 [0,0,'气','参与化生','血','blood.5'],[0,1,'津与营气','合看','成血','fluids.2'],
 [0,2,'心阳','相助','脾化血','blood.11'],[0,1,'营气与津液','合看','成血','blood.9'],
 [1,3,'心','推动','血行','blood.0'],[1,4,'肺','助心','血行','blood.3'],
 [2,5,'脾','统摄','脉中之血','blood.2'],[2,5,'脾气','约束','血','blood.8'],
 [3,0,'血','濡养','气','blood.6'],[3,6,'液','侧重','濡养','fluids.1'],[3,7,'津','侧重','滋润','fluids.0']
].map(([lane,ref,from,verb,to,key],i)=>({lane,ref,from,verb,to,key,i}))
const starts=[0,4,6,8]
const amounts=[['一份','两行可以据同一处改写，计数时只算一份。'],['不止一份','把图里的同一编号合并后，仍有数份独立说明。'],['仍缺材料','这层没有给出可用说明。先挂起，不能据此断定职分不存在。']]
const changes=[['此行独用','只动这一行，同层其余说明有自己的来路。'],['同层共用','这两行在本题复用同一份说明，不能只撤其中的一行。'],['跨层共用','气与血互相为用的记录在两种提问里各取一向。']]
const label=i=>'甲乙丙丁戊己庚辛'[i]
function problem(s){
 const {lane:j,index:i,mask:m}=s,r=rows[i]
 const strip=rows.filter(t=>t.lane===j),other=rows.filter(t=>t.ref===r.ref&&t!==r)
 const defined=t=>on(m,t.ref)
 const active=strip.filter(defined),visible=[...new Set(active.map(t=>t.ref))]
 const count=visible.length,shared=!other.length?0:other[0].lane===j?1:2
 const choices=strip.map(t=>pick('index',t.i,label(t.ref)+' · '+t.from,t===r)).join('')
 const related=other.map(t=>pick('trace',t.i,'追到'+lanes[t.lane]+' · '+t.from)).join('')
 return {focus:lanes[j]+' · '+r.from,subject:'从结果反查来路',
  controls:options(s,['lane','从一种作用开始',lanes,2])+
    '<div class="studyGroup"><small>点一行反查所用的记录</small><div class="studyLinks">'+choices+'</div></div>',
  diagram:done=>figure(lanes[j]+'层。虚线处暂不连接。',strip.length*67+5,
    strip.map((t,k)=>lineOfWork(39+k*67,label(t.ref)+' · '+t.from,t.verb,t.to,defined(t))).join(''))+
    ledger([['所选',r.from+' → '+r.to,'记录'+label(r.ref)+(defined(r)?' · 已列':' · 待补'),defined(r)]])+
    '<div class="studyLinks">'+pick('mask',m^(1<<r.ref),(defined(r)?'撤去':'补回')+'记录'+label(r.ref),defined(r))+related+'</div>'+
    detail(done?'本层'+(count?'有 '+active.length+' 条关系，合并后有 '+count+' 份说明。':'缺材料，暂不计数。'):'同一个字标代表同一份记录。按当前层数来路，按所有层找共用。'),
  questions:[decide('total'+j+'-'+visible.join(''),'本层实线用了几份独立记录？',count?count===1?0:1:2,amounts,j),
    decide('reuse'+i,'这份记录收起或补回，影响到哪里？',shared,changes,j)],
  before:'按作用切换图层。记录用甲至辛标记，图中只画课堂关系，不表示流速。',
  instruction:'先在生成层收起甲，再看推动层。也可沿共用标记反查另一条关系。',
  after:'对读气血与津液时，作用、条件和材料来路分别核对。另问小肠主液，不能直接替代濡养的说明。',
  sources:['PAR6NKKN8',...visible.map(k=>records[k]),...(j===3?['PBR4PGSR7']:[])],
  witnesses:[...strip.map(t=>t.key+' '+t.from+'与'+t.to),...(j===3?['fluids.3 津液另问']:[])],
  links:[reading('血的各项分工',47,{job:[4,3,2,1][j]}),reading('气血动词对读',194,{panel:[2,0,0,3][j]})],
  scene:j===1?body(1,3):j===2?body(2):undefined,
  quiz:['同一记录在两栏各出现一次，多出几份独立材料？',['没有增加','增加一份','增加两份'],0,'不同用途可以写成两条连线，仍要回查同一来路。']}
}
export const bloodNetwork=caseLesson(228,{lane:0,index:0,mask:255},problem,
 s=>{const lane=(s.lane+1)%4;return {lane,index:starts[lane],mask:s.mask^1}},'查读与基本关系',[
 '传统气血津液关系。','各层按当前实线计独立记录，课后另列比较材料及教师说明。',
 '只收起所选说明，同源的连线一同变虚。','缺材料时留空，不能推断实际流量或强弱。'
],(s,k,n)=>k==='lane'?{lane:n,index:starts[n]}:k==='trace'?{lane:rows[n].lane,index:n}:undefined)
