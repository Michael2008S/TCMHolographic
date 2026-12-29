import {figure,row,group,pick,text,line,compare} from './timeAtlasStudyKit.js'
import {inquiry,sources,on,ledger,tag,fork} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

const events=['听见','随声而动','梦中变化','醒后能述']
const captions=c=>[c.thinking[0][3],'还没想起是什么，先朝声响那边转了头。','睡梦里听到钟，眼前的操场忽然换成了渡口。','醒来能说出梦里先在操场，后来到了河边。']
const lessons=[
 ['感觉','古注从人的感受和动作解释魄。作者把听觉也放在这一问里。辨明钟声代表什么还要另查。','BRDAQDV8 BR3RZW6X BR4LN3MN'],
 ['未经盘算的动作','作者用不假思量的动作谈魄。转头是观络另拟的例子，只借来练习辨别叙述。','BR3RZW6X BRABUQSH BRCH2XYH'],
 ['梦中所见','有空间和场景变化的描述。下面两问可以独立选取。','BRFKPHEL BRFNU67T'],
 ['怎样说出经过','这次问事后还能不能讲述。记忆可参照志与魄的不同说法。不能用回忆的多少推定梦的有无。','BRBTJ5D6 BRBMT9ZE']
]
function story({where:i,record,ways},c){
 const [question,why,ids]=lessons[i]
 const shown=on(record,i),dream=on(record,2),recall=on(record,3)
 const lines=captions(c)
 const pins=events.map((label,j)=>[j%2?236:84,j<2?111:217,'where',j,label+(on(record,j)?'':' · 缺'),j===i,134])
 const readDream=shown&&i===2
 const soul=readDream&&on(ways,0),aware=readDream&&on(ways,1)
 const state=(!dream?'梦境缺记':'梦境已列')+'，'+(recall?'留有回忆':'回忆缺记')
 const reasons=ledger([
   [events[i],shown?lines[i]:'这条暂未收入记录。',shown?question:'不补写发生了什么',shown],
   soul&&['魂','侧重梦中情景的变换。','古注提供一组比喻，作者据此与魄的形体感应对读。'],
   aware&&['识神','睡时是否还有认识活动？','作者用梦说明可能有，但没有列出与魂的先后次序。'],
   readDream&&!ways&&['先留叙述','两种读法都已收起。'],
   ['两条记录',state,'缺记只说明手边没有这条描述。']])
 const more=['thinking F14','F14','F03 spirit','F08 F18'][i]
 const dreamBasis=[soul&&'BRFKPHEL',aware&&'BRFNU67T'].filter(Boolean).join(' ')
 const detail=shown?(i===2?dreamBasis:ids):''
 return {title:events[i]+' · '+(shown?'本条已列':'本条缺记'),
  controls:group('本条材料',pick('record',record^(1<<i),(shown?'收起':'挂回')+' · '+events[i],shown))+
    (readDream?sources('同一梦境可以问两件事',ways,['魂的侧重','识神的活动'],'ways'):''),
  plot:figure('听钟的两个自编片段。同行是两条可单独保留的描述，不标时间次序。',252,
    tag(160,27,'钟声',gold,91)+line(114,27,7,27,ink)+line(7,27,7,191,ink)+
    [75,181].map((y,j)=>line(7,y-10,102,y-10,ink)+text(160,y-10,j?'梦里与醒后':'清醒时',j?blue:mint)+line(218,y-10,312,y-10,ink)).join(''),pins)+reasons,
  caption:'用文字代替钟声。点四个词选择一条，再挂回或收起它。分支没有先后箭头。',
  bodyText:shown?why:(i===3?'回忆缺记。即使留下梦的片段，也不能代填醒后的叙述。':'缺少本条，其他叙述仍可独立阅读。'),
  contrast:'自编故事用来分辨古注与作者的解释，不作梦境分析、个人评估或脑区定位。',bids:[detail,'BR4LN3MN'].filter(Boolean).join(' '),
  rows:i===3?[0,2,3]:[1],more,links:[reading('回到听钟六步',34,{moment:i===3?2:0}),
    reading('对照识神的用法',16,{tab:1,kind:1}),i===3&&reading('记忆的不同解释',77,{tab:1,record})],
  quiz:['这组文字能确定哪项？',['两条都有','只列了梦境','只列了醒后叙述','两条都没列'],dream?recall?0:1:recall?2:3,state+'。记录没有写，不能说事情没发生。']}
}
function memory({kind:i,record},c){
 const [title,base,a,b,detail,ids]=[
  ['记忆的侧重','记忆','记忆辨别','由意而存','古人有从魄讲记忆的说法。作者推测，能否持久或偏在魄，具体留住某个念头或偏在志，并未把两者分绝。','BRBMT9ZE BRBTJ5D6'],
  ['志的另一义','志','记持','志向','记起先前听到的声音可以用来练习记持。下决心去学一样东西，换到志向的一面。','BRBTJ5D6 BR8S96BT'],
  ['一字之疑','异读','定魂','定魄','材料中采用魂字，作者从另一角度提议读魄。校勘证据还不够，按语不能代替考证。',c.bookLessons.get('R37').rows.flatMap(r=>r.bids).join(' ')]
 ][i]
 const [first,next]=[['古注举例','解释留存'],['一义','另一义'],['转引所用','作者拟读']][i]
 return {title,controls:row('逐项分开查','kind',['魄与志','两种志','一字异读'],i),
  plot:fork('保留两种说法，不替材料定字',base,[[first,a],[next,b]])+compare('醒后这条',on(record,3)?captions(c)[3]:'回忆缺记','本次任务',i===2?'保留疑问':'区分用义'),
  caption:'故事里有没有醒后描述，与材料中有没有这两种讨论分开判断。',bodyText:detail,contrast:'这里只辨用词。解释的倾向不等于有独立证据的生理分区。',
  bids:ids,rows:i===2?[4,5]:[0,2,3],more:'F18 F08',
  links:[reading('并看魄志与异读',34,{tab:1,firstIssue:i===2?4:0,otherIssue:i===2?0:5}),reading('回到醒后片段',77,{where:3,record})],
  quiz:['哪一点仍然需要保留？',['两种说明可能交叠','同字还可指立志','未能据此定本'],i,detail]}
}
function boundaries({scope:i}){
 const [name,base,a,b,note,ids]=[
  ['形体与感应','魄','依形','能感','以精和形体为讨论的起点，另看古注怎样问人会感到什么、会做什么。','BRCH2XYH BRDAQDV8 BR3RZW6X'],
  ['元神与识神','两层','先天','后天','作者先区分主宰与后天识别，又用离卦整体和分画讲不同侧重。读卦是说明用的比喻，不能量出两者各占多少。','BRFSXKT4 BR4LN7N2 BRSML2E7 BR485XLN BRFNU67T'],
  ['另一组论题','魂','所依','另论偏态','血的涵养属于解释所依的说法。注意与谋虑、特别的感知体验在另一组讨论中出现。普通梦境记录不足以套入这些说法。','BRN7ENQE BRQ64SJV BR5ZUF3Z BRFKPHEL']
 ][i]
 return {title:name,controls:row('先分解释层次','scope',['形感','先后天','讨论范围'],i),plot:fork(name,base,[['一问',a],['另问',b]]),
  caption:'两栏为并列的问题，连线不表示发生顺序。',bodyText:note,contrast:'无从推定个人状态，也不提供训练方法。',
  bids:ids,rows:[1],more:'F03 F05 F14 spirit',links:[reading('看心与神明两问',16,{tab:0,form:1})],
  quiz:['哪一种概括最贴近当前讨论？',['感应与形体','先后天与取象','涵养与另一组论述'],i,note]}
}
export const bellFork=inquiry(77,{where:2,ways:3,record:15,kind:0,scope:1},'PBR49EMDC PBRSML2E7 PBRWT82UJ PBRCH2XYH PBRFKPHEL PBRBTJ5D6',
 'mind.11 mind.12 R29.0 R29.1 R37.0 R37.2',
 [['分支听钟',story],['记忆旁注',memory],['解释的范围',boundaries]])
