import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {duets} from './timeAtlasBookOrders.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const cells=[[0,1],[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2]]
const where=['左','左上','上','右上','右','右下','下','左下']
const examples=[
 ['方向词','分运一词旁只注了方位。','这里读空间朝向，不涉及实际动作。'],
 ['图格','分运一词旁标出掌图的一格。','讨论图中哪一格，另查它在图里所指。'],
 ['取义推想','借分开的意思推想命名的用意。','这是一项解释，不能证明命名来源。'],
 ['穴名','点名核对图谱中的条目。','这里以完整名称索引旧图谱。']
]
const ids=[...duets[4].slice(1,3),'LU10']
function problem({kind:i,cell,entry:j,face,atlas,shown},c){
 const names=ids.map(k=>c.markedPoint(k).mark.name)
 const clue=shown?(i===3?names[j]+' · '+ids[j]:examples[i][1]):'标签已收起'
 const ok=i===3&&atlas&&shown,grid=i===1&&shown
 const first=shown?ask('给出的标签属于哪一种？',i,[examples[i][0],examples[i][2]],
   [examples[(i+1)%4][0],'这张卡没有给出这种标记。'],['手法步骤','本题只辨名称和图意。']):
   ask('缺少标签，还能判断类型吗？',j,['暂不能分','四类材料的线索都未列。'],['看页名猜','页名包含多类内容。'],['按图谱猜','图谱本身不能告诉你词句的用法。'])
 const second=ask('核对后可显示什么？',Number(ok)*2+Number(grid),
   ok?['一个参照','只取图谱中已有的一个点。']:grid?['抽象方格','图内位置随观察面改变，所指仍在。']:
    ['只留文字',!shown?'条件被收起。':i===3?'全名可读，但图谱已关闭。':'方向和解释没有提供具体坐标。'],
   ok||grid?['只留文字','本题已有相应的参照。']:['一个参照','缺少完整名称与图谱这两个条件中的至少一项。'],
   ['两点间路线','井与泉可借上下作比较，不能推成路线。'])
 const witnesses=[['R38.0 方向与次序','R26.1 鱼际的另一栏','R38.1 结构的推想','R38.1 位置与联想'][i]]
 if(i===3&&j===2)witnesses.push('Q16.0 名称取象','R26.0 肺经一栏')
 if(i===3&&j===1)witnesses.push('KI1.0 井列')

 const name=c.yi.later[cell],side=face?(4-cell+8)%8:cell
 const diagram=done=>{
   if(!grid)return compare('标签',clue,'另核依据',i===3&&shown?(j===2?'名称与所处部位的联想。':'井与泉只作上下联想。'):'方向、图格、解释和名称要分别核对。')
   const pins=[]
   let art=''
   for(const [k,label]of c.yi.later.entries()){
     const [x,y]=cells[face?(4-k+8)%8:k]
     pins.push([58+x*102,31+y*63,'cell',k,label,k===cell,89,k===cell?gold:mint])
   }
   for(const v of [1,2])art+=line(7+102*v,3,7+102*v,186,ink)+line(10,63*v,310,63*v,ink)
   art+=tag(160,94,'掌图',blue,82)+text(160,205,'选中'+name+' · 屏幕'+where[side]+'方',gold)
   return figure('抽象示意，选中'+name+'。在屏幕'+where[side]+'方。',226,art,pins)+
     compare('标签',clue,'视角',face?'镜面观看，原来的卦名保留。':'正面观看。可选另一格。')
 }
 const refs=i===3?(j===2?reading('鱼际在五输表的位置',37,{tab:0,channel:0,shu:1}):
    reading('井与泉两个名称',37,{tab:3,duet:4,member:j})):reading('从图中位置回到掌图',30,{tab:4,palmCell:cell,hand:face})
 return {focus:'图例 · '+(shown?'材料'+'甲乙丙丁'[i]:'缺标签'),subject:'图与位置',questions:[first,second],
   controls:row('查哪一签','kind',['甲','乙','丙','丁'],i,4)+row('标签','shown',['收起','列出'],shown,2)+
    (grid?row('只换观察面','face',['正看','镜看'],face,2):'')+
    (i===3&&shown?row('用哪一项','entry',names,j,3):'')+row('已有全身图谱','atlas',['关闭','允许参照'],atlas,2),
   diagram,before:'先辨所给标签，再查能否显示。图上各格只供辨方位。镜看只改屏幕，不改图义。',
   instruction:'图格在掌部示意里有位置，名称另查图谱。没有精确条目时，区域和词义不能直接落点。',
   after:'掌图、名称和图谱各有依据。对经络资料来历的推想不能补出深处的走向。换问职分时须另找功能说明。',
   scene:ok?{...c.markedPoint(ids[j],0,'图谱核名'),excerpt:'point',legend:'单个位置 · 待专业复核'}:undefined,
   sources:i===1?[['PARUCMZ9Z','ARDLW62Z'],['PAR2J5HHA','ARDLW62Z']]:i===2?[['PAR2J5HHA','AR8ZBCT2'],'PARUCMZ9Z']:['PAR2J5HHA',['PARUCMZ9Z','ART3TRLC']],witnesses,
   links:[...(shown?[refs]:[]),reading('图谱缺项怎么办',143,{atlas:0,channel:0}),reading('区分部位与趋势',92,{tab:0,word:i?0:1})],
   quiz:['翻转观看一个示意格，原来的归类会怎样？',['跟着改','保留','按屏幕重新配'],1,'所选的名称不随屏幕左右改变。']}
}
export const palmLegend=evidenceLesson(168,{kind:0,shown:1,face:0,cell:0,entry:0,atlas:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.kind=(s.kind+1)%4;s.shown=1;return}
 if(!['kind','cell','entry','face','atlas','shown'].includes(k))return false
 s[k]=n
 if(k==='cell'||k==='face'||k==='entry')return false
 if(k==='atlas')return s.kind===3&&s.shown?'second':false
 if(k==='kind'&&!s.shown)return false
},'观察辨机',[
 '抽象格由观络另绘，方向取义属于课堂释读。',
 '依次核对标签、图式和已有位置资料。',
 '人体只在名称完整且已允许查图谱时给出单点参照。',
 '方向、区域、推想和无图谱的条目都不补画坐标。'
])
