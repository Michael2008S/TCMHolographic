import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const questions=['时点先后','同刻内外','处置主次']
const cues=['甲偏阳','乙偏阴']
function layers({merged:m,reverse:r,inside:i,visible:h,ask:a},c){
 const [inner,outer]=c.imbalance[3][3+i].split(' · ')
 const first=r?'乙先于甲':'甲先于乙'
 const result=a===0?m?0:r?2:1:a===1&&h?3:0
 const why=[m?'合并后只有一次记录，还不能确定转化。':'只确认'+first+'，两幅的差异还须另查。',h?'内与外共用一个时点。':'内外这张独立记录已收起。','缺少讨论主次的必要材料。'][a]
 return {title:questions[a]+' · '+(m?'同一时点':first),
  controls:row('第一张记录的时间','merged',['前后两次','合为同次'],m,2)+(m?'':row('只调换先后','reverse',['甲在前','乙在前'],r,2))+
   row('第二张独立记录','visible',['收起','保留内外'],h,2)+(h?row('同一刻的例子','inside',c.imbalance[3].slice(1,3),i,2):'')+row('第三张卡问什么','ask',questions,a),
  plot:figure('先后记录与同刻的里外记录各自判断。'+why,235,
    text(160,20,m?'同一次 · 并列':'前后两次',gold)+tag(78,67,cues[m?0:r],gold,122)+tag(242,67,cues[m?1:1-r],gold,122)+
    (m?text(160,67,'与',blue):arrow(144,67,176,67))+
    (h?text(160,129,'另例 · 同一刻',blue)+tag(78,176,inner,mint,123)+tag(242,176,outer,mint,123):text(160,164,'内外材料未列',blue))),
  caption:'上栏改变时间，下栏只比较里外。两栏各有一个设例。',bodyText:why,contrast:'内外相反、先后转化和两面先后受累须分开。',
  bids:'AR8HBVEP ARWSLDGF AR7JPKJ9 '+(h?'ARAVC38Q ARGCUVWJ':''),
  quiz:['只按当前问法能说到哪一步？',['依据不够','甲先乙后','乙先甲后','同刻有别'],result,why],
  links:[reading('同刻分内外',81,{tab:2,inside:i}),reading('互损另有先后',81,{tab:1,first:m?0:r?2:1}),reading('换时点再练',118,{moment:m?0:1})]}
}
const names=['标本','正反','反佐']
const aims=['先后缓急','表象与实质','方中配合']
const notes=['从哪一面是根本、哪一面是当前所急来提问。','回到表象与内在性质的关系，辨清术语为何用正或反。','在方的说明里辨配合用意。仅有方向相反还不能确认这一层。']
function principle({term:i,scale:k}){
 const yes=i===k
 return {title:names[i]+' · '+(yes?'问题相合':'另核所问'),
  controls:row('选术语','term',names,i)+row('试放一个问题','scale',aims,k),
  plot:ledger(names.map((x,j)=>[x,j===i?aims[k]:'另问',j===i?yes?'相合':'改换尺度再试':'',i===j&&yes]))+
   compare('辨词',notes[i],'直接读时间','均不能代替时点记录'),
  caption:'课堂只做术语归类。',bodyText:notes[i],contrast:'不据词义给出处理顺序。',
  bids:i===2?'AR52R2DW ARE6XMRG ARUV33QW':'AR8HBVEP ARX56N9N '+(i?'ARGWHJJH':'ARWAP9NP'),
  quiz:['这次所选的两项能按本题并读吗？',['能','问题不同'],yes?0:1,notes[i]],
  links:[reading('标本与正反旧题',40,{tab:4,rule:i===1?1:0}),reading('另读反佐',64,{tab:3,term:2})]}
}
const images=['增液行舟','釜底抽薪']
function simile({example:i,hint:h}){
 const key=i?'撤掉使火持续的燃料':'改变船行所依的水量'
 return {title:images[i]+' · 读比拟',controls:row('两个例词','example',images,i,2)+row('所取的一点','hint',['收起','展开'],h,2),
  plot:figure('把字面形象和术语的借义分开',152,tag(160,34,images[i],gold,142,17)+text(160,100,h?key:'先保留名称',mint,15)),
  caption:'仅从字面意象练习怎样读比方。',bodyText:h?key+'，这里只用来说明取象的一步。':'没有展开这个例词如何取象。',
  contrast:'两则不构成先后关系，不能据此选择治法或方药。',bids:'BR2B5LMK BRV5BUDT '+(h?i?'BRKZFQ5F':'BRLP9CSL':''),
  quiz:['从这两个名称可以排出先后顺序吗？',['还不能','按名称排列'],0,'还缺时间和具体问题。'],
  links:[reading('回看比拟用到哪一层',109,{tab:2})]}
}
export const sequenceAndLayers=studio(119,{merged:0,reverse:0,inside:0,visible:1,ask:0,term:0,scale:0,example:0,hint:0},'PAR8HBVEP PARAVC38Q PARWSLDGF PARX56N9N PAR7JPKJ9 PARGCUVWJ PARWAP9NP PARJ7CT9W PARGWHJJH PBR2B5LMK PBRLP9CSL PBRVAM5UP PARUV33QW',
 'R10.0 R10.1 R28.1 Q18.1',[
 ['三问分开',layers],['辨正反',principle],['两种取象',simile]
])
