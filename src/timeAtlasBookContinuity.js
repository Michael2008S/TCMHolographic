import {row,group,pick,figure,text,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {material,trends} from './timeAtlasBookHistories.js'

const concepts=[
 ['道','所循','人与万物的共生之道','本段从人与天地如何共处说起。','ARQLENYW'],
 ['具','所用','方法、技术与工具','这里问凭借什么。它和想达到的结果分属两层。','ARBWTF7W'],
 ['气','所助','书中所说的正气','作者从适应、调和等方面讲“生生之气”。图上不取数值。','ARJJH7P5 AR9EQF64'],
 ['效','所谋','所求之效','“谋”点出目标。句子本身没有给出已实现的效果。','ARKGV3PE'],
 ['境','所向','作者所论境界','书中列平人等不同境界，讨论观念与追求。各层不可换算为个人健康等级。','ARKGV3PE ARTMU68J ARMQQ9UR ARZ9AQYT']
]
function goals({meaning:i}){
 const [word,ask,meaning,desc,bids]=concepts[i]
 return {title:'生生之'+word+' · '+ask,plot:figure('五个词平行对读，依次查问句中的作用',146,
  concepts.map(([,v],j)=>text(32+64*j,90,v,i===j?gold:blue)).join('')+text(160,127,meaning,mint,16),
  concepts.map(([v],j)=>[32+j*64,37,'meaning',j,v,j===i,53])),
  caption:'每格查一个词。横向位置表示句中顺序，不计健康分。',
  bodyText:desc+' 第二册“治未病”另从未病时的偏向提问。辨认目标后还要分开倾向和已发生的事。',
  contrast:'这里只读古代观念及作者的理解。文中所求的效果不能当作预防效果证据。',
  bids:bids+' ARS2R2PT BRTNR8MQ BRGPXLWJ',teachers:[original('R28',2,'另读 · 判断效果还缺什么')],
  links:[reading('平素与阶段',22,{period:0})],
  quiz:['“谋生生之效”在这里是哪一类？',['目标','一次事件','实测结果'],0,'辨认“谋”字。目标与实际结果要分开。']}
}
const lanes=['平素','当次','补记']
function records({story:i,person:j,prior,event,later,susceptible},c){
 const old=material(c,i),record=old.lines[j],has=[prior,event,later],who='甲乙'[j]
 // 第二个故事中甲用一次时间作了限定。拆出平素时不把该时间带回来。
 const active=has.map((v,k)=>v?record[k]:'无记录')
 if(prior&&i===1&&!j)active[0]='甲没有报告平素常有此感。'
 const switches=lanes.map((title,k)=>pick(['prior','event','later'][k],1-has[k],title+(has[k]?' −':' ＋'),!!has[k])).join('')
 const track=['易感线索','发病材料','阶段证据']
 const chart=track.map((name,r)=>{
   const y=73+r*56
   return text(45,y,name,blue)+[0,1,2].map(k=>{
    const marker=[susceptible&&k===0,event&&k===1,later&&k===2][r],x=120+k*78
    return circle(x,y,22,marker?mint:ink)+text(x,y,marker?['设','述','记'][r]:'—',marker?gold:ink,16)
   }).join('')
 }).join('')
 return {title:who+' · '+(event?'当次有叙述':prior?'仅凭平素不能补事件':'当次未记'),
  controls:row('沿用原课两则故事','story',c.stories.slice(0,2).map(s=>s[0]),i,2)+row('对读同一份材料','person',['甲','乙'],j,2)+
   group('逐条加减记录',switches+pick('susceptible',1-susceptible,'另设易感倾向',!!susceptible)),
  plot:figure('三行分别检查易感、是否发病、是否可概括阶段。圆格只标可供追问的材料',222,
    lanes.map((t,k)=>text(120+78*k,21,t,blue)).join('')+chart)+
   compare(who+' · 平素',active[0],'设 · 另给的假设',susceptible?'有易感倾向，未指定病名。':'未给')+
   compare('述 · 当次',active[1],'记 · 随后',active[2]),
  caption:'“设”是额外课堂假设。“述”和“记”均来自原课故事。横线表示缺材料，不能读成从未发生。',
  bodyText:(event?'这一刻有叙述，仅据它仍不能确认发病。':'当次未知，不能从平素或易感倒填。')+
    (later?'后续补记可独立保留，仍不足以确定阶段证候。':'后续未给。')+(prior?'平素资料仍在。':'平素未知。'),
  contrast:'易感、发病倾向和阶段变化是三种问题。课堂假设不根据甲乙的感受自动推出，不给甲乙判体质或定证。',
  bids:'BRMEDBXJ BR4TPPTV BRX4MMT6 BR27FU2P BRVAU8RP BR889REA BRZWLSJS BRGPXLWJ',
  teachers:[original('R15',2),original('R16',0,'另读两势同向')],links:[
    ...(event?[reading('保留前后记录 · 甲乙并读',39,{story:i,visit:1,prior,later})]:[]),
    ...(i&&event?[reading('同一句怕冷 · 换背景',43,{person:j,prior})]:[]),reading('仅查图 339 的偏向',39,{tab:1,diagram:2})],
  quiz:event?['这一刻的叙述可以代替哪个结论？',['已发病','已定证','两项都不行'],2,'一次叙述只是材料之一。']:
    ['拿走当次，易感能补出事件吗？',['不能','能'],0,'易感仍是倾向，不能替代事件。']}
}
function possibilities(s,c){
 const x=trends(s,c,''),r=c.bookLessons.get('R16').rows[s.tendency]
 return {title:x.title,controls:x.controls,plot:x.plot,caption:x.caption,bodyText:x.bodyText+
   ' 这是另读第二册的病势和质势。上一页甲乙材料不自动选择某一支。',
  contrast:x.contrast+'图 339 属第二册的体质与证示意，同号的第一册图讲时位。',
  teachers:[original('R16',s.tendency),original('R15',2)],bids:'BR889REA BRZWLSJS '+r.bids.join(' '),
  links:[reading('带方向回病势与质势',39,{tab:2,tendency:s.tendency}),reading('比较偏向与参照位置',39,{tab:1,diagram:2})],
  quiz:['箭头能反推出甲乙各属哪一路吗？',['不能','能'],0,'方向描述原书设例。甲乙材料未提供相同条件。']}
}
export const continuity=workshop(56,{meaning:0,story:0,person:0,prior:1,event:1,later:0,susceptible:0,tendency:0},
 'PARQLENYW PARTMU68J PBRLH3U4J PBRSDZZLF PBRTNR8MQ',[['生生五问',goals],['三条记录',records],['另看两势',possibilities]])
