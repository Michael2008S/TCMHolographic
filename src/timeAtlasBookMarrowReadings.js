import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {figure,text,line,compare} from './timeAtlasStudyKit.js'
import {ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const names=['骨髓','脊髓','脑髓'],places=['骨中','脊中','脑中']
function tree(p){
 const pins=[]
 let svg=text(160,24,'髓 · 按部位分','#f3d388',15)
 for(let i=0;i<3;i++){
   const x=54+106*i,tone=p===i?'#f7d992':'#94d6c7'
   svg+=line(160,40,x,71,tone)
   pins.push([x,88,'place',i,places[i],p===i,90,tone])
 }
 return figure('按所在位置并列三类，不表示相互传送或能力高低。',119,svg,pins)
}
const topics=['记忆说','心与脑','魂魄异读','记存与思']
const frames=[
 ['志的问法','从已有的印象怎样留下来谈志。','魄的问法','另一种解释借魄谈记忆的底子和持久性，仍是推想。'],
 ['心神','传统脏职用心神谈统摄。另有以元神讲自然调节的说法。','脑髓','从物质基础解释时会谈到髓。字形联想和不同脑论另看。'],
 ['转述','一份转述用魂字。仅记它的用词。','拟读','另有解释认为或可读作魄。保留疑问，不能径自改字。'],
 ['记存','先问经历有没有留下印象。','思','再问如何整理、比较留下的材料。']
]
const asides=[
 '谈心神与肝魂的关联，是在比较功能，不能凭这点改写脏职归属。',
 '不同讨论都可以借海说汇聚。只凭一个海字，不能在部位图加点。',
 '方向记录、借方向作解释、提出异读是三层。两种说法都留着，方向图不能替用词作裁决。',
 '情志也能换问法。拿怒来说，讨论节制和解释疏泄各有侧重，不能据此给个人打分。'
]
const refs=[[['PBR4LN3MN','BRDLSJEB'],['PBRLDXUY9','BR3AH7ZU'],'PBRBTJ5D6','PBR3RZW6X','PBRGQCQUL'],[['PBRPWG5EY','BRW9YAF7'],['PBR82GCTD','BR2YLHEM'],['PBRF8EGTQ','BR93F72W'],'PBRMRR3B9',['PBRPKPMRM','BRAJTJWP']],
 [['PARDLW62Z','AR4BSA35'],['PARDLW62Z','AR8KZZX7'],['PARKA8ULN','ARLVDV8L'],['PAR2J5HHA','AR45DVQU'],'PARUCMZ9Z'],[['PBR4LN3MN','BRDLSJEB'],'PBRPJLYKX','PBR86DZZ5',['PBR86DZZ5','BRPH6NVT']]]
const rows=[['R29.0 志的所指','R29.1 魄的推想','mind.11 并看两说'],['Z2.1 心神','spirit.1 元神的用法'],
 ['R37.1 异读','R37.2 存疑'],['thinking.3 思的环节']]
function problem(s){
 const {place:p,topic:t,separate:i,mask:m}=s
 const one=on(m,0),two=on(m,1),count=!m?0:i&&m===3?2:1
 const a='甲还记得入场时听到的三声鼓。',b=i?'乙记起散场后听到的铃声。':'乙转述甲记起入场时的三声鼓。'
 const note=one?a:two?b:'只余一般说法，没有经历可供对照。'
 return {focus:places[p]+' · '+topics[t],subject:'髓、叙述者和解释范围',
  controls:options(s,['topic','下图并读',topics,2],['separate','乙记下什么',['复述甲的事','另记一事']]),
  diagram:done=>tree(p)+detail('上图只认位置。下图用虚构记录，先查记录者，再换解释。')+
    sources('点一份收起或补回',m,['甲自记','乙笔记'])+
    ledger([['甲',one?a:'暂未给出',null,one],['乙',two?b:'暂未给出',null,two],
     [t===2?'另核用词':'并读对象',t===2?'异读是用词问题，不进入经历计数。':note]])+
    compare(...frames[t])+(done?detail('图外对照 · '+asides[t]):''),
  questions:[decide('place'+p,places[p]+'这一签，应配哪一项？',p,names.map((name,k)=>[name,'按部位读，'+places[k]+'对应'+name+'。']),1),
    decide('event'+m+Number(two&&i),'按记录的内容，能分出几件不同经历？',count,[
     ['缺记录','说明都收起时，不能凭位置或解释添出事件。'],['一件',m===3?'乙写的仍然是甲的那件事。':'只给一件事情，保留记录方式。'],['两件','甲记入场的鼓，乙记散场的铃。对象与事件都明确不同。']],2)],
  before:'髓的位置分类、脏职解释和一件经历要分开提问。这些材料不能确定记忆的唯一归属。',
  instruction:'先给甲自记和乙转述。试撤掉甲，再换两种解释。看剩几条经历可以核对。',
  after:'转述仍可指向同一件事，却不等于亲历。关于志与魄的推想不能用来测评个人，部位图也不做神经定位。',
  sources:['PBRRZ9FEN',...(!p?['PBR6TMPBZ']:[]),...refs[t]],
  witnesses:['pair.9 骨的联属',...rows[t]],
  links:[reading('另辨叙述者',195,{narrator:one?0:two?1:3,layer:3,index:t===2?2:1}),reading('心与脑的不同所问',112)],
  quiz:['同一段听闻被两种观点解释，能否仅凭这点确定唯一归属？',['能','需另有依据','据图中位置确定'],1,'解释有各自的所问，不可把位置或转述次数当作结论。']}
}
export const marrowReadings=caseLesson(234,{place:0,topic:0,mask:3,separate:0},problem,
 s=>({place:(s.place+1)%3,topic:(s.topic+1)%4,mask:(s.mask+3)%4,separate:1-s.separate}),
 '脏腑协作与形神',['分列传统脏职、不同解释与有待核对的用词。','叙述角色是虚构的。部位从传统名目分别读。','以经历本身去重。转述、解释不能单独增添经历。','无材料时留空，不画比拟的位置。'])
