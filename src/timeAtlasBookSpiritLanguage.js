import {row,figure,text,line,compare,names} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// The slip on the left stays fixed. Only a classification question can
// open a line to the five-spirit or five-emotion table on the right.
// Numeric subjects select an entry of the atlas's five-spirit list.
const slips=[
 ['元神','一门学问凭什么组织经验？','学术方法','取贯通全局的意思，所问是认识方法。','树的主干','spirit.0 方法借喻','PARWLGQXQ'],
 ['元神','不经反复思量也能维持的活动。','自发活动','形神讨论中有这样一种用法。','常亮的灯','spirit.1 元神一义','PBRQT8U79'],
 ['识神','再听到一段话，想一想是否听过。','辨识思量','这里说主动辨别和回想。','由思字联想到心','spirit.2 识神一义','PBRQT8U79'],
 ['神','各方面的活动怎么合在一起看？','整体统摄','问全局如何协调，不能指认哪一处发号施令。','合奏看总谱','F05.0 合看活动',['PBRXHMRN6','BR8SF5QD']],
 [0,'把魂放到五神的一栏。','五神归类','归属与全局统摄可以同时谈。','分谱各有位置','F03.0 魂的读法','PBRXHMRN6'],
 [2,'刚听完一段话，心里有了印象。','形成印象','所问在思考的开头。换问涵养才讨论所依。','纸上初印','F08.2 印象与记持','PBRQT8U79'],
 [4,'过些天还能取出先前所存。','保有材料','这里沿思维次序讨论。另有从魄谈记忆的解释。','夹入书签','F18.1 对读记忆','PBRQT8U79'],
 [4,'下定决心学完一门课。','志向','这里说立定方向。','定下航向','F18.2 立志','PBRQT8U79'],
 ['怒','把怒放到五志的一栏。','情志归类','这里问情志的对应，不解释过程。','按类分格','matrix.12 五志',['PBRXHMRN6','BR8SF5QD']],
 ['怒','讨论情志之间怎样相互节制。','彼此约束','题目换成了制约关系。','风筝牵线','matrix.12 情志归类',['PBRXHMRN6','BR8SF5QD']],
 ['怒','借怒的发越讨论疏泄的意思。','职分比照','这段在借情志的特点说明调达。','枝条舒展','F01.0 肝的疏泄',['PBRXHMRN6','BR8SF5QD']]
]
const wrong=[[1,2],[0,2],[0,1],[4,2],[3,8],[6,7],[5,7],[6,8],[9,10],[8,10],[8,9]]
function problem(s,{spirits}){
 const {entry:i,angle,missing,image}=s
 const [subject,clue,answer,why,picture,ref,card]=slips[i]
 const word=typeof subject==='number'?spirits[subject]:subject
 const other=n=>[slips[n][2],'这需要另有一条线索。比如，'+slips[n][1]]
 const first=missing?ask('只留词面，能定原问吗？',i,['先补前后文','同词容许不同读法，旁边的联想也不能充当原句。'],
   ['直接定归属','可能还在问别的对象。'],['照联想定','联想由课堂另加。']):
   ask('左边的原问在谈什么？',i,[answer,why],...wrong[i].map(other))
 const sort=!missing&&!angle&&(i===4||i===8)
 const second=angle?ask('另问学术方法，右栏怎么画？',2,['标方法借喻','新问题借元神概括认识方法，原卡仍按原问读。'],
    ['连到心','心的说法不回答当前方法问题。'],['连到肝','归类线不能跨到方法问题。']):
    sort?ask('只按原问，右栏怎么画？',i,[i===4?'魂归肝':'怒应肝',i===4?'这一问在五神里找魂。这里说它与肝的联系。':'怒属于五志。题面问它与哪个脏相应。'],
      [i===4?'怒应肝':'魂归肝','这属于另一组。'],['实体指令线','配属只说明如何分组。']):
    ask('只按原问，右栏怎么画？',i,['收起配属线',missing?'没有足够的上下文。':'本句没问五神或五志的归类。'],
      ['补上脏位','即使另有归类说法，也要先有对应的问题。'],['画指令线','统摄只是一种解释。'])
 const witnesses=[ref]
 if(i===2)witnesses.push('F05.3 字义与所在')
 if(i===5)witnesses.push('F08.1 意的两问')
 if(i===6)witnesses.push('R29.0 记持次序','R29.1 另一种解释')
 if(i&&angle)witnesses.push('spirit.0 方法借喻')
 const more=i===4?reading('魂的两种关系',113,{tab:0,target:0}):i>=8?reading('情志和气机',34,{tab:2,organ:0}):
   i>=5?reading('记忆与心意',34,{tab:1,firstIssue:i===5?1:0,otherIssue:2}):reading('心字的范围',112,{tab:0,meaning:i===2?2:1})
 return {focus:'读「'+word+'」 · '+(angle?'另问方法':'照原问'),subject:'元神、识神与意志',questions:[first,second],
   controls:row('原卡','entry',['甲','乙','丙','丁','戊','己','庚','辛','壬','癸','末'],i,6)+
    row('左边材料','missing',['连上下文','只留词面'],missing,2)+row('另加联想','image',['撤去','放上'],image,2)+
    row('右边的问题','angle',['沿用原问','另问方法'],angle,2),
   diagram:done=>{
    const left=missing?'线索空缺':'原卡保留',right=angle?'一门学问的元神':'按左侧原卡'
    let art=text(74,13,left,mint)+tag(74,49,word,mint,126)+line(148,2,148,122,ink)+text(234,13,right,blue)
    const show=done&&sort
    art+=tag(74,100,done?first.choices[first.correct][0]:'辨别所问',gold,126)
    if(show)art+=line(234,49,234,99,blue)+tag(234,49,(i===4?'五神':'五志')+' · '+word,blue,134)+tag(234,100,names[0],gold,110)
    else art+=tag(234,73,done?second.choices[second.correct][0]:'留线或收起',blue,142)
    const note=image?picture:'已撤去',stamp=missing?'只留下一个词。':clue
    return figure(word+'。'+stamp+'。'+right+'。'+(show?word+'与肝相配。':'未展开归类。'),126,art)+
     compare('左 · 原卡',stamp,'另加的联想',note)
   },
   before:'先辨原卡。右边可以另问怎样认识一门学问，左边不随它改写。',
   instruction:'右栏只在问题要求按五神或五志分组时画线。联想可以随时撤去。字形不能证明意识位于哪一处。',
   after:'统摄和分属回答不同层次的问题。按思考过程读意和志，只谈印象、记持等意义，另问涵养或立志还要换读法。',
   witnesses,sources:angle?[card,['PARWLGQXQ','BR9HNGDL']]:[card],
   links:[more,reading('并看形神与配列',16,i===4||i>=8?{tab:2,cell:i===4?0:5}:{tab:1,kind:Number(i===2||i>=5)}),
    reading('保留原卡换问题',163,{entry:i,angle:1-angle,missing,image})],
   quiz:['撤去字形联想，哪种证据仍可直接用来辨词？',['词所在的叙述','图标的位置','页面的配色'],0,'原有的上下文不随联想消失。']}
}
export const spiritLanguage=evidenceLesson(163,{entry:1,angle:0,missing:0,image:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.entry=(s.entry+1)%slips.length;s.angle=0;s.missing=0;return}
 if(!['angle','entry','missing','image'].includes(k))return false
 s[k]=n
 if(k==='image')return false
 if(k==='angle')return 'second'
 if(s.angle)return 'first'
},'观察辨机',[
 '原卡和图上联想是观络的练习，形神和思维用词保留各自的讨论范围。',
 '读词先看上下文，归类另查五神与五志两组。',
 '只有问配属时才画归类线。改成方法问题，不把脏位带过去。',
 '缺上下文时先留空。比方和字形不能补作根据。'
])
