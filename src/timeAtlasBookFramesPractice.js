import {figure,group,pick,row,text,line} from './timeAtlasStudyKit.js'
import {frameVocabulary} from './timeAtlasBookLogic.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const heads=['六经病类','卫气营血','三焦分层']
const dates=[
 ['目录页','排在左侧','排在右侧','只有排版','左右是编排位置，卡上没有发生时间。'],
 ['记录甲','第一次课','第二次课','甲先记','按课次先记甲，再记乙。'],
 ['记录乙','第二次课','第一次课','乙先记','甲写在左边，实际登记却较晚。'],
 ['记录丙','同一刻','同一刻','同时记','同刻登记两张课堂卡，不等于两层病变同时发生。'],
 ['记录丁','时点缺失','第二次课','时间不全','甲没有时点，单看乙还排不出两者先后。']
]
const needs=['需要只有排版信息。','需要两次课的时间明确且甲在前。','需要两次课的时间明确且乙在前。','必须能确认同刻登记。','给出的资料没有这种缺项。']
const orders=['甲在前','乙在前','同一项','跨栏不比']
// The selector mixes the names intentionally. Their identities stay tied
// to the existing teaching columns, regardless of on-screen position.
const menu=[0,6,10,4,8,1,12,3,9,5,11,7,2]
function problem(s,c){
 const {left:i,right:j,record:r,editing:e}=s
 const columns=frameVocabulary(c),terms=columns.flatMap(([,names],frame)=>names.map((name,at)=>({name,at,frame})))
 const a=terms[i],b=terms[j],f=a.frame,h=b.frame
 const [form,ta,tb,result,why]=dates[r]
 const item=p=>p.name+'在'+heads[p.frame]+'的第'+(p.at+1)+'格'
 const check=(k)=>[heads[k],'这栏按'+columns[k][1].length+'个位置整理，可先看「'+columns[k][1][0]+'」。']
 const one=ask('甲卡 · 按本课词表该查哪一栏',positions(i)[0],[heads[f],item(a)+'。只按病类或分层的语境归栏。'],
   check((f+1)%3),check((f+2)%3))
 const miss=k=>[dates[k][3],needs[k]]
 const two=ask('两卡的登记先后能怎样读',positions(j*5+r)[1],[result,why],miss([1,2,1,1,0][r]),miss([4,3,4,4,2][r]))
 const order=f!==h?3:i===j?2:i<j?0:1
 const quiz=ask('只比同一栏内的目录次序，甲乙怎样排？',positions(i*13+j)[0],[orders[order]],
   [orders[order===0?1:0]],[orders[order===3?2:3]])
 const reason=order===3?'两张卡应分开查，没有跨栏名次。':order===2?'同一词条可以被记在不止一张卡上。':item(a)+'，'+item(b)+'。'
 const data=[['AR26G3SG','PARV7UHJT'],['ARR9VLED','PARPWNGJP'],['AR8FY7YT','PARMN7F3E']]
 const selected=[...new Set([f,h])].map(k=>data[k])
 const rows=[['R38',0,'旁读 · 怎样比较次序'],['R38',1,'旁读 · 别把次序当结构']]
 if(f===2||h===2)rows.push(['R21',1,'另例 · 辨证时怎样读三焦'])
 const selection=k=>({tab:1,frame:k,readingMode:0})
 return {focus:a.name+' 与 '+b.name+' · '+form,subject:'分类与时间',questions:[one,two],rows,
   basis:['ARQQF5UY',...selected.map(t=>t[0])],cards:['PARF6QRZY',...selected.map(t=>t[1])],
   controls:row('先选要改的卡','editing',['选甲','选乙'],e,2)+
     group('换'+(e?'乙':'甲')+'卡上的词',menu.map(n=>pick('term',n,terms[n].name,(e?j:i)===n)).join(''))+
     row('换一份课堂资料','record',dates.map(t=>t[0]),r,3),
   instruction:'先给甲卡的词找一栏。然后只看下方的登记说明，判断两张卡谁先记。纸面位置、登记时间和理论中的传变要分别说明。',
   before:'点图上甲乙卡可以切换编辑对象。改甲重查类别，改乙重看登记。只用课堂词卡。',
   diagram:done=>{
     const choice=(q,k)=>q.choices[done?q.correct:k]?.[0]||'待选'
     const tags=[choice(one,s.first),done?heads[h]:'另查']
     const time=choice(two,s.second)
     const art=[a,b].map((p,k)=>{
       const x=k?239:81,col=k?mint:gold
       return text(x,74,p.name,col,20)+text(x,106,tags[k],blue,13)+text(x,175,k?tb:ta,col,15)
     }).join('')
     return figure('甲'+a.name+' · '+tags[0]+'，乙'+b.name+' · '+tags[1]+'。甲'+ta+'，乙'+tb+'，'+time,237,
       art+line(23,131,297,131,ink)+text(160,150,form,blue,13)+text(160,214,time,gold,16),
       [[81,28,'pickCard',0,'甲卡',!e,100],[239,28,'pickCard',1,'乙卡',!!e,100]])
   },
   after:'甲查'+heads[f]+'，乙查'+heads[h]+'。登记时间不决定传变方向。课中没有跨栏换算关系。',
   links:[reading('甲 · 回看三栏',40,selection(f)),f!==h&&reading('乙 · 另查此栏',40,selection(h)),
     f===0&&reading('甲 · 从病类再提问',59,{tab:1,termNo:a.at,show:0}),
     f===2&&reading('对照两种三焦问题',17,{tab:0,lens:4}),
     reading('交换甲乙的词再试',148,{left:j,right:i,record:r,editing:0})],
   quiz:[quiz.label,quiz.choices.map(t=>t[0]),quiz.correct,reason+'目录次序不能当成实际的病程。']}
}

export const framesPractice=practice(148,{left:0,right:2,record:2,editing:0},problem,(s,k,n)=>{
 if(k==='editing'||k==='pickCard'){s.editing=n;return false}
 if(k==='term'){
   const key=s.editing?'right':'left'
   if(s[key]===n)return false
   s[key]=n;return s.editing?'second':'first'
 }
 if(k==='record'&&s.record!==n){s.record=n;return 'second'}
 if(k!=='nextPair')return false
 const x=((s.left*13+s.right)*5+s.record+71)%845
 Object.assign(s,{left:Math.floor(x/65),right:Math.floor(x/5)%13,record:x%5,editing:0})
},'对照练习')
