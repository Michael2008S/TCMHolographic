import {row,figure,text,circle,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,ledger} from './timeAtlasSeminarInquiry.js'
import {shared} from './timeAtlasBookWindImages.js'

const common=shared[3][1]
export const filters=[common,shared[0][1],[2],[4],[5]]
export const labels=['只看伤津','还说耗气','提到夹湿','突出干涩','还谈扰神']
const controls=i=>row('在共同点上逐次换一项限定','limit',labels,i,2)
const environment=w=>row('单独核对天气','weather',['收起','有课堂记录'],w,2)
const air=w=>w?'假设记录 · 午后炎热':'没有提供天气记录'
const list=(c,i)=>filters[i].map(k=>c.evils[k][0]).join('、')
function together({limit:i,weather:w},c){
 const ids=filters[i],result=list(c,i)
 const chart=common.map((j,k)=>{
  const x=57+k*103,included=ids.includes(j),t=included?gold:blue
  return circle(x,63,39,t,'none',included?2.5:1)+text(x,53,c.evils[j][0],t,18)+text(x,78,included?'入选':'保留原类',t,13)+
   text(x,130,c.evils[j][1],included?mint:blue,14)
 }).join('')
 return {title:'涉及伤津 · '+result,controls:controls(i)+environment(w),
  plot:figure('暑、燥、火都可从伤津读。'+labels[i]+'留下'+result,164,chart)+compare('这一轮的条件',labels[i],'外界材料',air(w)),
  caption:'金圈只说明当前词条符合所选限定，淡圈仍属于上一轮的共同范围。',
  bodyText:'比较范围限定在课堂所列三项。选择'+labels[i]+'，可查到'+result+'。',contrast:'这种交集只整理传统描述，不提供某事发生的原因。',
  bids:'BR6QQTAB BRWXDDFU BRSJM9MD '+(w?'BR48S869 BRFAEEBM':''),
  quiz:['按限定还列几项？',['一项','两项','三项'],ids.length-1,result+'。有无天气记录不改变词条特点。'],
  links:[reading('回到六淫共同点',87,{tab:2,feature:i===1?0:3,item:ids[0],weather:w}),reading('查看选中项的说明',22,{tab:2,evil:ids[0]})]}
}
const topics=['外界情况','传统词条','致因判断']
function fields({limit:i,weather:w,ask:a},c){
 const answers=[air(w),list(c,i),'现有材料不够']
 return {title:topics[a]+' · '+answers[a],controls:row('现在问哪一栏','ask',topics,a)+controls(i)+environment(w),
  plot:ledger(topics.map((h,j)=>[h,answers[j],j===a?'当前':'',a===j])),
  caption:'外界记录和词条分类是两份不同材料。',bodyText:'一种讲法着重讨论暑与燥的气象因素。它没有提供各因素占比的实测资料。',
  contrast:'单有天气不能定因，撤去天气也不抹掉分类。',bids:'BRSJM9MD BR6QQTAB BRN9VL8N '+(w?'BR48S869 BRLQVVU8':''),
  quiz:['按“'+topics[a]+'”这项问题，哪份材料能回答？',['天气记录','词条归类','暂时没有'],a===1?1:!a&&w?0:2,answers[a]],
  links:[reading('先查天气和实际变化',87,{tab:2,item:filters[i][0],feature:3,weather:w})]}
}
const words=['传统描述中的热','名称里的炎','火热的解释']
const uses=['按所用的传统描述核含义。','只能说明名称中用了这个字。','先看该段选了哪一种解释条件。']
function term({word:i,context:h}){
 const enough=h&&i!==1
 return {title:words[i]+' · '+(h?'看语境':'只看字'),controls:row('选一处用语','word',words,i)+row('上下文','context',['收起','列出'],h,2),
  plot:figure('三层分别读，未画等号',167,words.map((x,j)=>{
   const y=31+j*52
   return circle(26,y,9,j===i?gold:ink)+text(117,y,x,i===j?gold:blue)+text(250,y,j===i&&h?['描述','名称','解释'][i]:'·',mint)
  }).join(''))+compare('能确认',h?uses[i]:'只见一个词','可否直接互换','依据不足'),
  caption:'词形相似不能替代分类条件。',bodyText:h?uses[i]:'要先恢复这个词所处的语境。',contrast:'材料只供用语比较，不从一个字作医学判断。',
  bids:'BRA3QTY3 BRJDWB9A '+(h?'BRMUYBX9 BRH5PU93 BRLUQJUZ':''),
  quiz:['目前能按哪一层理解？',['只见词形','只知名称用字','按当前的传统语境','可以互换'],enough?2:h?1:0,h?uses[i]:'原来的条件未列。'],
  wrong:{3:'两套命名还要核对各自讨论的对象。'},links:[reading('回到炎与热的读法',57,{tab:3,word:[1,0,2][i]})]}
}
export const summerAndHeat=studio(115,{limit:0,weather:1,ask:0,word:0,context:1},'PBR6QQTAB PBR48S869 PBRA3QTY3 PBRN9VL8N PBRSJM9MD PBRJDWB9A PBRLUQJUZ PBR8Z6RYW PARCFX46U PARNV9HQN',
 'D6.1 D6.3 Q14.2 R07.0 R07.2 R32.0',[
 ['共同点',together],['天气另列',fields],['一字多用',term]
])
