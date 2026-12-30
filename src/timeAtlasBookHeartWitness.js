import {body,names,figure,row,line,compare,text} from './timeAtlasStudyKit.js'
import {reading,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const topics=['面舌脉','形窍与感觉','血的分工','整行联属','心与取象']
const labels=['面','舌','脉'],points=['面色的观察','舌的观察','脉动的记录']
const switches=(k,on,label)=>row(label,k,['撤去','保留'],on,2)
function presented(label,on,seed,detail){
 const kept=['有此材料',detail],gone=['本栏空缺','换栏或借喻都不能代替收起的内容。']
 return ask(label,seed+on,on?kept:gone,on?gone:['有此材料','本题已把这一项撤去。'],['推作测量','题内没有测量条件与结果。'])
}
function surfaces({spot:i,mask,shape,beat}){
 const seen=k=>(mask>>k)&1
 const on=i===2&&(shape||beat)
 const hints=['只留面色，不把整面与局部当作同一问。','舌的形色与语言活动要分别查。','所记只是有搏动，未记速率。']
 const first=presented('选中的'+labels[i]+'，还有直接记录吗？',seen(i),i,'留下了'+points[i]+'。')
 const second=ask('本格另有几种比拟？',i+shape+beat,...[0,1,2].map(k=>{
   const n=(k+(i===2?shape+beat:0))%3
   return [['没有','一种','两种'][n],k?'只数本格打开的形状与动势。':on?(shape&&beat?'形状和动势各举一例。':shape?'只开了形状这格。':'只开了动势这格。')+'比拟不增加观察次数。':'本格没有打开的比拟。']
 }))
 const rows=['F04.0 心与血脉']
 if(i===2&&shape)rows.push('F04.1 中空的比拟')
 if(i===2&&beat)rows.push('F04.2 动势的比拟')
 return {questions:[first,second],scene:body(1),controls:row('换一处看','spot',labels,i)+
   (i===2?switches('shape',shape,'形 · 中空')+switches('beat',beat,'动 · 火势'):''),
   diagram:()=>{
     let art=tag(160,25,'心',gold,70),pins=[]
     labels.forEach((label,j)=>{
       const x=54+j*106
       if(seen(j))art+=line(160,42,x,79,i===j?gold:ink,i===j?3:1.5)
       art+=text(x,123,i===j?'正在读':seen(j)?'保留':'已撤',i===j?gold:blue,13)
       pins.push([x,85,'remove',j,(seen(j)?'收起':'补回')+label,!!seen(j),90,mint])
     })
     return figure('心与面舌脉。'+labels.map((l,k)=>l+(seen(k)?'已列':'空缺')).join('，'),142,art,pins)+
       compare(labels[i]+' · 直接记录',seen(i)?hints[i]:'本格未列。','另看借喻',i!==2?'两种借喻只设在脉栏。':
         (shape?'借中空看脉道。':'形未列。')+(beat?'借火动看搏动。':'动未列。'))
   },
   sources:[['PBRHSJUZP','BRA6APF2'],['PBRJ5GL93','BRG7EXJ4'],...(on?[['PBR425JN8','BR65SAHR']]:[])],witnesses:rows,
   links:[i===2?reading('回到行血的条件',47,{tab:1}):reading('分读面舌',74,{tab:i}),reading('心的联属',13,{organ:1,role:0,part:2})]}
}
function senses({shape,beat}){
 return {controls:switches('shape',shape,'窍的形状')+switches('beat',beat,'感觉活动'),
   diagram:()=>compare('形 · 耳窍',shape?'就窍的虚处取象。':'形态说明已收起。','用 · 听觉',beat?'从水流动的一面借说感觉的活动。':'感觉一栏已收起。'),
   questions:[presented('形的说明有据吗？',shape,0,'这一栏只谈窍的形状。'),presented('感觉的比拟还在吗？',beat,1,'另一栏取流动，不能用形状推算听觉。')],
   witnesses:['matrix.11 联属里的五官'],sources:['PBRBT2RAJ'],links:[reading('看五官而非测听',20,{tab:2,axis:11,organ:4})]}
}
function blood({spot:i,shape},c){
 const [,role,,,organ,index]=c.blood[i],jobs=['推动','储藏调节','约束','协助运行','化生来源']
 const teachers=['bloodRoles.0 心主血脉','bloodRoles.1 肝藏血','bloodRoles.2 脾统血','F12.0 肺与百脉','F06.0 脾的运化']
 const choice=j=>[jobs[j],i===j?'这里单读「'+role+'」的职分。':'这一项在本图归到'+c.blood[j][0]+'。']
 return {controls:row('换传统职分','spot',c.blood.map(t=>t[0]),i,3)+(i===1?switches('shape',shape,'形态旁说'):''),
   diagram:()=>compare('传统说法 · '+names[organ]+role,i===1?'以休息时的藏与调作例。'+(shape?'旁看形态联想。':'不列形态说。'):'只给一个传统职分。','现代测量用语','血流量需要明确部位、时段和测量记录。本题三项均未给。'),
   questions:[ask('这句侧重什么？',i,choice(i),choice((i+1)%5),choice((i+2)%5)),
     ask('能读出血流量吗？',1,['不能换算','包括谈休息时，也没有提供独立测量。'],['可以换算','没有读数。'],['等于零','未测不能当作零。'])],
   scene:body(organ),witnesses:[teachers[i],...(i===1&&shape?['F02.1 形态的联想']:[])],sources:['PBR8FWL2S'],
   links:[reading('保留这个职分',47,{tab:0,job:i}),reading('原来的功能格',13,{organ,part:0,role:index})]}
}
function matrix({spot:i,organ:o,beat},c){
 const axes=[13,14,15],words=c.axes[axes[i]][1],heads=['五液','五声','五变']
 const option=k=>[heads[k],i===k?'按五行表的整行归属核对。':'另查这一行收的词。']
 return {controls:row('换行','spot',['甲行','乙行','丙行'],i)+switches('beat',beat,'旁看神志与火象'),
   diagram:()=>figure('联属整行。'+words.join('、'),107,names.map((name,j)=>text(32+j*64,18,name,j===o?gold:mint)).join('')+
     text(160,94,beat?'另借火的活动性谈神志':'旁说已收起',blue,13),words.map((w,j)=>[32+j*64,54,'organ',j,w,j===o,57,gold])),
   questions:[ask('「'+words[o]+'」在整行里归哪一类？',i+o,option(i),option((i+1)%3),option((i+2)%3)),
     presented('神志的借喻是否还在？',beat,0,'这是另一层解释。不能由字卡推定个人的情绪。')],
   scene:body(o),witnesses:[['matrix',axes[i],'整行 · '+heads[i]],'F05.0 心与神志'],sources:[['PBRJ5GL93','BRJZSE48'],['PBRHSJUZP','BRA6APF2']],
   links:[reading('原表同一格',20,{tab:2,axis:axes[i],organ:o}),i&&reading('辨别同脏的不同字',114,{tab:0,slot:i,organ:o})]}
}
function associations({spot:i,beat}){
 const hints=['南','夏与午','火的动势'],answers=['方位','时位','活动特征']
 const option=k=>[answers[k],k===i?'本问只取「'+hints[i]+'」对应的一面。':'不可因同读心就把三条理由混用。']
 return {controls:row('换说明','spot',hints,i)+switches('beat',beat,'另一张 · 情绪记录'),
   diagram:()=>compare('心与离火',hints[i], '课堂观察',beat?'例中记了一声笑，未记缘由。':'没有给出情绪记录。'),
   questions:[ask('第一条按什么来比？',i+1,option(i),option((i+1)%3),option((i+2)%3)),
     presented('另有可听见的记录吗？',beat,1,'有一声笑的记录，笑的缘由仍待查。')],
   witnesses:['matrix.6 并看方位','matrix.7 并看季节'],scene:body(1),sources:[['PBR425JN8','BRTPDTKH'],['PBRJ5GL93','BRABV4JR']],
   links:[reading('读心的功能',13,{part:0,organ:1,role:1})]}
}
const pages=[surfaces,senses,blood,matrix,associations]
function problem(s,c){
 const page=pages[s.mode](s,c)
 return {...page,focus:'心与血 · '+topics[s.mode],subject:topics[s.mode],
   controls:row('换一层问题','mode',topics,s.mode,3)+page.controls,
   before:'每次只改一条材料。点选另一栏时，先看它是否仍在回答同一问。',
   instruction:'辨清给出的现象、传统说法与另作的比拟。课堂没有采集个人记录。',
   after:'观察和解释各自成立。收起一种说明不改变已有记录。人体仅用于对照脏位。',
   quiz:['传统联属能否代替对个人的观察？',['能','不能','只限心'],1,'分类、类比与实际观察各有自己的依据。']}
}
export const heartWitness=evidenceLesson(158,{mode:0,spot:0,mask:7,shape:1,beat:1,organ:1},problem,(s,k,n)=>{
 if(k==='mode'||k==='nextPair'){
   Object.assign(s,{mode:k==='mode'?n:(s.mode+1)%pages.length,spot:0,mask:7,shape:1,beat:1,organ:1});return
 }
 if(k==='remove'){s.mask^=1<<n;return n===s.spot?'first':false}
 if(k==='spot'){
   s.spot=n
   if(!s.mode){s.shape=s.beat=1;return}
   return 'first'
 }
 if(k==='organ'){s.organ=n;return 'first'}
 if(k==='shape'||k==='beat'){
   s[k]=n
   if(s.mode===2)return false
   return s.mode===1&&k==='shape'?'first':'second'
 }
 return false
},'脏腑合看',[
 '沿用藏象与五行表分类，观察短句是课堂设例。',
 '职分、比喻和实测分开读，不能相互补证。',
 '观察要有记录，借喻须指出取用哪一面。',
 '未提供读数就留空，不从传统用词恢复测量值。'
])
