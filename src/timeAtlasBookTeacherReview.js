import {figure,text,group,pick} from './timeAtlasStudyKit.js'
import {waterEdges,waterNodes} from './timeAtlasStudyWater.js'
import {ledger,tag} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {options,caseLesson,question} from './timeAtlasSeminarCase.js'
import {reviewVersions} from './timeAtlasReviewLog.js'

const classicTitles=['水路','经水','双签','分组','药象','来路']
const ids=['甲例','乙例','丙例']
const papers=['一号签','二号签','三号签']
const causes=['范围','方向','来源','先后','缺项']
const classicPrompts=[
 ['起讫两端','左右位置','最终出口','把起点和终点分别与底签核对。'],
 ['整经外合','井穴名称','经脉方向','看给的是整经记录，还是单独一个穴名。'],
 ['登记时点','先读哪张','寒热变化','分别找两次登记的时间，不能拿标签次序代替。'],
 ['划组口径','各有几张表','先报哪组','两组按什么来分？只查这一处，不外推人数比例。'],
 ['同一归经栏','甘平共性','先比色泽','分别核实两格。没有列这个字和没有给这一栏要分开。'],
 ['各自的原件','题签个数','题意相近','从乙向前追一层，找到的是哪一份记录？']
]
// The trial changes an editorial claim or removes evidence, never changes
// the course data. Here 0 supports, 1 lacks a clue and 2 is a counterexample.
function classicExercise(s,c){
 const {topic:t,item:j,card:h}=s,k=(t+h+2*j)%3,blank=k===1,other=k===2
 if(t===0){
   const edge=[5,6,10][j],[a,b,verb]=waterEdges[edge]
   const start=waterNodes[a][0],end=waterNodes[b][0]
   return {left:start,right:end,labels:['起点','去处'],claim:'试读为从'+(other?end:start)+'到'+(other?start:end),
     facts:blank?'转送签缺失':verb,hide:blank,verdict:k,cause:1,
     words:['起讫相合','缺转送签','起讫相反'],note:'只按给出的转送关系核对。试读句可以写反，底签不随之改变。',
     home:{edge,branch:Number(j===2),gap:blank?edge:waterEdges.length},basis:['PARUCHGP3',...(blank?[]:['PBRLX398B']),...(j===1&&!blank?['PBRUN6Q69']:[])],
     rows:['waterJiao.0 水液通行',other?'R28.1 对比改变':'R28.0 比照参照']}
 }
 if(t===1){
   const row=c.shuRows[j],candidate=c.shuRows[other?j^1:j].river
   return {left:c.network.main[j],right:row.river,labels:['整经','所合经水'],claim:'试把'+candidate+'填到这一经',
     facts:'另给井列名称 · '+row.points[0].name,hide:blank,verdict:k,cause:0,
     words:['整经登记相符','外合未列','另有其名'],note:'核对外合要回整经查。穴名不提供缺失的水名。',
     home:{channel:j,shu:0,topic:0,given:Number(!blank)},basis:['PBRREVV5G',j===2?'PBR5VNDTE':'PBR5LP56V'],
     rows:['Q08.0 看整列','R38.1 另看结构']}
 }
 if(t===2){
   const [a,b]=[['初日','末日'],['清晨','午后'],['上旬','下旬']][j]
   return {left:other?b:a,right:other?a:b,labels:['甲签','乙签'],claim:'试把甲排在乙前',
     facts:['本次记录期','同一天','同一个月'][j],hide:blank,verdict:k,cause:3,
     words:['甲早乙晚','时间待补','乙早甲晚'],note:'只有时点都在时才能定先后，先后本身仍没有交代原因。',
     home:{pattern:j+1,dates:[0,1,3][k]},basis:[['PARF6QRZY','ARZS2CYH'],'PBRRDQERK'],
     rows:['R38.0 识别次序',blank?'R15.2 另看平素':'R15.1 另看阶段']}
 }
 if(t===3){
   const units=['到场时段','观察场所','登记方式']
   return {left:units[j],right:units[other?(j+1)%3:j],labels:['甲组按','乙组按'],claim:'试按同一口径并读甲乙',
     facts:'只核划组依据，各有一名参加者',hide:blank,verdict:k,cause:2,
     words:['仅表内并读','分法待补','划分不同'],note:'标准相同也只够读这两份。缺少口径要补记录，口径不同先分开。',
     home:{ask:1,sample:[1,3,2][k]},basis:[['PBRUJLBLY','BRRDCMUX'],'PAR2VJNUW'],
     rows:[blank?'R07.1 体感另查':'R07.0 比读数',...(blank?['R28.2 反查分组']:[])]}
 }
 if(t===4){
   const [a,b,d]=[[0,5,1],[1,6,3],[2,5,4]][j],i=other?d:b
   const label=n=>c.sweet[n][1].includes('肺')?'列肺':'未列肺'
   return {left:label(a),right:label(i),labels:[c.sweet[a][0],c.sweet[i][0]],claim:'仅按是否列肺，试把两例分开',
     facts:'同看归经记录中的一个字',hide:blank,verdict:k,cause:0,
     words:['该栏可分','缺一格','该栏同值'],note:'只按这一个字比较。两例这一栏相同，也不能说它们各方面都相同。',
     home:{left:a,right:i,field:1,hide:Number(blank)},basis:[['PBRJL8A3N','BRCC58T6'],['PBRRQWG8N','BR4BTT6Z']],
     rows:['R18.1 核对归类','R38.2 另问频次']}
 }
 return {left:'甲有原件',right:other?'乙复述甲':'乙另有原件',labels:['甲签','乙签'],claim:'试把甲乙算成两份独立材料',
   facts:['藏与助的两张签','水火与位置的两张签','阶段与观察的两张签'][j],hide:blank,verdict:k,cause:2,
   words:['各有一份','来路待核','同出一份'],note:'乙签在这里按来路计。复述不另加一次，来路没给也不能认定就是转述。',
   home:{topic:j,copy:Number(other),mask:blank?1:3},basis:['PAR6PJ288','PBRRDQERK'],
   rows:['Q11.0 分辨记录','Q11.5 再核独立性']}
}


// The first six topics deliberately share example identities across the two
// desks. Reviewing the same material elsewhere cannot make it unseen again.
export function reviewCourse(version,more=[],hints=[],extra){
const topics=classicTitles.concat(more),prompts=classicPrompts.concat(hints)
const exercise=(s,c)=>s.topic<classicTitles.length?classicExercise(s,c):extra(s,c)
function pair(s,ex){
 const {topic:t,card:h,item:j}=s,n=9*t+3*j+h,d=ex.verdict
 const [label,one,two,why]=prompts[t]
 const statement=i=>[ex.words[i],i===d?ex.note:i===1?'关键一项还在，依签核对。':
   d===1?'另一个判断需要补回缺少的记录。':'把试读句和两栏放在一起，再查一次。']
 return [question('what'+n,'要核这句话，先看哪一项？',t+j+h,[label,why],[one,'这与本题所问不同。'],[two,'这项不能决定所问的关系。']),
   question('result'+n,'据本题两栏，如何重写判断？',t+2*j+2*d,statement(d),statement((d+1)%3),statement((d+2)%3))]
}
function mistakes(s,c){
 const ex=exercise(s,c),[a,b]=pair(s,ex)
 const missing=ex.verdict===1||b.choices[s.second][0]===ex.words[1]
 return [...new Set([...(s.first===a.correct?[]:[ex.cause]),...(s.second===b.correct?[]:[missing?4:ex.cause])])]
}
function graph(s,x){
 const order=s.flip?[1,0]:[0,1],labels=[]
 const art=order.map((i,pos)=>{
   const a=pos?241:79,hide=x.hide&&(s.topic===0||i)
   const value=hide?'未给':i?x.right:x.left
   labels.push(x.labels[i]+'，'+value)
   return text(a,18,x.labels[i],gold,13)+tag(a,53,value,hide?blue:mint,138)
 }).join('')
 return figure(topics[s.topic]+' · 两栏从左到右。'+labels.join('。')+'。',81,art)+ledger([['材料',x.facts],['待核',x.claim],
   s.hint&&['提示',prompts[s.topic][3],'只作读图提示，本次会记下使用情况。']])
}
function recap(s,questions,r,old,c){
 const note=a=>questions[0].choices[a.first][0]+' · '+questions[1].choices[a.second][0]
 const line=(title,a)=>[title,note(a),(a.hint?'用过提示':'未用提示')+' · '+(a.errors.map(i=>causes[i]).join('、')||'两处相合')]
 const prior=(title,a)=>[title,a.focus,a.labels.join(' · ')]
 const equal=old?.last&&old.first.keys.every((key,i)=>key===old.last.keys[i])
 const seen=c.reviews?.summary(s.topic).choices[0]
 let compared
 if(seen&&(seen.item!==s.item||seen.card!==s.card)){
   const earlier=exercise(seen,c),q=pair(seen,earlier),prior=c.reviews.get(seen).first
   compared=['本组起题',ids[seen.item]+' · '+papers[seen.card]+' · '+earlier.claim,
     q[0].choices[prior.first][0]+' · '+q[1].choices[prior.second][0]]
 }
 return ledger([compared,r&&line('本题初判',r.first),r?.tries>1&&line('最近重做',r.last),
   old&&prior('原课初判',old.first),old?.last&&prior(equal?'原课重判':'原课换题',old.last)])
}
function problem(s,c){
 const {topic:t,item:j,card:h}=s,x=exercise(s,c),questions=pair(s,x),v=reviewVersions[t]
 const book=c.reviews,old=book?.source(t,c),r=book?.get(s)
 const feedback=r?[...new Set([...r.first.errors,...r.last.errors])]:[]
 const links=[...feedback.map(i=>reading('复看'+causes[i]+' · 回原图',v,x.home)),
   ...(!feedback.length?[reading('去同主题原图核对',v,x.home)]:[]),
   ...(old?[reading('原课 · 第一次的条件',v,old.first.selection)]:[]),
   ...(old?.last?[reading('原课 · 后来的条件',v,old.last.selection)]:[]),
   t>=6?reading('把判断讲给同伴',255,{topic:[4,0,3,2,4,0][t-6]}):
   t===5?reading('看转述和另测',164,{slip:3,sampled:Number(x.verdict===0)}):
     t===3?reading('重查分组来源',167,{study:[0,2,4][x.verdict]}):reading('换图再用理由',221,{aim:+(t===1),target:t===4?1:2})]
 const title=topics[t]+' · '+ids[j]+' · '+papers[h]
 return {focus:title,subject:'教师复盘与未见例复测',questions,nextLabel:'换一组 →',
   controls:options(s,['topic','选组回看',topics],['card','留在本例，换题签',papers],
     ['flip','只换显示',['按原位','移两栏']],['hint','需要一点帮助吗',['收起提示','看提示']]),
   diagram:done=>graph(s,x)+(done?recap(s,questions,r,old,c):''),
   before:'先找依据，再核待审的句子。两栏可以调换位置。未见例只查本次复盘有没有看过这一个例子。',
   instruction:'看过提示会单独注明。核对后才能换到同组未看过的一例。只记录选择和条件，不记录用时。',
   after:'换题签可以对照相合、缺项和相反的例子。重做会另列，不能替换初判。点复看可去原图核对相应条件。',
   links,witnesses:x.rows,sources:x.basis,
   quiz:['看了提示再答对，本次怎样记？',['算首次独立','另记用了提示','删除第一次'],1,'保留最初选择和后来修改，次数不代表学习成效。']
 }
}
const start={topic:0,item:0,card:0,hint:0,flip:0}
const base=caseLesson(version,start,problem,s=>({...start,topic:(s.topic+1)%topics.length}),version===222?'教师复盘':'重讲与迁移',[
 '题签为课堂改写的对照。先辨范围，再查可用的原件。','不同练习分别回到各自的关系、表列或记录。只对给定两栏作答。',
 '是否初次见到这个例子，只在本窗口的本次复盘内判断。','缺少任一关键项不能用提示补作证据。没有做新例时不估计结果。'
],(s,k,n)=>{
 if(k==='topic')return {...start,topic:n}
 if(k==='card')return {card:n,hint:0}
 if(k==='deal')return {item:n,hint:0}
})


// Read-only renders also work outside the application, without a notebook.
function render(s,c){
 const view=base.render(s,c),book=c.reviews
 const stats=book?.summary(s.topic)
 const item=book?book.available(s):(s.item+1)%3
 const offer=item===undefined?'本组已无未看过的例子':view.waiting?'核对后可换新例':'另做未见例'
 let panel=''
 if(stats){
   const list=stats.choices.map(x=>pick('revisit',x.item*3+x.card,ids[x.item]+' · '+papers[x.card])).join('')
   const fresh=stats.fresh?'核对 '+stats.fresh+' 例，首次独立全对 '+stats.freshAlone+' 例，初次用提示 '+stats.freshHint+' 例':'未测'
   panel=ledger([['本组','已核 '+stats.attempted+' 题，重做 '+stats.retries+' 次',
     '首次独立全对 '+stats.independent+' 题 · 用提示后全对 '+stats.hinted+' 题'],['未见例',fresh,book.offered(s)?'新例待核。改题签后只按普通练习记录。':offer]])+
     (version===257?ledger([['提示后改正',stats.corrected+' 题','只数初判有误、后来借提示全对的题。'],
       ['已看未答',stats.unanswered+' 例',stats.unseen?'另有 '+stats.unseen+' 例尚未看过。':'没有剩余新例。']]):'')+
     (list?group('回放已做的题，不增加次数',list):'')
 }
 const deal=view.waiting||item===undefined?'':group('同一问题换一例',pick('deal',item,'另做未见例 · '+ids[item]))
 view.plot+=deal
 view.controls+=panel+group('记录仅在当前窗口。清空会移除复盘和盲练，原课进度保留',pick('clearReview',0,'清空本次复盘'))
 return view
}
function change(s,k,n,c){
 const book=c.reviews,done=s.checked
 if(k==='clearReview'){
   book?.clear()
   Object.assign(s,base.initial)
   return
 }
 if(k==='revisit'){
   const target={topic:s.topic,item:Math.floor(n/3),card:n%3}
   const prior=book?.get(target)
   if(!prior)return
   const {first,second}=prior.last
   Object.assign(s,target,{first,second,checked:1,hint:0})
   book.visit(s)
   return
 }
 if(k==='deal'&&(!done||book&&book.available(s)!==n))return
 base.change(s,k,n,c)
 if(!book)return
 book.visit(s,k==='deal')
 if(s.hint)book.hint(s)
 if(k==='grade'&&s.checked&&!done)book.record(s,mistakes(s,c))
}
return {...base,render,change}
}
export const teacherReview=reviewCourse(222)
