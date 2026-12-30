import {options,caseLesson} from './timeAtlasSeminarCase.js'
import {pulseGrid,arms,positions,levels} from './timeAtlasBookPulse.js'
import {tongueZones} from './timeAtlasBookRegions.js'
import {figure,text,compare} from './timeAtlasStudyKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'

const slip=[['偏细','偏宽','较缓','较快'],['形 · 甲样','形 · 乙样','色 · 浅色块','苔 · 点状块']]
const fields=[['宽窄','宽窄','快慢','快慢'],['形','形','色','苔']]
function wrist(i){
 const arm=1+Math.floor(i/9),place=1+i%3,level=1+Math.floor(i%9/3)
 return {arm,place,level,name:arms[arm]+positions[place]}
}
function board(s){
 const {panel:p,mark:k}=s,key=(k?'b':'a')+(p?'T':'W')
 const value=s[key],dots=[]
 let svg=''
 const n=p?4:18
 for(let i=0;i<n;i++){
   const code=(s[p?'aT':'aW']===i?'甲':'')+(s.omit!==2&&!(s.omit===1&&!p)&&s[p?'bT':'bW']===i?'乙':'')
   const row=p?0:Math.floor(i%9/3),col=p?i:i%3+(i>=9?3:0)
   const label=p?tongueZones[i]:wrist(i).name
   const x=p?40+col*80:53+col*47+(i>=9?5:0),y=p?29:59+row*56
   const tint=p?['#d3bfa9','#f1b6aa','#d298a8','#dfb3bd'][i]:i>=9?'#efcf94':'#8bd7cd'
   if(!p&&!row)svg+=text(x,20,label,tint,12)
   if(!p&&!col)svg+=text(12,y,levels[row+1],tint,13)
   dots.push([x,y,key,i,p?label:code||'·',i===value&&!(k&&s.omit),p?71:42,tint,(k?'给乙定位 · ':'给甲定位 · ')+address(p,i,false)+(code?' · 已有'+code:'')])
   if(p)svg+=text(x,71,code||'—',tint,13)
 }
 return figure((p?'舌面四区的抽象色签':'双腕十八格，左右按本人方向')+'。点格修改'+(k?'乙':'甲')+'卡的位置。',p?94:204,svg,dots)
}
const address=(p,i,miss)=>p?tongueZones[i]:wrist(i).name+' · '+(miss?'层次未记':levels[wrist(i).level]+'层')
function problem(s){
 const {panel:p,mark:k,omit:o,origin:h,stamp:t,a,b}=s
 const x=p?s.aT:s.aW,y=p?s.bT:s.bW
 const missing=o===2,layer=o===1
 const wrongPlace=p?x!==y:wrist(x).name!==wrist(y).name
 const mismatch=(!p&&!layer&&x!==y)||(!(p&&layer)&&fields[p][a]!==fields[p][b])
 const fit=missing?1:wrongPlace||mismatch?2:layer?1:0
 const period=missing||h===2?2:h===1||t===1?1:t===2?2:0
 const reason=missing?'乙卡已收起。':layer?'乙的'+(p?'观察项目':'层次')+'待补。':'两张底卡都已给出。'
 const aside=wrist(s.lookup)
 // Only the compared fields belong to the judgment. A change in an
 // omitted field, or in the wording of the same observation, is cosmetic.
 const compared=[p,o,x,fields[p][a],missing?'-':address(p,y,layer),missing||p&&layer?'-':fields[p][b]].join('/')
 const clock=missing?'no-second':h?'source'+h:'stamp'+t
 const base=['早间','同一时点','时点未记']
 const where=missing?'未给记录':address(p,y,layer)+' · '+(p&&layer?'项目待记':slip[p][b])
 const note=missing?'乙卡收起':h===1?'乙转记甲的早间观察':h===2?'乙的来路未记':t===0?'乙另记晚间所见':'乙 · '+base[t]
 return {focus:(p?'舌面':'腕格')+' · 给'+(k?'乙':'甲')+'定位',subject:'观察条件能否对上',
  controls:options(s,['panel','换一套底卡',['双腕','舌面']],['a','甲卡描述',slip[p],2],['b','乙卡描述',slip[p],2],
   ['mark','点图改哪一张',['给甲定位','给乙定位']],['omit','给乙的资料',['完整',p?'漏项目':'漏层次','收起乙']],
   ['stamp','另察时，乙的观察时间',['另在晚间','同一时点','未记时点']],['origin','乙卡来路',['另察','转记','未记来路']],
   ...(!p?[['peek','原来的查阅格',['合起','单独查阅']]]:[])),
  diagram:done=>board(s)+detail('横向比较所问的格。漏填时保留已知部位，点图只移动定位，仍要另补漏项。')+
    compare('甲 · 早间',address(p,x,false)+' · '+slip[p][a],note,where)+ledger([['核对条件',reason,done?'部位和来路要分别核对。':'先对格，再核时间。']])+
    (!p&&s.peek?options(s,['lookup','另查腕格，不改底卡',Array.from({length:18},(_,n)=>wrist(n).name+levels[wrist(n).level]),3])+pulseGrid(aside.place,aside.level):''),
  questions:[decide('align'+compared,'只查位置与观察项目，能否放在同格？',fit,[
    ['同位同项','描述可有差别，所问的位置和项目相同。'],['还有缺记',reason],['分开保留','至少有一处明确不一致，不能把它改写成同格。']]),
   decide('time'+clock,'另核来路，能认出两个独立时点吗？',period,[
    ['两个时点','甲乙分别记录了早晚的观察。'],['同一时点','同一次观察的转记与另一次的记录要分开。'],['保留甲待补','乙的独立时点尚不能核实，甲仍在。']],1)],
  before:'纸面练习只用虚构记录。舌面色块标位置，腕格标条件，都不借用个人资料。',
  instruction:'固定同一部位，先撤乙的层次，再补回并点另一层。对比哪一问需要重作。',
  after:'位置相同不保证描述相同。色、形和苔分别记录，不据此推断个人或脏腑。',
  sources:['PBRCXUXAP',...(p?['PBRGUB6US','PBR8EP3WC']:['PBRSG6DMH','PBRF9AKHZ'])],
  witnesses:['Q11.0 材料类型','Q11.5 合参',p?'stomach.5 舌苔另读':'Q11.4 切诊用词'],
  links:[p?reading('核舌面分区',30,{tab:1,tongueZone:x,plane:1}):reading('保留查阅格',199,{arm:aside.arm,place:aside.place,level:aside.level})],
  quiz:['删去第二次观察的时间，第一次会消失吗？',['一并清空','只留时令','保留已知记录'],2,'缺少的是第二个独立时点。']}
}
export const observationCells=caseLesson(239,{panel:0,a:0,b:1,mark:1,aW:4,bW:4,aT:1,bT:1,omit:0,stamp:0,origin:0,peek:0,lookup:4},problem,
 s=>({panel:1-s.panel,omit:(s.omit+1)%3,stamp:(s.stamp+1)%3,mark:1}),
 '经络与辨察',['以手里的抽象卡片练习核对记录。','两卡分别载明观察条件、时点和来路。','同格需要位置、层次和所问项目同时匹配。','只有缺记才补查，确定不同就各自保留。'])
