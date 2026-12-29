import {row,pick,group,figure,text,line,circle,compare,body} from './timeAtlasStudyKit.js'
import {workshop,original,reading,evidence,gold,mint,rose,ink} from './timeAtlasSeminarKit.js'

const questions=['推动','贮调','约束','肺助','来源']
const bids=['BRPAV24E BRBBZWVC BRHL3YJG','BR2RF4RE BRWCYHBQ BRPNSE4P','BRV6V5WH BRCNUDL2','BRAHHGNB BRNFJRGT','BR29Y69F BRREBG3J BR8FUJH2']
const rows=[['F04',0],['F02',0],['F07',0],['F12',0],['blood',9]]
const clues=['心气推动','藏与调','统摄于脉','百脉会聚','水谷精微']
const visible=(s,i)=>!!(s.mask&(1<<i))
const offered=s=>questions.filter((_,i)=>visible(s,i)).join('、')||'五项均未记'
const criteria=['心阳推动有力','血量充足','脉有弹性且通畅']
function items(s,c){
 const {job:i,lung,mask,position}=s
 const [label,role,note,ask,organ,index]=c.blood[i],present=visible(s,i),isSpleen=i===2||i===4
 const [id,j]=rows[i]
 const keys=questions.map((t,n)=>pick('remove',n,(visible(s,n)?'撤':'补')+t,visible(s,n))).join('')
 const other=isSpleen?row('脾 · 另问一个动词','spleen',['生','统'],i===2?1:0,2):i===3?
   row('肺 · 两种提问','lung',['“朝”字怎么读','怎样谈助行'],lung,2):''
 const explain=i===3?(lung?'功能上，作者从呼吸联系到宗气贯心脉，由此谈助心行血。':'本段“朝”取上奉、会聚义。会聚是关系的说明，助行则要换到功能提问。'):
   i===1?'作者还提防止出血与涵养肝气。贮调、约束与生成应按讲解各自定位。':note
 return {title:label+' · '+(present?questions[i]:'待补材料'),controls:other+group('分别撤回 · 再点补回',keys)+
   group('对照',pick('position',1-position,position?'只看分工':'另看位置',!!position)+pick('restore',0,'恢复五项')+(i===0?pick('heart',0,'核对三条件'):'')),
  plot:c.flow(i,mask)+compare('这次问 · '+ask,present?clues[i]:'材料暂缺，结论保留。','仍有材料',offered(s))+
    (present?evidence(c.bookLessons.get(id),j):''),
  scene:position?body(organ):undefined,
  caption:'沿用气血协作五分工图。先点一个动词。线段代表可读的依据，撤下后不自动串成血管回路。',
  bodyText:present?explain:'暂不使用“'+questions[i]+'”的依据。其余各项只说明自己那一问。可补回，或从图中换一项查证。',
  contrast:'同一个脏可以有两个动词。形体、血管颜色和心搏都不能代替书里的论述。',bids:bids[i],refs:'图上缺记时可查课程材料',
  teachers:[original(id,j),i<=2?original('bloodRoles',i):i===3?original('blood',3):original('F07',2)],
  links:[reading('气血协作 · 回到同一项',14,{tab:2,job:i}),reading('本脏主职',13,{organ,role:index}),i===4&&reading('营与津液',28,{tab:3,pair:2})],
  quiz:i===3?['“朝”在这里先问什么？',['早晨','上奉会聚'],1,'先读字义。宗气助行、作用与形体参照分开核对。']:
   isSpleen?['问“从何而来”时，脾的哪一项更直接？',['统摄','运化'],1,'生成要查水谷精微，统摄说明约束。']:
   ['撤去心的推动，能否保留有材料的藏血说明？',['能','一并撤去'],0,'按各自依据决定，并未把它们串成一个循环。']}
}
function heart(s,c){
 const flags=[visible(s,0),s.full,s.open],ok=flags.every(Boolean)
 const absent=criteria.filter((_,i)=>!flags[i])
 const pins=criteria.map((t,i)=>[78,31+61*i,'condition',i,t,!!flags[i],143])
 return {title:'心主血脉 · '+(ok?'三项有据':'还差 '+absent.length+' 项'),
  controls:group('保留协作图的推动状态',pick('restore',1,'补齐三项')+pick('heart',1,'回五分工')),
  plot:figure('点三项条件可分别撤回。三条线完整才合看',186,
   flags.map((on,i)=>on?line(151,31+61*i,245,92,mint,2,'class="studyTrace"'):'').join('')+
    circle(249,92,49,ok?gold:ink)+text(249,92,ok?'同读三项':'不足',ok?gold:rose,16),pins)+
   compare('目前缺记',absent.join('、')||'三项均已列出','五分工仍见',offered(s)),
  caption:'三项从同一段分读。点第一项，五分工图的推动线同步增减。',
  bodyText:ok?'动力、所行之血、所循之脉三方面材料均在，可以完整复述原段列出的条件。':
    '尚缺'+absent.join('、')+'的材料。其余项不能代填。缺少某条记录也不能推定该条件实际不存在。',
  contrast:'练习只判断书面材料能否支持这句话，不评价真实心脏功能。',bids:'BRBBZWVC BRUHQEAV BRMRK7D7 BRJ9RUB6 BRZEFZJA BRHL3YJG',
  teachers:[original('F04',3),original('bloodRoles',0)],
  links:[reading('查心主血脉',13,{organ:1,role:0}),reading('另读气与血',14,{tab:2,direction:1})],
  quiz:['当前记录能复述三个条件吗？',['能','不能'],ok?0:1,ok?'三项都可查。':'还缺'+absent.join('、')+'。只给推动，不能说明三项齐全。']}
}
export const bloodJobs=workshop(47,{job:0,mask:31,full:1,open:1,lung:0,position:0},
 'PBR2RF4RE PBRBBZWVC PBRHL3YJG PBRE6DEZP PBRZHRV9S',[['五项分工',items],['心的三条件',heart]],(s,k,n)=>{
   if(k==='remove')s.mask^=1<<n
   else if(k==='condition'){
     if(!n)s.mask^=1
     else if(n===1)s.full=1-s.full
     else s.open=1-s.open
   }else if(k==='spleen')s.job=n?2:4
   else if(k==='heart'){s.job=0;s.tab=1-n}
   else if(k==='restore'){
     if(n){s.mask|=1;s.full=s.open=1}
     else s.mask=31
   }else s[k]=n
 })
