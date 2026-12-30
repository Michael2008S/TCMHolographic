import {row,figure,text,line,circle,polar,compare} from './timeAtlasStudyKit.js'
import {gold,mint,ink,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,ledger} from './timeAtlasSeminarInquiry.js'
import {decades} from './timeAtlasBookOrigins.js'
import {stages} from './timeAtlasBookScales.js'

const names=['七序','八序'],measures=['人生比拟','一日','一年']
const digits='一二三四五六七八'
const labels=k=>decades[k].map((_,i)=>digits[i]+'七八'[k])
const upper=(k,i)=>row('分期','sequence',names,k,2)+row('上层 · 选一段','passage',labels(k),i,4)
const ruler=(m,j,y)=>row('下层 · 换刻度','scale',measures,m)+row('固定一位看变化','spoke',y.cycle.map(name=>name+'卦'),j,4)
const mark=(m,j,c)=>[stages[j],c.hours[c.yi.hourAt(j)].label,c.yi.months[j]+'月'][m]
const origin=(k,i)=>reading('重看分期原课',35,{tab:3,sequence:k,passage:i})
const cycle=(m,j)=>reading('回到同一径线',32,{spoke:j,scale:[0,4,2][m]})
const describe=(k,i)=>labels(k)[i]+' · '+decades[k][i]
function pair({sequence:k,passage:i,scale:m,spoke:j},c){
 const name=describe(k,i),word=mark(m,j,c),at=c.yi.cycle[j]
 const flags=labels(k).map((v,u)=>{
  const x=20+u*40
  return circle(x,28,16,u===i?gold:ink)+text(x,28,v,u===i?gold:mint,13)
 }).join('')
 const lanes=c.yi.cycle.map((a,u)=>{
  const x=26+44*(u%6),y=121+Math.floor(u/6)*71
  return text(x+24,y,a+'卦',u===j?gold:mint,13)+line(x+6,y+15,x+42,y+15,u===j?gold:ink,2)+text(x+24,y+33,mark(m,u,c)||'·',u===j?gold:blue,13)
 }).join('')
 const result=m?'刻度已换':word?'只可并看':'此处留空'
 return {title:name+' · '+result,controls:upper(k,i)+ruler(m,j,c.yi),
  plot:figure('上层'+name+'。下层'+measures[m]+'，'+at+'，'+(word||'无标字'),254,
   flags+text(160,68,decades[k][i],gold,15)+line(13,92,307,92,ink)+lanes)+compare('分期叙述',name,measures[m],at+' · '+(word||'未标')),
  caption:'两层分别移动。金色各标当前一项，点表示没有阶段标字。',bodyText:m?'下层只读当前日或年的刻度，上层仍可照旧读。':'可以比较成长或盛衰的说法，不能按所在格把两边精确配对。',
  contrast:'传统分期没有在此换算成年龄，不作为个人发育标准。',bids:'BRCDCY4P '+(m?'ARRD6AU8':'AR6EA9L3 ARQ6ERVS')+' BRAS43Y3',
  quiz:['下层的当前一格该怎样读？',['留空','可并读，不能对齐','按日或年读','等分寿数'],m?2:word?1:0,result+'。上层并没有提供换算比例。'],
  wrong:{3:'十二位是表现增减的图式，缺少从一位到年龄的换算依据。'},links:[origin(k,i),cycle(m,j)]}
}
function onset({sequence:k,passage:i,gloss:g}){
 const show=i===1&&g
 return {title:describe(k,i)+' · '+(show?'显用':'先看分期'),controls:upper(k,i)+row('另列一种解释','gloss',['收起','加入'],g,2),
  plot:ledger([[labels(k)[i],decades[k][i],'分期所谈'],['解释',show?'原已有所本，此时作用显出':g?'这道解释只对第二段提问':'这层已收起','',show],['能否断言初生','尚无这样的依据']]),
  caption:'成长的叙述和对一个字的解释分开放。',bodyText:k?'读八序时，第二段侧重天癸与精气。':'读七序时，第二段还要看冲任这一侧。',
  contrast:'说明某种作用在此时显出，并没有证明它刚刚生成。',bids:'BRCDCY4P '+(show?'BRTTC6WB BR7L5SFD ':'')+'BRJ6E9E2 BRAS43Y3',
  quiz:['就上层当前一段，能从列出的材料读出哪层解释？',['作用显出','刚刚产生','当前未列这项解释'],show?0:2,show?'解释针对何时起作用。':'须在第二段展开对这个字的解释。'],
  wrong:{1:'要判断初次产生，必须另查关于来处的材料。'},links:[origin(k,i),reading('冲任另读',85,{focus:2,subject:0})]}
}
function wheel({spoke:j,scale:m,loop:l},c){
 const y=c.yi,name=y.cycle[j],num=y.count(y.stamp(j))
 const tip=m?mark(m,j,c):j===11&&l?'一周终点兼作新一周起处':stages[j]||'这里没有人生标字'
 const ring=y.cycle.map((a,i)=>{
  const [x,b]=polar(i+6,12,98,160,129)
  return circle(x,b,a.length>1?21:19,i===j?gold:ink)+text(x,b,a+'卦',i===j?gold:mint,a.length>1?12:14)
 }).join('')
 return {title:name+' · '+measures[m],controls:ruler(m,j,y)+(m?'':row('末位另看循环之义','loop',['只读标字','兼读下一周'],l,2)),
  plot:figure('消息卦的十二位，所选'+name+'。'+tip,260,ring+text(160,109,num+' 阳画',gold,17)+text(160,149,mark(m,j,c)||'未标',mint,16))+
   compare('当前刻度',measures[m],'这里可读',tip),
  bodyText:m?'同一组卦画还可用来标日或年，人的分期不随之带入。':j<6?'从复起逐步增加阳画。':'自姤起阴画增加，用于比拟消长。',
  caption:'卦画的数目来自旧课。切换刻度只改读法。',contrast:'图式没有规定一个人能活多长。',bids:m?'ARRD6AU8 AR6EA9L3':'AR6EA9L3 ARDPV9JN '+(l?'ARQ6ERVS ARTTECBE':'ARRD6AU8'),
  quiz:['当前刻度能给出哪项？',['日或年的位置','人生比拟','寿数'],m?0:1,tip],wrong:{2:'图上的等距不能充当实际年数。'},links:[cycle(m,j)]}
}
export const lifeMeasures=studio(108,{sequence:0,passage:1,scale:0,spoke:2,gloss:1,loop:1},'PBRCDCY4P PAR6EA9L3 PARQ6ERVS PBRU55K5T PBRAS43Y3 PBRJ6E9E2 PARRD6AU8 PARW8E7CM',
 'R30.0 R30.1 R30.3 jing.4 jing.5 F15.2',[
 ['两把尺',pair],['天癸显用',onset],['消长',wheel]
],(s,k,n)=>{
 s[k]=n
 if(k==='sequence')s.passage=Math.min(s.passage,decades[n].length-1)
})
