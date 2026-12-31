import {figure,text,circle} from './timeAtlasStudyKit.js'
import {shared} from './timeAtlasBookWindImages.js'
import {filters,labels as limits} from './timeAtlasBookSummerAndHeat.js'
import {tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const panels=['风的变化','暑燥火','共同描述']
const sky=['没有记录','甲站见雨','甲站记无雨','乙站见雨','甲站预想有雨']
const plain=['未登记','甲站有雨','甲站无雨','地点不同','只是预想']
const why=['没填不代表没下。','只登记这次看到的天气。','明确的没有与没有记录要分开。','另一站不能替甲站登记。','即使说法相合，也不算看到过。']
const cards=['原处','换处','间歇','摆动','遗漏','未显']
const features=[...shared.map(x=>x[0]),'单说热','单说干燥']
const first=['甲处','甲处','甲处','向左倾','甲处','未见']
const last=['甲处','乙处','未见','向右倾','没记','未见']
function placement(k){
 return question('weather'+k,'只按这次观察，甲站的雨怎样记？',k+1,
   [plain[k],why[k]],...[1,2].map(j=>[plain[(k+j)%sky.length],why[(k+j)%sky.length]]))
}
function wind(i,r){
 const a=r?last[i]:first[i],b=r?first[i]:last[i]
 const values=['同处再见',r?'乙到甲':'甲到乙',r?'从未见到显':'从显到未见',r?'右转左':'左转右','有一格空','两次未见']
 const answer=values[i],time=i>=1&&i<=3
 const opposite=r?['','甲到乙','从显到未见','左转右']:['','乙到甲','从未见到显','右转左']
 const clues=['两次在相同位置。','只变位置，课堂借善行比较。','显和隐分别登记，是数变一例。','底座不动，讲标杆本身的动作。','缺了观察记录，不能填写当时的显隐。','两次都查过且都没有见到，不能算成两次漏记。']
 return {ask:question('wind'+i+(time?r:''),'按读签顺序能说什么？',i+Number(time&&r),
   [answer,clues[i]],[time?opposite[i]:i===4?'两次未见':'有一格空',
     time?'重新核对先读哪一张。':'要分别看未见、同处和没记。'],
   ['能定病因','这两格只说明题板上的变化。']),
   graphic:()=>figure('先读'+a+'，后读'+b,90,tag(57,45,a,mint,100)+tag(263,45,b,mint,100)+
     (i===4?text(160,46,'？',blue):arrow(112,45,208,45,gold))+text(160,17,'读签次序',blue,12)+text(160,80,'标杆比方 · 不测人体',mint,12))}
}
function compareWords(c,j,k){
 const bare=j===2&&k>=shared.length
 const ids=bare?[]:j===1?filters[k]:shared[k][1]
 const clue=j===1?(k?'伤津，'+limits[k]:limits[k]):features[k]
 const label=a=>a.map(i=>c.evils[i][0]).join('、')
 const a=bare?'仍缺语境':label(ids)
 const rest=c.evils.map((_,i)=>i).filter(i=>!ids.includes(i))
 const distract=bare?['只定火','只定燥']:[label(rest),ids.length>1?label(ids.slice(0,1)):label([...ids,rest[0]])]
 return {ask:question('set'+j+k,'只核这张课内词表，哪组仍需保留？',j+k,
   [a,bare?'单个描述没有给出归类层次，不能反推病因。':'所列是当前描述相符的课堂候选。限定不同，留下的项会变。'],
   [distract[0],'请查给出的描述，不能靠天气作选择。'],
   [distract[1],'避免把共用的一项缩成一个名称，也不要补入未给的条件。']),
   graphic:done=>figure('描述片 · '+clue,110,text(160,21,clue,gold,14)+c.evils.map(([word],i)=>{
     const x=30+52*i,color=done&&!bare&&ids.includes(i)?gold:mint
     return circle(x,62,20,color,'#0c2729',done&&!bare&&ids.includes(i)?2.8:1.4)+text(x,62,word,color)+text(x,99,!done?'':bare?'待核':ids.includes(i)?'保留':'—',color,11)
   }).join(''))}
}
// 课堂年和节气固定。按课堂日历分别缓存，不读取机器日期。
const calendars=new WeakMap()
function slots(calendar){
 if(!calendars.has(calendar))calendars.set(calendar,Array.from({length:24},(_,i)=>{
   const {k,term}=calendar.atTerm(2026,i)
   return {step:k,name:term.name}
 }))
 return calendars.get(calendar)
}
function problem(s,c){
 const {panel:j,feature:i,pattern:k,reverse:r,weather:w,solar:m}=s
 const table=slots(c.calendar),term=table[m],step=term.step
 const slot=(m+1)%24,at=d=>(step*4+d+23)%24
 const names=Array.from({length:4},(_,d)=>table[at(d)].name)
 const lesson=j?compareWords(c,j,i):wind(k,r)
 const weatherRows=w===4?['Q14.3 推演条件','R28.2 查表另问']:w===0?['R28.0 常位','Q14.2 推算起点']:
   w===3?['R28.1 另核时地','R07.2 另看季节']:w===2?['R07.0 仪表另查']:['Q14.0 自然与人','R07.1 体感另核']
 const link=!j?reading('四时点对照',87,{tab:0,pattern:k<4?k:0}):j===1?
   reading('暑燥火的共同点',115,{tab:0,limit:i,weather:0}):i<5?
   reading('按共用词反查',87,{tab:2,feature:i,weather:0}):reading('用词还需语境',115,{tab:2,word:0,context:Number(i===5)})
 return {focus:term.name+' · '+panels[j],subject:'气候与课堂描述',
   controls:options({...s,phaseNo:step,part:slot%4},['phaseNo','时位 · 主气六步',['初','二','三','四','五','终'],3],
     ['part','只换时令，不改当次记录',names,4],['weather','假设同一次查天气',sky,2],['panel','描述片',panels],
     ...(j?[['feature','换一条描述',j===1?limits:features,2]]:[['pattern','两次观察',cards],['reverse','先读哪张',['原顺序','交换']]])),
   diagram:done=>ledger([['时位',term.name+' · '+c.climate[c.calendar.qBase[step]],'主气参照'],['所见',sky[w],'与下方题板分开',!!w]])+lesson.graphic(done),
   questions:[placement(w),lesson.ask],
   before:'三栏是不同的材料。这里只用固定教学年份的主气次序，天气另举课堂例子。',
   instruction:'先查甲站，分清没记录和记了没有。再核对题板先后或六类词表。只改节气，记录内容原样保留。',
   after:'时位与某次天气两问分开。谈风的位移、动作和显隐也各有所指，另查开泄或先导时不能只看这两格。',
   sources:['PBRN9VL8N','PBRSJM9MD','PBR48S869',...(j?['PBR6QQTAB',...(j===2&&i===5?['PARVH7JKU']:[])]:['PBR8E8K4M','PBREGZT58','PBRKB35SP'])],
   witnesses:[...weatherRows,...(j===1?['Q14.1 所用条件']:[])],
   links:[link,reading('同节气查主气',149,{year:2,solar:m,layer:0,sample:[0,1,2,3,6][w]}),
     reading('换一把尺',178,{year:2,solar:m,scale:1,edge:1})],
   quiz:['记录只写天气转热，能把六类名称中的一个写成病因吗？',['能','仍需过程证据','只看节气'],1,'这里的天气记录不含个人过程。']
 }
}
export const weatherAndSigns=caseLesson(201,{solar:7,weather:1,panel:0,pattern:1,reverse:0,feature:0},problem,
 s=>({panel:(s.panel+1)%3,pattern:s.panel===2?2:1,reverse:0,weather:(s.weather+1)%sky.length,feature:0}),'四诊辨机',[
 '六类用语与变化的比较仅作传统理论练习。','时位、观测和描述片分别核对。','改地点、改先后、增减一项，都要回到各自的材料。','缺少记录时不作否定，词表候选不作个人归因。'
],(s,k,n)=>{
 const i=(s.solar+1)%24
 if(k==='phaseNo')return {solar:(4*n+i%4+23)%24}
 if(k==='part')return {solar:(i-i%4+n+23)%24}
 if(k==='panel')return {panel:n,feature:0,reverse:0,pattern:1}
})
