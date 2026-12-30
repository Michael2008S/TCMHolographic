import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson,judge} from './timeAtlasSeminarEvidence.js'

// Term cards are for classification only. They carry no procedure or action.
const slips=[null,['阳偏盛',0,'PARDFN6PL'],['格拒',1,['PARLS3LFN','ARV46AH9']],['转化',1,['PARLS3LFN','ARV46AH9']],
 ['亡阴',0,['PARM4N44J','AR449KPF']],['亡阳',0,'PARB9EAKV'],['救阴',2,['PARB9EAKV','ARAQTQHV']],['回阳',2,['PARB9EAKV','ARAQTQHV']],['阴阳协调',0,'PARLS3LFN']]
const times=['同一次','后一次','未登记','撤掉乙']
const slots=['放在同次','放在后次','暂不放置']
function place(t){
 const i=Math.min(t,2)
 return judge('按原登记把乙放在哪里？',t,[
   [slots[0],i===0?'甲乙同为第一记。':'需要两个相同的时间标记。'],
   [slots[1],i===1?'乙登记在第二次，不看它在纸面哪边。':'文字排在后面不能代替时点。'],
   [slots[2],i===2?(t===3?'乙已撤掉。':'乙缺时点。'):'两张卡的登记都在。']],i)
}
function distinction(t,pattern,thin,term){
 if(term){
   const [word,i]=slips[term]
   return judge('另辨词签 · '+word+'是哪类用词？',term,[
     ['状态词',i===0?'这里给一种情形命名。':'这个词另有用途，不能当作一端的状态。'],
     ['解释关系',i===1?'这个词概括两端怎样关联。':'单个名称不足以把两个观察接成关系。'],
     ['治法名',i===2?'只识别名称的类别，不附做法。':'状态或关系的名称没有给出治法。']],i)
 }
 const why=t===3?'原材料里没有乙卡，不能补出后续。':t===2?'缺登记，先问两卡是否同时。':'程度词没有说清另一面的性质。'
 const blank=['暂缓解释',t>=2||thin?why:'时间和乙的内容均已交代，可在题内作有限比较。']
 const pair=pattern?['同见两端','同次写了有余和另一端不足，无法排出谁先谁后。']:
   ['内外对看','同一时点里外相反，只在题内比较格拒的读法。']
 const later=pattern?['后记受累','第二次另记了另一端受损，时间次序不等于致因。']:
   ['前后转变','同一对象在第二次明确改记了相反的性质，才可比较转化。']
 const both=['内外对看','所给材料没有确立同一时刻的里外对照。']
 const seq=['前后转变','要说明转变，须有两次登记和第二次明确的变化。']
 const right=t>=2||thin?blank:t?later:pair
 const alternatives=right===blank?[both,seq]:[blank,t?both:seq]
 return ask('只按甲乙卡，哪一层有根据？',t+pattern+thin,right,...alternatives)
}
function problem(s){
 const {time:t,pattern:p,side,flip,thin,term}=s
 const a=side?'阴':'阳',b=side?'阳':'阴',first=place(t),second=distinction(t,p,thin,term)
 const x=p?a+'偏盛':(t===0?'里':'甲')+' · '+(side?'寒':'热')
 const y=t===3?'空缺':thin?'只记更甚':p?b+'受损':(t===0?'外见':t===1?'已转':'乙')+(side?'热':'寒')
 const stamps=['第一记','第二记','时间空白','无乙卡']
 const witnesses=['Q23.3 总体与时点']
 if(t===1)witnesses.push('R15.1 对读阶段')
 if(thin)witnesses.push('R07.1 程度与所感')
 if(t>=2)witnesses.push('R32.3 核实范围')
 const kind=term?[0,0,3,5,4,4,4,4,0][term]:p?0:t===1?5:3
 return {focus:(p?'有余与受累':'寒热两端')+' · 安放乙卡',subject:'同次与先后',questions:[first,second],
   controls:row('两端讨论什么','pattern',['寒与热','偏盛与受累'],p,2)+row('甲从哪一面起','side',p?['阳偏盛','阴偏盛']:['热','寒'],side,2)+
    row('乙的登记','time',times,t,4)+row('乙的内容','thin',['交代性质','只写程度'],thin,2)+
    row('只换卡片位置','flip',['甲在左','乙在左'],flip,2)+
    row('第二问 · 对照记录或另辨词签','term',['记录','签一','签二','签三','签四','签五','签六','签七','签八'],term,5),
   diagram:done=>{
     const chosen=done?first.correct:s.first,answer=first.choices[chosen]?.[0],slot=slots.indexOf(answer)
     const top=[['甲 · 第一记',x],['乙 · '+stamps[t],y]]
     let art=line(160,8,160,83,ink)
     for(const [j,[stamp,name]]of top.entries()){
       const pos=j===flip?79:241,tone=j?blue:mint
       art+=text(pos,16,stamp,tone)+tag(pos,54,name,tone,132)
     }
     art+=line(10,89,310,89,ink)+text(160,106,(done?'核对结果':'我的放法')+' · '+(answer||'乙待放置'),gold)
     const bands=['同次','后次','待定']
     for(let i=0;i<3;i++){
       const pos=54+i*106
       art+=tag(pos,145,bands[i]+(i===slot?' · 乙':''),i===slot?gold:ink,98)
     }
     return figure('按原登记放卡。'+top.map(t=>t.join('，')).join('。')+'。'+(answer||'待放置'),170,art)+
       compare('甲乙记录','第一问的选择会把乙放入下栏。',term?'单独词签':'第二问',term?slips[term][0]:'登记和所记内容要分别查。')
   },
   before:'先放乙卡，再辨两端的关系或另读一张词签。把甲乙换边不会更改登记。',
   instruction:'只用虚构记录练辨词。格拒关注同一时点的里外，转化要核对前后两端的变化。没有给出的内容不要补写。',
   after:'同次和先后只说明登记关系。这里辨别传统用语，不用于判断实际病情，也不提供处置方法。',
   sources:[p?(side?['PARDFN6PL','ARWHY585']:['PARDFN6PL','ARUMETR8']):'PAR3VEKUU',['PARLS3LFN','ARV46AH9'],...(term?[slips[term][2]]:[])],witnesses,
   links:[reading('回到失调分类',21,{tab:2,kind,side:kind===4?Number(term===4||term===6):side}),reading('分开同次与先后',119,{tab:0,merged:Number(t===0),visible:Number(!thin&&t!==3),inside:side,ask:t===0?1:0}),
     reading('只调换排版',156,{time:t,pattern:p,side,flip:1-flip,thin,term})],
   quiz:['把先写的卡片排在右侧，登记时间会怎样？',['变晚','不变','无法比较'],1,'应读它原有的标记。']}
}

export const pairedMoments=evidenceLesson(156,{time:0,pattern:0,side:0,flip:0,thin:0,term:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.time=(s.time+1)%4;s.term=(s.term+1)%slips.length;s.thin=0;return}
 if(!['time','pattern','side','thin','flip','term'].includes(k))return false
 s[k]=n
 if(k==='flip'||s.term&&['pattern','side','thin'].includes(k))return false
 if(k==='time')return s.term?'first':undefined
 return 'second'
},'医理辨据',[
 '甲乙是观络编写的记录，词签用于辨别传统术语。',
 '一栏核对时间，一栏核对所记内容或词的类别。',
 '说明转变需要可比的两次登记和明确的变化。',
 '时点或内容不足时，保留空位，不推测进程。'
])
