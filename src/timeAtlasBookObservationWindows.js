import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,line,text} from './timeAtlasStudyKit.js'
import {tag,ledger,on} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const windows=['两期并读','只比平素','只看当次']
const shifts=['转暖','转凉','没记']
const skies=['见雨 · 18℃','未下雨 · 18℃','天气未记','见雨 · 缺温度']
const senses=['未问感受','自述偏暖','自述偏凉']
const starts=[0,6,12,18]
function bands({mask:m,window:w,today:t,weather:k},term){
 const pins=[]
 let svg=''
 for(const [i,label]of ['平素','当次','环境'].entries()){
   const y=43+i*77
   const tone=w===1&&i===1||w===2&&i===0?'#6f8f88':i===2?'#f4d28b':'#99e2d0'
   svg+=text(26,y,label,tone,13)+line(62,y,275,y,tone)
   if(!i){
     for(let j=0;j<2;j++){
       const yes=on(m,j)
       pins.push([110+j*147,y,'mask',m^(1<<j),(j?'乙期':'甲期')+(yes?' · 转暖':' · 缺记'),yes,112,tone])
     }
   }else{
     const now=i===1
     svg+=tag(110,y,now?'本次前后':term,tone,106)+tag(251,y,now?shifts[t]:skies[k],now&&t===1?'#ffb296':tone,131,13)
   }
 }
 return figure('虚构时间带。点甲期或乙期收起平素材料。淡色行在比较范围外。',238,svg,pins)
}
function problem(s,c){
 const {mask:m,window:w,today:t,weather:k,feel:f,season:z}=s
 const term=c.calendar.terms[starts[z]].name,was=m===3
 const compare=w===0?was&&t<2:w===1?was:false
 const answer=!compare?2:w===1||!t?0:1
 const both=k<2&&f!==0
 const tell=both?0:k<2||f?1:2
 return {focus:windows[w]+' · '+term,subject:'观察窗口和节令背景',
  controls:options(s,['window','取哪段比较',windows],['today','这次体感变化',shifts],['season','只换参照节气',starts.map(i=>c.calendar.terms[i].name),4],
    ['weather','现场记录',skies,2],['feel','另问当时感觉',senses]),
  diagram:done=>bands(s,term)+detail('虚构课堂记录。旧期和本次各自比较前后体感。点任一旧期收放记录。')+
    ledger([['比较范围',windows[w],w===2?'当次不能补平素。':'要谈两期平素，甲乙都须有记录。'],
     ['当时快照',skies[k]+' · '+senses[f],'与变化方向分开登记。'],done&&['时令',term,'背景变了，不能替仪表或本人重写记录。']]),
  questions:[decide('trend'+w+(w!==2?m:'')+(w!==1?t:''),'只按选择的范围，两条趋势怎么比？',answer,[
    ['同向','各自的前后变化方向相同。'],['反向','一边转暖，一边转凉。两条都有记录才能说相反。'],['不足以比','先确认两边都有材料，并且属于所选时间窗。']]),
   decide('snapshot'+k+f,'只看当时快照，气温数值和自述感受给了几项？',tell,[
    ['两项都有','仪表记录与个人说法分开保存。'],['只记一项',k<2?'有数值，感觉没有问到。':'感受已记，但气温数值未给。'],['两项都缺','雨的有无和节令都不能补温度或体感。']],1)],
  before:'长期倾向和眼前变化分开记录。这里仅用两条旧期材料练习比较，不能据它判体质。',
  instruction:'保持气温和自述，只换节气。再收起乙期，比较第一问与第二问分别发生什么变化。',
  after:'传统医理会比较平素倾向和当次变化。相同读数仍要看对象和提问，不能据方向给人评分或预测。',
  sources:['PBRRJAU74','PBRRG9398','PBRLH3U4J','PBRSDZZLF','PBR6PMN9V','PBRRQVZHK',...(k===2?['PBREGZT58']:[])],
  witnesses:['R15.1 当次','R15.2 平素','R07.0 仪表','R07.1 体感','R07.2 季段',...(k===2?['Q14.1 推断条件']:[])],
  links:[reading('平素的独立次数',200,{window:w===2?1:0,prior:Number(was)}),reading('天气有无另记',201,{solar:starts[z],weather:[1,2,0,1][k]})],
  quiz:['时令换了，原来的气温记录应怎样改？',['照原登记','随之升高','按自述填写'],0,'环境背景与实测结果分别记录。']}
}
export const observationWindows=caseLesson(237,{window:0,mask:3,today:0,season:0,weather:0,feel:0},problem,
 s=>({today:(s.today+1)%3,season:(s.season+1)%4,feel:(s.feel+1)%3,mask:s.mask^1}),
 '经络与辨察',['以平素和当次相参的方法读虚构资料。','偏暖与转暖分别是当时描述和前后变化。','只比较时间范围明确、同一种性质的记录。','未记、反向和未纳入本问分开。'])
