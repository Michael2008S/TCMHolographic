import {figure,row,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {promptMap} from './timeAtlasBookSigns.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// First entry = source of the original classroom note. Second entry = how
// another observer obtained information, not the topic of that information.
const codes=['望','闻','问','切','抄','待核','空']
const means=['亲眼看见','直接听到或嗅到','通过应答得知','由触按取得','仅另抄一次','未说明取得方式','没有这一条']
const cards=['PBRRRH6W8','PBRPY7GWB','PBREFFWTG','PBR47F9CU']
const examples=[
 ['坐姿变化','看见对方换了坐姿'],
 ['面色','看见当事人的面色偏白'],
 ['咳声','听到一声咳嗽'],
 ['夜咳','夜里听见一声咳嗽'],
 ['屋内气味','嗅到屋里有一股气味'],
 ['触感','触到皮肤的凉暖'],
 ['面色与光泽','观察到脸部的色泽'],
 ['指下感觉','按脉时感到指下绷紧']
]
const kinds=[
 ['同次另察','乙对同一次所述事件另有亲自观察。两个人分别记录，事件没有多发生一次。'],
 ['转述或照录','乙的根据仍来自甲，增加的是一份说法或一份副本。'],
 ['另次亲察','乙另有亲察，但时间换了，不能当成对前一次的现场核实。'],
 ['关系待核','有描述，缺少时间和来路，不能确认它和甲的关系。'],
 ['只有甲','乙栏没有留下内容，不能据此写成乙未见这种表现。']
]
const forms=['乙在所说的那一次独自','乙后来询问甲，甲照自己的记录讲了一遍。','乙只把甲写的内容另抄在一张卡上。','到了下一次，乙才亲自','乙栏只写了主题，未记时间、取得方式或讲述者。','乙栏空着。']
const relation=[0,1,1,2,3,4]

function problem(s,c){
 const {clue:i,variant:v,first,second}=s
 const [statement,a]=c.clues[i],[title,direct]=examples[i]
 const how=a===2?(i===1?0:1):a,b=[how,2,4,how,5,6][v]
 const observes=v===0||v===3
 const note=observes?forms[v]+direct+'。':forms[v]
 const category=relation[v],n=i*6+v,[z,w]=positions(n)
 const pair=(x,y)=>['甲'+codes[x]+' · 乙'+codes[y],(x===a&&y===b?'':'这要求')+'甲'+means[x]+'，乙'+means[y]+'。']
 const other=a===2?how:2,wrongB=[2,how,how,2,2,5][v]
 const methods=ask('甲、乙各怎样取得',z,pair(a,b),pair(other,b),pair(a,wrongB))
 const alternative=k=>[kinds[k][0],['需要乙也在同一次事件中亲察。','需要确认乙沿用了甲的信息。','需要明确是后一次亲察。','只有来路未明才先留疑。','乙栏为空时才只剩甲。'][k]]
 const effect=ask('乙和甲是什么关系',w,kinds[category],alternative([1,0,2,0,1,3][v]),alternative([2,3,4,1,4,1][v]))
 const rows=[['Q11',a+1,'甲从'+codes[a]+'诊读']]
 if(b<4&&a!==b)rows.push(['Q11',b+1,'乙从'+codes[b]+'诊读'])
 rows.push(['Q11',5,'再读 · 合参'])
 const later=v===3
 const third=ask('乙本人是否亲自观察了甲所说的那一次？',w+z,
   v===0?['有明确记录']:v>=4?['材料不足']:['只记其他来路'],v===0?['只记其他来路']:['有明确记录'],v>=4?['只记其他来路']:['材料不足'])
 const otherVariant=[1,0,1,0,5,4][v]
 const entry=reading('回读甲的来路',38,{tab:0,clue:i,aspect:promptMap[i]})
 const follow=reading('保留甲，换一份乙',138,{clue:i,variant:otherVariant})
 return {focus:title+' · 对读 '+(v+1),subject:'四诊与记录',questions:[methods,effect],
   controls:row('选甲的课堂记录','clue',c.clues.map((_,i)=>'甲 '+(i+1)),i,4)+
     row('保留甲，改换乙栏','variant',forms.map((_,i)=>'乙 '+(i+1)),v,3),
   instruction:'甲是第一份记录的原记录人。读的是取得方式。「抄」指抄录，「空」指没有这条记录。两人说同一件事，先看乙的信息从哪里来。',
   before:'两份课堂记录只用来辨来源和时点。先看取得方式，再决定能否合在一起读。',
   diagram:done=>{
     const result=done?methods.choices[methods.correct][0]:methods.choices[first]?.[0]
     const [x,y]=result?result.split(' · '):['甲？','乙？']
     const label=done?kinds[category][0]:effect.choices[second]?.[0]||'待比较'
     const color=done?mint:blue
     let route=''
     if(done){
       if(v===1||v===2)route=arrow(105,29,215,29,color)+text(160,13,v===1?'转述':'重抄',blue,12)
       if(v===0||later)route=line(54,51,54,63,ink)+line(266,51,266,63,ink)+
         text(54,75,a===2?'回述当次':'所述当次',blue,12)+text(266,75,later?'后一次':'所述当次',blue,12)
     }
     return compare('甲的记录',statement,'乙的记录',note)+figure(x+'，'+y+'，'+label,102,route+
       tag(54,29,x,gold,94)+tag(266,29,y,color,94)+text(160,78,label,color,14))
   },
   after:kinds[category][1]+(a===2?'甲本人通过询问得知，保留原来的叙述身份。':'')+'仅为课堂模拟。',
   rows,cards:[...new Set([cards[a],cards[b],'PBRCXUXAP'].filter(Boolean))],
   links:[reading('回看记录 '+(i+1),23,{tab:0,method:a,clue:i}),entry,follow,
     (v===0||v===2||later)&&reading('换例 · 时点与副本',118,{tab:0,moment:Number(later),copy:Number(v===2)}),
     i===2&&v<2&&reading('换例 · 咳声来路',89,{tab:1,via:v})],
   quiz:[third.label,third.choices.map(t=>t[0]),third.correct,kinds[category][1]]}
}

export const recordPractice=practice(138,{clue:2,variant:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.variant=(s.variant+1)%6;if(s.variant===0)s.clue=(s.clue+1)%8;return}
 if(!['clue','variant'].includes(k)||s[k]===n)return false
 s[k]=n
})
