import {row,figure,text,polar,circle,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const kind=i=>i%2?'四隅':'四正'
function octants({dir:i,centre:b,split:k},c){
 const y=c.yi
 const words=y.direction.map((a,j)=>{
  const [x,v]=polar(j+6,8,112,160,153)
  const t=i===j?gold:k&&j%2?blue:mint
  return text(x,v-16,a,t,13)+tag(x,v+12,y.later[j]+' · '+y.element[j],t,66)
 }).join('')
 return {title:y.direction[i]+y.later[i]+' · '+(b?'加中央注记':'外圈八方'),controls:row('后天方位 · 南在上','dir',y.direction,i,4)+
  row('方位着色','split',['合看','分正隅'],k,2)+row('中央注记','centre',['收起','展开'],b,2),
  plot:figure('南上东左，所选方位金色。外圈八处。',317,words+
    (b?circle(160,153,46,ink)+text(160,142,'土居中',gold,15)+text(160,170,'另说隐坤',mint,13):''))+
   compare('外圈八方',kind(i)+' · '+y.later[i]+'属'+y.element[i],'西南与中央',b?'坤仍在西南，中央另注':'只看外圈'),
  caption:'蓝色在分组时指四隅，所选项始终金色。',bodyText:b?'中土的旁注补充另一层说法，不占外圈的位置。':'逐个查方向、卦名和配行。',
  contrast:'这里的方向是读图所用，不能用住址判断体质。',bids:'ARJQMNJW ARK74HGZ ARD2AU38 ARH8Y5A8 ARKNNBX7',
  quiz:['外圈有多少个方位？',['四','八','九'],1,'中央注解不另算方向。'],
  links:[reading('本方位看八节',124,{dir:i}),reading('回到脾土方位',32,{tab:1,earth:0})]}
}
const choices=['照原位读','暂略艮位','借立春说']
function corner({sector:i,stance:j},c){
 const {element,later,direction}=c.yi
 const a=[0,1,2,3,4,5,6,7]
 const detail=['直接沿原配顺读，水后见土，不能说处处相生。','只为读出水到木的联系，把艮留在盘上，暂时略过。','借艮位的立春标记说明春木将起。仍按原表查配行。']
 const show=a.map(n=>{
  const x=43+78*(n%4),y=44+83*Math.floor(n/4),t=i===n?gold:n===7?blue:mint
  return tag(x,y,later[n]+' · '+element[n],t,67)+text(x,y+32,direction[n],t,12)
 }).join('')
 const local=j===1?'暂略':j===2?'借春木':'艮土'
 return {title:later[i]+'属'+element[i]+' · '+choices[j],
  controls:row('顺次查原配','sector',later,i,4)+row('到东北怎样接读','stance',choices,j),
  plot:figure('从左到右逐行列八处。下行单独比较坎到震之间的处理。',273,show+
    tag(52,224,'坎水',mint,78)+arrow(96,224,113,224)+tag(160,224,local,blue,78)+arrow(206,224,222,224)+tag(269,224,'震木',mint,78))+
    compare('原配保留','东北 · 艮土','顺读时',detail[j]),
  caption:'箭头表示阅读次序。未标出生克的地方不补作用。',bodyText:'木、火、土、金、水可先读至坎。回到震时要说明怎样看艮。',contrast:'两种解释都不能把艮改配为木。',
  bids:'AR7J5SXA AR4X8VS2 AREFAHAJ ARXUZ3WX ARZGHJHV AR5M6HJ5',
  quiz:['在当前读法下回到配属表，艮应查到哪项？',['木','水','土'],2,'立春只能补充时令的解释。'],
  links:[reading('立春的方位',124,{dir:7}),reading('另查水木的条件',83,{tab:2})]}
}
function context({member:i,question:q,earth:k},c){
 const n=i?7:3,{later,element,organs,direction}=c.yi
 const term=['居中','长夏','季月','每季末另分'][k]
 const detail=[direction[n]+later[n]+' · '+element[n],term,organs[n]+' · '+later[n]][q]
 return {title:['方位','时位','脾胃'][q]+' · '+detail,controls:row('两处土','member',['西南坤','东北艮'],i,2)+
   row('分开提问','question',['问方位','问时位','问脾胃'],q)+(q===1?row('另选时间读法','earth',['长夏','季月','分段'],k-1):''),
  plot:ledger([['原位',direction[n]+later[n]],['同属',element[n]],['按所问',detail]]),
  caption:'换到时位，沿用中土旧课的三种时间读法。',bodyText:'坤、艮都取土，各自联系的脏腑有别。',contrast:'同属土不能替代对方的方位或职分。',bids:'ARZM5W2A BR3H37FH ARVJJMNJ ARTTJXP8',
  quiz:['在配属表中两处共同的是什么？',['方位','脏腑','五行'],2,'坤和艮都配土。'],
  links:[reading('时位原课',32,{tab:1,earth:q===1?k:0}),reading('另读脾胃的类比',31,{tab:2})]}
}
export const centreAndCorner=studio(125,{dir:7,centre:0,split:0,sector:7,stance:0,member:0,question:0,earth:1},'PARJQMNJW PAR4X8VS2 PAR7J5SXA PARD2AU38 PARKNNBX7 PARH8Y5A8 PARVJJMNJ PARZM5W2A PARTTJXP8 PBR3H37FH',
 'D7.2 D8.2 D9.2 D10.2 Q24.0 Q24.1 R08.0',[
 ['八方与中土',octants],['顺读遇艮',corner],['时位与脾胃',context]
],(s,k,n)=>{s[k]=k==='earth'?n+1:n})
