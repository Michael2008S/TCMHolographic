import {figure,row,text,circle,path,compare} from './timeAtlasStudyKit.js'
import {gold,ink,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,on,sources,ledger} from './timeAtlasSeminarInquiry.js'

const images=['雾','沤','渎'],levels=['上焦','中焦','下焦']
const verbs=['向外布散','浸润转化','分出通行']
const guides=['想象细雾散开，从这里理解向外充养。','从浸泡中渐渐改变的样子，联想饮食的腐熟。','沟渠能让东西通过，用它来讲排出的职分。']
const ids=['BRUZ5J83','BRHVZB87','BRVZUYFS']
const keys=s=>row('位置层','places',['遮住位置','显示位置'],s.places,2)+sources('逐项核对动作依据',s.mask,images)
function sketch({places:p,mask:b,region:r},whole){
 const svg=images.map((name,i)=>{
  const y=40+i*68,active=on(b,i),tone=i===r?gold:mint
  return tag(39,y,name,tone,50,18)+(active?arrow(70,y,94,y):circle(83,y,4,blue))+
   tag(154,y,active?verbs[i]:'缺动作',active?tone:blue,104)+
   (whole?'':text(264,y,p?levels[i]:'已遮',p?mint:blue))
 }).join('')
 const bracket=whole?path('M218 40H229V176H218M218 108H236',ink)+tag(275,108,'一焦',gold,64):''
 return figure((whole?'合读':'分读')+'。'+images.map((x,i)=>x+' · '+(on(b,i)?verbs[i]:'动作未记')+(!whole&&p?' · '+levels[i]:'')).join('，'),215,svg+bracket)
}
function refs(s,c,whole){
 const r=c.bookLessons.get('jiao').rows
 return [r[9].bids[0],...ids.filter((_,i)=>on(s.mask,i)),...(whole?r[5].bids:[])].join(' ')
}
function match(s,c){
 const i=s.region,active=on(s.mask,i)
 return {title:images[i]+' · '+(active?verbs[i]:'动作待补'),
  controls:row('选一个比喻','region',images,i,3)+keys(s),plot:sketch(s,false),
  caption:'位置和动作可分开收起。空圈表示当前未列动作的说明。',
  bodyText:active?guides[i]:'目前只认得比喻。要回答动作问题，先恢复“'+images[i]+'”的说明。',
  contrast:s.places?'这里把三个位置当作索引。仍要回到比喻本身辨认过程。':'位置已经遮住。保留的动词还能逐个比较。',
  bids:refs(s,c,false),links:[reading('核对部位举例',17,{lens:3,region:i})],
  quiz:['单凭保留的说明，“'+images[i]+'”侧重什么？',[...verbs,'材料不足'],active?i:3,active?guides[i]:'位置本身不给出过程。'],
  wrong:{3:'先查所选行有没有留下动词。即使不标部位，也能读已经列出的说明。'}}
}

function collect(s,c){
 const {whole:w,context:k}=s,record=c.bookLessons.get('R21').rows[k]
 return {title:w?'合读 · 气化总体':'分读 · 三项职分',
  controls:row('同一批材料','whole',['分读','合读'],w,2)+row('再拿肝来试','context',['问位置','问温病分类'],k,2)+keys(s),
  plot:sketch(s,w)+compare('换问法',k?'温病讨论中的归类':'肝胆所处的部位','本例',k?'下焦 · 论病证':'中焦 · 论位置'),
  caption:w?'括线只作汇总，位置层暂不画出。':'三行分别说分工。它们不是量出的实体边界。',
  bids:refs(s,c,true)+' '+record.bids.join(' '),links:[reading('换读肝的归类',51,{tab:3,context:k})],
  bodyText:'把气化合起来说，可以称一焦。改用三焦是把同一讨论展开。'+(k?'温病分类下的归属不改变肝的位置。':'只按部位提问时，不把温病分类混进来。'),
  contrast:'两种提问有不同的范围。这里不据此确定个体病证。',
  quiz:['用当前问法，肝例应怎样记？',['位置归中','分类归下','另设第四焦'],k,k?'问的是温病分类。':'问的是部位。'],
  wrong:{2:'一焦是概括，不能在三项后面多圈一处。'}}
}

function interpretation({glyph:g,question:k}){
 return {title:k?'另一个比拟 · 待核':'字形联想 · '+(g?'已展开':'暂收起'),
  controls:row('解释层','glyph',['只看职分','展开字义'],g,2)+row('换一个待查问题','question',['能否据字定形','下焦如权'],k,2),
  plot:ledger([['职分','看气化和通行','保留'],g&&['字义联想','从焦字引到水与火','一种解释'],['形态','有不同主张','另查论据',false],k&&['另一个比拟','只见提问线索','所指待核',false]]),
  caption:'字义层按解释次序排列，不描摹字图。',bids:'BRWKH4DK BRLRD39N BR6DA5VR'+(g?' BRGMLFRM':''),
  bodyText:g?'有一种讲法把字义和坎离的象放在一起推想水火关系。这是解释的一步。':'先按职分讨论，关于形态的不同主张暂时并列。',
  contrast:k?'不能把沟渠的意思套给另一个比拟，也不把索引词当成完整论述。':'从功能说明走到形体主张，还缺独立依据。',
  quiz:[k?'另一比拟的含义能否沿用“渎”的解释？':'哪一层能在这里展开？',k?['直接照搬','另查上下文']:['职分','字义与职分','确定器官边界'],k?1:g,k?'本课没有足够的上下文。':'有无字义说明不决定形体。'],
  links:[reading('查看不同解释各能回答什么',51,{tab:1})]}
}
export const jiaoReadings=studio(99,{places:1,mask:7,region:0,whole:1,context:0,glyph:0,question:0},'W07 W08 W09 W03 PBRLRD39N PBR6DA5VR PBRGMLFRM PBRRE9E56 PBRWKH4DK',
 'jiao.4 jiao.5 jiao.6 jiao.7 jiao.8 jiao.9 Q26.4 R36.2',[
 ['比喻与动作',match],['合与分',collect],['解释边界',interpretation]
])
