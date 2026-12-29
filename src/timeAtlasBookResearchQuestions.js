import {row,group,pick,body,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {inquiry,arrow,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

const questions=['位置','关系','观察','机制']
function setOf(c){
 const fluid=c.bookLessons.get('F11').rows[0],movement=c.bookLessons.get('F10').rows[0]
 const [surface]=c.organLink(3).tissue
 return [['肺','共同题名。要说哪一种肺，先交代采用的是模型还是藏象。',-1,'BR9FWQC7'],
  [surface,'在藏象课里，肺和'+surface+'有联属。这张卡记录一种传统联系。',1,'BRB2GEGS BR98KRPL'],
  ['宣降',movement.from+' · '+movement.to+'。这里用方向来分作用。',1,movement.bids.join(' ')],
  ['行水','讨论'+fluid.from+'时，课堂用“'+fluid.to+'”说明水液如何分布。不能据此在肺内画一条水管。',1,fluid.bids.join(' ')],
  ['位置','观络的结构模型标出胸部的肺，只作空间参照。',0,'ARJZZ6RN']]
}
function classify({scheme:i,card:j,ask:k,structure:h},c){
 const info=setOf(c),rows=i?[4,0,1,2,3]:[0,2,3,1,4]
 const has=h||j!==4,ok=has&&k===info[j][2],name=info[j][0]
 const note=!has?'已撤位置资料，不能定位。':ok?info[j][1]:
   ['需要结构模型支持。请另找位置卡。','题名和位置不能证明职分联系。','缺少独立观察记录，包括对象、条件和时点。','还需提出可检验的假设，列出区分不同解释的办法。'][k]
 const pins=[],art=rows.map((id,u)=>{
   const y=39+u*56,tone=id===4?blue:mint
   if(id===4&&!h)return text(155,y,'结构资料已撤',blue)
   pins.push([64,y,'card',id,info[id][0],j===id,104,tone])
   return line(122,y,151,y,j===id?gold:ink,2)+text(231,y,id===4?'结构参照':id===0?'等待界定':i?'另查功能依据':'职分或联属',tone,14)
 }).join('')
 const cards=figure('同一批卡按当前问题重排。蓝色标结构，绿色标主题和职分',303,art,pins)
 return {title:(i?'合整体':'元整体')+' · '+name+' · '+(ok?'有据':'待核'),
  controls:row('按作者提出的两种起点重排','scheme',['由整体分职分','从局部问组合'],i,2)+
    group('位置有独立资料',pick('structure',1-h,h?'撤位置材料':'恢复位置材料',!!h))+row('只用选中这一张，能回答什么','ask',questions,k,4),
  plot:cards+ledger([[name,has?info[j][1]:'已撤，保留原问题。'],[questions[k],ok?'可在此范围内回答':'尚不能回答',note,!!ok]]),
  scene:h&&j===4&&k===0?body(3):undefined,
  caption:'编者练习。蓝色的定位记录有独立开关，撤下它还可以复述行水的传统联系。',
  bodyText:note,contrast:'本课比较作者的两种提问方式。排序不新增证据，模型也不证明经典理论。',
  bids:(i?'ARHM678D ARPVHQWJ':'ARNKMYAG ARHXTYSY')+' ARKZCGVB BRB2GEGS BR9FWQC7 '+(has?info[j][3]:''),
  rows:[0],more:'F11 methods',
  links:[reading('肺的三种说法',26,{tab:1}),reading('三焦 · 拿掉水液图',51,{tab:0,mask:0}),reading('假说能否定位',53,{tab:1,record:1})],
  quiz:['这张卡能单独回答“'+questions[k]+'”吗？',['暂不够','在限定范围内能'],Number(ok),note]}
}
const levels=[
 ['先定对象','作者从元气与原子两种论述出发。一种先设相联的整体，追问其中分化出的关系。另一种先辨局部，再问如何组合。','整体一词相同，推论起点不同。','ARNFLV6N AR6FFAVY ARGSPTCG ARKZCGVB ARNKMYAG ARHXTYSY ARHM678D ARPVHQWJ'],
 ['再看方法','从清楚的边界找作用，和从一种作用找多种可能的结构，是方向不同的研究任务。','可以列出备选解释，不能假定关系与结构必然逐项对应。','AR8DX85P ARE4K92G ARJZZ6RN ARKCMN46 BRB2GEGS BR9FWQC7 BRXGEF7Y'],
 ['最后核验','作者质疑用单一方式衡量不同研究对象，也反思这种教法。','这是特定语境下的一种论辩，不能概括当代研究方法。需要独立材料才可比较解释力。','ARDPDHR2 AR5XVCM5 AR8WVUKD BR98KRPL BRHJWPDP']
]
function argument({point:i,probe:p,need:n}){
 const questions=['核对形态','考察变化','比较解释力']
 const kinds=['同一对象的形体记录','同一条件的前后记录','可区分两说的检验']
 const follow=n===3?'请选择一份新材料。':n===p?'符合此问。仍需实际核对。':'所选材料还答不了这一问。可再找'+kinds[p]+'。'
 const [name,claim,why,bids]=levels[i]
 const graph=figure('两种推理起点均须经过核查',190,
  tag(68,43,'整体',gold)+arrow(120,43,200,43)+tag(252,43,'分出的职分',mint,123)+
  tag(68,114,'多个局部',blue,114)+arrow(133,114,191,114)+tag(252,114,'组合关系',gold,114)+
  text(160,166,'共同追问 · 怎样另行验证',mint))
 return {title:'整体观 · '+name,controls:row('作者的比较有何限度','point',levels.map(a=>a[0]),i)+
    row('另问一题','probe',questions,p)+row('先补哪种材料','need',kinds,n,1),
  plot:graph+compare('作者立论',claim,'观络追问',why)+ledger([[questions[p],follow,'',n===p]]),caption:'两条箭头表示研究问题的方向，不能当作因果证明。',
  bodyText:claim,contrast:why,bids,rows:[1,2],more:'methods Q26',
  links:[reading('另查同序与同构',44,{tab:2}),reading('由研究假说到证据',53,{tab:1,record:1})],
  quiz:['能否只靠这套比较证明哪个体系更可靠？',['能','不能'],1,'这是作者安排的对读，需要另列检验标准和观察资料。']}
}
function drug({topic:i,claim:j,progressCheck:k}){
 const examples=['在传统术语中说明为何这样取义','说明给定对象在实验条件下的可观察变化']
 const chosen=j>0,ok=chosen&&j===i+1
 const why=!chosen?'先选择准备支持的陈述。':ok?i?'问题和方法可以相配，还缺实验方案、数据和复核。':'可回到取象、性味和方中关系讨论所用的语言。':
  '两套问题的对象不同。这条陈述不能直接搬到当前一栏。'
 return {title:'药理 · '+(i?'实验问题':'传统释义')+' · '+(!chosen?'重新待核':ok?'提问相配':'需要换据'),
  controls:row('保留词名，改问含义','topic',['药象如何说理','怎样检验作用'],i,2)+row('选择所要支持的陈述','claim',['先不选','取义理由','可观察变化'],j)+
    row('本次最多完成哪一步','progressCheck',['选定问题','陈述相配','证明有效'],k),
  plot:ledger([['本轮所问',examples[i]],['候选',chosen?examples[j-1]:'未选',why,ok],['更换尺度','从单味到合方还要重新交代研究对象。'],
     k!==3&&['核对进度',k===Number(ok)?'对应':'再看陈述是否相配',ok?'尚未做验证':'先留在所问问题',k===Number(ok)]]),
  caption:'教师分支提供检查顺序。换一项问题，上一项判断自动退出。',bodyText:why,
  contrast:'作者讨论同一个名称的两种含义，也肯定制剂和质量控制方面的工作。这里没有疗效数据或用药建议。',
  bids:'BR3H8R99 BRL3PEFJ BRJSC8HK',rows:[3],more:'methods',links:[reading('回到观察与解释',60,{tab:2,method:i})],
  quiz:['问题与候选陈述相配，足以证明有效吗？',['足够','仍需证据'],1,'相配只说明在问同一个问题。']}
}
export const researchQuestions=inquiry(84,{scheme:0,card:3,ask:1,structure:1,point:0,probe:0,need:3,topic:0,claim:0,progressCheck:3},'PARGSPTCG PARKZCGVB PAR8DX85P PARFY99ZM PBRU524Q3 PBR3H8R99',
 'R36.1 R38.0 R38.1 R32.3',
 [['一组卡两种排法',classify],['论辩边界',argument],['药理两问',drug]],(s,k,n)=>{
  if(k==='probe'||k==='point')s.need=3
  if(k==='claim'||k==='topic')s.progressCheck=3
  if(k==='topic'&&n!==s.topic)s.claim=0
  s[k]=n
 })
