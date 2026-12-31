import {pathways} from './study.js'
import {row,group,linked,figure,path,text,circle,compare} from './timeAtlasStudyKit.js'

const methods=['望','闻','问','切']
const tabs=['四诊合参','两纲六变','病证症机','换一条线索']
const methodTips=[
 '从神、色、形、态几方面看。颜色和光泽是两个观察角度。把所见写清，再谈解释。',
 '包括听声音、嗅气味。“听到咳声”和“听对方说咳过”是两种不同来源。',
 '从叙述了解经过与感受。问到的内容可以涉及声音或颜色，此时要保留它来自转述。',
 '包括触按与候脉。“如按琴弦”“如盘走珠”用比喻写指下感受，不能由手表读数换算出来。'
]
// Fixed classroom prompts. The learner classifies the source of the information,
// never the health of a person. Distinguish hearing a sound from hearing a report.
export const clues=[
 ['观察时看见坐卧姿态变化',0,'这里记录动作和体位。'],
 ['来访者说自己昨天面色发白',2,'叙述者报告昨天的事，观察者此刻没有看见。'],
 ['当场听见咳嗽的声音',1,'直接听到声音。'],
 ['询问时对方说夜里咳过',2,'这里取得的是对方的回忆。'],
 ['当场嗅到室中的气味',1,'闻也有嗅的意思。'],
 ['记录者触及皮肤的凉暖',3,'由接触得到的信息。'],
 ['观察者写下面色与光泽',0,'色泽是所见。'],
 ['医案写指下触感如按琴弦',3,'指下感受取象于弦。']
]
export const pairs=[
 ['阴阳','总纲','阴','阳','统摄其余三对概念。书中以里、寒、虚属阴，表、热、实属阳来说明归类，不能靠多数投票得出结论。'],
 ['表里','病位','表','里','这里问病位的浅深、内外。肝与胆相表里说的是脏腑相配，两处“表里”用义不同。'],
 ['寒热','性质','寒','热','区分寒与热的性质。同样出现热字，阳偏盛、阴偏衰等概念仍有区别。'],
 ['虚实','邪正','虚','实','虚侧重正气不足，实侧重邪气盛。还可讨论错杂与变化，不适合由单项表现直接填入。']
]
const labels=[
 ['症','一项表现','“咳嗽”写在某日记录中，先按单项表现来读。它也可出现在传统病名里，要由上下文辨认。','一项描述不等于一个证。'],
 ['证','阶段概括','证把当时的一组材料联系起来。证型便于归纳，具体的证候随阶段而变。作者还把体质、年龄、时地等背景纳入考察。','同名的证也可能有不同的解释。单一指标不足以代表全部资料。'],
 ['病','病程背景','把视野从眼前一组表现拉长，考察疾病从发生到演变的整体背景。同一病程的不同阶段，可以有不同的证。','两个讲解分支是并列材料，不能排成同一人的前后病程。'],
 ['机','解释联系','从“看到了什么”走向“为什么会这样”。要说明在解释整段病程、某一证还是一个表现，并区分时机。','一个名称不能替代解释。没有材料支持时，应保留问题。']
]
export const mechanisms=[
 ['病机','贯穿全病','试图解释整个病程如何发生、发展和变化。仅有某日咳声，不能把全程补齐。'],
 ['证机','这一阶段','追问这一证怎样形成或改变。作者用同称肝气郁结而侧重点不同，说明证名还可以往下追问。'],
 ['症机','这一表现','追问一项表现怎样发生。到“换一条线索”页，观察两条讲解如何都谈到咳嗽。'],
 ['时机','当时条件','关注事情发展到了哪一步、何时出现转折。这里的时机不等于钟上的某个时辰。']
]
const samples=Object.values(pathways)
const gold='#f7d490',mint='#9ee6cd'
const headings=[
 ['“表虚”一词合了哪两种问题？',['病位与虚实','病位与寒热'],0,'表谈病位，虚谈邪正。还有未交代的维度。'],
 ['讨论同一个证为什么形成，问的是哪层？',['病机','证机','时机'],1,'证机解释一证的形成或变化，症机追问一项表现。'],
 ['撤掉并列叙述，只剩共同表现，够选出一条解释吗？',['够','资料不足'],1,'两条解释均涉及相同表现，不能把箭头反过来作诊断。']
]
function diagram(names,key,selected,central){
 const loc=[[160,31],[260,129],[160,227],[60,129]]
 return figure(central,260,
  circle(160,129,100,'#507c78','none')+circle(160,129,44,'#467f75')+text(160,129,central,mint,16),
  names.map(([name,label],i)=>[...loc[i],key,i,name+'<strong>'+label+'</strong>',i===selected,104,gold]))
}
function render({tab,method,clue,pair,layer,mech,example,branch}){
 const controls=row('医案读法','tab',tabs,tab,2)
 const base={controls,quiz:headings[tab-1],subject:tabs[tab]}
 if(tab===0){
  const [clueText,answer,why]=clues[clue]
  return {...base,title:methods[method]+'诊 · '+['神色形态','听声嗅味','听取叙述','按诊与脉诊'][method],
   plot:diagram([['望','观察'],['闻','听与嗅'],['问','访谈'],['切','触按']],'method',method,'合参')+
    row('选一份课堂记录，到解说处辨来源','clue',clues.map((_,i)=>'记录 '+(i+1)),clue,4),
   caption:'记录 '+(clue+1)+'　'+clueText,
   bodyText:methodTips[method],contrast:'四诊合参强调交叉了解。同一句话，要先查信息怎么来的。观察档案的上传方式不能替代四诊分类。',
   quiz:['记录 '+(clue+1)+' · '+clueText+'。按来源归哪一诊？',methods,answer,methods[answer]+'诊。'+why],
   refs:'BKGEZPBR、BK58FQUM、BKWJRQGX、BKKWHPGN、BKPA546U、BKJ4XMBD、BKF5PQ2C、BKR4NQTR · 四诊，记录为课程编写'}
 }
 if(tab===1){
  const [k,label,a,b,bodyText]=pairs[pair]
  const points=[[160,38],[53,199],[160,199],[267,199]]
  const tree=path('M160 59V177M53 177V118H267V177')+circle(160,118,36,'#4b958a')+text(160,118,'统摄',gold,16)
  return {...base,title:k+' · '+label,bodyText,
   plot:figure('阴阳为总纲，表里寒热虚实为六变',244,tree,points.map(([x,y],i)=>[x,y,'pair',i,pairs[i][0]+'<strong>'+pairs[i][1]+'</strong>',i===pair,93]))+compare('相对两端',a+' / '+b,'本组问题',label),
   caption:'点总纲或下方三组。相邻两项可以合读，如表虚、里寒。',
   contrast:'在书中同一个例子里，按八纲读到表虚，换到六经则提太阳中风。两套术语各有问题，不能从一方名称自动换算另一方。',
   links:[{version:21,selection:{tab:2}},{version:13,selection:{organ:0,part:2,aspect:5}}],related:group('分清同名与层次',linked(0,'看阴阳失调')+linked(1,'对照肝胆表里')),
   refs:'AKNQ2TMH、AK9QAJAU、AK55Q9JV　BK8P4Z9D、BKPRW8J6'}
 }
 if(tab===2){
  const [name,scope,what,limit]=labels[layer]
  const [key,frame,meaning]=mechanisms[mech]
  return {...base,title:name+' · '+scope,bodyText:what+(layer===3?'<br><b>'+key+' · '+frame+'</b>　'+meaning:''),
   plot:diagram(labels,'layer',layer,'换角度')+(layer===3?row('解释的对象','mech',mechanisms.map(x=>x[0]),mech,4):''),
   caption:layer===3?key+' · '+frame:'从四种问题中选一项。选“机”可继续分读。',
   contrast:limit,links:[{version:22,selection:{period:2}}],related:group('换时间尺度',linked(0,'体质与证候')),
   refs:'AKSLA629、AK697Y7K、AKQ5S5UE、AKKD7Z9K、AKQXHZB4、AKED7ZZE、AKD2NADG、AKKBSYFP、AKPH2RMT、AKQNGJ3Y、AKJ3MQDE、AKWBWWH4、AK6A8FK2、AKP56Z3Y、AK32LXY8、AK77KC5T、AK3A3YD3、AKL2LLPZ、AKBWW7FU、AKDTRZ6H、AKL7PNBM、AKBUCU87 · 病证症与机　BKR4NQTR、BK9HBE9P、BKV2JKT2、BKG3EJNU、BKUNK5KR、BK5XY3EY、BKN2JZL2、BK3CCVZG、BKTJXGVT · 证象'}
 }
 const {name,branches,summary,scope}=samples[example]
 const selected=branches[branch-1],active=c=>branch===c?gold:'#48716e'
 const svg=path('M86 53V147L160 202',active(1),2)+path('M234 53V147L160 202',active(2),2)+
  [86,234].map((x,i)=>text(x,112,branch===i+1?branches[i].via:'？',mint,16)).join('')
 const pins=branches.map(({theme},i)=>[86+148*i,35,'branch',i+1,'资料'+(i?'乙':'甲')+'<strong>'+(branch===i+1?theme:'展开')+'</strong>',branch===i+1,130])
 pins.push([160,210,'branch',0,name+'<strong>只留表现</strong>',!branch,130])
 return {...base,title:name+' · '+(selected?selected.theme:'资料不足'),
  controls:controls+row('复用观络的双路径资料','example',samples.map(x=>x.name),example),
  plot:figure(name+' · 两种并列讲解',252,svg,pins)+(selected?compare('附加线索',selected.cue,'这条线的解释',selected.via):''),
  caption:'点甲、乙展开讲解，或按“只留表现”撤去线索。'+scope+'。',
  bodyText:selected?selected.explain:'只有“'+name+'”一项。这里保留两条可能的讲解，还不能选定其中一条。',
  contrast:selected?summary:'资料卡呈现传统理论如何组织解释。这是阅读练习，不接受个人资料或给出辨证结果。',
  refs:'AK6A8FK2、AKP56Z3Y、AK32LXY8、AK77KC5T、AK3A3YD3、AKL2LLPZ、AKBWW7FU、AKDTRZ6H、AKL7PNBM、AKBUCU87 · 辨机。观络双路径 '+(selected?selected.refs.join('、'):'展开后查原资料编号')}
}
const words={'四诊':{},'四诊合参':{},'望闻问切':{},'八纲':{tab:1},'八纲辨证':{tab:1},'两纲六变':{tab:1},'八纲表里':{tab:1,pair:1},'病证症机':{tab:2},'症证病机':{tab:2},'证型与证候':{tab:2,layer:1},'同症异机':{tab:3}}
methods.forEach((k,method)=>words[k+'诊']={method})
mechanisms.forEach(([k],mech)=>words['辨'+k]={tab:2,layer:3,mech})
export const reasoning={name:'中医思维课堂',version:23,initial:{tab:0,method:0,clue:0,pair:0,layer:0,mech:0,example:0,branch:0},words,render,
 change(s,key,n){if(key==='example')s.branch=0;s[key]=n}}
