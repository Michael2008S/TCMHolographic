import {figure,text,line} from './timeAtlasStudyKit.js'
import {deskPaths,deskPractice,readingKinds,studyIntent} from './timeAtlasReadingPaths.js'
import {stroke} from './timeAtlasBookLines.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const names=deskPractice.map(i=>deskPaths[i].words[0])
const guides=['目录','图与概念','方向与两分','词与例','例与关系','先辨图','先查名']
const prompts=['','遇到的是符号含义，还是一个术语？先选图例或概念，回到这题后可换路。',
 '要找气机的去向，可以看动作。要看一分为二的构图，可回分层图。','先确认词义，或已经知道所指而想看一个例子。两种起点不分先后。',
 '以同一堂治节课为例，从职分的关系到实例，或从前后记录回看职分。',
 '从下向上认三画，再核名称。以山为比来讨论止，是另一层读法。','请在三画图找艮。名称能定位图形，要取什么义，还得另看说明。']
const scenario=[
 ['已有课','内置讲解已有对应问题。本机又找到一条同主语的解释。','并列查读','分别看题目与所据，原来的讲解仍可用。','用新卡覆盖','主语相同仍有多种读法。'],
 ['多条同名','两张同名卡都能查到，还没有给出是哪一个问题。','暂列候选','再核所问，或点开一条核查。','只取第一张','先后顺序没有说明提问者的目的。'],
 ['未载入','所求卡片只在本机包中，这一轮没有载入。','仍可读内置','本机部分等载入后再查。','照名称补写','没有资料就留空。'],
 ['只有说明','找到了讲解。没有一题与这个问题相合。','停在解释','可以先查材料，无须跳进一道无关练习。','配最近一题','相近主题另读，不能假定这就是原题。']
]
const use=['辨认传统术语的用法。','核对眼前给出的记录。','问借了什么特点来解释。','给出特定的一题或条件。']
function questionPair({intent:k,request:r}){
 const [, ,ok,why,bad,reason]=scenario[r]
 const item=i=>[readingKinds[i],use[i]]
 return [
   question('intent'+k,'按甲签，先选哪类入口？',k+1,item(k),item((k+1)%4),item((k+3)%4)),
   question('request'+r,'按乙签，检索结果怎样处理？',r,[ok,why],[bad,reason],
     ['直接作本题依据','应回到所问的关系，检查这条材料是否真的被使用。'])]
}
function directions({guide:j},a,k){
 const option=t=>{
   const r=studyIntent(a,t)
   return reading('内置 · '+readingKinds[t]+' · '+r.label,r.version,r.selection)
 }
 const other=j===1?[reading('另看图例',168,{kind:0,atlas:0}),option(0)]:
   j===2?[reading('气机的动作',153,{term:0}),reading('一总两分',210,{target:0})]:
   j===3?[option(0),option(1)]:
   j===4?[reading('先核职分',187,{duty:1,aim:1}),reading('先看记录',187,{duty:1,aim:0})]:
   j>=5?[reading('三画 · 艮',181,{node:9}),reading('整图与取义',217,{lens:2})]:
   [option((k+1)%4)]
 return [option(k),...other.filter(t=>t.label!==option(k).label)]
}
function graphic(s,c,r,done){
 const {guide:j,request:q,intent:k,term:i}=s
 const [type,problem]=scenario[q]
 const glyph=c.yi.bits['艮']
 let art=''
 if(j>=5){
   art=[...glyph].map((b,n)=>stroke(13,103-33*n,92,b,mint)).join('')+text(61,133,j===6||done?c.yi.trigram(glyph):'三画',gold)
 }else art=tag(60,81,names[i],gold,96)
 if(j<5)art+=readingKinds.map((label,u)=>{
   const y=23+40*u,color=done?k===u?gold:mint:blue
   return line(108,81,178,y,color,done&&k===u?3:1.4)+tag(244,y,label,color,124)
 }).join('')
 else art+=tag(222,44,j===5?'先看画':'先核名',gold,117)+line(222,61,222,92,mint)+tag(222,109,'再找解释',mint,117)
 const route=j<5?names[i]+'四路，从上往下是'+readingKinds.join('、')+'。'+(done?'本题核对的是'+readingKinds[k]+'。':''):
   '三画自下而上断、断、连。'+(j===6||done?'图名为'+c.yi.trigram(glyph)+'。':'')+(j===5?'先看画':'先核名')+'，再找解释。'
 return figure(route,166,art)+
  ledger([['甲签',r.prompt,done?'内置 · '+r.label:'目录里要查的问题'],['乙签',problem,'模拟 · '+type],
    j?['另一问',prompts[j]]:null])
}

function problem(s,c){
 const {term:i,intent:k,guide:j}=s
 const a=deskPractice[i],route=studyIntent(a,k)
 const via=i===0?['F13.0 职分',...(k===0?['F13.1 释义']:k===2?['F13.2 取义','methods.3 另看归类']:[])]:
   i===1?['Q11.0 合参',...(k===1?['R07.0 读表','R07.1 诉说']:k===2?['Q11.5 并察']:[])]:
   i===2?['qi.3 动作']:['Q08.0 读序另问']
 return {focus:names[i]+' · '+guides[j],subject:'问题在前，按来路选课',
   controls:options(s,['term','目录用词',names,4],['intent','甲签 · 换提问',['一','二','三','四'],4],
     ['request','乙签 · 模拟情况',scenario.map(x=>x[0]),2],['guide','换个起点',guides]),
   questions:questionPair(s),diagram:done=>graphic(s,c,route,done),
   before:'甲签是内置目录里的一问。乙签演练怎样处理候选。练习不会切换本机资料。下方另有可返回的图与词。',
   instruction:'先辨是要查词义、看记录、问借义，还是回到原题的一格。再考虑重名、资料缺席或只有讲解时怎么办。',
   after:'按问题选内置课。本机候选另列。同一词换到另一处，仍要核对提问和资料。模拟问法不写入实际检索框。',
   witnesses:[...via,...(j>=5?['methods.0 艮与止']:j===4?['methods.4 先看例子']:[])],
   sources:['PARVPXZ2G','PAR4MDCTL',i===0?'PBR5H9M6G':i===1?['C04','BRJTEVVX']:i===2?'PBRT9CU3L':'PBR5LP56V',...(j===2?['PBRPDGPTL']:[])],
   links:directions(s,a,k),
   quiz:['同一条解释又在候选里出现，能多算一份依据吗？',['按标题数','先查来路','看排列先后'],1,'先问叙述是否独立，再看是否正好支持这一问。']
 }
}
export const questionDesk=caseLesson(218,{term:0,intent:0,request:0,guide:0},problem,
 s=>({term:(s.term+1)%4,intent:(s.intent+1)%4,request:(s.request+1)%4,guide:0}),'教师复盘',[
 '分路依观络的内置课堂，检索情况是教学设定。','由术语找到问题，由指定问题回到图。另读入口单列。',
 '同名未必同问，选读不自动作为论据。','缺少本机资料时只读内置结果，没有对应题可停在说明。'
])
