import {row,figure,text,line,compare,circle} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Invented samples. The two tables have different units (records and
// people) and never accept personal observations or write to a profile.
const topics=[['形体','姿态舒展','姿态收拢','站姿偏侧'],['功能','步调舒缓','步调较快','步幅较小'],['心理','心情轻松','心情紧张','兴致高']]
const moments=[
 ['当次',[0,0,0,1],'单次描述','还看不到前面几次的记录。','长期特征','一次还说不上稳定。'],
 ['抄一份',[0,0,0,1],'仍一人一次','抄本与原记录同源。','两人两次','两张纸共用同一次记录。'],
 ['另记一次',[0,0,2,1],'一人两次','不同时间有两次观察。两个时点各自只代表那一次。','可算两人','复记仍指同一人。'],
 ['逐次看',[1,1,2,1],'中间有变','第三次与前后不同。相邻登记只能圈出变化所在的间隔。','始终如一','第三次另有记载。'],
 ['只取首尾',[1,0,0,1],'中途未明','两端相同，看不见中段有没有变化。','中途未变','空格不等于沿用上次。'],
 ['平素同向',[1,1,1,1],'两层相合','平素三次和当次同向。保留各自的时间范围。','必须合并','长期观察和当次记录仍要分栏。'],
 ['平素反向',[2,2,2,1],'相反可并存','平素的概括和当次不同，不能用其中一项否决另一项。','抹去平素','一次新记不删除以往。'],
 ['另有表现',[3,3,3,1],'不同面并看','前几次另记一项，没有交代它和当次相反。','必然相抵','不同特征不能一概当成相反。']
]
const groups=[
 ['齐全','限表内比较','两表抽取范围一致，定义和分母都交代了。','合成人群结论','只知道两个教学样本。'],
 ['遮定义','补定义','同名分组，仍需核实怎么纳入。','沿用原定义','名称相同不保证做法相同。'],
 ['遮来源','问样本来路','尚不能确认从什么范围抽取。','只看人数','总数不告诉我们样本来自哪里。'],
 ['遮分母','补总人数','只知道入组人数，不能比较所占份额。','按人数比比例','分母可能不同。'],
 ['换标准','分栏保留','初表按甲标准，复表按乙标准。不能直接对比比例。','沿用同一标准','复表定义已经改变。'],
 ['另加八人','限表内比较','新增八名不同成员，按同一标准另行记录。表内人数增加了。','推广到所有人','新增人数不保证能代表更大的群体。']
]
const periods=['前三','前二','前一','当次']
function problem({topic,window:k,study:j,display,when}){
 const [name,...terms]=topics[topic]
 const [mode,points,label,why,bad,hint]=moments[k]
 const [,answer,detail,wrong,limit]=groups[j]
 const first=ask('个人一栏能说明什么？',k,[label,why],[bad,hint],['可作群体规律','这里只观察了一个人。'])
 const second=ask('群组表该怎样读？',j,[answer,detail],[wrong,limit],['据此定个人','分组汇总没有说明某个成员的特征。'])
 const lineOf=points.map((n,i)=>periods[i]+' · '+(n?terms[n-1]:'空'))
 const series=[['初表','甲','同班','4 / 12'],['复表',j===1?'未记':j===4?'乙':'甲',j===2?'未记':'同班',j===3?'5 / ?':j===5?'8 / 20':'5 / 12']]
 const tableText=series.map(row=>row.join(' ')).join('。')
 const count=points.filter(Boolean).length
 const t='一人 · '+count+' 次'+(k===1?' · 有抄本':'')
 const witnesses=['R28.2 统计来源']
 if(k<=2)witnesses.push('R15.1 当次状态')
 if(k===3||k===4)witnesses.push('R38.2 出现与频次')
 if(k>=5)witnesses.push('R15.2 平素的范围',['R16.0 两势同向','R16.1 两势相反','R16.3 两势不同'][k-5])
 const note=when?'另设记录 · 变化发生后再看一次。':'另设记录 · 变化出现前就开始关注。'
 return {subject:'个人观察和群组资料',focus:name+' · '+mode,questions:[first,second],
   controls:row('这次读谁','display',['个人在上','群组在上'],display,2)+row('换一种记录','topic',topics.map(x=>x[0]),topic,3)+
    row('个人观察窗口','window',moments.map(x=>x[0]),k,4)+row('虚构群组复表','study',groups.map(x=>x[0]),j,3)+
    row('旁读 · 预防所指的时间','when',['变化前','变化后'],when,2),
   diagram:done=>{
     const p=display?122:0,q=display?0:122
     let art=text(160,p+13,name+' · '+t,gold)
     let prev=null
     for(const [i,n]of points.entries()){
       const x=43+78*i,y=p+48+(n===1?12:0),tone=i===3?blue:mint
       if(n&&prev)art+=line(...prev,x,y,ink,2)
       if(n)art+=circle(x,y,5,tone,tone)
       else art+=text(x,p+55,'—',ink)
       art+=text(x,p+34,periods[i],tone,12)+text(x,p+88,n?terms[n-1]:'未取',n?tone:ink,13)
       prev=n?[x,y]:null
     }
     art+=line(8,111,312,111,ink)+text(160,q+14,'课堂虚构 · 单位为人',gold)
     for(const [i,fields]of [['分组','标准','来源','入组 / 总数'],...series].entries())
       fields.forEach((f,z)=>{art+=text([32,104,174,261][z],q+39+26*i,f,i===0?gold:i===1?mint:blue,13)})
     const cap=done?why:'横排依次记录。高度仅把不同特征分开，不能当作测量值。'
     return figure(lineOf.join('，')+'。'+t+'。虚构群组。'+tableText,231,art)+compare('个人 · '+t,cap,'另读时间',note)
   },
   before:'两个表分开核对。先查个人记录是否独立，再看群组表能否沿用同一标准。旁读时间只说明预防一词所问的阶段。',
   instruction:'前面三格表示相隔较久的三次机会。空格没有观察。群组只查表内列出的条件，标未记时按缺项处理。',
   after:why+' '+detail+' 体质讨论要分清长期范围与当下材料。这些数目仅供练习。',
   sources:[['PBRRDQERK','BRK9AKD4'],'PBRPB8YDR',k>2&&k<5?'PARTL4GH3':['PBRPEQ6ZB','BRDYUKKT']],witnesses,
   links:[reading('两次取材的口径',120,{tab:0,rule:j===1?2:j===4?1:0}),
    reading('平素与当次',116,{tab:0,prior:Number(k>=5),current:1}),
    reading('问答和复写',164,{slip:k===1?2:0})],
   quiz:['同一人连续记录四次，人数应填多少？',['四','一','三'],1,'统计人数先要辨认是否同一个人。']}
}
export const sampleWindows=evidenceLesson(167,{topic:0,window:3,study:0,display:0,when:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.window=(s.window+1)%moments.length;s.study=(s.study+1)%groups.length;return}
 if(!['window','study','topic','display','when'].includes(k))return false
 s[k]=n
 return k==='display'||k==='when'||k==='topic'?false:k==='study'?'second':'first'
},'观察辨机',[
 '个人记录和班级统计都是虚构示例。',
 '个人按时点看，群体按标准、来源和人数看。',
 '当次描述和较长时段的概括可以并存。比较份额须知道分母。',
 '两次记录之间不补值。统计条件不明时保留问题。'
])
